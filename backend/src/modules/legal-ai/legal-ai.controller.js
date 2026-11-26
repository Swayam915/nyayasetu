const legalAiService = require("./legal-ai.service");
const multer = require("multer");

class LegalAiController {
  async classifyQuery(req, res, next) {
    try {
      const { query } = req.body || {};
      const result = await legalAiService.classifyQuery(query);
      return res.status(200).json({
        success: true,
        ...result,
      });
    } catch (err) {
      console.error("[Classify] Error:", err.message);
      const isMissingKey = err.message && err.message.includes("GROQ_API_KEY");
      return res.status(isMissingKey ? 501 : 503).json({
        success: false,
        message: isMissingKey
          ? "AI Classification unavailable: GROQ_API_KEY is missing in backend .env"
          : "Classification service temporarily unavailable.",
      });
    }
  }

  async extractDocumentText(req, res, next) {
    try {
      if (!req.file) {
        return res.status(400).json({
          success: false,
          message: "No file uploaded. Use field name 'document'.",
        });
      }
      const text = await legalAiService.extractTextFromUpload(req.file);
      if (!text || text.length < 30) {
        return res.status(422).json({
          success: false,
          message: "Not enough readable text found in this file.",
        });
      }
      return res.status(200).json({
        success: true,
        fileName: req.file.originalname,
        charCount: text.length,
        text,
      });
    } catch (err) {
      if (err instanceof multer.MulterError && err.code === "LIMIT_FILE_SIZE") {
        return res.status(413).json({
          success: false,
          message: "File too large. Maximum size is 10 MB.",
        });
      }
      return res.status(400).json({
        success: false,
        message: err.message,
      });
    }
  }

  async analyzeDocumentRisk(req, res, next) {
    try {
      const { text } = req.body || {};
      const result = await legalAiService.analyzeDocumentRisk(text);
      return res.status(200).json({
        success: true,
        ...result,
      });
    } catch (err) {
      console.error("[DocAI] Error:", err.message);
      const isMissingKey = err.message && err.message.includes("GROQ_API_KEY");
      return res.status(isMissingKey ? 501 : 503).json({
        success: false,
        message: isMissingKey
          ? "AI Analysis unavailable: GROQ_API_KEY is missing in backend .env"
          : "AI analysis service temporarily unavailable.",
      });
    }
  }

  async chat(req, res, next) {
    try {
      const { messages } = req.body || {};
      const reply = await legalAiService.chat(messages);
      return res.status(200).json({
        success: true,
        reply,
      });
    } catch (err) {
      console.error("[Chat] Error:", err.message);
      if (err.message && err.message.includes("GROQ_API_KEY")) {
        return res.status(500).json({
          success: false,
          message: "AI service is not configured. Please contact support.",
        });
      }
      return res.status(503).json({
        success: false,
        message: "NyayaBot is temporarily unavailable. Please try again in a moment.",
      });
    }
  }
}

module.exports = new LegalAiController();

