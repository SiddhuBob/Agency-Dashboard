const puppeteer = require("puppeteer");
const path = require("path");
const fs = require("fs");

const imageToBase64 = (filePath) => {
  if (!fs.existsSync(filePath)) {
    throw new Error(`Image not found: ${filePath}`);
  }
  const bitmap = fs.readFileSync(filePath);
  const ext = path.extname(filePath).substring(1);
  return `data:image/${ext};base64,${bitmap.toString("base64")}`;
};

const htmlToPdf = async (html, fileName) => {
  const browser = await puppeteer.launch({
    headless: "new",
    args: ["--no-sandbox", "--disable-setuid-sandbox"],
  });

  try {
    const page = await browser.newPage();

    const headerBase64 = imageToBase64(path.join(__dirname, "../assets/header.jpeg"));
    const footerBase64 = imageToBase64(path.join(__dirname, "../assets/footer.jpeg"));

    await page.setContent(html, { waitUntil: "networkidle0" });

    const filePath = path.join(__dirname, "../uploads/pdfs", fileName);

    await page.pdf({
      path: filePath,
      format: "A4",
      printBackground: true,
      displayHeaderFooter: true,

      // Templates must have explicit sizing to avoid overlapping content
      headerTemplate: `
        <div style="width:100%; height:140px; margin:0; padding:0; -webkit-print-color-adjust: exact;">
          <img src="${headerBase64}" style="width:100%; height:100%; object-fit: cover;" />
        </div>
      `,

      footerTemplate: `
        <div style="width:100%; height:90px; margin:0; padding:0; -webkit-print-color-adjust: exact;">
          <img src="${footerBase64}" style="width:100%; height:100%; object-fit: cover;" />
        </div>
      `,

      // These margins MUST accommodate the header/footer height
      margin: {
        top: "140px",
        bottom: "100px",
        left: "0px",
        right: "0px",
      },
    });

    await browser.close();
    return filePath;
  } catch (err) {
    await browser.close();
    throw err;
  }
};

module.exports = htmlToPdf;