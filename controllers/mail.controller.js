const mailService = require("../services/mail.service");
const path = require("path");

exports.sendQuotationMail = async (req, res) => {
  try {
    const { email, quotation_url } = req.body;

    if (!email || !quotation_url) {
      return res.status(400).json({
        success: false,
        message: "email and quotation_url are required",
      });
    }

    // Convert URL to file system path
    const pdfPath = path.join(
      __dirname,
      "..",
      quotation_url
    );
console.log("pdfPath" + pdfPath);
    await mailService.sendQuotationEmail({
      to: email,
      subject: "Your Quotation PDF",
      message: "Please find your quotation attached.",
      pdfPath,
    });

    res.json({
      success: true,
      message: "Quotation email sent successfully",
    });
  } catch (error) {
    console.error("Mail Error:", error.message);
    res.status(500).json({
      success: false,
      message: error.message || "Failed to send email",
    });
  }
};
