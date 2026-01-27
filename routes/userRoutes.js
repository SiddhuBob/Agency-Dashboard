// routes/userRoutes.js
const express = require('express');
const router = express.Router();
const userController = require('../controllers/userController');
const authMiddleware = require('../middleware/authMiddleware');

const { setUploadFolder, uploadSingleImage } = require("../middleware/upload");
const multerErrorHandler = require('../middleware/multerErrorHandler');


router.post(
  "/register",
  setUploadFolder("users"),
  uploadSingleImage,
  userController.createUser,
  multerErrorHandler   // 👈 error middleware at END
);
router.post('/login', userController.loginUser);

// Protected routes
router.get('/', authMiddleware, userController.getUsers);
router.get('/by-department', authMiddleware, userController.getUsersByDepartmentId);
router.get('/:id', authMiddleware, userController.getUserById);
router.put('/:id', setUploadFolder("users"), uploadSingleImage, authMiddleware, userController.updateUser);
router.delete('/:id', authMiddleware, userController.deleteUser);


module.exports = router;
  