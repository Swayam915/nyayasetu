const Query = require("./queries.model");

class QueriesRepository {
  async create(data) {
    return Query.create(data);
  }

  async findByQueryId(queryId) {
    return Query.findOne({ query_id: queryId });
  }

  async findById(id) {
    return Query.findById(id);
  }

  async findByIdWithRelations(
    id,
    userSelect = "name email phone",
    lawyerSelect = "name email specialization barCouncilId experience phone"
  ) {
    return Query.findById(id)
      .populate("user_id", userSelect)
      .populate("lawyer_id", lawyerSelect);
  }

  async find(
    filter = {},
    sort = { createdAt: -1 },
    userSelect = "name email",
    lawyerSelect = "name email specialization",
    limit = 0
  ) {
    let q = Query.find(filter).sort(sort);
    if (limit > 0) {
      q = q.limit(limit);
    }
    if (userSelect) {
      q = q.populate("user_id", userSelect);
    }
    if (lawyerSelect) {
      q = q.populate("lawyer_id", lawyerSelect);
    }
    return q.lean();
  }

  async addLawyerResponseAtomic(queryId, lawyerId, responseEntry) {
    return Query.findOneAndUpdate(
      {
        _id: queryId,
        $or: [
          { advising_lawyers: lawyerId },
          { "advising_lawyers.1": { $exists: false } },
        ],
      },
      [
        {
          $set: {
            advising_lawyers: {
              $cond: [
                { $in: [lawyerId, { $ifNull: ["$advising_lawyers", []] }] },
                { $ifNull: ["$advising_lawyers", []] },
                { $concatArrays: [{ $ifNull: ["$advising_lawyers", []] }, [lawyerId]] },
              ],
            },
            responses: { $concatArrays: [{ $ifNull: ["$responses", []] }, [responseEntry]] },
            status: {
              $cond: [{ $eq: ["$status", "pending"] }, "in_progress", "$status"],
            },
          },
        },
      ],
      { new: true }
    );
  }

  async updateByQueryId(queryId, updates) {
    return Query.findOneAndUpdate(
      { query_id: queryId },
      { $set: updates },
      { new: true }
    );
  }

  async updateById(id, updates, options = { new: true }) {
    return Query.findByIdAndUpdate(id, updates, options);
  }

  async unassignLawyerCases(lawyerId, statusToSet = null) {
    const update = { lawyer_id: null };
    if (statusToSet) {
      update.status = statusToSet;
    }
    return Query.updateMany({ lawyer_id: lawyerId }, { $set: update });
  }

  async count(filter = {}) {
    return Query.countDocuments(filter);
  }

  async distinct(field, filter = {}) {
    return Query.distinct(field, filter);
  }

  async aggregate(pipeline) {
    return Query.aggregate(pipeline);
  }
}

module.exports = new QueriesRepository();

