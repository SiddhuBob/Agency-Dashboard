const { createTasksByOnboardClient } = require("../models/departmentTaskModel");
const OnboardClient = require("../models/onboardClientModel");
const { autoGenerateInvoice } = require("./invoice.controller");

/* ---------------- CREATE ---------------- */
exports.createOnboardClient = async (req, res) => {
  try {
    const n = (v) => (v === "" || v === undefined ? 0 : Number(v));
    const s = (v) => (v === "" ? null : v);

    const data = {
      package_id: n(req.body.package_id),
      total_payment_receivable: n(req.body.total_payment_receivable),
      payment_type: req.body.payment_type,
      start_date: s(req.body.start_date),
      duration_of_emi: n(req.body.duration_of_emi),
      down_payment: n(req.body.down_payment),
      seller_id: n(req.body.seller_id),
      client_id: n(req.body.client_id),
      gst: Boolean(req.body.gst),
      client_gst: s(req.body.client_gst),
      gstTotal: n(req.body.gstTotal),
      topay: n(req.body.topay),
      balance_amount: n(req.body.balance_amount),
      package_total: n(req.body.package_total),
      discount_amount: n(req.body.discount_amount),
      total_amount: n(req.body.total_amount),
      business_name: s(req.body.business_name),
      address: s(req.body.address),
      pan_card_number: s(req.body.pan_card_number),
      department_ids: req.body.department_ids || [],
    };

    // 1️⃣ Create onboard client
    const result = await OnboardClient.create(data);
    const onboardId = result.insertId;
    if (!onboardId) {
      return res.status(500).json({
        success: false,
        message: "Failed to create onboard client",
      });
    } else {
      console.log("Onboard Client Created with ID:", onboardId);
      createTasksByOnboardClient(onboardId);
    }

    // 2️⃣ Generate invoice
    const invoice = await autoGenerateInvoice(onboardId, data.down_payment);
    if (invoice) {
      return res.status(201).json({
        success: true,
        message: "Invoice PDF generated and saved successfully",
        invoice_id: invoice.invoice_id,
        pdf_url: invoice.pdf_url,
        download_url: `${process.env.BASE_URL || "http://localhost:4000"}${invoice.pdf_url}`,
        invoice_no: invoice.invoice_no,
        payment_summary: invoice.payment_summary,
      });

    }

    return res.status(500).json({
      success: false,
      message: "Failed to generate invoice PDF",
    });

  } catch (err) {
    console.error(err);
    res.status(500).json({
      success: false,
      message: err.message,
    });
  }
};


/* ---------------- GET ALL ---------------- */
exports.getOnboardClients = async (req, res) => {
  try {
    const page = parseInt(req.query.page) || 1;
    const limit = parseInt(req.query.limit) || 10;
    const search = req.query.search || "";
    const client_id = req.query.client_id || null;

    const { rows, total } = await OnboardClient.getAll({
      page,
      limit,
      search,
      client_id,
    });

    res.status(200).json({
      success: true,
      data: rows,
      pagination: {
        total,
        page,
        limit,
        totalPages: Math.ceil(total / limit),
      },
    });
  } catch (err) {
    res.status(500).json({ success: false, message: err.message });
  }
};


/* ---------------- GET BY ID ---------------- */
exports.getOnboardClientById = async (req, res) => {
  try {
    const data = await OnboardClient.getById(req.params.id);
    if (!data) {
      return res.status(404).json({ success: false, message: "Onboard client not found" });
    }
    res.json({ success: true, data });
  } catch (err) {
    res.status(500).json({ success: false, message: err.message });
  }
};

/* ---------------- UPDATE ---------------- */
exports.updateOnboardClient = async (req, res) => {
  try {
    const n = (v) => (v === "" || v === undefined ? 0 : Number(v));
    const s = (v) => (v === "" ? null : v);

    const data = {
      package_id: req.body.package_id,
      project_duration: s(req.body.project_duration),
      total_payment_receivable: n(req.body.total_payment_receivable),
      payment_type: req.body.payment_type,
      start_date: s(req.body.start_date),
      duration_of_emi: n(req.body.duration_of_emi),
      down_payment: n(req.body.down_payment),
      gst: Boolean(req.body.gst),
      client_gst: s(req.body.client_gst),
      cgst: n(req.body.cgst),
      sgst: n(req.body.sgst),
      gstTotal: n(req.body.gstTotal),
      topay: n(req.body.topay),
      balance_amount: n(req.body.balance_amount),
      package_total: n(req.body.package_total),
      discount_amount: n(req.body.discount_amount),
      total_ammount: n(req.body.total_ammount)
    };

    await OnboardClient.update(req.params.id, data);
    res.json({ success: true, message: "Updated successfully" });

  } catch (err) {
    res.status(500).json({ success: false, message: err.message });
  }
};

/* ---------------- DELETE ---------------- */
exports.deleteOnboardClient = async (req, res) => {
  try {
    await OnboardClient.remove(req.params.id);
    res.json({ success: true, message: "Deleted successfully" });
  } catch (err) {
    res.status(500).json({ success: false, message: err.message });
  }
};
