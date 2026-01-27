const db = require('../config/db');

const Category = {
    create: async (data) => {
        const sql = `INSERT INTO category (name, slug, department_id) VALUES (?, ?, ?)`;
        const [result] = await db.execute(sql, [data.name, data.slug, data.department_id]);
        return result;
    },
    findAll: async (page = 1, limit = 10, search = "") => {
        const offset = (page - 1) * limit;
    
        let whereConditions = [];
        let params = [];
    
        if (search) {
            whereConditions.push("c.name LIKE ?");
            params.push(`%${search}%`);
        }
    
        const whereQuery = whereConditions.length
            ? `WHERE ${whereConditions.join(" AND ")}`
            : "";
    
        const sql = `
            SELECT 
                c.id,
                c.name,
                c.slug,
                c.created_at,
    
                -- department fields
                d.id AS department_id,
                d.name AS department_name,
                d.created_at AS department_created_at
    
            FROM category c
            LEFT JOIN department d ON d.id = c.department_id
            ${whereQuery}
            ORDER BY c.id DESC
            LIMIT ${limit} OFFSET ${offset}
        `;
    
        const [rows] = await db.execute(sql, params);
    
        const countSql = `
            SELECT COUNT(*) AS total
            FROM category c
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
        const sql = `
          UPDATE category 
          SET name = ?, slug = ?, department_id = ? 
          WHERE id = ?
        `;
    
        const values = [
            data.name,
            data.slug,
            data.department_id, // ✅ MISSING VALUE FIXED
            id
        ];
    
        const [result] = await db.execute(sql, values);
        return result;
    },

    delete: async (id) => {
        const [result] = await db.execute('DELETE FROM category WHERE id = ?', [id]);
        return result;
    }
};

module.exports = Category;
