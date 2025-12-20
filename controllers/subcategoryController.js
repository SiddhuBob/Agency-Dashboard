const db = require('../config/db');
const Subcategory = require('../models/subcategoryModel');

// Manual slug function (No slugify)
const createSlug = (text) => {
  return text
    .toLowerCase()
    .trim()
    .replace(/[^\w\s-]/g, '')  // remove special characters
    .replace(/\s+/g, '-')      // replace spaces with hyphens
    .replace(/-+/g, '-');      // remove duplicate hyphens
};

// ---------------------- CREATE SUBCATEGORY ----------------------
exports.createSubcategory = async (req, res) => {
  try {
    const { category_id, name } = req.body;

    if (!category_id || !name) {
      return res.status(400).json({ message: 'category_id and name are required' });
    }

    const slug = createSlug(name);

    const result = await Subcategory.create({ category_id, name, slug });

    res.status(201).json({
      message: 'Subcategory created',
      subcategoryId: result.insertId,
    });
  } catch (err) {
    console.error(err);
    res.status(500).json({ message: 'Server error', error: err.message });
  }
};

// ---------------------- CONTROLLER ----------------------
exports.getSubcategories = async (req, res) => {
  try {
    const page = Number(req.query.page) || 1;
    const limit = Number(req.query.limit) || 10;
    const search = req.query.search || "";
    const categoryId = req.query.categoryId || null; // new query param

    const result = await Subcategory.findAll(page, limit, search, categoryId);

    res.json({
      success: true,
      ...result
    });

  } catch (err) {
    console.error("Get Subcategories Error:", err);
    res.status(500).json({
      success: false,
      message: "Server error",
      error: err.message
    });
  }
};

// ---------------------- GET SUBCATEGORY BY ID ----------------------
exports.getSubcategoryById = async (req, res) => {
  try {
    const { id } = req.params;
    const row = await Subcategory.findById(id);

    if (!row) {
      return res.status(404).json({ message: 'Subcategory not found' });
    }

    res.json(row);
  } catch (err) {
    res.status(500).json({ message: 'Server error', error: err.message });
  }
};

// ---------------------- UPDATE SUBCATEGORY ----------------------
exports.updateSubcategory = async (req, res) => {
  try {
    const { id } = req.params;
    const { category_id, name } = req.body;

    const data = { category_id };

    if (name) {
      data.name = name;
      data.slug = createSlug(name); // Manual slug
    }

    await Subcategory.update(id, data);

    res.json({ message: 'Subcategory updated' });
  } catch (err) {
    res.status(500).json({ message: 'Server error', error: err.message });
  }
};

// ---------------------- DELETE SUBCATEGORY ----------------------
exports.deleteSubcategory = async (req, res) => {
  try {
    const { id } = req.params;
    await Subcategory.delete(id);

    res.json({ message: 'Subcategory deleted' });
  } catch (err) {
    res.status(500).json({ message: 'Server error', error: err.message });
  }
};


// ---------------------- GET SUBCATEGORIES BY MULTIPLE CATEGORY IDS ----------------------
exports.getSubcategoriesByCategoryIds = async (req, res) => {
  try {
    const categoryIds = req.query.categoryIds
      ? req.query.categoryIds.split(',').map(id => Number(id))
      : [];

    if (!categoryIds.length) {
      return res.status(400).json({ message: 'categoryIds query parameter is required' });
    }

    const page = Number(req.query.page) || 1;
    const limit = Number(req.query.limit) || 10;
    const search = req.query.search || "";

    const result = await Subcategory.findByCategoryIds(categoryIds, page, limit, search);

    res.json({
      success: true,
      ...result
    });

  } catch (err) {
    console.error("Get Subcategories by Category IDs Error:", err);
    res.status(500).json({
      success: false,
      message: "Server error",
      error: err.message
    });
  }
};


// ---------------------- GET SUBCATEGORY BY ID ----------------------

// controller
// Controller
exports.getCategoryById = async (req, res) => {
  try {
    const { ids } = req.query; // expecting ?ids=12,13,14

    if (!ids) {
      return res.status(400).json({ message: "Category IDs required" });
    }

    const categoryIds = ids.split(",").map(Number); // [12,13,14]

    // Fetch rows using the updated model
    const rows = await Subcategory.findByCategoryIds(categoryIds);

    // Group and send formatted response
    const grouped = categoryIds.map(catId => {
      const subCats = rows
        .filter(r => r.category_id === catId)
        .map(r => ({
          id: r.sub_id,
          category_id: r.category_id,
          name: r.sub_name,
          slug: r.slug,
          created_at: r.created_at
        }));

      const rowData = rows.find(r => r.category_id === catId);

      return {
        category_id: catId,
        name: rowData?.category_name || null,
        price: rowData?.category_price || null,   // ⭐ send price
        sub_category: subCats
      };
    });

    res.json({ data: grouped });
  } catch (err) {
    console.error("Error:", err);
    res.status(500).json({ message: "Server error", error: err.message });
  }
};



