const usersService = require("./users.service");

class UsersController {
  async getAllUsers(req, res, next) {
    try {
      const data = await usersService.getAllUsers(req.query);
      return res.json({
        success: true,
        ...data,
      });
    } catch (err) {
      next(err);
    }
  }

  async getUserById(req, res, next) {
    try {
      const result = await usersService.getUserById(req.params.id);
      return res.json({
        success: true,
        ...result,
      });
    } catch (err) {
      next(err);
    }
  }

  async updateUserRole(req, res, next) {
    try {
      const { role } = req.body;
      const user = await usersService.updateUserRole(req.user, req.params.id, role);
      return res.json({
        success: true,
        message: `Role updated to ${role}.`,
        user,
      });
    } catch (err) {
      next(err);
    }
  }

  async updateUserStatus(req, res, next) {
    try {
      const { isActive } = req.body;
      const user = await usersService.updateUserStatus(req.user, req.params.id, isActive);
      return res.json({
        success: true,
        message: `Account ${isActive ? "activated" : "deactivated"}.`,
        user,
      });
    } catch (err) {
      next(err);
    }
  }

  async deleteUser(req, res, next) {
    try {
      const deletedUser = await usersService.deleteUser(req.user, req.params.id);
      return res.json({
        success: true,
        message: `User "${deletedUser.name}" deleted successfully.`,
      });
    } catch (err) {
      next(err);
    }
  }

  async getLawyers(req, res, next) {
    try {
      const lawyers = await usersService.getLawyers(req.query);
      return res.json({
        success: true,
        lawyers,
      });
    } catch (err) {
      next(err);
    }
  }
}

module.exports = new UsersController();

