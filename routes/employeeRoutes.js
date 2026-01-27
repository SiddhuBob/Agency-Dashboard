const express = require("express");
const router = express.Router();
const {
  createEmployeeWithDocuments,
  getEmployeeDetails,
  updateEmployeeDetails
} = require("../controllers/employeeController");

const { setUploadFolder, uploadDocuments, uploadProfileImage } = require("../middleware/upload");

// Create employee with multiple documents
router.post(
  "/",
  setUploadFolder("documents"),
  uploadDocuments,
  createEmployeeWithDocuments
);


// If you want to upload profile image separately
router.post(
  "/profile",
  setUploadFolder("profiles"),
  uploadProfileImage,
  (req, res) => {
    res.send("Profile image uploaded successfully");
  }
);

// Read employee by user_id
router.get("/:userId", getEmployeeDetails);

// Update employee
router.put("/:userId", updateEmployeeDetails);

module.exports = router;
