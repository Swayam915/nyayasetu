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

  async find(filter = {}, sort = { createdAt: -1 }, userSelect = "name email", lawyerSelect = "name email specialization") {
    let q = Query.find(filter).sort(sort);
    if (userSelect) {
      q = q.populate("user_id", userSelect);
    }
    if (lawyerSelect) {
      q = q.populate("lawyer_id", lawyerSelect);
    }
    return q;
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

