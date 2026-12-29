const queriesRepository = require("../queries/queries.repository");
const usersRepository = require("../users/users.repository");
const { generateRecommendations } = require("./recommendations.engine");

class AnalyticsService {
  async getAnalytics() {
    const [agg] = await queriesRepository.aggregate([
      {
        $facet: {
          categories: [
            { $group: { _id: { $ifNull: ["$detected_category", "Other"] }, count: { $sum: 1 } } },
            { $sort: { count: -1 } },
          ],
          urgencies: [
            { $group: { _id: { $ifNull: ["$urgency_level", "low"] }, count: { $sum: 1 } } },
          ],
          documents: [
            {
              $group: {
                _id: null,
                total: { $sum: 1 },
                withDoc: { $sum: { $cond: [{ $eq: ["$document_uploaded", true] }, 1, 0] } },
              },
            },
          ],
        },
      },
    ]);

    const categoryStats = (agg?.categories || []).map((c) => ({
      category: c._id || "Other",
      count: c.count,
    }));

    const urgencyStats = { high: 0, medium: 0, low: 0 };
    for (const u of agg?.urgencies || []) {
      if (urgencyStats[u._id] !== undefined) urgencyStats[u._id] = u.count;
    }

    const docTotals = agg?.documents?.[0] || { total: 0, withDoc: 0 };
    const total = docTotals.total || 0;
    const withDoc = docTotals.withDoc || 0;
    const withoutDoc = total - withDoc;
    const uploadPct = total > 0 ? Math.round((withDoc / total) * 100) : 0;

    return {
      categoryStats,
      urgencyStats,
      documentStats: { withDoc, withoutDoc, uploadPct },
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
    const [agg, clientAgg] = await Promise.all([
      queriesRepository.aggregate([
        {
          $facet: {
            counts: [
              {
                $group: {
                  _id: null,
                  total: { $sum: 1 },
                  pending: { $sum: { $cond: [{ $eq: ["$status", "pending"] }, 1, 0] } },
                  inProgress: { $sum: { $cond: [{ $eq: ["$status", "in_progress"] }, 1, 0] } },
                  resolved: { $sum: { $cond: [{ $eq: ["$status", "resolved"] }, 1, 0] } },
                  highUrgency: { $sum: { $cond: [{ $eq: ["$urgency_level", "high"] }, 1, 0] } },
                },
              },
            ],
            topCategories: [
              { $group: { _id: { $ifNull: ["$detected_category", "Other"] }, count: { $sum: 1 } } },
              { $sort: { count: -1 } },
              { $limit: 5 },
            ],
          },
        },
      ]),
      queriesRepository.distinct("user_id", {
        user_id: { $ne: null },
        $or: [{ lawyer_id: lawyerId }, { "responses.author_id": lawyerId }],
      }),
    ]);

    const c = agg?.[0]?.counts?.[0] || {};
    const topCategories = (agg?.[0]?.topCategories || []).map((cat) => ({
      category: cat._id || "Other",
      count: cat.count,
    }));

    return {
      totalCases: c.total || 0,
      pending: c.pending || 0,
      inProgress: c.inProgress || 0,
      resolved: c.resolved || 0,
      highUrgency: c.highUrgency || 0,
      totalClients: clientAgg.length,
      topCategories,
    };
  }
}

module.exports = new AnalyticsService();

