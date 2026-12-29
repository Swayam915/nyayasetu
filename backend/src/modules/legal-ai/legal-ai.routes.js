const express = require("express");
const legalAiController = require("./legal-ai.controller");
const upload = require("../../shared/middleware/upload.middleware");
const { createRateLimiter } = require("../../shared/middleware/rate-limit.middleware");
const validate = require("../../shared/middleware/validate.middleware");
const {
  validateClassify,
  validateDocumentAiAnalyze,
  validateChatMessages,
} = require("./legal-ai.validation");

const router = express.Router();
const aiLimiter = createRateLimiter({
  windowMs: 15 * 60 * 1000,
  max: 40,
  message: "Too many AI requests. Please wait a few minutes and try again.",
});

router.post("/classify", aiLimiter, validate(validateClassify), legalAiController.classifyQuery);
router.post(
  "/analyze-document",
  aiLimiter,
  upload.single("document"),
  legalAiController.extractDocumentText
);
router.post(
  "/ai-analyze",
  aiLimiter,
  validate(validateDocumentAiAnalyze),
  legalAiController.analyzeDocumentRisk
);
router.post("/chat", aiLimiter, validate(validateChatMessages), legalAiController.chat);

module.exports = router;

