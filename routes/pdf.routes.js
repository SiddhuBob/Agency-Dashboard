const express = require("express");
const router = express.Router();
const { createQuotationPdf } = require("../controllers/pdf.controller");

// ✅ GET only (no JSON parsing issue)
router.get("/generate-quotation", createQuotationPdf);

module.exports = router;
