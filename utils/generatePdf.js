const PDFDocument = require("pdfkit");
const fs = require("fs");

module.exports = ({
  filePath,
  client,
  pkg,
  quotation_amount,
  quotation_offer,
  quotation_pay_amount,
}) => {
  return new Promise((resolve, reject) => {
    const doc = new PDFDocument({ margin: 50 });
    const stream = fs.createWriteStream(filePath);

    doc.pipe(stream);

    // Header
    doc.fontSize(20).text("QUOTATION", { align: "center" });
    doc.moveDown();

    // Client details
    doc.fontSize(12).text(`Client Name: ${client.name}`);
    doc.text(`Email: ${client.email}`);
    doc.text(`Phone: ${client.phone || "-"}`);
    doc.moveDown();

    // Package details
    doc.text(`Package Name: ${pkg.name}`);
    doc.text(`Amount: ₹${quotation_amount}`);
    doc.text(`Offer: ₹${quotation_offer}`);
    doc.moveDown();

    doc
      .fontSize(14)
      .text(`Payable Amount: ₹${quotation_pay_amount}`, {
        underline: true,
      });

    // Footer
    doc.moveDown(4);
    doc.fontSize(10).text("This is a system generated quotation", {
      align: "center",
    });

    doc.end();

    stream.on("finish", resolve);
    stream.on("error", reject);
  });
};
