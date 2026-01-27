module.exports = (data) => {
  const { invoiceNo, date, client, items, subtotal, tax, total, status } = data;

  const itemRows = items?.map(item => `
    <tr>
      <td style="padding: 12px; border-bottom: 1px solid #eee;">${item.description}</td>
      <td style="padding: 12px; border-bottom: 1px solid #eee; text-align: center;">${item.qty}</td>
      <td style="padding: 12px; border-bottom: 1px solid #eee; text-align: right;">₹${item.rate}</td>
      <td style="padding: 12px; border-bottom: 1px solid #eee; text-align: right;">₹${item.qty * item.rate}</td>
    </tr>
  `).join("");

  return `
  <!DOCTYPE html>
  <html>
  <head>
    <style>
      body { font-family: 'Helvetica', sans-serif; color: #333; margin: 0; padding: 0; }
      .invoice-box { padding: 30px; }
      .status-badge { 
        padding: 5px 10px; 
        border-radius: 4px; 
        font-size: 12px; 
        text-transform: uppercase; 
        background: ${status === 'Paid' ? '#d4edda' : '#f8d7da'};
        color: ${status === 'Paid' ? '#155724' : '#721c24'};
      }
      table { width: 100%; line-height: inherit; text-align: left; border-collapse: collapse; }
      .heading { background: #003366; color: white; }
    </style>
  </head>
  <body>
    <div class="invoice-box">
      <table cellpadding="0" cellspacing="0">
        <tr>
          <td colspan="2" style="font-size: 28px; color: #003366;"><strong>INVOICE</strong></td>
          <td colspan="2" style="text-align: right;">
            <span class="status-badge">${status}</span><br>
            Invoice #: ${invoiceNo}<br>
            Date: ${date}
          </td>
        </tr>
        
        <tr style="height: 40px;"></tr>

        <tr>
          <td colspan="2">
            <strong>Bill To:</strong><br>
            ${client.name}<br>
            ${client.email}<br>
            ${client.phone}
          </td>
          <td colspan="2" style="text-align: right;">
            <strong>From:</strong><br>
            Shree Krishna Digital<br>
            shreekrishnadigital09@gmail.com<br>
            🌐 www.skdm.in
          </td>
        </tr>
      </table>

      <table style="margin-top: 20px;">
        <tr>
          <td style="width: 60%;"></td>
          <td style="width: 40%;">
            <table style="border-top: 2px solid #003366;">
              <tr>
                <td style="padding: 8px;">Subtotal:</td>
                <td style="padding: 8px; text-align: right;">₹${subtotal}</td>
              </tr>
              <tr>
                <td style="padding: 8px;">GST (18%):</td>
                <td style="padding: 8px; text-align: right;">₹${tax}</td>
              </tr>
              <tr style="font-weight: bold; font-size: 18px; color: #003366;">
                <td style="padding: 8px;">Total:</td>
                <td style="padding: 8px; text-align: right;">₹${total}</td>
              </tr>
            </table>
          </td>
        </tr>
      </table>
    </div>
  </body>
  </html>`;
};