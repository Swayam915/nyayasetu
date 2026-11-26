function validateRoleUpdate(req) {
  const { role } = req.body;
  if (!role || !["user", "lawyer", "admin"].includes(role)) {
    return "Invalid role. Use: user, lawyer, or admin.";
  }
  return null;
}

function validateStatusUpdate(req) {
  const { isActive } = req.body;
  if (typeof isActive !== "boolean") {
    return "isActive must be true or false.";
  }
  return null;
}

module.exports = {
  validateRoleUpdate,
  validateStatusUpdate,
};

