const express = require("express");
const authController = require("./auth.controller");
const { protect } = require("../../shared/middleware/auth.middleware");
const { createRateLimiter } = require("../../shared/middleware/rate-limit.middleware");
const validate = require("../../shared/middleware/validate.middleware");
const {
  validateRegister,
  validateLogin,
  validatePasswordChange,
} = require("./auth.validation");

const router = express.Router();
const authLimiter = createRateLimiter({
  windowMs: 15 * 60 * 1000,
  max: 30,
  message: "Too many authentication attempts. Please try again later.",
});

router.post("/register", authLimiter, validate(validateRegister), authController.register);
router.post("/login", authLimiter, validate(validateLogin), authController.login);
router.get("/me", protect, authController.getMe);
router.put("/profile", protect, authController.updateProfile);
router.put("/password", protect, validate(validatePasswordChange), authController.changePassword);

module.exports = router;

