# Invoice MVC Implementation Summary

## Overview
Complete MVC implementation for invoice generation from onboard client data with payment summary.

---

## 📁 Files Created/Modified

### 1. Models (`models/invoice.model.js`)
- ✅ `getInvoiceByOnboardId()` - Fetches onboard client data with package and user details
- ✅ `saveInvoice()` - Saves invoice record to database
- ✅ `getInvoiceById()` - Gets invoice by ID with related data
- ✅ `getAllInvoices()` - Gets all invoices with pagination and search

### 2. Controllers (`controllers/invoice.controller.js`)
- ✅ `createInvoiceFromOnboard()` - Main endpoint: Creates invoice PDF from onboard_id
- ✅ `createInvoicePdf()` - Creates invoice PDF with manual data
- ✅ `getAllInvoices()` - Gets all invoices with filters
- ✅ `getInvoiceById()` - Gets single invoice by ID
- ✅ `generateInvoice()` - Existing HTML generation endpoint

### 3. Routes (`routes/invoice.routes.js`)
- ✅ `POST /create-from-onboard` - Create invoice from onboard_id
- ✅ `POST /create-pdf` - Create invoice with manual data
- ✅ `GET /` - Get all invoices
- ✅ `GET /:id` - Get invoice by ID
- ✅ `GET /onboard/:id` - Generate invoice HTML (existing)

### 4. Templates (`templates/invoice.html.js`)
- ✅ Updated to show payment summary with:
  - Package Total
  - Discount Amount
  - GST Total
  - Down Payment
  - Total Amount
  - Total Payment Receivable
  - To Pay
  - Balance Amount
  - Payment Type
  - EMI Duration

### 5. Database (`database/invoices_table.sql`)
- ✅ SQL script to create invoices table with:
  - invoice_url
  - client_id
  - package_id
  - onboard_id
  - invoice_no
  - invoice_date
  - created_at
  - updated_at

---

## 🔄 Data Flow

```
Frontend sends onboard_id
    ↓
Controller: createInvoiceFromOnboard()
    ↓
Model: getInvoiceByOnboardId()
    ↓
Fetches:
  - Onboard client data
  - Package details
  - Client/User details
    ↓
Controller prepares:
  - Invoice number
  - Invoice items
  - Payment summary
    ↓
Template: invoice.html.js
    ↓
Generates HTML with payment summary
    ↓
htmlToPdf utility
    ↓
Generates PDF file
    ↓
Model: saveInvoice()
    ↓
Saves to database
    ↓
Returns response with PDF URL
```

---

## 📊 Invoice Data Structure

### Input (from Frontend)
```json
{
  "onboard_id": 1
}
```

### Onboard Client Data Retrieved
```javascript
{
  onboard_id: 1,
  client_id: 30,
  package_id: 120,
  balance_amount: 143578,
  client_gst: "",
  discount_amount: 83022,
  down_payment: 1400,
  duration_of_emi: 3,
  gst: false,
  gstTotal: "",
  package_total: 228000,
  payment_type: "Instalment",
  seller_id: 23,
  start_date: "2026-01-01",
  topay: 144978,
  total_amount: 144978,
  total_payment_receivable: 144978,
  // Plus client and package details
}
```

### Output Response
```json
{
  "success": true,
  "message": "Invoice PDF generated and saved successfully",
  "invoice_id": 1,
  "pdf_url": "/uploads/pdfs/invoice-INV-1-John_Doe-1705312800000.pdf",
  "download_url": "http://localhost:5000/uploads/pdfs/invoice-INV-1-John_Doe-1705312800000.pdf",
  "invoice_no": "INV-1-1705312800000",
  "payment_summary": {
    "package_total": 228000,
    "discount_amount": 83022,
    "gstTotal": 0,
    "down_payment": 1400,
    "total_amount": 144978,
    "total_payment_receivable": 144978,
    "topay": 144978,
    "balance_amount": 143578,
    "payment_type": "Instalment",
    "duration_of_emi": 3
  }
}
```

---

## 🗄️ Database Schema

### Invoices Table
```sql
CREATE TABLE `invoices` (
  `id` INT(11) NOT NULL AUTO_INCREMENT,
  `invoice_url` VARCHAR(500) NOT NULL,
  `client_id` INT(11) NOT NULL,
  `package_id` INT(11) NOT NULL,
  `onboard_id` INT(11) NOT NULL,
  `invoice_no` VARCHAR(100) NOT NULL,
  `invoice_date` DATE NOT NULL,
  `created_at` TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP,
  `updated_at` TIMESTAMP NULL DEFAULT NULL ON UPDATE CURRENT_TIMESTAMP,
  PRIMARY KEY (`id`),
  FOREIGN KEY (`client_id`) REFERENCES `users` (`id`),
  FOREIGN KEY (`package_id`) REFERENCES `packages` (`id`),
  FOREIGN KEY (`onboard_id`) REFERENCES `onboard_clients` (`id`)
);
```

---

## 🚀 API Endpoints

### Main Endpoint
```
POST /api/invoice/create-from-onboard
Body: { "onboard_id": 1 }
```

### Additional Endpoints
- `GET /api/invoice` - Get all invoices
- `GET /api/invoice/:id` - Get invoice by ID
- `POST /api/invoice/create-pdf` - Create invoice with manual data

---

## ✅ Features Implemented

1. ✅ MVC Architecture
2. ✅ Fetch onboard client data with relations
3. ✅ Generate invoice PDF with payment summary
4. ✅ Save invoice to database
5. ✅ Payment summary display:
   - Package Total
   - Discount
   - GST
   - Down Payment
   - Total Amount
   - Balance Amount
   - Payment Type
   - EMI Duration
6. ✅ Invoice number generation
7. ✅ PDF file generation and storage
8. ✅ Database persistence
9. ✅ Error handling
10. ✅ Validation

---

## 📝 Setup Instructions

1. **Run Database Migration**
   ```sql
   -- Execute: database/invoices_table.sql
   ```

2. **Test the API**
   ```bash
   POST http://localhost:5000/api/invoice/create-from-onboard
   Body: { "onboard_id": 1 }
   ```

3. **Verify PDF Generation**
   - Check `/uploads/pdfs/` directory
   - Access PDF via download_url in response

---

## 🔍 Payment Summary Calculation

The invoice automatically calculates and displays:
- **Package Total**: Original package price
- **Discount**: Discount amount applied
- **Subtotal**: Package Total - Discount
- **GST Total**: GST amount (if applicable)
- **Down Payment**: Initial payment made
- **Total Amount**: Final amount
- **Total Payment Receivable**: Total amount to be received
- **To Pay**: Amount to pay
- **Balance Amount**: Remaining balance
- **Payment Type**: Payment method (e.g., Instalment)
- **EMI Duration**: Number of months (if applicable)

---

## 📚 Documentation Files

1. `INVOICE_ONBOARD_API.md` - Complete API documentation
2. `INVOICE_API_POSTMAN.md` - Postman collection guide
3. `database/invoices_table.sql` - Database schema

---

## 🎯 Next Steps

1. Run the database migration script
2. Test the endpoint with a valid onboard_id
3. Verify PDF generation and payment summary display
4. Test all CRUD operations
5. Integrate with frontend

---

## ⚠️ Important Notes

1. Ensure `uploads/pdfs/` directory exists and is writable
2. Run database migration before using the API
3. Invoice number format: `INV-{onboard_id}-{timestamp}`
4. Status is auto-determined: "Paid" if balance_amount <= 0, else "Pending"
5. All amounts are in numbers (not formatted with commas in template - can be added if needed)

