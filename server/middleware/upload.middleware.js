const multer = require("multer");
const path = require("path");
const fs = require("fs");

// Ensure upload directory exists
const uploadDir = path.join(__dirname, "../uploads/students");

if (!fs.existsSync(uploadDir)) {
  fs.mkdirSync(uploadDir, { recursive: true });
}

const storage = multer.diskStorage({
  destination: (req, file, cb) => {
    cb(null, uploadDir);
  },

  filename: (req, file, cb) => {
    const uniqueName =
      Date.now() + "-" + Math.round(Math.random() * 1e9);

    // Never trust the original filename itself
    const extension = path.extname(file.originalname).toLowerCase();

    cb(null, uniqueName + extension);
  },
});

const ALLOWED_MIME_TYPES = {
  "image/jpeg": ".jpg",
  "image/png": ".png",
};

const ALLOWED_EXTENSIONS = new Set([".jpg", ".jpeg", ".png"]);

const fileFilter = (req, file, cb) => {
  const extension = path.extname(file.originalname).toLowerCase();
  const mimeType = file.mimetype.toLowerCase();

  if (
    ALLOWED_EXTENSIONS.has(extension) &&
    Object.prototype.hasOwnProperty.call(ALLOWED_MIME_TYPES, mimeType)
  ) {
    cb(null, true);
  } else {
    cb(new Error("Only JPG, JPEG and PNG image files are allowed"));
  }
};

module.exports = multer({
  storage,
  fileFilter,

  limits: {
    fileSize: 2 * 1024 * 1024, // 2 MB maximum
    files: 1,
  },
});