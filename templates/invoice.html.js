
module.exports = (data) => {
  const {
    invoiceNo,
    date,
    client = {},
    items = [],
    subtotal = 0,
    total = 0,
    paymentSummary = {},
    featured_point = []
  } = data;

  console.log("object" , paymentSummary)
  /* ===============================
     NORMALIZE PAYMENT DATA
     =============================== */
  // Extracts data exactly as provided in the paymentSummary object
  const packageAmount = Number(paymentSummary.package_amount || 0);
  const discountAmount = Number(paymentSummary.discount_amount || 0);
  const projectTotal = Number(paymentSummary.project_total || total || 0);
  const currentInvoiceAmount = Number(paymentSummary.invoice_amount || subtotal || 0);
  const paidEarlier = Number(paymentSummary.previous_amount || 0);
  const balanceDue = Number(paymentSummary.balance_amount || 0);

  /* ===============================
     FEATURED POINTS (Additional Details)
     =============================== */
  const renderFeaturedPoints = () => {
    if (!Array.isArray(featured_point) || featured_point.length === 0) return "";
    return `
      <ul style="margin-top:6px;padding-left:18px;font-size:13px;color:#555;list-style-type: disc;">
        ${featured_point.map(fp => `<li>${fp?.name || ""}</li>`).join("")}
      </ul>
    `;
  };
  const renderDiscountRow = () => {
    if (!discountAmount || discountAmount <= 0) return "";
  
    return `
      <tr class="summary-row">
        <td class="payment-label">Discount</td>
        <td class="payment-value" style="color:#e74c3c;">
          - ₹${discountAmount.toLocaleString()}/-
        </td>
      </tr>
    `;
  };

  /* ===============================
     ITEM ROWS
     =============================== */
  const itemRows = items.map((item, index) => {
    console.log("object item",item)
    // Calculates line item amount (Rate * Quantity) or uses item.amount if provided
    const lineAmount = item.amount || (Number(item.rate || 0) * Number(item.quantity || 1));
    
    return `
      <tr style="border-bottom:1px solid #333;">
        <td style="padding:12px;text-align:center;border-right:1px solid #333;">${index + 1}.</td>
        <td style="padding:12px;border-right:1px solid #333;">
          <div style="font-weight:bold; font-size:14px;">${item.description || "SERVICE"}</div>
          ${index === 0 ? renderFeaturedPoints() : ""}
        </td>
        <td style="padding:12px;text-align:center;border-right:1px solid #333;">
          ₹${Number(item.rate || 0).toLocaleString()}
        </td>
        <td style="padding:12px;text-align:right;font-weight:bold;">
          ₹${lineAmount.toLocaleString()}/-
        </td>
      </tr>
    `;
  }).join("");

  return `
<!DOCTYPE html>
<html>
<head>
  <meta charset="UTF-8" />
  <style>
    body { font-family: 'Segoe UI', Arial, sans-serif; color:#333; line-height: 1.4; }
    .invoice-wrapper { width:800px; margin:auto; padding:30px; border: 1px solid #eee; }
    .label { font-weight:bold; text-transform: uppercase; font-size: 11px; color: #777; }
    table { width:100%; border-collapse:collapse; }
    .header-table td { vertical-align: top; padding-bottom: 20px; }
    .main-table { border:2px solid #333; margin-top:10px; }
    .main-table th { background:#f39c12; color:#fff; padding:12px; border:1px solid #333; text-transform: uppercase; font-size: 13px; }
    .summary-row td { border:1px solid #333; padding:8px 12px; font-size: 13px; }
    .payment-label { background:#f9f9f9; font-weight:bold; text-align:right; width: 160px; }
    .payment-value { text-align:right; font-weight:bold; width: 140px; }
    .balance-due-label { background:#333 !important; color:#fff; }
    .balance-due-value { color:#e74c3c; font-size:18px; background: #fff1f0; }
    .footer-info { margin-top:40px; padding-top: 20px; border-top: 1px dashed #ccc; }
  </style>
</head>

<body>
  <div class="invoice-wrapper">

    <table class="header-table">
      <tr>
        <td width="60%">
          <div class="label">Bill To</div>
          <strong style="font-size: 18px;">${client.business_name || client.name || "Customer"}</strong><br/>
          <div style="margin-top: 5px; color: #555;">${client.address || "Address not provided"}</div>
        </td>
        <td width="40%" align="right">
          <div class="label">Invoice No</div>
          <strong style="font-size: 16px;">${invoiceNo || "N/A"}</strong><br/><br/>
          <div class="label">Invoice Date</div>
          <strong>${date || "N/A"}</strong>
        </td>
      </tr>
    </table>

    <table class="main-table">
      <thead>
        <tr>
          <th width="50">S.No</th>
          <th>Particulars</th>
          <th width="120">Rate</th>
          <th width="150">Amount</th>
        </tr>
      </thead>
      <tbody>
        ${itemRows}

        <tr class="summary-row">
          <td colspan="2" rowspan="6" style="vertical-align: top; background: #fcfcfc;">
            <div class="label" style="text-decoration: none;">Amount in Words:</div>
            <div style="margin-top:5px; font-style: italic;">Rupees ${paymentSummary.amount_in_words || "---"} only</div>
          </td>
        </tr>
  ${renderDiscountRow()}
        <tr class="summary-row">
          <td class="payment-label" style="background:#f39c12; color:white;">Project Total</td>
          <td class="payment-value">₹${projectTotal.toLocaleString()}/-</td>
        </tr>
      
        <tr class="summary-row">
          <td class="payment-label">Current Invoice</td>
          <td class="payment-value">₹${currentInvoiceAmount.toLocaleString()}/-</td>
        </tr>

        <tr class="summary-row">
          <td class="payment-label">Paid Earlier</td>
          <td class="payment-value" style="color:#27ae60;">₹${paidEarlier.toLocaleString()}/-</td>
        </tr>

        <tr class="summary-row">
          <td class="payment-label balance-due-label">BALANCE DUE</td>
          <td class="payment-value balance-due-value">₹${balanceDue.toLocaleString()}/-</td>
        </tr>
      </tbody>
    </table>

    <div class="footer-info">
      <div style="font-size: 14px;">
        <strong>MODE OF PAYMENT:</strong> GPAY / PHONEPE – 8697228850
      </div>
      <div style="margin-top: 10px; font-size: 12px; color: #777;">
        Thank you for your business!
      </div>
    </div>

  </div>
</body>
</html>
`;
};