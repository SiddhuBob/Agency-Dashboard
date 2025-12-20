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

exports.getAllQuotations = async ({ page, limit, search }) => {
  const offset = (page - 1) * limit;

  let whereClause = "";
  let params = [];

  if (search) {
    whereClause = `
      WHERE 
        u.name LIKE ? OR
        u.email LIKE ? OR
        p.title LIKE ?
    `;
    params.push(`%${search}%`, `%${search}%`, `%${search}%`);
  }

  const [rows] = await db.query(
    `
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
      u.phone AS client_phone,

      p.id AS pkg_id,
      p.title AS pkg_title,
      p.slug AS pkg_slug,
      p.short_description AS pkg_short_description,
      p.description AS pkg_description,
      p.price AS pkg_price,
      p.discount_price AS pkg_discount_price,
      p.features AS pkg_features,
      p.offer AS pkg_offer,
      p.image AS pkg_image,
      p.type AS pkg_type

    FROM quotations q
    LEFT JOIN users u ON q.client_id = u.id
    LEFT JOIN packages p ON q.package_id = p.id
    ${whereClause}
    ORDER BY q.id DESC
    LIMIT ? OFFSET ?
    `,
    [...params, Number(limit), Number(offset)]
  );

  // 🔹 Total count (for pagination)
  const [[{ total }]] = await db.query(
    `
    SELECT COUNT(*) AS total
    FROM quotations q
    LEFT JOIN users u ON q.client_id = u.id
    LEFT JOIN packages p ON q.package_id = p.id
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
