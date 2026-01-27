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
      await quotationService({
        client_id,
        package_id,
      });

    // Validate required fields
    if (!client || !pkg) {
      return res.status(404).json({
        success: false,
        message: "Client or package not found",
      });
    }

    if (!client.name || !pkg.slug) {
      return res.status(400).json({
        success: false,
        message: "Client name or package slug is missing",
      });
    }

    // 2️⃣ Generate HTML
    const htmlContent = quotationTemplate({ client, pkg });

    // 3️⃣ File name (with fallback for safety)
    const clientName = (client.name || "client").replace(/\s+/g, "_");
    const packageSlug = pkg.slug || "package";
    const fileName = `quotation-${clientName}-${packageSlug}-${Date.now()}.pdf`;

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
    const page = Math.max(parseInt(req.query.page) || 1, 1);
    const limit = Math.max(parseInt(req.query.limit) || 10, 1);
    const search = req.query.search || "";
    const client_id = req.query.client_id || null;

    const { rows, total } = await quotationModel.fetchAllQuotations({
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
        hasNextPage: page < Math.ceil(total / limit),
        hasPrevPage: page > 1,
      },
    });
  } catch (error) {
    console.error("Pagination Error:", error);
    res.status(500).json({
      success: false,
      message: "Failed to fetch quotations",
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
