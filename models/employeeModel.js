const db = require("../config/db");

const Employee = {
  // Create
  create: async (data) => {
    const sql = `
      INSERT INTO employee_details
      (user_id, joining_date, salary, designation, date_of_birth, employee_type, employee_period, description)
      VALUES (?, ?, ?, ?, ?, ?, ?, ?)
    `;
  
    const [result] = await db.execute(sql, [
      data.user_id,
      data.joining_date,
      data.salary,
      data.designation,
      data.date_of_birth,
      data.employee_type,
      data.employee_period || null,
      data.description || null
    ]);
  
    return result;
  },
  

  // Read by user_id
  findByUserId: async (userId) => {
    const sql = `SELECT * FROM employee_details WHERE user_id = ?`;
    const [rows] = await db.execute(sql, [userId]);
    return rows[0];
  },

  // Update by user_id
  updateByUserId: async (userId, data) => {
    // 1️⃣ Check if record exists
    const [rows] = await db.execute(
      `SELECT id FROM employee_details WHERE user_id = ? LIMIT 1`,
      [userId]
    );
  
    // 2️⃣ If NOT exists → INSERT
    if (rows.length === 0) {
      const insertSql = `
        INSERT INTO employee_details
        (user_id, joining_date, salary, designation, date_of_birth, employee_type, employee_period, description)
        VALUES (?, ?, ?, ?, ?, ?, ?, ?)
      `;
  
      const [insertResult] = await db.execute(insertSql, [
        userId,
        data.joining_date,
        data.salary,
        data.designation,
        data.date_of_birth,
        data.employee_type,
        data.employee_period || null,
        data.description || null
      ]);
  
      return { action: 'inserted', result: insertResult };
    }
  
    // 3️⃣ Exists → UPDATE
    const updateSql = `
      UPDATE employee_details SET
        joining_date = ?,
        salary = ?,
        designation = ?,
        date_of_birth = ?,
        employee_type = ?,
        employee_period = ?,
        description = ?
      WHERE user_id = ?
    `;
  
    const [updateResult] = await db.execute(updateSql, [
      data.joining_date,
      data.salary,
      data.designation,
      data.date_of_birth,
      data.employee_type,
      data.employee_period || null,
      data.description || null,
      userId
    ]);
  
    return { action: 'updated', result: updateResult };
  }
  
};

module.exports = Employee;
