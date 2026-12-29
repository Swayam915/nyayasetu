const usersRepository = require("./users.repository");
const queriesRepository = require("../queries/queries.repository");
const {
  BadRequestError,
  NotFoundError,
} = require("../../shared/errors/app-error");

class UsersService {
  async getAllUsers(queryParams = {}) {
    const page = Math.max(1, parseInt(queryParams.page, 10) || 1);
    const limit = Math.min(100, parseInt(queryParams.limit, 10) || 20);
    const skip = (page - 1) * limit;
    const filter = {};

    if (queryParams.role && ["user", "lawyer", "admin"].includes(queryParams.role)) {
      filter.role = queryParams.role;
    }
    if (queryParams.active !== undefined) {
      filter.isActive = queryParams.active === "true";
    }
    if (queryParams.search) {
      const sanitized = String(queryParams.search)
        .slice(0, 100)
        .replace(/[.*+?^${}()|[\]\\]/g, "\\$&");
      const re = new RegExp(sanitized, "i");
      filter.$or = [{ name: re }, { email: re }];
    }

    const [users, total] = await Promise.all([
      usersRepository.findUsers(filter, skip, limit),
      usersRepository.countUsers(filter),
    ]);

    return {
      users,
      pagination: {
        page,
        limit,
        total,
        pages: Math.ceil(total / limit),
      },
    };
  }

  async getUserById(id) {
    const user = await usersRepository.findById(id);
    if (!user) {
      throw new NotFoundError("User not found.");
    }

    let assignedCases = 0;
    if (user.role === "lawyer") {
      assignedCases = await queriesRepository.count({ lawyer_id: user._id });
    }

    return { user, assignedCases };
  }

  async updateUserRole(adminUser, targetUserId, role) {
    if (!["user", "lawyer", "admin"].includes(role)) {
      throw new BadRequestError("Invalid role. Use: user, lawyer, or admin.");
    }

    if (targetUserId === adminUser._id.toString() && role !== "admin") {
      throw new BadRequestError("You cannot change your own admin role.");
    }

    const user = await usersRepository.updateById(
      targetUserId,
      { $set: { role } },
      { new: true }
    );

    if (!user) {
      throw new NotFoundError("User not found.");
    }

    if (role !== "lawyer") {
      await queriesRepository.unassignLawyerCases(targetUserId);
    }

    return user;
  }

  async updateUserStatus(adminUser, targetUserId, isActive) {
    if (typeof isActive !== "boolean") {
      throw new BadRequestError("isActive must be true or false.");
    }

    if (targetUserId === adminUser._id.toString() && !isActive) {
      throw new BadRequestError("You cannot deactivate your own account.");
    }

    const user = await usersRepository.updateById(
      targetUserId,
      { $set: { isActive } },
      { new: true }
    );

    if (!user) {
      throw new NotFoundError("User not found.");
    }

    return user;
  }

  async deleteUser(adminUser, targetUserId) {
    if (targetUserId === adminUser._id.toString()) {
      throw new BadRequestError("You cannot delete your own account.");
    }

    const user = await usersRepository.findById(targetUserId);
    if (!user) {
      throw new NotFoundError("User not found.");
    }

    if (user.role === "lawyer") {
      await queriesRepository.unassignLawyerCases(targetUserId, "pending");
    }

    await usersRepository.deleteById(targetUserId);
    return user;
  }

  async getLawyers(queryParams = {}) {
    const { specialization, minExperience } = queryParams;
    const filter = {};

    if (specialization) {
      filter.specialization = specialization;
    }

    if (minExperience) {
      filter.experience = { $gte: parseInt(minExperience, 10) || 0 };
    }

    return usersRepository.findLawyers(filter);
  }
}

module.exports = new UsersService();

