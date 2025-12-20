const multer = require("multer");
const path = require("path");
const fs = require("fs");

// DYNAMIC STORAGE
const storage = multer.diskStorage({
  destination: (req, file, cb) => {
    // Read folder name passed from route
    const uploadFolder = req.uploadFolder || "others";

    const dest = path.join("uploads", uploadFolder);

    // Create folder if not exists
    if (!fs.existsSync(dest)) {
      fs.mkdirSync(dest, { recursive: true });
    }

    cb(null, dest);
  },

  filename: (req, file, cb) => {
    cb(null, Date.now() + path.extname(file.originalname));
  }
});

// File Filter
const fileFilter = (req, file, cb) => {
  const allowed = ["image/jpeg", "image/jpg", "image/png"];
  allowed.includes(file.mimetype)
    ? cb(null, true)
    : cb(new Error("Only JPG, JPEG, PNG images allowed"), false);
};

// EXPORT FUNCTION
module.exports = (folderName) => {
  return (req, res, next) => {
    req.uploadFolder = folderName; // Attach folder name to request object
    next();
  };
};

module.exports.upload = multer({ storage, fileFilter });
