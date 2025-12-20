// app.js
const express = require('express');
const bodyParser = require('body-parser');
const cors = require('cors');
const dotenv = require('dotenv');
const path = require("path");
dotenv.config();

require('./config/db'); // initialize DB connection

const userRoutes = require('./routes/userRoutes');
const categoryRoutes = require('./routes/categoryRoutes');
const subcategoryRoutes = require('./routes/subcategoryRoutes');
const packageRoutes = require('./routes/packageRoutes');
const onboardClientRoutes = require("./routes/onboardClientRoutes");
const pdfRoutes = require("./routes/pdf.routes");
const quotationRoutes = require("./routes/quotation.routes");
const htmlToPdf = require('./utils/htmlToPdf');
const mailRoutes = require("./routes/mail.routes");
const app = express();

app.use(cors());
app.use(bodyParser.json());
app.use(bodyParser.urlencoded({ extended: true }));

app.use('/api/users', userRoutes);
app.use('/api/categories', categoryRoutes);
app.use('/api/subcategories', subcategoryRoutes);
app.use('/api/packages', packageRoutes);
app.use("/api/onboard-clients", onboardClientRoutes);
app.use("/uploads", express.static("uploads"));

app.use("/api/pdfs", express.static(path.join(__dirname, "uploads/pdfs")));
app.use("/api", pdfRoutes);
app.use("/api/quotation", quotationRoutes);
app.use("/api/mail", mailRoutes);
app.use("/public", express.static("public"));
const PORT = process.env.PORT || 5000;

app.listen(PORT, () => {
  console.log(`Server running at http://localhost:${PORT}`);
});
