const express = require("express");
const analyticsController = require("./analytics.controller");
const { protect, requireRole } = require("../../shared/middleware/auth.middleware");

const router = express.Router();

router.get("/analytics", analyticsController.getAnalytics);
router.get("/recommendations", analyticsController.getRecommendations);

router.get(
  "/admin/stats",
  protect,
  requireRole("admin"),
  analyticsController.getAdminStats
);

router.get(
  "/lawyer/stats",
  protect,
  requireRole("lawyer", "admin"),
  analyticsController.getLawyerStats
);

module.exports = router;

