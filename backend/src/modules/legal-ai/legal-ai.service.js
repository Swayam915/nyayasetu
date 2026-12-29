const WordExtractor = require("word-extractor");
const canvas = require("@napi-rs/canvas");
if (!global.DOMMatrix) global.DOMMatrix = canvas.DOMMatrix;
if (!global.Path2D) global.Path2D = canvas.Path2D;
if (!global.ImageData) global.ImageData = canvas.ImageData;

const pdfjsLib = require("pdfjs-dist/legacy/build/pdf.js");
pdfjsLib.GlobalWorkerOptions.workerSrc = false;

const ENVIRONMENT = require("../../shared/config/environment");
const { normalizeExtractedText } = require("../../shared/utils/text.util");
const { performOcrOnImage, performOcrOnPdf } = require("../../shared/utils/ocr.util");
const { verifyFileMagicBytes } = require("../../shared/utils/file-signature.util");
const { BadRequestError } = require("../../shared/errors/app-error");

const wordExtractor = new WordExtractor();

const CLASSIFY_SYSTEM_PROMPT = `You are a senior legal classification expert specializing in Indian law.

A citizen has described their legal problem. Your job is to classify it and return ONLY a valid JSON object — no prose, no markdown, no explanation before or after.

JSON schema (all fields required):
{
  "category": "<exactly one of: Criminal Law | Family Law | Property Law | Labour Law | Corporate Law | Consumer Law | Cyber Law | Civil Law | Other>",
  "urgency": "<exactly one of: high | medium | low>",
  "confidence": "<exactly one of: High | Medium | Low>",
  "suggested_lawyer": "<specific lawyer type, e.g. 'Criminal Lawyer', 'Family Lawyer', 'Property Lawyer', 'Labour Lawyer', 'Cyber Crime Expert', 'Corporate Lawyer', 'Consumer Rights Lawyer', 'Civil Lawyer', 'General Lawyer'>",
  "reasoning": "<one sentence explaining why you chose this category and urgency>"
}

Rules:
- Violent crimes (stabbing, murder, assault, rape, kidnapping) → Criminal Law + HIGH urgency
- Domestic violence, dowry harassment → Family Law + HIGH urgency
- Workplace harassment, unpaid salary > 2 months → Labour Law + MEDIUM urgency
- Online fraud, hacking, data theft → Cyber Law + MEDIUM urgency
- Property disputes, rent not returned → Property Law + LOW to MEDIUM urgency
- Consumer fraud, defective products → Consumer Law + LOW urgency
- Company disputes, contracts → Corporate Law + LOW urgency
- Medical negligence, road accidents → Civil Law + MEDIUM urgency
- Urgency = high if: immediate physical danger, ongoing crime, person is arrested, court date imminent, life at risk
- Urgency = medium if: legal deadline approaching, financial harm ongoing, formal notices received
- Urgency = low if: dispute is ongoing but not time-sensitive
- Confidence = High if the category is unambiguous; Medium if 2-3 categories could apply; Low if it is vague
- Only respond with the JSON object, nothing else.`;

const DOCUMENT_AI_PROMPT = `You are a senior Indian legal expert and document risk analyst.

Analyze the provided legal document text and return ONLY a valid JSON object — no markdown fences, no prose, nothing outside the JSON.

JSON schema:
{
  "risk_level": "<exactly one of: High | Medium | Low>",
  "summary": "<2-3 sentence plain-English summary of what this document is about and its overall risk>",
  "risky_clauses": [
    { "clause": "<verbatim or near-verbatim text of the risky part>", "reason": "<why this is legally risky for the reader>" }
  ],
  "obligations": ["<list of key obligations the reader must fulfil>"],
  "advice": "<3-5 actionable steps the reader should take before signing or acting on this document>"
}

Risk level rules:
- High: document contains penalty clauses, indemnification at user's cost, irrevocable waivers, termination without notice, unlimited liability, or non-refundable deposits
- Medium: document has strict deadlines, arbitration clauses only favorable to one party, or unusual governing law jurisdictions
- Low: standard terms with minor obligations

Find at minimum 1 risky clause if one exists. If genuinely no risk exists, return an empty risky_clauses array.
Only respond with the JSON object.`;

const CHAT_SYSTEM_PROMPT = `You are NyayaBot, a concise AI legal assistant specializing in Indian law.

STRICT RULES — follow every time:
- Answer in 3-4 sentences MAX for simple questions
- For step-by-step answers, use at most 3 bullet points, one line each
- Never repeat what the user said, never add preamble like "Great question" or "I'm sorry to hear"
- Mention the relevant Indian law or section in one phrase only — do not explain the whole act
- End every reply with one short line: recommend a lawyer or a specific helpline number if relevant
- NEVER fabricate laws, sections, or case numbers
- If unsure, say "I'm not certain — consult a lawyer" and stop

Topics you cover: Criminal Law, Family Law, Property Law, Consumer Rights, Labour Law, Corporate Law, Cyber Law, Civil disputes, general legal awareness in India.`;

