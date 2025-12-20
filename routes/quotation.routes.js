const express = require("express");
const router = express.Router();
const controller = require("../controllers/quotation.controller");

router.post("/create", controller.createQuotation);
router.get("/", controller.getAllQuotations);
router.get("/:id", controller.getQuotationById);
router.put("/:id", controller.updateQuotation);
router.delete("/:id", controller.deleteQuotation);

module.exports = router;
