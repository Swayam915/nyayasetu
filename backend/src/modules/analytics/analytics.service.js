const queriesRepository = require("../queries/queries.repository");
const usersRepository = require("../users/users.repository");
const { generateRecommendations } = require("./recommendations.engine");

class AnalyticsService {
  async getAnalytics() {
    const queries = await queriesRepository.find(
      {},
      { createdAt: -1 },
      "",
      ""
    );

    const total = queries.length;

    const catMap = {};
    for (const q of queries) {
      const cat = q.detected_category || "Other";
      catMap[cat] = (catMap[cat] || 0) + 1;
    }
    const categoryStats = Object.entries(catMap)
      .sort((a, b) => b[1] - a[1])
      .map(([category, count]) => ({ category, count }));

    const urgencyStats = { high: 0, medium: 0, low: 0 };
    for (const q of queries) {
      const u = q.urgency_level || "low";
      if (urgencyStats[u] !== undefined) urgencyStats[u]++;
    }

    const withDoc = queries.filter((q) => q.document_uploaded).length;
    const withoutDoc = total - withDoc;
    const uploadPct = total > 0 ? Math.round((withDoc / total) * 100) : 0;
    const documentStats = { withDoc, withoutDoc, uploadPct };

    return {
      categoryStats,
      urgencyStats,
      documentStats,
    };
  }

  async getRecommendations() {
    const queries = await queriesRepository.find(
      {},
      { createdAt: -1 },
      "",
      ""
    );
    return generateRecommendations(queries);
  }

  async getAdminStats() {
    const since7d = new Date(Date.now() - 7 * 24 * 60 * 60 * 1000);

    const [
      userCount,
      lawyerCount,
      adminCount,
      totalQueries,
      pendingQueries,
      inProgressQueries,
      resolvedQueries,
      highUrgency,
      unassignedQueries,
      newUsers,
      newQueries,
    ] = await Promise.all([
      usersRepository.countUsers({ role: "user", isActive: true }),
      usersRepository.countUsers({ role: "lawyer", isActive: true }),
      usersRepository.countUsers({ role: "admin", isActive: true }),
      queriesRepository.count(),
      queriesRepository.count({ status: "pending" }),
      queriesRepository.count({ status: "in_progress" }),
      queriesRepository.count({ status: "resolved" }),
      queriesRepository.count({ urgency_level: "high" }),
      queriesRepository.count({ lawyer_id: null }),
      usersRepository.countUsers({ createdAt: { $gte: since7d } }),
      queriesRepository.count({ createdAt: { $gte: since7d } }),
    ]);

    const catAgg = await queriesRepository.aggregate([
      { $group: { _id: "$detected_category", count: { $sum: 1 } } },
      { $sort: { count: -1 } },
      { $limit: 8 },
    ]);

    return {
      users: {
        total: userCount + lawyerCount + adminCount,
        users: userCount,
        lawyers: lawyerCount,
        admins: adminCount,
      },
      queries: {
        total: totalQueries,
        pending: pendingQueries,
        inProgress: inProgressQueries,
        resolved: resolvedQueries,
        highUrgency,
        unassigned: unassignedQueries,
        newLast7d: newQueries,
      },
      newUsersLast7d: newUsers,
      topCategories: catAgg.map((c) => ({ category: c._id || "Other", count: c.count })),
    };
  }

  async getLawyerStats(lawyerId) {
    const [total, pending, inProgress, resolved, highUrgency] = await Promise.all([
      queriesRepository.count({ lawyer_id: lawyerId }),
      queriesRepository.count({ lawyer_id: lawyerId, status: "pending" }),
      queriesRepository.count({ lawyer_id: lawyerId, status: "in_progress" }),
      queriesRepository.count({ lawyer_id: lawyerId, status: "resolved" }),
      queriesRepository.count({ lawyer_id: lawyerId, urgency_level: "high" }),
    ]);

    const clientAgg = await queriesRepository.distinct("user_id", {
      lawyer_id: lawyerId,
      user_id: { $ne: null },
    });

    const catAgg = await queriesRepository.aggregate([
      { $match: { lawyer_id: lawyerId } },
      { $group: { _id: "$detected_category", count: { $sum: 1 } } },
      { $sort: { count: -1 } },
      { $limit: 5 },
    ]);

    return {
      totalCases: total,
      pending,
      inProgress,
      resolved,
      highUrgency,
      totalClients: clientAgg.length,
      topCategories: catAgg.map((c) => ({ category: c._id || "Other", count: c.count })),
    };
  }
}

module.exports = new AnalyticsService();

