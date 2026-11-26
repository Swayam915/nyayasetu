const express = require("express");
const authController = require("./auth.controller");
const { protect } = require("../../shared/middleware/auth.middleware");
const validate = require("../../shared/middleware/validate.middleware");
const {
  validateRegister,
  validateLogin,
  validatePasswordChange,
} = require("./auth.validation");

const router = express.Router();

router.post("/register", validate(validateRegister), authController.register);
router.post("/login", validate(validateLogin), authController.login);
router.get("/me", protect, authController.getMe);
router.put("/profile", protect, authController.updateProfile);
router.put("/password", protect, validate(validatePasswordChange), authController.changePassword);

module.exports = router;

