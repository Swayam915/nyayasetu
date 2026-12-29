const jwt = require("jsonwebtoken");
const ENVIRONMENT = require("../config/environment");

function signToken(userId, tokenVersion = 0, expiresIn = ENVIRONMENT.JWT_EXPIRES_IN) {
  return jwt.sign({ id: userId, v: tokenVersion }, ENVIRONMENT.JWT_SECRET, {
    expiresIn,
    algorithm: "HS256",
  });
}

function verifyToken(token) {
  return jwt.verify(token, ENVIRONMENT.JWT_SECRET, {
    algorithms: ["HS256"],
  });
}

module.exports = {
  signToken,
  verifyToken,
};

