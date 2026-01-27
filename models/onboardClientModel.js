const db = require("../config/db");

/* -------- CREATE -------- */
exports.create = async (data) => {
  const sql = `
      INSERT INTO onboard_clients (
        package_id, total_payment_receivable, payment_type,
        start_date, duration_of_emi, down_payment, seller_id, client_id,
        gst, client_gst, gstTotal, topay,
        balance_amount, package_total, discount_amount, total_amount, business_name, pan_card_number, address, department_ids
      ) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)
    `;

  const params = [
    data.package_id,
    data.total_payment_receivable,
    data.payment_type,
    data.start_date,
    data.duration_of_emi,
    data.down_payment,
    data.seller_id,
    data.client_id,
    data.gst ? 1 : 0,
    data.client_gst,
    data.gstTotal,
    data.topay,
    data.balance_amount,
    data.package_total,
    data.discount_amount,
    data.total_amount,
    data.business_name,
    data.pan_card_number,
    data.address,
    JSON.stringify(data?.department_ids) ?? null ,
  ];

  const [result] = await db.execute(sql, params);
  return result;
};

/* -------- GET ALL -------- */
exports.getAll = async ({
  page = 1,
  limit = 10,
  search = "",
  client_id = null,
}) => {
  const cleanLimit = parseInt(limit, 10) || 10;
  const cleanOffset = (parseInt(page, 10) - 1) * cleanLimit;

  let whereConditions = [];
  let params = [];

  if (search) {
    whereConditions.push(`(u.name LIKE ? OR u.email LIKE ? OR u.phone LIKE ? OR p.title LIKE ?)`);
    const searchVal = `%${search}%`;
    params.push(searchVal, searchVal, searchVal, searchVal);
  }

  if (client_id && client_id !== 'null') {
    whereConditions.push(`oc.client_id = ?`);
    params.push(client_id);
  }

  const whereClause = whereConditions.length ? `WHERE ${whereConditions.join(" AND ")}` : "";

  /* ============================================================
     1️⃣ FETCH ONBOARDING RECORDS
     ============================================================ */
  const onboardSql = `
    SELECT 
      oc.*,
      u.name AS client_name, u.email AS client_email, u.phone AS client_phone,
      p.title AS package_name, p.price AS package_price, p.featured_point AS points
    FROM onboard_clients oc
    LEFT JOIN users u ON u.id = oc.client_id
    LEFT JOIN packages p ON p.id = oc.package_id
    ${whereClause}
    ORDER BY oc.id DESC 
    LIMIT ? OFFSET ?
  `;

  const [onboards] = await db.query(onboardSql, [...params, cleanLimit, cleanOffset]);

  if (!onboards || onboards.length === 0) {
    return { rows: [], total: 0 };
  }

  // Get all Onboard IDs to find their specific invoices
  const onboardIds = onboards.map(o => o.id);

  /* ============================================================
     2️⃣ FETCH LINKED INVOICES (Strictly by onboard_id)
     ============================================================ */
  const invoiceSql = `
    SELECT 
        id, 
        onboard_id, 
        invoice_no, 
        client_id,
        package_id,
        invoice_date,
        amount,
        status, 
        invoice_url, 
        created_at 
    FROM invoices 
    WHERE onboard_id IN (?)
  `;

  // db.query handles the array [onboardIds] safely
  const [invoices] = await db.query(invoiceSql, [onboardIds]);

  /* ============================================================
     3️⃣ FETCH LINKED QUOTATIONS
     ============================================================ */
  const quotationSql = `
    SELECT q.*, p.title AS package_title
    FROM quotations q
    LEFT JOIN packages p ON p.id = q.package_id
    WHERE q.client_id IN (?)
  `;
  const [quotations] = await db.query(quotationSql, [onboardIds]);

  /* ============================================================
     4️⃣ DATA MAPPING (Combining everything)
     ============================================================ */
  const rows = onboards.map(o => {
    // We filter the global invoices array to find matches for this specific row
    const rowInvoices = invoices.filter(inv => inv.onboard_id === o.id);
    const rowQuotes = quotations.filter(q => q.onboard_id === o.id);

    return {
      ...o,
      invoices: rowInvoices, // This is now an array of invoices for this specific onboard_id
      quotations: rowQuotes,
      // Calculate remaining balance for UI display
      topay: parseFloat(o.total_amount || 0) - parseFloat(o.down_payment || 0),
      invoice_count: rowInvoices.length
    };
  });

  /* ==========================
     5️⃣ TOTAL COUNT
     ========================== */
  const countSql = `SELECT COUNT(*) AS total FROM onboard_clients oc LEFT JOIN users u ON u.id = oc.client_id ${whereClause}`;
  const [countResult] = await db.query(countSql, params);

  return {
    rows,
    total: countResult[0]?.total || 0
  };
};


/* -------- GET BY ID -------- */
exports.getById = async (id) => {
  const [rows] = await db.execute(
    `SELECT * FROM onboard_clients WHERE id = ?`,
    [id]
  );
  return rows[0];
};

/* -------- UPDATE -------- */
exports.update = async (id, data) => {
  const sql = `
    UPDATE onboard_clients SET
      package_id = ?, project_duration = ?, total_payment_receivable = ?,
      payment_type = ?, start_date = ?, duration_of_emi = ?, down_payment = ?,
      gst = ?, client_gst = ?, cgst = ?, sgst = ?, gstTotal = ?, topay = ?,
      balance_amount = ?, package_total = ?, discount_amount = ?, total_ammount = ?
    WHERE id = ?
  `;

  const params = [
    data.package_id,
    data.project_duration,
    data.total_payment_receivable,
    data.payment_type,
    data.start_date,
    data.duration_of_emi,
    data.down_payment,
    data.gst ? 1 : 0,
    data.client_gst,
    data.cgst,
    data.sgst,
    data.gstTotal,
    data.topay,
    data.balance_amount,
    data.package_total,
    data.discount_amount,
    data.total_ammount,
    id
  ];

  await db.execute(sql, params);
};

/* -------- DELETE -------- */
exports.remove = async (id) => {
  await db.execute(`DELETE FROM onboard_clients WHERE id = ?`, [id]);
};
