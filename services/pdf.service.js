const puppeteer = require("puppeteer");
const path = require("path");
const fs = require("fs");

const pdfPath = path.join(__dirname, "../uploads/pdfs");
if (!fs.existsSync(pdfPath)) fs.mkdirSync(pdfPath, { recursive: true });

async function generatePdf(html, fileName) {
  // Validate inputs
  if (!html) {
    throw new Error("HTML content is required");
  }
  if (!fileName || typeof fileName !== "string") {
    throw new Error("File name must be a non-empty string");
  }

  const browser = await puppeteer.launch({
    headless: "new",
    args: ["--no-sandbox", "--disable-setuid-sandbox"],
  }); 

  const page = await browser.newPage();
  await page.setContent(html, { waitUntil: "networkidle0" });

  const filePath = path.join(pdfPath, fileName);
  
  await page.pdf({
    path: filePath,
    format: "A4",
    printBackground: true,
  });

  await browser.close();
  return fileName;
}

module.exports = generatePdf;
