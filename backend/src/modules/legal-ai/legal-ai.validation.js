const MAX_MESSAGE_LENGTH = 3000;

function validateClassify(req) {
  const { query } = req.body || {};
  if (!query || typeof query !== "string") {
    return "A 'query' string is required.";
  }
  const trimmed = query.trim();
  if (trimmed.length < 10) {
    return "Query is too short (minimum 10 characters).";
  }
  return null;
}

function validateDocumentAiAnalyze(req) {
  const { text } = req.body || {};
  if (!text || typeof text !== "string" || text.trim().length < 30) {
    return "Valid 'text' field (min 30 chars) required.";
  }
  return null;
}

function validateChatMessages(req) {
  const { messages } = req.body || {};
  if (!Array.isArray(messages) || messages.length === 0) {
    return "messages must be a non-empty array";
  }

  for (const msg of messages) {
    if (!msg || typeof msg !== "object") return "Each message must be an object";
    if (!["user", "assistant"].includes(msg.role)) return `Invalid role: ${msg.role}`;
    if (typeof msg.content !== "string" || !msg.content.trim()) {
      return "Each message must have a non-empty string content";
    }
    if (msg.content.length > MAX_MESSAGE_LENGTH) {
      return `Message too long — max ${MAX_MESSAGE_LENGTH} characters`;
    }
  }

  if (messages[messages.length - 1].role !== "user") {
    return "Last message must be from the user";
  }

  return null;
}

module.exports = {
  validateClassify,
  validateDocumentAiAnalyze,
  validateChatMessages,
};

