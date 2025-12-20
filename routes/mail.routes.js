const express = require("express");
const router = express.Router();
const mailController = require("../controllers/mail.controller");

router.post(
  "/send-mail",
  mailController.sendQuotationMail
);

module.exports = router;
