const analyticsService = require("./analytics.service");

class AnalyticsController {
  async getAnalytics(req, res, next) {
    try {
      const analytics = await analyticsService.getAnalytics();
      return res.status(200).json({
        success: true,
        analytics,
      });
    } catch (err) {
      console.error("Analytics error:", err.message);
      return res.status(500).json({
        success: false,
        message: "Could not compute analytics",
      });
    }
  }

  async getRecommendations(req, res, next) {
    try {
      const recommendations = await analyticsService.getRecommendations();
      return res.status(200).json({
        success: true,
        recommendations,
      });
    } catch (err) {
      console.error("Recommendations error:", err.message);
      return res.status(500).json({
        success: false,
        message: "Could not generate recommendations",
      });
    }
  }

  async getAdminStats(req, res, next) {
    try {
      const stats = await analyticsService.getAdminStats();
      return res.json({
        success: true,
        stats,
      });
    } catch (err) {
      console.error("admin/stats error:", err.message);
      return res.status(500).json({
        success: false,
        message: "Could not fetch stats.",
      });
    }
  }

  async getLawyerStats(req, res, next) {
    try {
      const stats = await analyticsService.getLawyerStats(req.user._id);
      return res.json({
        success: true,
        stats,
      });
    } catch (err) {
      console.error("lawyer/stats error:", err.message);
      return res.status(500).json({
        success: false,
        message: "Could not fetch stats.",
      });
    }
  }
}

module.exports = new AnalyticsController();

