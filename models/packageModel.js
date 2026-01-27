const db = require('../config/db');

const Package = {

  // Create a package
  create: async (data) => {
    try {
      const sql = `
        INSERT INTO packages (
          title,
          slug,
          short_description,
          description,
          price,
          discount_price,
          features,
          offer,
          image,
          type,
          created_at,
          featured_point,
          duration
        )
        VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)
      `;

      const values = [
        data.title,
        data.slug,
        data.short_description || null,
        data.description || null,
        data.price,
        data.discount_price ?? 0,
        JSON.stringify(data.features || []),   // ✅ store array safely
        data.offer || '',
        data.image || null,
        data.type || 'standard',
        new Date(),                             // ✅ created_at
        data.featured_point || null,
        data.duration || ""
      ];

      const [result] = await db.execute(sql, values);

      return {
        success: true,
        insertId: result.insertId,
        affectedRows: result.affectedRows
      };
    } catch (error) {
      console.error("Package Create Error:", error);
      throw error;
    }
  },


  assignSubCategories: async (packageId, subCategoryIds) => {
    const sql = `
          INSERT INTO package_item (package_id, subcategory_id)
          VALUES (?, ?)
        `;

    const promises = subCategoryIds.map(id => {
      const subId = Number(id);  // 🔥 convert to INT

      if (isNaN(subId)) {
        console.log("Invalid subcategory ID:", id);
        return Promise.resolve(); // skip invalid
      }

      return db.execute(sql, [packageId, subId]);
    });

    return Promise.all(promises);
  },


  // Get all packages
  // Get all packages with pagination, search, and subcategories
  // Get all packages with pagination, search & type filter
  findPaginated: async (search, type, limit, offset) => {
    const safeLimit = Math.max(1, parseInt(limit, 10));
    const safeOffset = Math.max(0, parseInt(offset, 10));

    let whereClause = `WHERE p.title LIKE ?`;
    let params = [`%${search}%`];

    // ✅ Apply type filter only when not "all"
    if (type && type !== "all") {
      whereClause += ` AND p.type = ?`;
      params.push(type);
    }

    const sql = `
    SELECT
      p.id,
      p.title,
      p.slug,
      p.short_description,
      p.description,
      p.price,
      p.discount_price,
      p.image,
      p.features,
      p.offer,
      p.type,
      p.featured_point,
      p.created_at,
      p.duration,
      (
        SELECT JSON_ARRAYAGG(
          JSON_OBJECT(
            'category_id', cat.category_id,
            'name', cat.category_name,
            'price', p.price,
            'sub_category', cat.sub_category
          )
        )
        FROM (
          SELECT
            c.id AS category_id,
            c.name AS category_name,
            (
              SELECT JSON_ARRAYAGG(
                JSON_OBJECT(
                  'id', sc.id,
                  'category_id', sc.category_id,
                  'name', sc.name,
                  'slug', sc.slug,
                  'created_at', sc.created_at
                )
              )
              FROM package_item pi2
              JOIN sub_categories sc ON sc.id = pi2.subcategory_id
              WHERE pi2.package_id = p.id
                AND sc.category_id = c.id
            ) AS sub_category
          FROM package_item pi1
          JOIN sub_categories sc1 ON sc1.id = pi1.subcategory_id
          JOIN category c ON c.id = sc1.category_id
          WHERE pi1.package_id = p.id
          GROUP BY c.id
        ) AS cat
      ) AS data
    FROM packages p
    ${whereClause}
    ORDER BY p.id DESC
    LIMIT ${safeLimit} OFFSET ${safeOffset}
  `;

    const [rows] = await db.execute(sql, params);

    const BASE_URL =
      process.env.BASE_URL || "https://agency-api.shreekrishnadigital.com";

    return rows.map(pkg => ({
      ...pkg,
      image: pkg.image ? `${BASE_URL}${pkg.image}` : null,
      data: pkg.data || []
    }));
  },


  // Get all packages without subcategories (for onboardClientModel) - with Image URL formatting
  findAllSimple: async () => {
    const sql = `
        SELECT *
        FROM packages
        ORDER BY id DESC
    `;
    const [rows] = await db.execute(sql);

    const BASE_URL = process.env.BASE_URL || "https://agency-api.shreekrishnadigital.com";

    return rows.map(pkg => ({
      ...pkg,
      image: pkg.image ? `${BASE_URL}${pkg.image}` : null
    }));
  },

  // Count total packages matching the search criteria
  count: async (search, type) => {
    let whereClause = `WHERE title LIKE ?`;
    let params = [`%${search}%`];

    if (type && type !== "all") {
      whereClause += ` AND type = ?`;
      params.push(type);
    }

    const sql = `SELECT COUNT(*) as total FROM packages ${whereClause}`;
    const [[{ total }]] = await db.execute(sql, params);

    return total;
  },

  // Get package by ID
  findById: async (id) => {
    const sql = `
      SELECT
        p.id,
        p.title,
        p.slug,
        p.short_description,
        p.description,
        p.price,
        p.discount_price,
        p.image,
        p.features,
        p.offer,
        p.type,
        p.featured_point,
        p.created_at,
        (
          SELECT JSON_ARRAYAGG(
            JSON_OBJECT(
              'category_id', cat.category_id,
              'name', cat.category_name,
              'price', p.price,
              'sub_category', cat.sub_category
            )
          )
          FROM (
            SELECT
              c.id AS category_id,
              c.name AS category_name,
              (
                SELECT JSON_ARRAYAGG(
                  JSON_OBJECT(
                    'id', sc.id,
                    'category_id', sc.category_id,
                    'name', sc.name,
                    'slug', sc.slug,
                    'created_at', sc.created_at
                  )
                )
                FROM package_item pi2
                JOIN sub_categories sc ON sc.id = pi2.subcategory_id
                WHERE pi2.package_id = p.id
                  AND sc.category_id = c.id
              ) AS sub_category
            FROM package_item pi1
            JOIN sub_categories sc1 ON sc1.id = pi1.subcategory_id
            JOIN category c ON c.id = sc1.category_id
            WHERE pi1.package_id = p.id
            GROUP BY c.id
          ) AS cat
        ) AS data
      FROM packages p
      WHERE p.id = ?
    `;

    const [rows] = await db.execute(sql, [id]);

    const BASE_URL = process.env.BASE_URL || "https://agency-api.shreekrishnadigital.com";

    if (rows.length === 0) return null;

    const pkg = rows[0];
    return {
      ...pkg,
      image: pkg.image ? `${BASE_URL}${pkg.image}` : null,
      data: pkg.data || []
    };
  },


  // Update package
  update: async (id, data) => {
    console.log("package data to update", data);
    const sql = `
            UPDATE packages SET
                title = ?, slug = ?, short_description = ?, description = ?,
                price = ?, discount_price = ?, features = ?, featured_point = ?, duration= ?
            WHERE id = ?
        `;

    const [result] = await db.execute(sql, [
      data.title,
      data.slug,
      data.short_description,
      data.description,
      data.price,
      data.discount_price || 0,
      JSON.stringify(data.features || []),
      data.featured_point || null,
      id
    ]);

    return result;
  },

  // Delete package
  delete: async (id) => {
    const [result] = await db.execute(
      `DELETE FROM packages WHERE id = ?`,
      [id]
    );
    return result;
  }
};

module.exports = Package;
