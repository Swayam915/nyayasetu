const express = require("express");
const legalAiController = require("./legal-ai.controller");
const upload = require("../../shared/middleware/upload.middleware");
const validate = require("../../shared/middleware/validate.middleware");
const {
  validateClassify,
  validateDocumentAiAnalyze,
  validateChatMessages,
} = require("./legal-ai.validation");

const router = express.Router();

router.post("/classify", validate(validateClassify), legalAiController.classifyQuery);
router.post(
  "/analyze-document",
  upload.single("document"),
  legalAiController.extractDocumentText
);
router.post(
  "/ai-analyze",
  validate(validateDocumentAiAnalyze),
  legalAiController.analyzeDocumentRisk
);
router.post("/chat", validate(validateChatMessages), legalAiController.chat);

module.exports = router;

