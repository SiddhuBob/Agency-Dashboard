const multer = require("multer");
const path = require("path");
const fs = require("fs");

// 🔹 Storage configuration
const storage = multer.diskStorage({
  destination: (req, file, cb) => {
    const folder = req.uploadFolder || "others";
    const dest = path.join(__dirname, "..", "uploads", folder);

    if (!fs.existsSync(dest)) {
      fs.mkdirSync(dest, { recursive: true });
    }

    cb(null, dest);
  },

  filename: (req, file, cb) => {
    const uniqueName =
      Date.now() + "-" + Math.round(Math.random() * 1e9);
    cb(null, uniqueName + path.extname(file.originalname));
  }
});

// 🔹 File filter
const fileFilter = (req, file, cb) => {
  const allowed = [
    "image/jpeg",
    "image/jpg",
    "image/png",
    "application/pdf"
  ];

  if (allowed.includes(file.mimetype)) {
    cb(null, true);
  } else {
    cb(new Error("Only JPG, PNG, PDF allowed"), false);
  }
};

// 🔹 Base multer instance
const upload = multer({
  storage,
  fileFilter,
  limits: { fileSize: 5 * 1024 * 1024 } // 5MB
});

// 🔹 Dynamic upload folder
const setUploadFolder = (folderName) => (req, res, next) => {
  req.uploadFolder = folderName;
  next();
};

// 🔹 Ready middlewares
const uploadProfileImage = upload.single("profile_image"); // USER IMAGE
const uploadSingleImage  = upload.single("image");        // GENERIC IMAGE (packages, users, etc)
const uploadDocuments    = upload.array("files", 10);     // EMPLOYEE DOCS

module.exports = {
  setUploadFolder,
  uploadProfileImage,
  uploadSingleImage,
  uploadDocuments
};
