const express = require("express");
const router = express.Router();
const controller = require("../controllers/employeeDocumentController");
const { uploadDocuments, setUploadFolder } = require("../middleware/upload");
// Multiple upload
router.post(
  "/upload",
  setUploadFolder("documents"),
  uploadDocuments, // max 10 files
  controller.uploadDocuments
);

// Get by user
router.get("/:userId", controller.getDocumentsByUser);

// Delete by id
router.delete("/:id", controller.deleteDocument);

module.exports = router;
