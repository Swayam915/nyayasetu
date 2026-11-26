const multer = require("multer");
const ENVIRONMENT = require("../config/environment");

const upload = multer({
  storage: multer.memoryStorage(),
  limits: { fileSize: ENVIRONMENT.MAX_UPLOAD_SIZE_BYTES },
});

module.exports = upload;

