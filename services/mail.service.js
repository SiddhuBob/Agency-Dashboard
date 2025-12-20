const transporter = require("../utils/mailer");
const path = require("path");
const fs = require("fs");

exports.sendQuotationEmail = async ({
  to,
  subject,
  message,
  pdfPath,
}) => {
  if (!fs.existsSync(pdfPath)) {
    throw new Error("PDF file not found");
  }

  return transporter.sendMail({
    from: `"SKDM Quotation" <${process.env.MAIL_USER}>`,
    to,
    subject,
    text: message,
    attachments: [
      {
        filename: "quotation.pdf",
        path: path.resolve(pdfPath),
        contentType: "application/pdf",
      },
    ],
  });
};
