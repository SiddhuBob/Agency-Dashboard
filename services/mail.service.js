const transporter = require("../utils/mailer");
const path = require("path");
const fs = require("fs");

exports.sendQuotationEmail = async ({
  to,
  subject,
  message,
  pdfPath,
}) => {
  if (!fs.existsSync(pdfPath)) {
    throw new Error("PDF file not found");
  }

  return transporter.sendMail({
    from: `"SKDM Quotation" <${process.env.MAIL_USER}>`,
    to,
    subject,
    text: message,
    attachments: [
      {
        filename: "quotation.pdf",
        path: path.resolve(pdfPath),
        contentType: "application/pdf",
      },
    ],
  });
};

exports.sendWelcomeMail = async ({ email, name, password }) => {
  const mailOptions = {
    from: `"SKDM Digital Marketing" <${process.env.MAIL_USER}>`,
    to: email,
    subject: "🚀 Welcome to SKDM Digital Marketing - Your Account is Ready!",
    html: `
    <div style="font-family: 'Segoe UI', Tahoma, Geneva, Verdana, sans-serif; line-height: 1.6; color: #333; max-width: 600px; margin: 0 auto; border: 1px solid #e0e0e0; border-radius: 10px; overflow: hidden;">
      
      <div style="background-color: #1a73e8; padding: 30px; text-align: center; color: #ffffff;">
        <h1 style="margin: 0; font-size: 24px;">Welcome to the Team!</h1>
      </div>

      <div style="padding: 40px 30px; background-color: #ffffff;">
        <p style="font-size: 16px; margin-bottom: 20px;">Hello <strong>${name}</strong>,</p>
        <p style="font-size: 15px; color: #555;">We're excited to have you on board. Your account at <strong>SKDM Digital Marketing Pvt Ltd</strong> has been successfully set up. You can now access your dashboard using the credentials below:</p>
        
        <div style="background-color: #f8f9fa; border-left: 4px solid #1a73e8; padding: 20px; margin: 25px 0;">
          <p style="margin: 0; font-size: 14px; color: #777;">Login Email:</p>
          <p style="margin: 5px 0 15px 0; font-weight: bold; font-size: 16px;">${email}</p>
          
          <p style="margin: 0; font-size: 14px; color: #777;">Temporary Password:</p>
          <p style="margin: 5px 0 0 0; font-weight: bold; font-size: 16px; color: #d93025;">${password}</p>
        </div>

        <div style="text-align: center; margin-top: 35px;">
          <a href="${process.env.LOGIN_URL || '#'}" style="background-color: #1a73e8; color: white; padding: 14px 30px; text-decoration: none; border-radius: 5px; font-weight: bold; display: inline-block;">Login to Your Account</a>
        </div>

        <p style="font-size: 13px; color: #888; text-align: center; margin-top: 25px;">
          <em>For security reasons, please change your password immediately after your first login.</em>
        </p>
      </div>

      <div style="background-color: #f1f3f4; padding: 20px; text-align: center; font-size: 12px; color: #777;">
        <p style="margin: 5px 0;">&copy; 2026 SKDM Digital Marketing Pvt Ltd. All rights reserved.</p>
        <p style="margin: 5px 0;">Support: support@skdm.com | Website: www.skdm.com</p>
      </div>
    </div>
    `,
  };

  await transporter.sendMail(mailOptions);
};