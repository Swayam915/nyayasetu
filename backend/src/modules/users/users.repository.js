const User = require("./users.model");

class UsersRepository {
  async findById(id, selectFields = "") {
    let query = User.findById(id);
    if (selectFields) {
      query = query.select(selectFields);
    }
    return query;
  }

  async findByEmail(email) {
    return User.findOne({ email: email.toLowerCase().trim() });
  }

  async findByEmailWithPassword(email) {
    return User.findOne({ email: email.toLowerCase().trim() }).select("+password");
  }

  async createUser(userData) {
    return User.create(userData);
  }

  async updateById(id, updates, options = { new: true, runValidators: true }) {
    return User.findByIdAndUpdate(id, updates, options);
  }

  async deleteById(id) {
    return User.findByIdAndDelete(id);
  }

  async findUsers(filter = {}, skip = 0, limit = 20, sort = { createdAt: -1 }) {
    return User.find(filter).select("-password").sort(sort).skip(skip).limit(limit).lean();
  }

  async countUsers(filter = {}) {
    return User.countDocuments(filter);
  }

  async findLawyers(filter = {}, sort = { experience: -1, name: 1 }) {
    return User.find(
      { ...filter, role: "lawyer", isActive: true },
      "name email specialization barCouncilId experience createdAt"
    )
      .sort(sort)
      .lean();
  }
}

module.exports = new UsersRepository();

