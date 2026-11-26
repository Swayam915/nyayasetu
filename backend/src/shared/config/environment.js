require("dotenv").config();

const ENVIRONMENT = {
  PORT: process.env.PORT || 5050,
  MONGO_URI: process.env.MONGO_URI || "mongodb://localhost:27017/nyayasetu",
  JWT_SECRET: process.env.JWT_SECRET || "replace_this_with_a_very_long_random_secret_string",
  JWT_EXPIRES_IN: process.env.JWT_EXPIRES_IN || "7d",
  GROQ_API_KEY: process.env.GROQ_API_KEY || "",
  GROQ_API_URL: "https://api.groq.com/openai/v1/chat/completions",
  AI_MODELS: ["openai/gpt-oss-120b", "openai/gpt-oss-20b", "qwen/qwen3.8-27b"],
  MAX_UPLOAD_SIZE_BYTES: 10 * 1024 * 1024, // 10 MB
  ALLOWED_EXTENSIONS: new Set(["txt", "pdf", "doc", "docx", "png", "jpg", "jpeg", "webp"]),
};

module.exports = ENVIRONMENT;

