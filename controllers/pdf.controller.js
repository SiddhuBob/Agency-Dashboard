const generatePdf = require("../utils/generatePdf");
// const quotationTemplate = require("../templates/quotation.html");
const quotationHtml = require("../templates/quotation.html");

exports.createQuotationPdf = async (req, res) => {
  try {
    console.log("Generate quotation API hit");

    // 🔥 Manual backend data (as you requested)
    const data = {
      packageName: "Silver Package",
      price: "1,44,999/-",
    };

    const html = quotationHtml();
    const fileName = `quotation-${Date.now()}.pdf`;

    await generatePdf(html, fileName);

    res.json({
      success: true,
      downloadUrl: `https://agency-api.shreekrishnadigital.com/api/pdfs/${fileName}`,
    });
  } catch (err) {
    console.error(err);
    res.status(500).json({ error: "PDF generation failed" });
  }
};
