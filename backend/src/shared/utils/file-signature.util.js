const { BadRequestError } = require("../errors/app-error");

/**
 * Verifies file magic bytes against the claimed extension so renamed
 * executables or invalid binaries are rejected before parsing/OCR.
 * @param {string} ext Lowercase file extension without dot
 * @param {Buffer} buffer Uploaded file buffer
 */
function verifyFileMagicBytes(ext, buffer) {
  if (!Buffer.isBuffer(buffer) || buffer.length === 0) {
    throw new BadRequestError("Uploaded file is empty.");
  }

  switch (ext) {
    case "pdf": {
      if (buffer.slice(0, 5).toString("ascii") !== "%PDF-") {
        throw new BadRequestError("Invalid PDF file signature.");
      }
      break;
    }
    case "png": {
      const sig = Buffer.from([0x89, 0x50, 0x4e, 0x47, 0x0d, 0x0a, 0x1a, 0x0a]);
      if (buffer.length < 8 || !buffer.slice(0, 8).equals(sig)) {
        throw new BadRequestError("Invalid PNG image signature.");
      }
      break;
    }
    case "jpg":
    case "jpeg": {
      if (buffer.length < 3 || buffer[0] !== 0xff || buffer[1] !== 0xd8 || buffer[2] !== 0xff) {
        throw new BadRequestError("Invalid JPEG image signature.");
      }
      break;
    }
    case "webp": {
      if (
        buffer.length < 12 ||
        buffer.slice(0, 4).toString("ascii") !== "RIFF" ||
        buffer.slice(8, 12).toString("ascii") !== "WEBP"
      ) {
        throw new BadRequestError("Invalid WebP image signature.");
      }
      break;
    }
    case "docx": {
      if (buffer.length < 2 || buffer[0] !== 0x50 || buffer[1] !== 0x4b) {
        throw new BadRequestError("Invalid DOCX file signature.");
      }
      break;
    }
    case "doc": {
      const ole = Buffer.from([0xd0, 0xcf, 0x11, 0xe0]);
      if (buffer.length < 4 || !buffer.slice(0, 4).equals(ole)) {
        throw new BadRequestError("Invalid DOC file signature.");
      }
      break;
    }
    case "txt": {
      if (buffer.includes(0x00)) {
        throw new BadRequestError("Invalid plain text file.");
      }
      break;
    }
    default:
      throw new BadRequestError("Unsupported file type.");
  }
}

module.exports = {
  verifyFileMagicBytes,
};
