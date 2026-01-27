const puppeteer = require("puppeteer");
const path = require("path");
const fs = require("fs");

const imageToBase64 = (filePath) => {
  if (!fs.existsSync(filePath)) {
    // Return a placeholder or log error instead of crashing the whole process
    console.error(`Image not found: ${filePath}`);
    return ""; 
  }
  const bitmap = fs.readFileSync(filePath);
  const ext = path.extname(filePath).substring(1);
  return `data:image/${ext};base64,${bitmap.toString("base64")}`;
};

const htmlToPdf = async (html, fileName) => {
  // Validate inputs
  if (!html) {
    throw new Error("HTML content is required");
  }
  if (!fileName || typeof fileName !== "string") {
    throw new Error("File name must be a non-empty string");
  }

  // 1. Ensure Directory Exists
  const pdfDir = path.join(__dirname, "../uploads/pdfs");
  if (!fs.existsSync(pdfDir)) {
    fs.mkdirSync(pdfDir, { recursive: true });
  }

  const browser = await puppeteer.launch({
    headless: "new",
    args: ["--no-sandbox", "--disable-setuid-sandbox"],
  });

  try {
    const page = await browser.newPage();

    // 2. Prepare Images
    const headerBase64 = imageToBase64(path.join(__dirname, "../assets/header.jpeg"));
    const footerBase64 = imageToBase64(path.join(__dirname, "../assets/footer.jpeg"));

    await page.setContent(html, { waitUntil: "networkidle0" });

    const filePath = path.join(pdfDir, fileName);

    await page.pdf({
      path: filePath,
      format: "A4",
      printBackground: true,
      displayHeaderFooter: true,
      // Added font-size: 0 to div to prevent extra spacing issues
      headerTemplate: `
        <div style="width:100%; height:140px; font-size: 10px; margin:0; padding:0; -webkit-print-color-adjust: exact;">
          <img src="${headerBase64}" style="width:100%; height:100%; object-fit: contain;" />
        </div>
      `,
      footerTemplate: `
        <div style="width:100%; height:90px; font-size: 10px; margin:0; padding:0; -webkit-print-color-adjust: exact;">
          <img src="${footerBase64}" style="width:100%; height:100%; object-fit: contain;" />
        </div>
      `,
      margin: {
        top: "170px",
        bottom: "100px",
        left: "10px",
        right: "10px",
      },
    });

    return filePath;
  } catch (err) {
    console.error("PDF Generation Error:", err);
    throw err;
  } finally {
    // 3. Always close the browser, success or failure
    await browser.close();
  }
};

module.exports = htmlToPdf;