const puppeteer = require("puppeteer");
const path = require("path");
const fs = require("fs");

const pdfPath = path.join(__dirname, "../uploads/pdfs");
if (!fs.existsSync(pdfPath)) fs.mkdirSync(pdfPath, { recursive: true });

async function generatePdf(html, fileName) {
  const browser = await puppeteer.launch({
    headless: "new",
    args: ["--no-sandbox", "--disable-setuid-sandbox"],
  });

  const page = await browser.newPage();
  await page.setContent(html, { waitUntil: "networkidle0" });

  await page.pdf({
    path: path.join(pdfPath, fileName),
    format: "A4",
    printBackground: true,
  });

  await browser.close();
  return fileName;
}

module.exports = generatePdf;
