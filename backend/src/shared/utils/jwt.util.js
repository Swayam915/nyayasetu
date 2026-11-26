const jwt = require("jsonwebtoken");
const ENVIRONMENT = require("../config/environment");

function signToken(userId, expiresIn = ENVIRONMENT.JWT_EXPIRES_IN) {
  return jwt.sign({ id: userId }, ENVIRONMENT.JWT_SECRET, {
    expiresIn,
  });
}

function verifyToken(token) {
  return jwt.verify(token, ENVIRONMENT.JWT_SECRET);
}

module.exports = {
  signToken,
  verifyToken,
};

