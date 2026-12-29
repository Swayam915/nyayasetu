const multer = require("multer");

function notFoundHandler(req, res) {
  res.status(404).json({ success: false, message: "Route not found." });
}

function globalErrorHandler(err, req, res, next) {
  console.error("Unhandled error:", err.message);

  if (err instanceof multer.MulterError && err.code === "LIMIT_FILE_SIZE") {
    return res.status(413).json({
      success: false,
      message: "File too large. Maximum size is 10 MB.",
    });
  }

  if (err.name === "CastError") {
    return res.status(400).json({
      success: false,
      message: "Invalid resource ID format.",
    });
  }

  if (err.name === "ValidationError") {
    const message = Object.values(err.errors || {}).map((e) => e.message).join(", ");
    return res.status(400).json({ success: false, message: message || "Validation error" });
  }

  if (err.code === 11000) {
    return res.status(409).json({
      success: false,
      message: "Duplicate key error. An account or record with this value already exists.",
    });
  }

  const statusCode = err.statusCode || 500;
  const isProduction = process.env.NODE_ENV === "production";
  const message =
    statusCode >= 500 && isProduction
      ? "Internal server error."
      : err.message || "Internal server error.";

  res.status(statusCode).json({
    success: false,
    message,
    ...(err.hint ? { hint: err.hint } : {}),
  });
}

module.exports = {
  notFoundHandler,
  globalErrorHandler,
};

