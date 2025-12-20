const db = require('../config/db');

const Category = {
    create: async (data) => {
        const sql = `INSERT INTO category (name, slug, price) VALUES (?, ?, ?)`;
        const [result] = await db.execute(sql, [data.name, data.slug, data.price]);
        return result;
    },

    findAll: async (page = 1, limit = 10, search = "") => {
        const offset = (page - 1) * limit;
    
        let whereQuery = "";
        let params = [];
    
        // If searching by name
        if (search) {
            whereQuery = "WHERE name LIKE ?";
            params.push(`%${search}%`);
        }
    
        // Inject limit and offset directly
        const sql = `
            SELECT id, name, slug, price, created_at
            FROM category
            ${whereQuery}
            ORDER BY id DESC
            LIMIT ${limit} OFFSET ${offset}
        `;
    
        const [rows] = await db.execute(sql, params);
    
        // COUNT query
        const countSql = `
            SELECT COUNT(*) AS total
            FROM category
            ${whereQuery}
        `;
        const [[countResult]] = await db.execute(countSql, params);
    
        return {
            categories: rows,
            total: countResult.total,
            page,
            limit,
            totalPages: Math.ceil(countResult.total / limit)
        };
    },


    findById: async (id) => {
        const [rows] = await db.execute(
            'SELECT id, name, slug, price created_at FROM category WHERE id = ?',
            [id]
        );
        return rows[0];
    },

    update: async (id, data) => {
        const sql = `UPDATE category SET name = ?, slug = ?, price = ? WHERE id = ?`;
        const [result] = await db.execute(sql, [data.name, data.slug, id]);
        return result;
    },

    delete: async (id) => {
        const [result] = await db.execute('DELETE FROM category WHERE id = ?', [id]);
        return result;
    }
};

module.exports = Category;
