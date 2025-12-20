const express = require('express');
const router = express.Router();
const controller = require('../controllers/subcategoryController');

router.post('/', controller.createSubcategory);
router.get('/', controller.getSubcategories);
router.get('/getSubcategoriesByCategoryIds', controller.getSubcategoriesByCategoryIds);
router.get('/getCategoryById', controller.getCategoryById);
router.get('/:id', controller.getSubcategoryById);
router.put('/:id', controller.updateSubcategory);
router.delete('/:id', controller.deleteSubcategory);

module.exports = router;