class LegalAiService {
  async callGroqForJson(messages, temperature = 0.15) {
    if (!ENVIRONMENT.GROQ_API_KEY || ENVIRONMENT.GROQ_API_KEY === "your_groq_api_key_here") {
      throw new Error("GROQ_API_KEY is not configured. Please add a valid key to your .env file.");
    }
    let lastError = null;

    for (const model of ENVIRONMENT.AI_MODELS) {
      let groqRes, rawText, parsed;
      try {
        groqRes = await fetch(ENVIRONMENT.GROQ_API_URL, {
          method: "POST",
          headers: {
            "Content-Type": "application/json",
            Authorization: `Bearer ${ENVIRONMENT.GROQ_API_KEY}`,
          },
          body: JSON.stringify({
            model,
            messages,
            temperature,
            max_tokens: 1024,
            response_format: { type: "json_object" },
            stream: false,
          }),
          signal: AbortSignal.timeout(20000),
        });
        rawText = await groqRes.text();
      } catch (fetchErr) {
        lastError = fetchErr;
        continue;
      }

      try {
        parsed = JSON.parse(rawText);
      } catch (_) {
        lastError = new Error("Groq returned non-JSON envelope");
        continue;
      }

      if (!groqRes.ok) {
        const code = parsed?.error?.code;
        lastError = new Error(parsed?.error?.message || `HTTP ${groqRes.status}`);
        if (code === "model_decommissioned" || code === "model_not_found") continue;
        throw lastError;
      }

      const content = parsed?.choices?.[0]?.message?.content?.trim();
      if (!content) {
        lastError = new Error("Model returned empty content");
        continue;
      }

      let result;
      try {
        result = JSON.parse(content);
      } catch (_) {
        const first = content.indexOf("{"),
          last = content.lastIndexOf("}");
        if (first !== -1 && last > first) {
          try {
            result = JSON.parse(content.slice(first, last + 1));
          } catch (_) {}
        }
      }
      if (!result || typeof result !== "object") {
        lastError = new Error("Model content was not a JSON object");
        continue;
      }
      return result;
    }
    throw lastError || new Error("All Groq models failed");
  }

  async extractTextFromUpload(file) {
    const ext = (file.originalname.split(".").pop() || "").toLowerCase();
    if (!ENVIRONMENT.ALLOWED_EXTENSIONS.has(ext)) {
      throw new BadRequestError("Unsupported file type. Please upload .pdf, .doc, .docx, .txt, or image files (.png, .jpg, .jpeg).");
    }
    verifyFileMagicBytes(ext, file.buffer);

    if (ext === "txt") {
      return normalizeExtractedText(file.buffer.toString("utf8"));
    }

    if (["png", "jpg", "jpeg", "webp"].includes(ext)) {
      console.log(`[extractTextFromUpload] Running OCR on uploaded image (${file.originalname})...`);
      return await performOcrOnImage(file.buffer);
    }

    if (ext === "pdf") {
      try {
        const uint8Array = new Uint8Array(file.buffer);
        const loadingTask = pdfjsLib.getDocument({ data: uint8Array, useSystemFonts: true });
        const pdfDoc = await loadingTask.promise;
        const numPages = pdfDoc.numPages;
        const pageTexts = [];
        for (let i = 1; i <= numPages; i++) {
          const page = await pdfDoc.getPage(i);
          const content = await page.getTextContent();
          const pageText = content.items.map((item) => item.str).join(" ");
          pageTexts.push(pageText);
        }
        const digitalText = normalizeExtractedText(pageTexts.join("\n"));

        // If digital text is rich enough, return it
        if (digitalText && digitalText.length >= 40) {
          return digitalText;
        }

        // Fallback: scanned PDF, vector text outlines, or image-only PDF -> reuse parsed pdfDoc for OCR
        console.log(`[extractTextFromUpload] PDF contains insufficient digital text (${digitalText?.length || 0} chars). Falling back to OCR...`);
        const ocrText = await performOcrOnPdf(file.buffer, 8, pdfDoc);
        if (ocrText && ocrText.length >= 30) {
          return ocrText;
        }

        return digitalText || ocrText || "";
      } catch (err) {
        console.warn("[extractTextFromUpload] Standard PDF parse failed, trying OCR fallback:", err.message);
        try {
          return await performOcrOnPdf(file.buffer);
        } catch (ocrErr) {
          throw new Error("Could not parse or OCR PDF. " + (err.message || "The file may be encrypted or corrupted."));
        }
      }
    }

    try {
      const extracted = await wordExtractor.extract(file.buffer);
      return normalizeExtractedText(extracted.getBody());
    } catch (_) {
      throw new Error("Could not extract text from Word document.");
    }
  }

