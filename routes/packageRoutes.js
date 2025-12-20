const express = require('express');
const router = express.Router();
const packageController = require('../controllers/packageController');
const setUploadFolder = require("../middleware/upload");
const { upload } = require("../middleware/upload");
// Create package
router.post('/',  setUploadFolder("packages"),upload.single("image"),packageController.createPackage);

// Get all packages
router.get('/', packageController.getPackages);

// Get package by ID
router.get('/:id', packageController.getPackageById);

// Update package
router.put('/:id', packageController.updatePackage);

// Delete package
router.delete('/:id', packageController.deletePackage);

module.exports = router;
