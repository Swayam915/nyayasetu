function validateRegister(req) {
  const { name, email, password } = req.body || {};
  if (!name || !email || !password) {
    return "Name, email, and password are required.";
  }
  if (password.length < 6) {
    return "Password must be at least 6 characters.";
  }
  return null;
}

function validateLogin(req) {
  const { email, password, role } = req.body || {};
  if (!email || !password) {
    return "Email and password are required.";
  }
  if (!role || !["user", "lawyer", "admin"].includes(role)) {
    return "Please select a valid role (user, lawyer, or admin).";
  }
  return null;
}

function validatePasswordChange(req) {
  const { currentPassword, newPassword } = req.body || {};
  if (!currentPassword || !newPassword) {
    return "Current password and new password are required.";
  }
  if (newPassword.length < 6) {
    return "New password must be at least 6 characters.";
  }
  return null;
}

module.exports = {
  validateRegister,
  validateLogin,
  validatePasswordChange,
};

