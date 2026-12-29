const express = require("express");
const queriesController = require("./queries.controller");
const { protect, requireRole } = require("../../shared/middleware/auth.middleware");
const validate = require("../../shared/middleware/validate.middleware");
const {
  validateCreateQuery,
  validateUpdateQuery,
  validateAddResponse,
  validateAdminStatus,
  validateLawyerStatus,
} = require("./queries.validation");

const router = express.Router();

// ── Core query endpoints (/api) ───────────────────────────────────────────────
router.post(
  "/query",
  validate(validateCreateQuery),
  queriesController.createQuery
);

router.get("/queries", queriesController.getQueries);
router.get("/queries/:id", protect, queriesController.getQueryById);

router.put(
  "/query/:id",
  protect,
  validate(validateUpdateQuery),
  queriesController.updateQuery
);

router.post(
  "/queries/:id/respond",
  protect,
  requireRole("lawyer", "admin"),
  validate(validateAddResponse),
  queriesController.addResponse
);

// ── Admin case management endpoints (/api/admin) ──────────────────────────────
router.get(
  "/admin/queries",
  protect,
  requireRole("admin"),
  queriesController.getAdminQueries
);

router.put(
  "/admin/queries/:id/assign",
  protect,
  requireRole("admin"),
  queriesController.assignQuery
);

router.put(
  "/admin/queries/:id/status",
  protect,
  requireRole("admin"),
  validate(validateAdminStatus),
  queriesController.updateAdminQueryStatus
);

// ── Lawyer portal case endpoints (/api/lawyer) ────────────────────────────────
router.get(
  "/lawyer/cases",
  protect,
  requireRole("lawyer", "admin"),
  queriesController.getLawyerCases
);

router.get(
  "/lawyer/cases/:id",
  protect,
  requireRole("lawyer", "admin"),
  queriesController.getLawyerCaseById
);

router.put(
  "/lawyer/cases/:id/reject",
  protect,
  requireRole("lawyer", "admin"),
  queriesController.rejectLawyerCase
);

router.put(
  "/lawyer/cases/:id/status",
  protect,
  requireRole("lawyer", "admin"),
  validate(validateLawyerStatus),
  queriesController.updateLawyerCaseStatus
);

router.post(
  "/lawyer/cases/:id/respond",
  protect,
  requireRole("lawyer", "admin"),
  validate(validateAddResponse),
  queriesController.addResponse
);

router.get(
  "/lawyer/clients",
  protect,
  requireRole("lawyer", "admin"),
  queriesController.getLawyerClients
);

module.exports = router;

