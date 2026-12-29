const express = require("express");
const cors = require("cors");

const authRoutes = require("./modules/auth/auth.routes");
const usersRoutes = require("./modules/users/users.routes");
const queriesRoutes = require("./modules/queries/queries.routes");
const legalAiRoutes = require("./modules/legal-ai/legal-ai.routes");
const analyticsRoutes = require("./modules/analytics/analytics.routes");

const {
  notFoundHandler,
  globalErrorHandler,
} = require("./shared/middleware/error.middleware");

const app = express();

// ── Global Middleware ────────────────────────────────────────────────────────
app.disable("x-powered-by");
app.use((req, res, next) => {
  res.setHeader("X-Content-Type-Options", "nosniff");
  res.setHeader("X-Frame-Options", "DENY");
  res.setHeader("Referrer-Policy", "strict-origin-when-cross-origin");
  next();
});
app.use(cors({ origin: process.env.CORS_ORIGIN || "*" }));
app.use(express.json({ limit: "1mb" }));

// ── Health Check ─────────────────────────────────────────────────────────────
app.get("/health", (req, res) => {
  res.json({ status: "ok", message: "NyayaSetu backend is running ✅" });
});

// ── Module Routes ────────────────────────────────────────────────────────────
app.use("/api/auth", authRoutes);
app.use("/api", usersRoutes);
app.use("/api", queriesRoutes);
app.use("/api", legalAiRoutes);
app.use("/api", analyticsRoutes);

// ── 404 & Centralized Error Handling ─────────────────────────────────────────
app.use(notFoundHandler);
app.use(globalErrorHandler);

module.exports = app;

