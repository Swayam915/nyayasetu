const canvas = require("@napi-rs/canvas");
// Polyfill global canvas classes for pdfjs-dist if not already set
if (!global.DOMMatrix) global.DOMMatrix = canvas.DOMMatrix;
if (!global.Path2D) global.Path2D = canvas.Path2D;
if (!global.ImageData) global.ImageData = canvas.ImageData;

const pdfjsLib = require("pdfjs-dist/legacy/build/pdf.js");
const Tesseract = require("tesseract.js");
const { normalizeExtractedText } = require("./text.util");

/**
 * Runs OCR on a single image buffer (PNG, JPEG, WebP, etc.).
 * @param {Buffer} imageBuffer 
 * @returns {Promise<string>}
 */
async function performOcrOnImage(imageBuffer) {
  try {
    const { data } = await Tesseract.recognize(imageBuffer, "eng");
    return normalizeExtractedText(data?.text || "");
  } catch (err) {
    console.error("[OCR] Failed to OCR image:", err.message);
    throw new Error(`OCR processing failed: ${err.message}`);
  }
}

/**
 * Renders pages of a PDF to canvas images and runs OCR on them.
 * Used as a fallback for scanned PDFs, image-based PDFs, or PDFs with vector outlines.
 * @param {Buffer} pdfBuffer 
 * @param {number} maxPages Maximum pages to OCR (default: 8 to balance depth & speed)
 * @returns {Promise<string>}
 */
async function performOcrOnPdf(pdfBuffer, maxPages = 8, existingPdfDoc = null) {
  let worker = null;
  try {
    const pdfDoc =
      existingPdfDoc ||
      (await pdfjsLib.getDocument({
        data: new Uint8Array(pdfBuffer),
        useSystemFonts: true,
      }).promise);
    const totalPages = pdfDoc.numPages;
    const pagesToScan = Math.min(totalPages, maxPages);

    worker = await Tesseract.createWorker("eng");

    const pageTexts = [];
    for (let i = 1; i <= pagesToScan; i++) {
      const page = await pdfDoc.getPage(i);
      const viewport = page.getViewport({ scale: 1.25 });
      const pageCanvas = canvas.createCanvas(viewport.width, viewport.height);
      const ctx = pageCanvas.getContext("2d");

      await page.render({ canvasContext: ctx, viewport }).promise;
      const pngBuffer = pageCanvas.toBuffer("image/png");

      const { data } = await worker.recognize(pngBuffer);
      if (data?.text?.trim()) {
        pageTexts.push(data.text.trim());
      }
    }

    return normalizeExtractedText(pageTexts.join("\n\n"));
  } catch (err) {
    console.error("[OCR] Failed to OCR PDF:", err.message);
    throw new Error(`PDF OCR processing failed: ${err.message}`);
  } finally {
    if (worker) {
      await worker.terminate().catch(() => {});
    }
  }
}

module.exports = {
  performOcrOnImage,
  performOcrOnPdf,
};
