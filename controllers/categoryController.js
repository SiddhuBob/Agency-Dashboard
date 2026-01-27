const Category = require('../models/categoryModel');

// --------------------- CREATE CATEGORY ---------------------
exports.createCategory = async (req, res) => {
  try {
    const { name, slug, department_id } = req.body;

    if (!name || !slug) {
      return res.status(400).json({ message: 'Name and slug are required' });
    }

    // Fetch existing categories (rows will be an array)
    const existingCategories = await Category.findAll();

    // Check if slug already exists
    if (Array.isArray(existingCategories) && existingCategories.some(cat => cat.slug === slug)) {
      return res.status(400).json({ message: 'Slug already exists' });
    }

    const result = await Category.create({ name, slug, department_id });
    res.status(201).json({ message: 'Category created', categoryId: result.insertId });
  } catch (err) {
    console.error(err);
    res.status(500).json({ message: 'Server error', error: err.message });
  }
};


// GET ALL CATEGORIES (Paginated + Search)
exports.getCategories = async (req, res) => {
  try {
    const page = Number(req.query.page) || 1;
    const limit = Number(req.query.limit) || 10;
    const search = req.query.search || "";

    const result = await Category.findAll(page, limit, search);

    res.json({
      success: true,
      ...result
    });

  } catch (err) {
    console.error("Get Categories Error:", err);
    res.status(500).json({
      success: false,
      message: "Server error",
      error: err.message
    });
  }
};


// --------------------- GET CATEGORY BY ID ---------------------
exports.getCategoryById = async (req, res) => {
  try {
    const { id } = req.params;
    const category = await Category.findById(id);

    if (!category) return res.status(404).json({ message: 'Category not found' });

    res.json(category);
  } catch (err) {
    console.error(err);
    res.status(500).json({ message: 'Server error', error: err.message });
  }
};

// --------------------- UPDATE CATEGORY ---------------------
exports.updateCategory = async (req, res) => {
  try {
    const { id } = req.params;
    const { name, slug, department_id } = req.body;

    const data = { name, slug, department_id };

    await Category.update(id, data);
    res.json({ message: 'Category updated' });
  } catch (err) {
    console.error(err);
    res.status(500).json({ message: 'Server error', error: err.message });
  }
};

// --------------------- DELETE CATEGORY ---------------------
exports.deleteCategory = async (req, res) => {
  try {
    const { id } = req.params;

    // For delete, you need to implement it in your model
    await Category.delete(id);

    res.json({ message: 'Category deleted' });
  } catch (err) {
    console.error(err);
    res.status(500).json({ message: 'Server error', error: err.message });
  }
};
