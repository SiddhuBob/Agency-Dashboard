const db = require("../config/db");

/**
 * Get invoice data by onboard client ID with all related information
 */
exports.getInvoiceByOnboardId = async (id) => {
  const sql = `
    SELECT 
      oc.id AS onboard_id,
      oc.start_date,
      oc.payment_type,
      oc.total_amount,
      oc.down_payment,
      oc.balance_amount,
      oc.gstTotal,
      oc.topay,
      oc.total_payment_receivable,
      oc.package_total,
      oc.discount_amount,
      oc.duration_of_emi,
      oc.gst,
      oc.client_gst,
      oc.client_id,
      oc.package_id,
      oc.seller_id,
      oc.business_name,
      oc.pan_card_number,
      oc.address,

      u.id AS user_id,
      u.name AS client_name,
      u.email AS client_email,
      u.phone AS client_phone,

      p.id AS pkg_id,
      p.title AS package_name,
      p.slug AS package_slug,
      p.price AS package_price,
      p.discount_price AS package_discount_price,
      p.description AS package_description,
      p.featured_point AS featured_point

    FROM onboard_clients oc
    LEFT JOIN users u ON u.id = oc.client_id
    LEFT JOIN packages p ON p.id = oc.package_id
    WHERE oc.id = ?
  `;

  const [rows] = await db.execute(sql, [id]);

  // ✅ If points stored as JSON string, parse it
  if (rows[0]?.featured_point && typeof rows[0].featured_point === 'string') {
    rows[0].featured_point = JSON.parse(rows[0].featured_point);
  }

  return rows[0];
};


/**
 * Save invoice to database
 */
exports.saveInvoice = async (data) => {
  const sql = `
    INSERT INTO invoices (
      invoice_url,
      client_id,
      package_id,
      onboard_id,
      invoice_no,
      invoice_date,
      amount,
      created_at
    ) VALUES (?, ?, ?, ?, ?, ?, ?, NOW())
  `;

  const params = [
    data.invoice_url,
    data.client_id,
    data.package_id,
    data.onboard_id,
    data.invoice_no,
    data.invoice_date,
    data.amount,
  ];

  const [result] = await db.execute(sql, params);
  return result.insertId;
};

/**
 * Get invoice by ID
 */
exports.getInvoiceById = async (id) => {
  const sql = `
    SELECT 
      i.*,
      u.name AS client_name,
      u.email AS client_email,
      u.phone AS client_phone,
      p.title AS package_name
    FROM invoices i
    LEFT JOIN users u ON u.id = i.client_id
    LEFT JOIN packages p ON p.id = i.package_id
    WHERE i.id = ?
  `;

  const [rows] = await db.execute(sql, [id]);
  return rows[0];
};

/**
 * Get all invoices with pagination
 */
exports.getAllInvoices = async ({
  page = 1,
  limit = 10,
  search = "",
  client_id = null,
}) => {

  // 🔥 MUST be numbers
  limit = Number(limit);
  const offset = Number((page - 1) * limit);

  let whereConditions = [];
  let params = [];

  if (search) {
    whereConditions.push(`(u.name LIKE ? OR u.email LIKE ? OR i.invoice_no LIKE ?)`);
    params.push(`%${search}%`, `%${search}%`, `%${search}%`);
  }

  if (client_id) {
    whereConditions.push(`i.client_id = ?`);
    params.push(Number(client_id));
  }

  const whereClause =
    whereConditions.length > 0
      ? `WHERE ${whereConditions.join(" AND ")}`
      : "";

  /* ==========================
     MAIN QUERY
     ========================== */
  const sql = `
    SELECT 
      i.*,
      u.name AS client_name,
      u.email AS client_email,
      p.title AS package_name
    FROM invoices i
    LEFT JOIN users u ON u.id = i.client_id
    LEFT JOIN packages p ON p.id = i.package_id
    ${whereClause}
    ORDER BY i.id DESC
    LIMIT ${limit} OFFSET ${offset}
  `;

  const [rows] = await db.execute(sql, params);

  /* ==========================
     COUNT QUERY
     ========================== */
  const countSql = `
    SELECT COUNT(*) AS total
    FROM invoices i
    LEFT JOIN users u ON u.id = i.client_id
    ${whereClause}
  `;

  const [[{ total }]] = await db.execute(countSql, params);

  return { rows, total };
};
