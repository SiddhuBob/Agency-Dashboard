const db = require("../config/db");

const EmployeeDocument = {

  createMultiple: async (documents) => {
    const sql = `
      INSERT INTO employee_documents
      (user_id, document, document_name)
      VALUES ?
    `;
  
    const values = documents.map(d => [
      d.user_id,
      d.document,
      d.document_name
    ]);
  
    const [result] = await db.query(sql, [values]);
    return result;
  },  

  findByUserId: async (userId) => {
    const sql = `
      SELECT * FROM employee_documents
      WHERE user_id = ?
      ORDER BY created_at DESC
    `;
    const [rows] = await db.execute(sql, [userId]);
    return rows;
  },

  deleteById: async (id) => {
    const sql = `DELETE FROM employee_documents WHERE id = ?`;
    await db.execute(sql, [id]);
  }
};


module.exports = EmployeeDocument;
