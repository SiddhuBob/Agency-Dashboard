# Invoice PDF Generation API - Postman Documentation

## Base URL
```
http://localhost:5000/api/invoice
```
Or for production:
```
https://agency-api.shreekrishnadigital.com/api/invoice
```

---

## 1. Create Invoice PDF

### Endpoint
```
POST /create-pdf
```

### Headers
```
Content-Type: application/json
```

### Request Body (JSON)
```json
{
  "invoiceNo": "INV-2024-001",
  "date": "2024-01-15",
  "client": {
    "name": "John Doe",
    "email": "john.doe@example.com",
    "phone": "+91 9876543210"
  },
  "items": [
    {
      "description": "Web Development Service",
      "qty": 1,
      "rate": 50000
    },
    {
      "description": "SEO Optimization",
      "qty": 1,
      "rate": 15000
    },
    {
      "description": "Content Writing",
      "qty": 10,
      "rate": 500
    }
  ],
  "subtotal": 70000,
  "tax": 12600,
  "total": 82600,
  "status": "Paid"
}
```

### Field Descriptions

| Field | Type | Required | Description |
|-------|------|----------|-------------|
| `invoiceNo` | string | Yes | Invoice number (e.g., "INV-2024-001") |
| `date` | string | Yes | Invoice date (format: "YYYY-MM-DD") |
| `client` | object | Yes | Client information |
| `client.name` | string | Yes | Client full name |
| `client.email` | string | Yes | Client email address |
| `client.phone` | string | No | Client phone number |
| `items` | array | Yes | Array of invoice items (minimum 1 item) |
| `items[].description` | string | Yes | Item description |
| `items[].qty` | number | Yes | Quantity |
| `items[].rate` | number | Yes | Rate per unit |
| `subtotal` | number | Yes | Subtotal amount (before tax) |
| `tax` | number | No | Tax amount (default: 0) |
| `total` | number | Yes | Total amount (subtotal + tax) |
| `status` | string | Yes | Invoice status ("Paid" or "Pending") |

### Success Response (201 Created)
```json
{
  "success": true,
  "message": "Invoice PDF generated successfully",
  "pdf_url": "/uploads/pdfs/invoice-INV-2024-001-John_Doe-1705312800000.pdf",
  "download_url": "http://localhost:5000/uploads/pdfs/invoice-INV-2024-001-John_Doe-1705312800000.pdf",
  "invoice_no": "INV-2024-001"
}
```

### Error Responses

#### 400 Bad Request - Missing Required Fields
```json
{
  "success": false,
  "message": "Missing required fields: invoiceNo, date, client, items, subtotal, total, and status are required"
}
```

#### 400 Bad Request - Invalid Client Data
```json
{
  "success": false,
  "message": "Client name and email are required"
}
```

#### 400 Bad Request - Invalid Items
```json
{
  "success": false,
  "message": "Items must be a non-empty array"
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

## Postman Collection Setup

### Step 1: Create New Request
1. Open Postman
2. Click "New" → "HTTP Request"
3. Set method to **POST**

### Step 2: Set URL
```
http://localhost:5000/api/invoice/create-pdf
```

### Step 3: Set Headers
- Key: `Content-Type`
- Value: `application/json`

### Step 4: Set Body
1. Select "Body" tab
2. Select "raw"
3. Choose "JSON" from dropdown
4. Paste the example JSON above

### Step 5: Send Request
Click "Send" button

---

## Example cURL Command

```bash
curl -X POST http://localhost:5000/api/invoice/create-pdf \
  -H "Content-Type: application/json" \
  -d '{
    "invoiceNo": "INV-2024-001",
    "date": "2024-01-15",
    "client": {
      "name": "John Doe",
      "email": "john.doe@example.com",
      "phone": "+91 9876543210"
    },
    "items": [
      {
        "description": "Web Development Service",
        "qty": 1,
        "rate": 50000
      },
      {
        "description": "SEO Optimization",
        "qty": 1,
        "rate": 15000
      }
    ],
    "subtotal": 70000,
    "tax": 12600,
    "total": 82600,
    "status": "Paid"
  }'
```

---

## Notes

1. **PDF Storage**: Generated PDFs are saved in `/uploads/pdfs/` directory
2. **File Naming**: PDFs are named as `invoice-{invoiceNo}-{clientName}-{timestamp}.pdf`
3. **Status Values**: Use "Paid" or "Pending" for the status field
4. **Tax Calculation**: The tax field is optional. If not provided, it defaults to 0
5. **Download URL**: The `download_url` in the response can be used to download the PDF directly

---

## Testing Checklist

- [ ] Test with all required fields
- [ ] Test with missing required fields (should return 400)
- [ ] Test with empty items array (should return 400)
- [ ] Test with invalid client data (should return 400)
- [ ] Test with "Paid" status
- [ ] Test with "Pending" status
- [ ] Verify PDF is generated and accessible via download_url

