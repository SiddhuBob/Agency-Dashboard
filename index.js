// app.js
const express = require('express');
const bodyParser = require('body-parser');
const cors = require('cors');
const dotenv = require('dotenv');
const path = require("path");
const axios = require('axios');
dotenv.config();

require('./config/db'); // initialize DB connection

const userRoutes = require('./routes/userRoutes');
const categoryRoutes = require('./routes/categoryRoutes');
const subcategoryRoutes = require('./routes/subcategoryRoutes');
const packageRoutes = require('./routes/packageRoutes');
const onboardClientRoutes = require("./routes/onboardClientRoutes");
const pdfRoutes = require("./routes/pdf.routes");
const quotationRoutes = require("./routes/quotation.routes");
const mailRoutes = require("./routes/mail.routes");
const invoiceRoutes = require("./routes/invoice.routes");
const accessRoutes = require("./routes/accessRoutes");
const gmbRoutes = require("./routes/gmb.routes");
const employeeRoutes = require("./routes/employeeRoutes");
const employeeDocumentRoutes = require("./routes/employeeDocumentRoutes");
const departmentRoutes = require('./routes/department.routes');
const departmentTaskRoutes = require('./routes/departmentTaskRoutes');
const app = express();

app.use(cors());
app.use(bodyParser.json());
app.use(bodyParser.urlencoded({ extended: true }));

app.use('/api/users', userRoutes);
app.use("/api/employees", employeeRoutes);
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
app.use("/api/invoice", invoiceRoutes);

// app.use("/api/gmb", gmbRoutes);
app.use("/api/places", gmbRoutes);

app.use("/api/access", accessRoutes);

app.use("/api/employee-documents", employeeDocumentRoutes);

app.use('/api/departments', departmentRoutes);

app.use('/api/department-task', departmentTaskRoutes);

// app.get('/api/places/', async (req, res) => {
//   const { input } = req.query;

//   if (!input) {
//       return res.status(400).json({ error: 'Input text is required' });
//   }

//   try {
//       // We use the "Place Autocomplete" endpoint
//       const response = await axios.get('https://maps.googleapis.com/maps/api/place/autocomplete/json', {
//           params: {
//               input: input,
//               key: process.env.GOOGLE_API_KEY,
//               // Optional: Restrict results to specific types (e.g., cities, addresses)
//               types: 'establishment',
//               // Optional: Restrict to a specific country (e.g., US)
//               // components: 'country:us' 
//           }
//       });

//       // Send back only the predictions list
//       res.json(response.data);

//   } catch (error) {
//       console.log('Google API Error:', error.message);
//       res.status(500).json({ error: 'Failed to fetch places' });
//   }
// });



const PORT = process.env.PORT || 5000;

app.listen(PORT, () => {
  console.log(`Server running at http://localhost:${PORT}`);
});
