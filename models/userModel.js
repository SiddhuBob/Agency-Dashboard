const db = require('../config/db');
const BASE_URL = process.env.BASE_URL || "http://localhost:5000";
const User = {
  create: async (data) => {
    const sql = `INSERT INTO users (type, name, email, phone, password, image) VALUES (?, ?, ?, ?, ?, ?)`;
    const [result] = await db.execute(sql, [
      data.type,
      data.name,
      data.email,
      data.phone,
      data.password,
      data.image
    ]);
    return result;
  },

  // models/userModel.js


  findAll: async ({ page = 1, limit = 10, search = "", type = "" }) => {

    page = Number(page);
    limit = Number(limit);

    const offset = (page - 1) * limit;

    let query = `
      SELECT id, type, name, email, phone, image, created_at
      FROM users
      WHERE 1
    `;
    let params = [];

    // ---------- Filter ----------
    if (type) {
      query += ` AND type = ?`;
      params.push(type);
    }

    // ---------- Search ----------
    if (search) {
      query += ` AND (name LIKE ? OR email LIKE ? OR phone LIKE ?)`;
      params.push(`%${search}%`, `%${search}%`, `%${search}%`);
    }

    // ---------- Pagination (NO PLACEHOLDER!) ----------
    query += ` ORDER BY id DESC LIMIT ${limit} OFFSET ${offset}`;

    console.log("FINAL SQL:", query);
    console.log("FINAL PARAMS:", params);

    const [rows] = await db.execute(query, params);

    const BASE_URL = process.env.BASE_URL || "http://localhost:4000";

    return rows.map(u => ({
      ...u,
      image: u.image ? `${BASE_URL}${u.image}` : null
    }));
  },

  countAll: async ({ search = "", type = "" }) => {
    let query = `SELECT COUNT(*) AS total FROM users WHERE 1`;
    let params = [];

    if (type) {
      query += ` AND type = ?`;
      params.push(type);
    }

    if (search) {
      query += ` AND (name LIKE ? OR email LIKE ? OR phone LIKE ?)`;
      params.push(`%${search}%`, `%${search}%`, `%${search}%`);
    }

    const [result] = await db.execute(query, params);
    return result[0].total;
  },

  findById: async (id) => {
    const [rows] = await db.execute('SELECT id, type, name, email, phone, image, created_at FROM users WHERE id = ?', [id]);
    return rows[0];
  },

  findByEmail: async (email) => {
    const [rows] = await db.execute('SELECT * FROM users WHERE email = ?', [email]);
    return rows[0]; // first row
  },

  update: async (id, data) => {
    // Build dynamic SQL query
    const fields = [];
    const values = [];

    for (let key in data) {
      fields.push(`${key} = ?`);
      values.push(data[key]);
    }

    if (fields.length === 0) return null; // Nothing to update

    const sql = `UPDATE users SET ${fields.join(', ')} WHERE id = ?`;
    values.push(id);

    const [result] = await db.execute(sql, values);
    return result;
  },

  delete: async (id) => {
    const [result] = await db.execute('DELETE FROM users WHERE id = ?', [id]);
    return result;
  }
};

module.exports = User;
