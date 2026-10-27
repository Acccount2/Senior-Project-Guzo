import nodemailer from "nodemailer";

const transporter = nodemailer.createTransport({
  host: process.env.SMTP_HOST,
  port: process.env.SMTP_PORT,
  secure: process.env.SMTP_SECURE === "true",
  auth: {
    user: process.env.SMTP_USER,
    pass: process.env.SMTP_PASS,
  },
});

export default async function sendEmail({ to, subject, html, attachments }) {
  try {
    await transporter.sendMail({
      from: `"Explore Ethiopia" <${process.env.SMTP_USER}>`,
      to,
      subject,
      html,
      attachments: attachments || undefined,
    });
    console.log("Email sent successfully");
  } catch (error) {
    console.error("Email send failed:", error);
    throw new Error("Email could not be sent");
  }
}


export const sendVerificationEmail = async (to, code) => {

  const message = {
    from: `"Explore Ethiopia" <${process.env.SMTP_USER}>`,
    to,
    subject: "Your Verification Code",
    text: `Your verification code is: ${code}`,
    html: `<p>Your verification code is: <strong>${code}</strong></p>`,
  };

  await transporter.sendMail(message);
};
