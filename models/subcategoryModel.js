const db = require('../config/db');

const Subcategory = {

    // Create subcategory
    create: async (data) => {
        const sql = `INSERT INTO sub_categories (category_id, name, slug) VALUES (?, ?, ?)`;
        const [result] = await db.execute(sql, [data.category_id, data.name, data.slug]);
        return result;
    },

    // ---------------------- MODEL ----------------------
    findAll: async (page = 1, limit = 10, search = "", categoryId = null) => {
        const offset = (page - 1) * limit;

        let whereQuery = "";
        let params = [];

        if (search) {
            whereQuery += "WHERE sub.name LIKE ?";
            params.push(`%${search}%`);
        }

        if (categoryId) {
            // If search already exists, add AND; otherwise, start with WHERE
            whereQuery += search ? " AND sub.category_id = ?" : "WHERE sub.category_id = ?";
            params.push(categoryId);
        }

        const sql = `
        SELECT sub.id, sub.name, sub.slug, sub.category_id, sub.created_at, cat.name AS category_name
        FROM sub_categories sub
        LEFT JOIN category cat ON sub.category_id = cat.id
        ${whereQuery}
        ORDER BY sub.id DESC
        LIMIT ${limit} OFFSET ${offset}
    `;
        const [rows] = await db.execute(sql, params);

        const countSql = `
        SELECT COUNT(*) AS total
        FROM sub_categories sub
        ${whereQuery}
    `;
        const [[countResult]] = await db.execute(countSql, params);

        return {
            subCategories: rows,
            total: countResult.total,
            page,
            limit,
            totalPages: Math.ceil(countResult.total / limit)
        };
    },


    // ---------------------- Find by multiple category IDs ----------------------
    findByCategoryIds: async (categoryIds = [], page = 1, limit = 10, search = "") => {
        const offset = (page - 1) * limit;

        if (!Array.isArray(categoryIds) || categoryIds.length === 0) {
            return {
                subCategories: [],
                total: 0,
                page,
                limit,
                totalPages: 0
            };
        }

        // Construct placeholders for IN clause
        const placeholders = categoryIds.map(() => "?").join(", ");
        let whereQuery = `WHERE sub.category_id IN (${placeholders})`;
        let params = [...categoryIds];

        if (search) {
            whereQuery += " AND sub.name LIKE ?";
            params.push(`%${search}%`);
        }

        const sql = `
            SELECT sub.id, sub.name, sub.slug, sub.category_id, sub.created_at, cat.name AS category_name
            FROM sub_categories sub
            LEFT JOIN category cat ON sub.category_id = cat.id
            ${whereQuery}
            ORDER BY sub.id DESC
            LIMIT ${limit} OFFSET ${offset}
        `;
        const [rows] = await db.execute(sql, params);

        const countSql = `
            SELECT COUNT(*) AS total
            FROM sub_categories sub
            ${whereQuery}
        `;
        const [[countResult]] = await db.execute(countSql, params);

        return {
            subCategories: rows,
            total: countResult.total,
            page,
            limit,
            totalPages: Math.ceil(countResult.total / limit)
        };
    },

    // Get subcategory by ID
    findById: async (id) => {
        const sql = `SELECT id, category_id, name, slug, created_at FROM sub_categories WHERE id = ?`;
        const [rows] = await db.execute(sql, [id]);
        return rows[0];
    },

    // Update subcategory
    update: async (id, data) => {
        const sql = `UPDATE sub_categories SET category_id = ?, name = ?, slug = ? WHERE id = ?`;
        const [result] = await db.execute(sql, [data.category_id, data.name, data.slug, id]);
        return result;
    },

    // Delete subcategory
    delete: async (id) => {
        const sql = `DELETE FROM sub_categories WHERE id = ?`;
        const [result] = await db.execute(sql, [id]);
        return result;
    },

// Get subcategories for multiple category IDs (with category price)
findByCategoryIds: async (categoryIds) => {
    const placeholders = categoryIds.map(() => "?").join(",");

    const sql = `
      SELECT 
        sc.id AS sub_id,
        sc.category_id,
        sc.name AS sub_name,
        sc.slug,
        sc.created_at,

        c.name AS category_name,
        c.price AS category_price   -- ⭐ added category price

      FROM sub_categories sc
      JOIN category c ON c.id = sc.category_id
      WHERE sc.category_id IN (${placeholders})
      ORDER BY sc.category_id;
    `;

    const [rows] = await db.execute(sql, categoryIds);
    return rows;
},


};

module.exports = Subcategory;
