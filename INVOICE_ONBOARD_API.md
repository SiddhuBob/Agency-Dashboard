# Invoice Generation from Onboard ID - API Documentation

## Base URL
```
http://localhost:5000/api/invoice
```
Or for production:
```
https://agency-api.shreekrishnadigital.com/api/invoice
```

---

## 1. Create Invoice PDF from Onboard ID (Main Endpoint)

### Endpoint
```
POST /create-from-onboard
```

### Description
This endpoint accepts an `onboard_id`, fetches all related data (onboard client, package, and client/user information), generates an invoice PDF with payment summary, and saves it to the database.

### Headers
```
Content-Type: application/json
```

### Request Body (JSON)
```json
{
  "onboard_id": 1
}
```

### Field Descriptions

| Field | Type | Required | Description |
|-------|------|----------|-------------|
| `onboard_id` | integer | Yes | The ID of the onboard client record |

### Success Response (201 Created)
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

### Error Responses

#### 400 Bad Request - Missing onboard_id
```json
{
  "success": false,
  "message": "onboard_id is required"
}
```

#### 404 Not Found - Onboard client not found
```json
{
  "success": false,
  "message": "Onboard client not found"
}
```

#### 500 Internal Server Error
```json
{
  "success": false,
  "message": "Failed to generate invoice PDF"
}
```

---

## 2. Get All Invoices

### Endpoint
```
GET /
```

### Query Parameters

| Parameter | Type | Required | Description |
|-----------|------|----------|-------------|
| `page` | integer | No | Page number (default: 1) |
| `limit` | integer | No | Items per page (default: 10) |
| `search` | string | No | Search by client name, email, or invoice number |
| `client_id` | integer | No | Filter by client ID |

### Example Request
```
GET /api/invoice?page=1&limit=10&search=John&client_id=30
```

### Success Response (200 OK)
```json
{
  "success": true,
  "data": [
    {
      "id": 1,
      "invoice_url": "/uploads/pdfs/invoice-INV-1-John_Doe-1705312800000.pdf",
      "client_id": 30,
      "package_id": 120,
      "onboard_id": 1,
      "invoice_no": "INV-1-1705312800000",
      "invoice_date": "2024-01-15",
      "created_at": "2024-01-15T10:30:00.000Z",
      "client_name": "John Doe",
      "client_email": "john@example.com",
      "package_name": "Premium Package"
    }
  ],
  "pagination": {
    "total": 50,
    "page": 1,
    "limit": 10,
    "totalPages": 5,
    "hasNextPage": true,
    "hasPrevPage": false
  }
}
```

---

## 3. Get Invoice by ID

### Endpoint
```
GET /:id
```

### URL Parameters

| Parameter | Type | Required | Description |
|-----------|------|----------|-------------|
| `id` | integer | Yes | Invoice ID |

### Example Request
```
GET /api/invoice/1
```

### Success Response (200 OK)
```json
{
  "success": true,
  "data": {
    "id": 1,
    "invoice_url": "/uploads/pdfs/invoice-INV-1-John_Doe-1705312800000.pdf",
    "client_id": 30,
    "package_id": 120,
    "onboard_id": 1,
    "invoice_no": "INV-1-1705312800000",
    "invoice_date": "2024-01-15",
    "created_at": "2024-01-15T10:30:00.000Z",
    "client_name": "John Doe",
    "client_email": "john@example.com",
    "client_phone": "+91 9876543210",
    "package_name": "Premium Package"
  }
}
```

### Error Response (404 Not Found)
```json
{
  "success": false,
  "message": "Invoice not found"
}
```

---

## Postman Collection Setup

### Step 1: Create Invoice from Onboard ID

1. **Method**: POST
2. **URL**: `http://localhost:5000/api/invoice/create-from-onboard`
3. **Headers**:
   - Key: `Content-Type`
   - Value: `application/json`
4. **Body** (raw JSON):
```json
{
  "onboard_id": 1
}
```

### Step 2: Get All Invoices

1. **Method**: GET
2. **URL**: `http://localhost:5000/api/invoice?page=1&limit=10`
3. **Query Params** (optional):
   - `search`: Search term
   - `client_id`: Filter by client ID
   - `page`: Page number
   - `limit`: Items per page

### Step 3: Get Invoice by ID

1. **Method**: GET
2. **URL**: `http://localhost:5000/api/invoice/1`

---

## Example cURL Commands

### Create Invoice from Onboard ID
```bash
curl -X POST http://localhost:5000/api/invoice/create-from-onboard \
  -H "Content-Type: application/json" \
  -d '{
    "onboard_id": 1
  }'
```

### Get All Invoices
```bash
curl -X GET "http://localhost:5000/api/invoice?page=1&limit=10&search=John"
```

### Get Invoice by ID
```bash
curl -X GET http://localhost:5000/api/invoice/1
```

---

## Invoice PDF Features

The generated invoice PDF includes:

1. **Invoice Header**
   - Invoice number
   - Invoice date
   - Status badge (Paid/Pending)

2. **Client Information**
   - Client name
   - Client email
   - Client phone

3. **Package Details**
   - Package name as invoice item
   - Discount (if applicable)

4. **Payment Summary**
   - Package Total
   - Discount Amount
   - GST Total (if applicable)
   - Down Payment
   - Total Amount
   - Total Payment Receivable
   - To Pay
   - Balance Amount
   - Payment Type
   - EMI Duration (if applicable)

---

## Database Setup

Before using the API, make sure to run the SQL script to create the invoices table:

```sql
-- Run the SQL file: database/invoices_table.sql
```

The table includes:
- `id`: Primary key
- `invoice_url`: PDF file path
- `client_id`: Reference to users table
- `package_id`: Reference to packages table
- `onboard_id`: Reference to onboard_clients table
- `invoice_no`: Invoice number
- `invoice_date`: Invoice date
- `created_at`: Timestamp
- `updated_at`: Timestamp

---

## Notes

1. **Invoice Number Format**: `INV-{onboard_id}-{timestamp}`
2. **PDF Storage**: Generated PDFs are saved in `/uploads/pdfs/` directory
3. **Status Determination**: Status is automatically set to "Paid" if balance_amount is 0 or less, otherwise "Pending"
4. **Payment Summary**: All financial calculations are based on the onboard client data
5. **File Naming**: PDFs are named as `invoice-{invoiceNo}-{clientName}-{timestamp}.pdf`

---

## Testing Checklist

- [ ] Test with valid onboard_id
- [ ] Test with invalid/non-existent onboard_id (should return 404)
- [ ] Test with missing onboard_id (should return 400)
- [ ] Verify PDF is generated correctly
- [ ] Verify payment summary is accurate
- [ ] Verify invoice is saved to database
- [ ] Test GET all invoices endpoint
- [ ] Test GET invoice by ID endpoint
- [ ] Test pagination
- [ ] Test search functionality
- [ ] Test client_id filter

