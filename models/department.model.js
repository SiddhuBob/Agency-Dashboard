const db = require('../config/db');

const Department = {
    /**
     * CREATE
     */
    create: async (data) => {
        const sql = `INSERT INTO department (name) VALUES (?)`;
        const [result] = await db.execute(sql, [data.name]);
        return result.insertId;
    },
    
    findByName: async (name) => {
        const [rows] = await db.execute(
            'SELECT id, name, created_at FROM department WHERE name = ?',
            [name]
        );
        return rows[0];
    }, 

    /**
     * FETCH ALL (with pagination + search)
     */
    findAll: async (page = 1, limit = 10, search = "") => {
        const offset = (page - 1) * limit;

        let whereQuery = "";
        let params = [];

        if (search) {
            whereQuery = "WHERE name LIKE ?";
            params.push(`%${search}%`);
        }

        const sql = `
            SELECT id, name, created_at
            FROM department
            ${whereQuery}
            ORDER BY id DESC
            LIMIT ${limit} OFFSET ${offset}
        `;

        const [rows] = await db.execute(sql, params);

        const countSql = `
            SELECT COUNT(*) AS total
            FROM department
            ${whereQuery}
        `;

        const [[countResult]] = await db.execute(countSql, params);

        return {
            departments: rows,
            total: countResult.total,
            page,
            limit,
            totalPages: Math.ceil(countResult.total / limit)
        };
    },

    /**
     * FETCH BY ID
     */
    findById: async (id) => {
        const [rows] = await db.execute(
            'SELECT id, name, created_at FROM department WHERE id = ?',
            [id]
        );
        return rows[0];
    },

    /**
     * UPDATE
     */
    update: async (id, data) => {
        const sql = `
            UPDATE department
            SET name = ?
            WHERE id = ?
        `;

        const [result] = await db.execute(sql, [
            data.name,
            id
        ]);

        return result;
    },

    /**
     * DELETE
     */
    delete: async (id) => {
        const [result] = await db.execute(
            'DELETE FROM department WHERE id = ?',
            [id]
        );
        return result;
    }
};

module.exports = Department;
