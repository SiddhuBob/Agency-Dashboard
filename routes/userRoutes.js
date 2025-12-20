// routes/userRoutes.js
const express = require('express');
const router = express.Router();
const userController = require('../controllers/userController');
const authMiddleware = require('../middleware/authMiddleware');
const setUploadFolder = require("../middleware/upload");
const { upload } = require("../middleware/upload");

router.post('/register',setUploadFolder("users"),upload.single("image"), userController.createUser);
router.post('/login', userController.loginUser);

// Protected routes
router.get('/', authMiddleware, userController.getUsers);
router.get('/:id', authMiddleware, userController.getUserById);
router.put('/:id', setUploadFolder("users"),upload.single("image"),authMiddleware, userController.updateUser);
router.delete('/:id', authMiddleware, userController.deleteUser);

module.exports = router;
