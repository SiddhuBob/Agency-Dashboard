const db = require("../config/db");

const AccessModel = {
  getAll: async ({ page, limit, search, client_id }) => {
    const offset = (page - 1) * limit;

    let where = "WHERE 1=1";
    let params = [];

    // 🔍 Search only in description
    if (search) {
      where += " AND description LIKE ?";
      params.push(`%${search}%`);
    }

    // 🎯 Filter by client
    if (client_id) {
      where += " AND client_id = ?";
      params.push(client_id);
    }

    // 📄 Main data query
    const dataSql = `
      SELECT * FROM access_details
      ${where}
      ORDER BY created_at DESC
      LIMIT ? OFFSET ?
    `;

    // 📊 Count query
    const countSql = `
      SELECT COUNT(*) as total
      FROM access_details
      ${where}
    `;

    const [[{ total }]] = await db.query(countSql, params);
    const [rows] = await db.query(dataSql, [...params, limit, offset]);

    return {
      data: rows,
      pagination: {
        total,
        page,
        limit,
        totalPages: Math.ceil(total / limit),
      },
    };
  },

  getById: async (id) => {
    const [rows] = await db.query(
      "SELECT * FROM access_details WHERE id = ?",
      [id]
    );
    return rows[0];
  },

  create: async (data) => {
    const sql = `
      INSERT INTO access_details
      (client_id, description, access_date, status, password, link_url, access_id,name)
      VALUES (?, ?, ?, ?, ?, ?, ?, ?)
    `;

    const [result] = await db.query(sql, [
      data.client_id,
      data.description,
      data.access_date,
      data.status || "pending", // default 'pending'
      data.password || null,
      data.link_url || null,    // new link_url column
      data.access_id || null,
      data.name || null,
    ]);

    return result;
  },

  update: async (id, data) => {
    const sql = `
      UPDATE access_details SET
      client_id = ?,
      description = ?,
      access_date = ?,
      status = ?,
      password = ?,
      link_url = ?,
      access_id = ?,
      name = ?
      WHERE id = ?
    `;

    const [result] = await db.query(sql, [
      data.client_id,
      data.description,
      data.access_date,
      data.status,
      data.password || null,
      data.link_url || null,
      data.access_id || null,
      data.name || null,
      id,
    ]);

    return result;
  },

  delete: async (id) => {
    const [result] = await db.query(
      "DELETE FROM access_details WHERE id = ?",
      [id]
    );
    return result;
  },
};

module.exports = AccessModel;
