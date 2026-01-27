module.exports = ({ client, pkg }) => {
  // Parse the featured_point string into an array
  let featuredPoints = [];
  try {
    featuredPoints = JSON.parse(pkg.featured_point || "[]");
  } catch (e) {
    console.error("Error parsing featured_point:", e);
  }

  // Map the features array (notes)
  const notesList = (pkg.features || [])
    .map(
      (note) => `
      <li style="margin-bottom: 5px;">${note}</li>
    `
    )
    .join("");

  const totalMarketPrice = featuredPoints.reduce((acc, curr) => acc + parseInt(curr.price || 0), 0);

  const serviceList = featuredPoints
    .map(
      (item, index) => `
      <li style="margin-bottom:10px; font-weight:bold;">
        ${index + 1}. ${item.name.toUpperCase()} (${parseInt(item.price).toLocaleString("en-IN")}/-)
      </li>
    `
    )
    .join("");

  const detailsSection = featuredPoints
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
      font-family: Arial, sans-serif;
      font-size: 14px;
      color: #2c3e50;
      line-height: 1.6;
      -webkit-print-color-adjust: exact;
    }
    .page-content { padding: 20px; }
  </style>
</head>
<body>
  <div class="page-content">
    <p>Dear <strong style="color:#e48818;">${client.name}</strong>,</p>
    <p>Email: <strong>${client.email}</strong> | Phone: <strong>${client.phone}</strong></p>

    <div style="width: 100%; background-color: #e68a1e; border-radius: 20px; overflow: hidden; color: white; margin-top: 20px;">
        <table cellpadding="0" cellspacing="0" style="width: 100%; border-collapse: collapse;">
            <tr>
                <td style="width: 45%; padding: 25px; text-align: left; vertical-align: middle;">
                    <ul style="list-style-type: none; margin: 0; padding: 0; font-weight: bold; font-size: 15px; line-height: 1.8;">
                        ${serviceList}
                    </ul>
                </td>

                <td style="width: 22%; background-color: #ffffff; color: #000000; padding: 20px 10px; text-align: center; vertical-align: middle; border-left: 2px solid #e68a1e; border-right: 2px solid #e68a1e;">
                    <div style="font-size: 18px; font-weight: 900; margin-bottom: 10px; line-height: 1.2;">
                        ESTIMATED<br>MARKET PRICE
                    </div>
                    <div style="position: relative; display: inline-block; font-size: 24px; font-weight: 900;">
                        ${totalMarketPrice.toLocaleString("en-IN")}/-
                        <div style="position: absolute; top: 50%; left: -5%; width: 110%; height: 3px; background-color: #000; transform: rotate(20deg);"></div>
                        <div style="position: absolute; top: 50%; left: -5%; width: 110%; height: 3px; background-color: #000; transform: rotate(-20deg);"></div>
                    </div>
                </td>

                <td style="width: 33%; padding: 20px; text-align: center; vertical-align: middle;">
                    <div style="font-size: 20px; font-weight: bold; margin-bottom: 10px; line-height: 1.2; text-transform: uppercase;">
                        ${pkg.title}<br>PACKAGE COST
                    </div>
                    <div style="font-size: 36px; font-weight: 900;">
                        ${parseInt(pkg.discount_price || 0).toLocaleString("en-IN")}/-
                    </div>
                </td>
            </tr>
        </table>
    </div>

    <div style="margin-top:20px;">
      <h3 style="color:#e48818; text-transform: uppercase; border-bottom: 2px solid #e48818; display: inline-block; padding-bottom: 5px;">
        Detailed Inclusions
      </h3>
      ${detailsSection}
    </div>

    ${pkg.features && pkg.features.length > 0 ? `
    <div style="margin-top:20px; padding:15px; background-color: #f9f9f9; border-radius: 8px; border: 1px solid #ddd;">
      <strong style="color: #2c3e50; display: block; margin-bottom: 10px;">Project Notes & Features:</strong>
      <ul style="margin: 0; padding-left: 20px; color: #555;">
        ${notesList}
      </ul>
    </div>
    ` : ''}
  </div>
</body>
</html>
`;
};