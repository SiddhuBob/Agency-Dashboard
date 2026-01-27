const express = require("express");
const router = express.Router();
const controller = require("../controllers/invoice.controller");

// Generate invoice HTML (existing)
router.get("/onboard/:id", controller.generateInvoice);

// Create invoice PDF from onboard_id (NEW - Main endpoint)
router.post("/create-from-onboard", controller.createInvoiceFromOnboard);

// Create invoice PDF with manual data
router.post("/create-pdf", controller.createInvoicePdf);

// Get all invoices
router.get("/", controller.getAllInvoices);

// Get invoice by ID
router.get("/:id", controller.getInvoiceById);

module.exports = router;
