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


  findAll: async ({ page = 1, limit = 10, search = "", type = "staff" }) => {
    page = Number(page);
    limit = Number(limit);

    const offset = (page - 1) * limit;

    let query = `
      SELECT id, type, name, email, phone, image, created_at
      FROM users
      WHERE 1
    `;
    let params = [];

    // ---------- TYPE FILTER ----------
    if (type === "staff") {
      // exclude client & admin
      query += ` AND type NOT IN (?, ?)`;
      params.push("client", "admin");
    } else if (type) {
      // normal exact match
      query += ` AND type = ?`;
      params.push(type);
    }

    // ---------- SEARCH ----------
    if (search) {
      query += ` AND (name LIKE ? OR email LIKE ? OR phone LIKE ?)`;
      params.push(`%${search}%`, `%${search}%`, `%${search}%`);
    }

    // ---------- PAGINATION ----------
    query += ` ORDER BY id DESC LIMIT ${limit} OFFSET ${offset}`;

    console.log("FINAL SQL:", query);
    console.log("FINAL PARAMS:", params);

    const [rows] = await db.execute(query, params);

    const BASE_URL =
      process.env.BASE_URL || "https://agency-api.shreekrishnadigital.com";

    return rows.map(u => ({
      ...u,
      image: u.image ? `${BASE_URL}${u.image}` : null
    }));
  },


  countAll: async ({ search = "", type = "" }) => {
    let query = `SELECT COUNT(*) AS total FROM users WHERE 1`;
    let params = [];

    // ---------- TYPE FILTER ----------
    if (type === "staff") {
      // exclude client & admin
      query += ` AND type NOT IN (?, ?)`;
      params.push("client", "admin");
    } else if (type) {
      // normal exact match
      query += ` AND type = ?`;
      params.push(type);
    }

    // ---------- SEARCH ----------
    if (search) {
      query += ` AND (name LIKE ? OR email LIKE ? OR phone LIKE ?)`;
      params.push(`%${search}%`, `%${search}%`, `%${search}%`);
    }

    const [result] = await db.execute(query, params);
    return result[0].total;
  },

  findById: async (id) => {
    // 1️⃣ Fetch user
    const [userRows] = await db.execute(
      `SELECT id, type, name, email, phone, image, created_at, role
       FROM users
       WHERE id = ?`,
      [id]
    );

    const user = userRows[0];
    if (!user) return null;

    // 2️⃣ Resolve TYPE (ID → department, string → keep as-is)
    const rawType = user.type;
    let resolvedType = rawType;

    if (
      rawType !== null &&
      rawType !== undefined &&
      /^\s*\d+\s*$/.test(String(rawType))
    ) {
      const deptId = Number(String(rawType).trim());

      const [deptRows] = await db.execute(
        `SELECT id, name
         FROM department
         WHERE id = ?`,
        [deptId]
      );

      if (deptRows.length) {
        resolvedType = deptRows[0]; // ✅ object {id, name}
      }
    }

    // Replace type
    user.type = resolvedType;

    // 3️⃣ Employee details
    const [employeeRows] = await db.execute(
      `SELECT
          id,
          joining_date,
          salary,
          designation,
          date_of_birth,
          employee_type,
          employee_period,
          description,
          created_at,
          updated_at
       FROM employee_details
       WHERE user_id = ?`,
      [id]
    );

    user.employee_details = employeeRows[0] || null;

    // 4️⃣ Documents
    const [docs] = await db.execute(
      `SELECT
          id,
          document,
          document_name,
          created_at
       FROM employee_documents
       WHERE user_id = ?
       ORDER BY created_at DESC`,
      [id]
    );

    user.documents = docs;

    return user;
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
  },

  findByTypeWithDepartment: async ({ page = 1, limit = 10, search = "", type = "" }) => {
    page = Number(page);
    limit = Number(limit);
    const offset = (page - 1) * limit;

    let query = `
      SELECT 
        u.id,
        u.type,
        u.name,
        u.email,
        u.phone,
        u.image,
        u.created_at,
        d.id AS department_id,
        d.name AS department_name
      FROM users u
      LEFT JOIN department d ON d.id = u.department_id
      WHERE 1
    `;
    let params = [];

    // 🔥 TYPE LOGIC
    if (type === 'client' || type === 'admin') {
      query += ` AND u.type = ?`;
      params.push(type);
    }
    else if (type === 'staff') {
      // Exclude client & admin
      query += ` AND u.type NOT IN (?, ?)`;
      params.push('client', 'admin');
    }

    // 🔍 SEARCH
    if (search) {
      query += `
        AND (
          u.name LIKE ?
          OR u.email LIKE ?
          OR u.phone LIKE ?
          OR d.name LIKE ?
        )
      `;
      params.push(
        `%${search}%`,
        `%${search}%`,
        `%${search}%`,
        `%${search}%`
      );
    }

    // 📄 PAGINATION
    query += ` ORDER BY u.id DESC LIMIT ${limit} OFFSET ${offset}`;

    const [rows] = await db.execute(query, params);

    const BASE_URL = process.env.BASE_URL || "https://agency-api.shreekrishnadigital.com";

    return rows.map(u => ({
      ...u,
      image: u.image ? `${BASE_URL}${u.image}` : null
    }));
  },


  countByTypeWithDepartment: async ({ search = "", type = "" }) => {
    let query = `
      SELECT COUNT(*) AS total
      FROM users u
      LEFT JOIN department d ON d.id = u.department_id
      WHERE 1
    `;
    let params = [];

    if (type === 'client' || type === 'admin') {
      query += ` AND u.type = ?`;
      params.push(type);
    }
    else if (type === 'staff') {
      query += ` AND u.type NOT IN (?, ?)`;
      params.push('client', 'admin');
    }

    if (search) {
      query += `
        AND (
          u.name LIKE ?
          OR u.email LIKE ?
          OR u.phone LIKE ?
          OR d.name LIKE ?
        )
      `;
      params.push(
        `%${search}%`,
        `%${search}%`,
        `%${search}%`,
        `%${search}%`
      );
    }

    const [result] = await db.execute(query, params);
    return result[0].total;
  },

  // models/userModel.js

  findByDepartmentId: async ({ department_id, search }) => {
    console.log("department_id",department_id)
    let sql = `
    SELECT 
      u.id,
      u.name,
      u.email,
      u.phone,
      u.role,
      u.type AS department_id,

      d.name AS department_name

    FROM users u
    LEFT JOIN department d
      ON d.id = u.type
    WHERE u.type = ?
  `;

    const params = [department_id];

    if (search) {
      sql += `
      AND (
        u.name LIKE ? OR
        u.email LIKE ? OR
        u.phone LIKE ?
      )
    `;
      params.push(`%${search}%`, `%${search}%`, `%${search}%`);
    }

    sql += ` ORDER BY u.id DESC`;

    const [rows] = await db.execute(sql, params);
    return rows;
  }

};

module.exports = User;




