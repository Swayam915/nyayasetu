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
app.use(cors({ origin: "*" }));
app.use(express.json());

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

