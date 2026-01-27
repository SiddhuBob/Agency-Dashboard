const db = require("../config/db");

exports.saveQuotation = async (data) => {
  const [result] = await db.query(
    `INSERT INTO quotations
     (quotation_url, quotation_amount, quotation_offer, quotation_pay_amount, client_id, package_id)
     VALUES (?, ?, ?, ?, ?, ?)`,
    [
      data.quotation_url,
      data.quotation_amount,
      data.quotation_offer,
      data.quotation_pay_amount,
      data.client_id,
      data.package_id,
    ]
  );
  return result.insertId;
};

exports.fetchAllQuotations = async ({ page, limit, search, client_id }) => {
  const offset = (page - 1) * limit;

  let whereConditions = [];
  let params = [];

  // 🔎 Search filter
  if (search) {
    whereConditions.push(`
      (
        u.name LIKE ? OR
        u.email LIKE ? OR
        u.phone LIKE ? OR
        p.title LIKE ?
      )
    `);
    params.push(
      `%${search}%`,
      `%${search}%`,
      `%${search}%`,
      `%${search}%`
    );
  }

  // 👤 Client filter
  if (client_id) {
    whereConditions.push(`q.client_id = ?`);
    params.push(client_id);
  }

  const whereClause =
    whereConditions.length > 0
      ? `WHERE ${whereConditions.join(" AND ")}`
      : "";

  // ---------- FETCH DATA ----------
  const [rows] = await db.query(
    `
    SELECT 
      q.id AS quotation_id,
      q.quotation_url,
      q.quotation_amount,
      q.quotation_offer,
      q.quotation_pay_amount,
      q.created_at,
      q.package_id,
      q.client_id,

      u.name   AS client_name,
      u.email  AS client_email,
      u.phone  AS client_phone,
      p.title  AS package_title

    FROM quotations q
    LEFT JOIN users u ON u.id = q.client_id
    LEFT JOIN packages p ON p.id = q.package_id
    ${whereClause}
    ORDER BY q.id DESC
    LIMIT ? OFFSET ?
    `,
    [...params, Number(limit), Number(offset)]
  );

  // ---------- TOTAL COUNT ----------
  const [[{ total }]] = await db.query(
    `
    SELECT COUNT(*) AS total
    FROM quotations q
    LEFT JOIN users u ON u.id = q.client_id
    LEFT JOIN packages p ON p.id = q.package_id
    ${whereClause}
    `,
    params
  );

  return { rows, total };
};




exports.getQuotationById = async (id) => {
  const [rows] = await db.query(`
    SELECT 
      q.id AS quotation_id,
      q.quotation_url,
      q.quotation_amount,
      q.quotation_offer,
      q.quotation_pay_amount,
      q.created_at,

      u.id AS client_id,
      u.name AS client_name,
      u.email AS client_email,

      p.id AS package_id,
      p.title AS package_title,
      p.price AS package_price,
      p.discount_price AS package_discount

    FROM quotations q
    LEFT JOIN users u ON q.client_id = u.id
    LEFT JOIN packages p ON q.package_id = p.id
    WHERE q.id = ?
  `, [id]);

  return rows[0];
};


exports.updateQuotation = async (id, data) => {
  const [result] = await db.query(
    `UPDATE quotations
     SET quotation_amount = ?,
         quotation_offer = ?,
         quotation_pay_amount = ?
     WHERE id = ?`,
    [
      data.quotation_amount,
      data.quotation_offer,
      data.quotation_pay_amount,
      id,
    ]
  );
  return result.affectedRows;
};

exports.deleteQuotation = async (id) => {
  const [result] = await db.query(
    `DELETE FROM quotations WHERE id = ?`,
    [id]
  );
  return result.affectedRows;
};
