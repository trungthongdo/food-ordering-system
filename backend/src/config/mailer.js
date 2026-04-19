const nodemailer = require('nodemailer');

const transporter = nodemailer.createTransport({
  service: 'gmail',
  auth: {
    user: process.env.EMAIL_USER,
    pass: process.env.EMAIL_PASS,
  },
});

const sendResetEmail = async (toEmail, resetToken) => {
  const resetLink = `http://localhost:3000/reset-password?token=${resetToken}`;

  await transporter.sendMail({
    from: process.env.EMAIL_FROM,
    to: toEmail,
    subject: 'Đặt lại mật khẩu - Food Ordering',
    html: `
      <div style="font-family: sans-serif; max-width: 480px; margin: auto;">
        <h2 style="color: #ff6b35;">Đặt lại mật khẩu</h2>
        <p>Bạn vừa yêu cầu đặt lại mật khẩu. Nhấn vào nút bên dưới để tiếp tục:</p>
        <a href="${resetLink}"
           style="display:inline-block;padding:12px 24px;background:#ff6b35;color:#fff;
                  border-radius:8px;text-decoration:none;font-weight:500;margin:16px 0;">
          Đặt lại mật khẩu
        </a>
        <p style="color:#888;font-size:13px;">Link có hiệu lực trong <strong>15 phút</strong>.</p>
        <p style="color:#888;font-size:13px;">Nếu bạn không yêu cầu, hãy bỏ qua email này.</p>
      </div>
    `,
  });
};

module.exports = { sendResetEmail };