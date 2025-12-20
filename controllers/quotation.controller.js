const quotationService = require("../services/quotation.service");
const quotationTemplate = require("../templates/quotation.template");
const quotationModel = require("../models/quotation.model");
const htmlToPdf = require("../utils/htmlToPdf");

/**
 * CREATE quotation + PDF
 */
exports.createQuotation = async (req, res) => {
  try {
    const { client_id, package_id } = req.body;

    if (!client_id || !package_id) {
      return res.status(400).json({
        success: false,
        message: "client_id and package_id are required",
      });
    }

    // 1️⃣ Fetch client & package
    const { client, pkg } =
      await quotationService.getClientAndPackage({
        client_id,
        package_id,
      });

    // 2️⃣ Generate HTML
    const htmlContent = quotationTemplate({ client, pkg });

    // 3️⃣ File name
    const fileName = `quotation-${client.name.replace(/\s+/g, "_")}-${pkg.slug}.pdf`;

    // 4️⃣ Generate PDF
    const pdfPath = await htmlToPdf(htmlContent, fileName);
    const pdfUrl = `/uploads/pdfs/${fileName}`;

    // 5️⃣ Calculate amounts
    const quotationData = {
      quotation_url: pdfUrl,
      quotation_amount: pkg.price,
      quotation_offer: pkg.discount_price || 0,
      quotation_pay_amount:
        pkg.discount_price > 0
          ? pkg.price - pkg.discount_price
          : pkg.price,
      client_id,
      package_id,
    };

    // 6️⃣ Save to DB
    const quotationId = await quotationModel.saveQuotation(quotationData);

    res.status(201).json({
      success: true,
      message: "Quotation generated & saved successfully",
      quotation_id: quotationId,
      pdf_url: pdfUrl,
    });
  } catch (error) {
    console.error("Controller Error:", error.message);
    res.status(500).json({
      success: false,
      message: error.message,
    });
  }
};

/**
 * GET all quotations
 */
exports.getAllQuotations = async (req, res) => {
  try {
    const page = parseInt(req.query.page) || 1;
    const limit = parseInt(req.query.limit) || 10;
    const search = req.query.search || "";

    const { rows, total } = await quotationModel.getAllQuotations({
      page,
      limit,
      search,
    });

    const data = rows.map((row) => ({
      quotation_id: row.quotation_id,
      quotation_url: row.quotation_url,
      quotation_amount: row.quotation_amount,
      quotation_offer: row.quotation_offer,
      quotation_pay_amount: row.quotation_pay_amount,
      created_at: row.created_at,

      packageData: {
        id: row.pkg_id,
        title: row.pkg_title,
        slug: row.pkg_slug,
        short_description: row.pkg_short_description,
        description: row.pkg_description,
        price: row.pkg_price,
        discount_price: row.pkg_discount_price,
        features: row.pkg_features,
        offer: row.pkg_offer,
        image: row.pkg_image,
        type: row.pkg_type,
      },

      client_id: row.client_id,
      client_name: row.client_name,
      client_email: row.client_email,
      client_phone: row.client_phone,
    }));

    res.status(200).json({
      success: true,
      data,
      pagination: {
        total,
        page,
        limit,
        totalPages: Math.ceil(total / limit),
      },
    });
  } catch (error) {
    console.error("Pagination Error:", error.message);
    res.status(500).json({
      success: false,
      message: error.message,
    });
  }
};

/**
 * GET quotation by ID
 */
exports.getQuotationById = async (req, res) => {
  try {
    const quotation = await quotationModel.getQuotationById(req.params.id);

    if (!quotation) {
      return res.status(404).json({
        success: false,
        message: "Quotation not found",
      });
    }

    res.json({ success: true, data: quotation });
  } catch (error) {
    res.status(500).json({ success: false, message: error.message });
  }
};

/**
 * UPDATE quotation
 */
exports.updateQuotation = async (req, res) => {
  try {
    const { quotation_amount, quotation_offer } = req.body;

    const quotation_pay_amount =
      quotation_offer > 0
        ? quotation_amount - quotation_offer
        : quotation_amount;

    const updated = await quotationModel.updateQuotation(req.params.id, {
      quotation_amount,
      quotation_offer,
      quotation_pay_amount,
    });

    if (!updated) {
      return res.status(404).json({
        success: false,
        message: "Quotation not found",
      });
    }

    res.json({
      success: true,
      message: "Quotation updated successfully",
    });
  } catch (error) {
    res.status(500).json({ success: false, message: error.message });
  }
};

/**
 * DELETE quotation
 */
exports.deleteQuotation = async (req, res) => {
  try {
    const deleted = await quotationModel.deleteQuotation(req.params.id);

    if (!deleted) {
      return res.status(404).json({
        success: false,
        message: "Quotation not found",
      });
    }

    res.json({
      success: true,
      message: "Quotation deleted successfully",
    });
  } catch (error) {
    res.status(500).json({ success: false, message: error.message });
  }
};
