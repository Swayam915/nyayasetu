const express = require("express");
const usersController = require("./users.controller");
const authController = require("../auth/auth.controller");
const { protect, requireRole } = require("../../shared/middleware/auth.middleware");
const validate = require("../../shared/middleware/validate.middleware");
const {
  validateRoleUpdate,
  validateStatusUpdate,
} = require("./users.validation");

const router = express.Router();

// Public route to list lawyers
router.get("/lawyers", usersController.getLawyers);

// Lawyer own profile route (/api/lawyer/profile)
router.get(
  "/lawyer/profile",
  protect,
  requireRole("lawyer", "admin"),
  authController.getMe
);

// Admin-only user management routes
router.get(
  "/admin/users",
  protect,
  requireRole("admin"),
  usersController.getAllUsers
);

router.get(
  "/admin/users/:id",
  protect,
  requireRole("admin"),
  usersController.getUserById
);

router.put(
  "/admin/users/:id/role",
  protect,
  requireRole("admin"),
  validate(validateRoleUpdate),
  usersController.updateUserRole
);

router.put(
  "/admin/users/:id/status",
  protect,
  requireRole("admin"),
  validate(validateStatusUpdate),
  usersController.updateUserStatus
);

router.delete(
  "/admin/users/:id",
  protect,
  requireRole("admin"),
  usersController.deleteUser
);

module.exports = router;