  async classifyQuery(queryString) {
    const trimmed = queryString.trim();
    const messages = [
      { role: "system", content: CLASSIFY_SYSTEM_PROMPT },
      { role: "user", content: `Legal query from Indian citizen:\n\n"${trimmed}"` },
    ];
    const result = await this.callGroqForJson(messages, 0.1);

    const VALID_CATEGORIES = new Set([
      "Criminal Law",
      "Family Law",
      "Property Law",
      "Labour Law",
      "Corporate Law",
      "Consumer Law",
      "Cyber Law",
      "Civil Law",
      "Other",
    ]);
    const VALID_URGENCIES = new Set(["high", "medium", "low"]);
    const VALID_CONFIDENCES = new Set(["High", "Medium", "Low"]);

    const category = VALID_CATEGORIES.has(result.category) ? result.category : "Other";
    const urgency = VALID_URGENCIES.has((result.urgency || "").toLowerCase())
      ? result.urgency.toLowerCase()
      : "low";
    const confidence = VALID_CONFIDENCES.has(result.confidence) ? result.confidence : "Medium";
    const lawyerMap = {
      "Criminal Law": "Criminal Lawyer",
      "Family Law": "Family Lawyer",
      "Property Law": "Property Lawyer",
      "Labour Law": "Labour Lawyer",
      "Corporate Law": "Corporate Lawyer",
      "Consumer Law": "Consumer Rights Lawyer",
      "Cyber Law": "Cyber Crime Expert",
      "Civil Law": "Civil Lawyer",
      Other: "General Lawyer",
    };
    const suggested_lawyer =
      result.suggested_lawyer && String(result.suggested_lawyer).length > 3
        ? result.suggested_lawyer
        : lawyerMap[category];
    const reasoning = String(result.reasoning || "").slice(0, 300);

    return {
      category,
      urgency,
      confidence,
      suggested_lawyer,
      reasoning,
    };
  }

  async analyzeDocumentRisk(documentText) {
    const boundedText = documentText.trim().slice(0, 18000);
    const messages = [
      { role: "system", content: DOCUMENT_AI_PROMPT },
      { role: "user", content: `Analyze this legal document:\n\n${boundedText}` },
    ];
    const result = await this.callGroqForJson(messages, 0.15);
    const VALID_RISK = { HIGH: "High", MEDIUM: "Medium", LOW: "Low" };
    const risk_level = VALID_RISK[String(result.risk_level || "").trim().toUpperCase()] || "Low";
    const summary = String(result.summary || "").trim();
    const advice = String(result.advice || "").trim();

    if (!summary || !advice) {
      throw new Error("AI analysis returned incomplete results.");
    }

    const risky_clauses = Array.isArray(result.risky_clauses)
      ? result.risky_clauses
          .map((c) => ({
            clause: String(c?.clause || "").trim(),
            reason: String(c?.reason || "").trim(),
          }))
          .filter((c) => c.clause && c.reason)
      : [];

    const obligations = Array.isArray(result.obligations)
      ? result.obligations.map((o) => String(o).trim()).filter(Boolean)
      : [];

    return {
      risk_level,
      summary,
      risky_clauses,
      obligations,
      advice,
    };
  }

  async chat(messages) {
    if (!ENVIRONMENT.GROQ_API_KEY) {
      throw new Error("GROQ_API_KEY is not set");
    }

    const MAX_HISTORY_TURNS = 20;
    const trimmedMessages = messages.slice(-MAX_HISTORY_TURNS);
    const fullMessages = [
      { role: "system", content: CHAT_SYSTEM_PROMPT },
      ...trimmedMessages,
    ];

    let reply = null;
    let lastError = null;

    for (const model of ENVIRONMENT.AI_MODELS) {
      try {
        const groqResponse = await fetch(ENVIRONMENT.GROQ_API_URL, {
          method: "POST",
          headers: {
            "Content-Type": "application/json",
            Authorization: `Bearer ${ENVIRONMENT.GROQ_API_KEY}`,
          },
          body: JSON.stringify({
            model,
            messages: fullMessages,
            temperature: 0.4,
            max_tokens: 350,
            stream: false,
          }),
          signal: AbortSignal.timeout(20000),
        });

        const rawText = await groqResponse.text();
        let payload;
        try {
          payload = JSON.parse(rawText);
        } catch (_) {
          throw new Error("Groq returned non-JSON response");
        }

        if (!groqResponse.ok) {
          const code = payload?.error?.code;
          if (code === "model_decommissioned") {
            lastError = new Error(`Model ${model} decommissioned`);
            continue;
          }
          throw new Error(payload?.error?.message || `Groq error: HTTP ${groqResponse.status}`);
        }

        reply = payload?.choices?.[0]?.message?.content?.trim();
        if (!reply) throw new Error("Groq returned an empty reply");

        break;
      } catch (modelErr) {
        lastError = modelErr;
        if (!modelErr.message.includes("decommissioned")) break;
      }
    }

    if (!reply) {
      throw lastError || new Error("All chat models failed");
    }

    return reply;
  }
}

module.exports = new LegalAiService();

