import nodemailer from 'nodemailer';

const transporter = nodemailer.createTransport({
  host: process.env.SMTP_HOST,
  port: parseInt(process.env.SMTP_PORT || '587'),
  secure: false,
  auth: { user: process.env.SMTP_USER, pass: process.env.SMTP_PASS },
});

export const sendOtpEmail = async (email, otp, name = '') => {
  await transporter.sendMail({
    from: `"Zaykaa ??" <${process.env.SMTP_USER}>`,
    to: email,
    subject: 'Your Zaykaa OTP Code',
    html: `
      <div style="font-family:Inter,sans-serif;max-width:480px;margin:auto;padding:32px;background:#FFF7ED;border-radius:12px;">
        <h2 style="color:#92400E;font-size:24px;margin-bottom:8px;">?? Zaykaa</h2>
        <p style="color:#78350F;font-size:16px;">Hi ${name || 'there'},</p>
        <p style="color:#57534E;">Your one-time login code is:</p>
        <div style="background:#F59E0B;color:#fff;font-size:36px;font-weight:bold;text-align:center;padding:20px;border-radius:10px;letter-spacing:10px;margin:20px 0;">${otp}</div>
        <p style="color:#57534E;font-size:13px;">This code expires in 10 minutes. Do not share it with anyone.</p>
        <p style="color:#A8A29E;font-size:12px;margin-top:24px;">From your kitchen to your desk — Zaykaa ??</p>
      </div>
    `,
  });
};

export const sendOrderConfirmationEmail = async (email, order) => {
  await transporter.sendMail({
    from: `"Zaykaa ??" <${process.env.SMTP_USER}>`,
    to: email,
    subject: `Order Confirmed #${order._id.toString().slice(-6).toUpperCase()}`,
    html: `
      <div style="font-family:Inter,sans-serif;max-width:480px;margin:auto;padding:32px;background:#FFF7ED;border-radius:12px;">
        <h2 style="color:#92400E;">?? Your order is confirmed!</h2>
        <p style="color:#57534E;">Order ID: <strong>#${order._id.toString().slice(-6).toUpperCase()}</strong></p>
        <p style="color:#57534E;">Delivery Date: <strong>${new Date(order.deliveryDate).toLocaleDateString('en-IN')}</strong></p>
        <p style="color:#57534E;">Total: <strong>?${order.totalAmount}</strong></p>
        <p style="color:#A8A29E;font-size:12px;margin-top:24px;">Fresh & homely — Zaykaa ??</p>
      </div>
    `,
  });
};
