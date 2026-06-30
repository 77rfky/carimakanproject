const { transporter } = require('../config/mailer');
const logger = require('../config/logger');

const FROM = `"${process.env.EMAIL_FROM_NAME || 'CariMakan'}" <${process.env.EMAIL_FROM || 'noreply@carimakan.id'}>`;
const BASE_URL = process.env.FRONTEND_URL || 'http://localhost:5173';

const sendMail = async ({ to, subject, html }) => {
  try {
    const info = await transporter.sendMail({ from: FROM, to, subject, html });
    logger.info(`Email sent to ${to}: ${info.messageId}`);
    return info;
  } catch (err) {
    logger.error(`Failed to send email to ${to}:`, err.message);
    throw err;
  }
};

const emailTemplate = (content) => `
<!DOCTYPE html>
<html><head><meta charset="UTF-8"><meta name="viewport" content="width=device-width, initial-scale=1.0">
<style>
  body { font-family: 'Inter', Arial, sans-serif; background: #FAFAFA; margin: 0; padding: 20px; color: #1C1C1E; }
  .container { max-width: 600px; margin: 0 auto; background: white; border-radius: 20px; overflow: hidden; box-shadow: 0 4px 24px rgba(139,92,246,0.10); }
  .header { background: linear-gradient(135deg, #8B5CF6 0%, #6D28D9 100%); padding: 32px; text-align: center; }
  .logo { color: white; font-size: 28px; font-weight: 800; letter-spacing: -0.5px; }
  .body { padding: 40px; }
  .btn { display: inline-block; background: linear-gradient(135deg, #8B5CF6, #6D28D9); color: white; text-decoration: none; padding: 14px 32px; border-radius: 12px; font-weight: 600; font-size: 16px; margin: 24px 0; }
  .footer { background: #F5F3FF; padding: 24px; text-align: center; color: #6B7280; font-size: 13px; }
  h2 { color: #1C1C1E; font-size: 24px; font-weight: 700; margin-bottom: 8px; }
  p { color: #6B7280; line-height: 1.6; }
  .note { background: #F5F3FF; border-left: 4px solid #8B5CF6; padding: 12px 16px; border-radius: 8px; font-size: 13px; color: #6B7280; }
</style></head>
<body><div class="container">
  <div class="header"><div class="logo">🍜 CariMakan</div></div>
  <div class="body">${content}</div>
  <div class="footer">© 2024 CariMakan. Semua hak dilindungi.<br>Jika tidak merasa mendaftar, abaikan email ini.</div>
</div></body></html>`;

const sendVerificationEmail = async (user, token) => {
  const link = `${BASE_URL}/verify-email?token=${token}`;
  const html = emailTemplate(`
    <h2>Verifikasi Email Kamu 🎉</h2>
    <p>Hai <strong>${user.name}</strong>, selamat datang di CariMakan!</p>
    <p>Klik tombol di bawah untuk memverifikasi alamat email kamu. Link ini akan kedaluwarsa dalam <strong>24 jam</strong>.</p>
    <a href="${link}" class="btn">Verifikasi Email</a>
    <div class="note">Jika tombol tidak berfungsi, copy link berikut ke browser:<br>${link}</div>
  `);
  return sendMail({ to: user.email, subject: 'Verifikasi Akun CariMakan Kamu', html });
};

const sendPasswordResetEmail = async (user, token) => {
  const link = `${BASE_URL}/reset-password?token=${token}`;
  const html = emailTemplate(`
    <h2>Reset Password 🔐</h2>
    <p>Hai <strong>${user.name}</strong>,</p>
    <p>Kami menerima permintaan reset password untuk akun kamu. Klik tombol di bawah untuk membuat password baru. Link ini akan kedaluwarsa dalam <strong>1 jam</strong>.</p>
    <a href="${link}" class="btn">Reset Password</a>
    <div class="note">Jika kamu tidak meminta reset password, abaikan email ini. Password kamu aman.</div>
  `);
  return sendMail({ to: user.email, subject: 'Reset Password CariMakan', html });
};

const sendOrderConfirmationEmail = async (user, order) => {
  const html = emailTemplate(`
    <h2>Pesanan Berhasil Dibuat! 🎊</h2>
    <p>Hai <strong>${user.name}</strong>,</p>
    <p>Pesanan kamu dengan nomor <strong>#${order.order_number}</strong> berhasil dibuat.</p>
    <table style="width:100%;border-collapse:collapse;margin:16px 0">
      <tr><td style="padding:8px;color:#6B7280">Total Pembayaran</td><td style="padding:8px;font-weight:700;color:#8B5CF6">Rp ${Number(order.total_amount).toLocaleString('id-ID')}</td></tr>
      <tr><td style="padding:8px;color:#6B7280">Status</td><td style="padding:8px">Menunggu Pembayaran</td></tr>
    </table>
    <a href="${BASE_URL}/orders/${order.id}" class="btn">Lihat Detail Pesanan</a>
  `);
  return sendMail({ to: user.email, subject: `Pesanan #${order.order_number} Berhasil Dibuat`, html });
};

const sendPaymentSuccessEmail = async (user, order) => {
  const html = emailTemplate(`
    <h2>Pembayaran Berhasil! ✅</h2>
    <p>Hai <strong>${user.name}</strong>,</p>
    <p>Pembayaran untuk pesanan <strong>#${order.order_number}</strong> telah berhasil dikonfirmasi. Restoran sedang memproses pesanan kamu.</p>
    <a href="${BASE_URL}/orders/${order.id}" class="btn">Lacak Pesanan</a>
  `);
  return sendMail({ to: user.email, subject: `Pembayaran Pesanan #${order.order_number} Berhasil`, html });
};

const sendOrderStatusEmail = async (user, order, newStatus) => {
  const statusMap = {
    confirmed: 'dikonfirmasi oleh restoran',
    preparing: 'sedang diproses',
    ready: 'siap untuk dikirim',
    delivering: 'sedang dalam perjalanan',
    completed: 'telah selesai',
    cancelled: 'dibatalkan',
  };
  const html = emailTemplate(`
    <h2>Update Status Pesanan 📦</h2>
    <p>Hai <strong>${user.name}</strong>,</p>
    <p>Status pesanan <strong>#${order.order_number}</strong> kamu telah diperbarui menjadi: <strong>${statusMap[newStatus] || newStatus}</strong>.</p>
    <a href="${BASE_URL}/orders/${order.id}" class="btn">Lacak Pesanan</a>
  `);
  return sendMail({ to: user.email, subject: `Status Pesanan #${order.order_number} Diperbarui`, html });
};

module.exports = {
  sendVerificationEmail,
  sendPasswordResetEmail,
  sendOrderConfirmationEmail,
  sendPaymentSuccessEmail,
  sendOrderStatusEmail,
};
