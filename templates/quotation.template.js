module.exports = ({ client, pkg }) => {
  const serviceList = pkg.data
    .map(
      (item) => `
      <li style="margin-bottom:10px; padding-left:20px; position:relative;">
        <span style="color:#e48818; font-weight:bold; position:absolute; left:0;">✓</span>
        ${item.name}
      </li>
    `
    )
    .join("");

  const detailsSection = pkg.data
    .map((item, index) => {
      const subs = item.sub_category
        .map(
          (sub) => `
          <li style="margin-bottom:5px; padding-left:20px; position:relative;">
            <span style="color:#3498db; font-weight:bold; position:absolute; left:0;">•</span>
            ${sub.name}
          </li>
        `
        )
        .join("");

      return `
        <div style="margin-bottom:30px;">
          <h3 style="color:#e48818; border-bottom:2px solid #ecf0f1; padding-bottom:5px;">
            ${index + 1}. ${item.name} (${parseInt(item.price).toLocaleString("en-IN")}/-)
          </h3>
          <ul style="list-style:none; padding-left:0;">
            ${subs}
          </ul>
        </div>
      `;
    })
    .join("");

  return `
<!DOCTYPE html>
<html>
<head>
  <meta charset="UTF-8" />
  <title>${pkg.title || "Quotation"}</title>
  <style>
    body {
      margin: 0;
      padding: 0;
      font-family: 'Segoe UI', Tahoma, Geneva, Verdana, sans-serif;
      font-size: 14px;
      color: #2c3e50;
      line-height: 1.6;
      -webkit-print-color-adjust: exact;
    }
    .page-content {
      padding: 10px; /* Reduced because Puppeteer Margins handle the rest */
    }

  </style>
</head>
<body>
  <div class="page-content">
    <div style="background:#fff; padding:30px; border-radius:8px; box-shadow:0 4px 12px rgba(0,0,0,.05);">
      <p>Dear <strong style="color:#e48818;">${client.name}</strong>,</p>
      <p><strong style="color:#e48818;">${client.email}</strong></p>
      <p><strong style="color:#e48818;">${client.phone}</strong></p>

      <p>Thank you for your interest. Below are the details for our 
         <strong style="color:#e48818;">${pkg.title}</strong> package.</p>

      <div class="pricing-container" style="display:flex; margin-top:30px; border:1px solid #e9ecef; border-radius:8px; overflow:hidden;">
        <div style="width:50%; background:#f8f9fa; padding:25px;">
          <h3 style="color:#e48818;">Key Features</h3>
          <ul style="list-style:none; padding-left:0;">
            ${serviceList}
          </ul>
        </div>
        <div style="width:50%; display:flex; flex-direction:column;">
          <div style="flex:1; background:#95a5a6; color:#fff; text-align:center; padding:25px;">
            <div>Estimated Market Price</div>
            <strong style="font-size:26px;">${parseInt(pkg.price).toLocaleString("en-IN")}/-</strong>
          </div>
          <div style="flex:1; background:#fff3cd; text-align:center; padding:25px;">
            <div>Your Premium Package Cost</div>
            <strong style="font-size:32px; color:#e48818;">${parseInt(pkg.discount_price).toLocaleString("en-IN")}/-</strong>
          </div>
        </div>
      </div>

      <div style="margin-top:40px;">
        <h3 style="color:#e48818;">Detailed Inclusions</h3>
        ${detailsSection}
      </div>

      <div style="margin-top:40px; background:#fff3cd; padding:15px; text-align:center;">
        <strong>Important Note:</strong>
        ${pkg.short_description || "Extra pages will be charged accordingly."}
      </div>
    </div>
  </div>
</body>
</html>
`;
};