function validateCreateQuery(req) {
  const { query_id, user_input } = req.body || {};
  if (!query_id || !user_input) {
    return "query_id and user_input are required.";
  }
  if (typeof user_input !== "string" || user_input.trim().length < 10) {
    return "user_input must be at least 10 characters.";
  }
  return null;
}

function validateUpdateQuery(req) {
  const validStatuses = [
    "pending",
    "in_progress",
    "resolved",
    "submitted",
    "analyzed",
    "completed",
  ];
  const { status, document_uploaded } = req.body || {};

  if (status === undefined && document_uploaded === undefined) {
    return "No valid fields to update.";
  }

  if (status !== undefined && !validStatuses.includes(status)) {
    return `Invalid status. Must be one of: ${validStatuses.join(", ")}`;
  }

  return null;
}

function validateAddResponse(req) {
  const { message } = req.body || {};
  if (!message || !message.trim()) {
    return "Response message cannot be empty.";
  }
  return null;
}

function validateAdminStatus(req) {
  const { status } = req.body || {};
  const validStatuses = [
    "pending",
    "in_progress",
    "resolved",
    "submitted",
    "analyzed",
    "completed",
  ];
  if (!status || !validStatuses.includes(status)) {
    return `Invalid status. Must be one of: ${validStatuses.join(", ")}`;
  }
  return null;
}

function validateLawyerStatus(req) {
  const { status } = req.body || {};
  const validStatuses = ["pending", "in_progress", "resolved"];
  if (!status || !validStatuses.includes(status)) {
    return `Invalid status. Lawyers can set: ${validStatuses.join(", ")}`;
  }
  return null;
}

module.exports = {
  validateCreateQuery,
  validateUpdateQuery,
  validateAddResponse,
  validateAdminStatus,
  validateLawyerStatus,
};

