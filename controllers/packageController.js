const Package = require('../models/packageModel');

// ---------------------- SLUG GENERATOR ----------------------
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
      featured_point,
      type,
      duration,
    } = req.body;

    // ✅ Validation error (Frontend will show this)
    if (!title || !price) {
      return res.status(400).json({
        success: false,
        message: "Title and price are required"
      });
    }

    const slug = createSlug(title);

    // ✅ Parse sub categories
    const subCategoriesParsed = sub_categories_id
      ? sub_categories_id
          .split(',')
          .map(id => Number(id.trim()))
          .filter(id => !isNaN(id))
      : [];

    // ✅ Build data object
    const data = {
      title,
      slug,
      short_description: short_description || null,
      description: description || null,
      price: Number(price),
      discount_price: discount_price ? Number(discount_price) : 0,
      features: features ? JSON.parse(features) : [],
      offer: offer || '',
      featured_point: featured_point || null,
      type: type || 'standard',
      duration: duration || "",
    };

    // ✅ Image upload
    if (req.file) {
      data.image = `/uploads/packages/${req.file.filename}`;
    }

    // ✅ Create package
    const result = await Package.create(data);
    const packageId = result.insertId;

    // ✅ Assign sub categories
    if (subCategoriesParsed.length > 0) {
      await Package.assignSubCategories(packageId, subCategoriesParsed);
    }

    // ✅ Success response (Frontend message)
    return res.status(201).json({
      success: true,
      message: "Package created successfully",
      data: {
        packageId
      }
    });

  } catch (err) {
    console.error("Create Package Error:", err);

    // ✅ Duplicate slug / DB error example
    if (err.code === "ER_DUP_ENTRY") {
      return res.status(409).json({
        success: false,
        message: "Package with this title already exists"
      });
    }

    // ✅ Default server error
    return res.status(500).json({
      success: false,
      message: "Something went wrong while creating package",
      error: err.message
    });
  }
};

// ---------------------- GET ALL PACKAGES ----------------------
exports.getPackages = async (req, res) => {
  try {
    let {
      page = 1,
      limit = 10,
      search = "",
      type = "all" // 👈 standard | custom | all
    } = req.query;

    const safeLimit = Math.max(parseInt(limit) || 10, 1);
    const safePage = Math.max(parseInt(page) || 1, 1);
    const offset = (safePage - 1) * safeLimit;

    const packages = await Package.findPaginated(
      search,
      type,
      safeLimit,
      offset
    );

    const total = await Package.count(search, type);

    return res.json({
      success: true,
      page: safePage,
      limit: safeLimit,
      total,
      totalPages: Math.ceil(total / safeLimit),
      data: packages
    });

  } catch (err) {
    console.error("Get Packages Error:", err);
    return res.status(500).json({
      success: false,
      message: "Server error"
    });
  }
};

// ---------------------- GET PACKAGE BY ID ----------------------
exports.getPackageById = async (req, res) => {
  try {
    const { id } = req.params;

    const row = await Package.findById(id);

    if (!row) {
      return res.status(404).json({ message: 'Package not found' });
    }

    // ✅ Parse features safely
    if (row.features) {
      row.features = JSON.parse(row.features);
    }

    return res.json(row);

  } catch (err) {
    console.error(err);
    return res.status(500).json({
      message: 'Server error',
      error: err.message
    });
  }
};

// ---------------------- UPDATE PACKAGE ----------------------
// ---------------------- UPDATE PACKAGE ----------------------
exports.updatePackage = async (req, res) => {
  try {
    const { id } = req.params;

    console.log("BODY:", req.body);

    const body = req.body || {};
    const data = {};

    // ✅ Title + Slug
    if (body.title) {
      data.title = body.title;
      data.slug = createSlug(body.title);
    }

    // ✅ Text fields
    if (body.short_description !== undefined)
      data.short_description = body.short_description || null;

    if (body.description !== undefined)
      data.description = body.description || null;

    if (body.duration !== undefined)
      data.duration = body.duration || null;

    // ✅ Pricing
    if (body.price !== undefined)
      data.price = Number(body.price);

    if (body.discount_price !== undefined)
      data.discount_price = Number(body.discount_price);

    if (body.offer !== undefined)
      data.offer = body.offer;

    // ✅ Type
    if (body.type !== undefined)
      data.type = body.type;

    // ✅ Features (General)
    if (body.features !== undefined) {
      data.features = Array.isArray(body.features)
        ? JSON.stringify(body.features)
        : JSON.stringify(JSON.parse(body.features));
    }

    // ✅ Featured Points (Category wise)
    if (body.featured_point !== undefined) {
      data.featured_point = Array.isArray(body.featured_point)
        ? JSON.stringify(body.featured_point)
        : JSON.stringify(JSON.parse(body.featured_point));
    }

    // ✅ Image update
    if (req.file) {
      data.image = `/uploads/packages/${req.file.filename}`;
    }

    // ✅ Update main package
    await Package.update(id, data);

    // ✅ Update sub categories (RESET & ASSIGN)
    if (body.sub_categories_id !== undefined) {
      const subCategoriesParsed = body.sub_categories_id
        ? body.sub_categories_id
            .split(',')
            .map(id => Number(id.trim()))
            .filter(id => !isNaN(id))
        : [];
    }

    return res.json({
      message: "Package updated successfully",
    });

  } catch (err) {
    console.error("Update Package Error:", err);
    return res.status(500).json({
      message: "Server error",
      error: err.message,
    });
  }
};


// ---------------------- DELETE PACKAGE ----------------------
exports.deletePackage = async (req, res) => {
  try {
    const { id } = req.params;

    await Package.delete(id);

    return res.json({ message: 'Package deleted successfully' });

  } catch (err) {
    console.error("Delete Package Error:", err);
    return res.status(500).json({
      message: 'Server error',
      error: err.message
    });
  }
};
