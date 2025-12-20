const Package = require('../models/packageModel');

// Manual slug function
const createSlug = (text) => {
  return text
    .toLowerCase()
    .trim()
    .replace(/[^\w\s-]/g, '')
    .replace(/\s+/g, '-')
    .replace(/-+/g, '-');
};

// ---------------------- CREATE PACKAGE ----------------------
exports.createPackage = async (req, res) => {
  try {
    const {
      title,
      short_description,
      description,
      price,
      discount_price,
      features,
      offer,
      sub_categories_id,
      type,
    } = req.body;

    const sub_categories_id_parsed = sub_categories_id?.split(",")
    if (!title || !price) {
      return res.status(400).json({ message: 'title and price are required' });
    }

    const slug = createSlug(title);

    // --- Build package data object ---
    const data = {
      title,
      slug,
      short_description,
      description,
      price,
      discount_price,
      features,
      offer,
      type,
    };

    // 🔥 ADD IMAGE PATH IF FILE UPLOADED
    if (req.file) {
      data.image = `/uploads/packages/${req.file.filename}`;
    }

    // --- Create package ---
    const result = await Package.create(data);
    const packageId = result.insertId;

    // --- Assign Subcategories ---
    if (sub_categories_id_parsed && Array.isArray(sub_categories_id_parsed)) {
      const ids = sub_categories_id_parsed.map(id => Number(id)).filter(id => !isNaN(id));
      await Package.assignSubCategories(packageId, ids);
    }

    res.status(201).json({
      message: "Package created successfully",
      packageId,
      result
    });

  } catch (err) {
    console.error(err);
    res.status(500).json({ message: "Server error", error: err.message });
  }
};


// ---------------------- GET ALL PACKAGES ----------------------
exports.getPackages = async (req, res) => {
  try {
    let { page = 1, limit = 10, search = "" } = req.query;

    // Robustly convert and validate inputs
    const parsedLimit = parseInt(limit, 10);
    const parsedPage = parseInt(page, 10);

    // FIX: If NaN, zero, or negative → convert to fallback values (10 and 1)
    // By using Math.abs(), we ensure we always get a positive number if it was negative
    let safeLimit = (isNaN(parsedLimit) || parsedLimit <= 0) ? 10 : Math.abs(parsedLimit);
    let safePage = (isNaN(parsedPage) || parsedPage <= 0) ? 1 : Math.abs(parsedPage);

    // Calculate offset based on safe values
    const offset = (safePage - 1) * safeLimit;

    // 1. Execute model functions
    // Pass the already cleaned safe values to the model
    const packages = await Package.findPaginated(search, safeLimit, offset);
    const total = await Package.count(search);

    // 2. Send response
    res.json({
      page: safePage, // Use the safe values in the response
      limit: safeLimit,
      total,
      totalPages: Math.ceil(total / safeLimit),
      data: packages
    });

  } catch (err) {
    console.error("Error in getPackages controller:", err);
    res.status(500).json({ message: "Server error" });
  }
};

// ---------------------- GET PACKAGE BY ID ----------------------
exports.getPackageById = async (req, res) => {
  try {
    const { id } = req.params;
    const row = await Package.findById(id);

    if (!row)
      return res.status(404).json({ message: 'Package not found' });

    res.json(row);

  } catch (err) {
    res.status(500).json({ message: 'Server error', error: err.message });
  }
};

// ---------------------- UPDATE PACKAGE ----------------------
exports.updatePackage = async (req, res) => {
  try {
    const { id } = req.params;

    const {
      title,
      short_description,
      description,
      price,
      discount_price,
      features
    } = req.body;

    const data = {
      title,
      short_description,
      description,
      price,
      discount_price,
      features
    };

    if (title) {
      data.slug = createSlug(title);
    }

    await Package.update(id, data);

    res.json({ message: 'Package updated successfully' });

  } catch (err) {
    console.error(err);
    res.status(500).json({ message: 'Server error', error: err.message });
  }
};

// ---------------------- DELETE PACKAGE ----------------------
exports.deletePackage = async (req, res) => {
  try {
    const { id } = req.params;

    await Package.delete(id);

    res.json({ message: 'Package deleted successfully' });

  } catch (err) {
    res.status(500).json({ message: 'Server error', error: err.message });
  }
};
