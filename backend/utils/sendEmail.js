import nodemailer from 'nodemailer';

export const sendEmail = async ({ to, subject, html, text }) => {
  if (!process.env.SMTP_HOST || !process.env.SMTP_USER || !process.env.SMTP_PASS) {
    console.log(`[Email Dev Mode] To: ${to} | Subject: ${subject}`);
    if (text) console.log(text);
    return { skipped: true };
  }

  const transporter = nodemailer.createTransport({
    host: process.env.SMTP_HOST,
    port: Number(process.env.SMTP_PORT || 587),
    secure: Number(process.env.SMTP_PORT) === 465,
    auth: {
      user: process.env.SMTP_USER,
      pass: process.env.SMTP_PASS,
    },
  });

  return transporter.sendMail({
    from: process.env.EMAIL_FROM || 'Verdant Roots <noreply@verdantroots.in>',
    to,
    subject,
    text,
    html,
  });
};
