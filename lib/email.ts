
import nodemailer from "nodemailer";

const transporter = nodemailer.createTransport({
  host: "smtp.gmail.com",
  port: 465,
  secure: true,
  auth: {
    user: process.env.GMAIL_USER,
    pass: process.env.GMAIL_APP_PASSWORD?.replace(/\s/g, ""),
  },
  tls: {
    rejectUnauthorized: true,
  },
});

export async function sendDhathrivaEmail(
  to: string,
  subject: string,
  html: string,
  text?: string
) {
  try {
    const info = await transporter.sendMail({
      from: `"Dhathriva" <${process.env.GMAIL_USER}>`,
      to,
      subject,
      html,
      ...(text ? { text } : {}),
    });

    console.log("DHATHRIVA EMAIL RESULT:", {
      to,
      messageId: info.messageId,
      accepted: info.accepted,
      rejected: info.rejected,
      response: info.response,
    });

    return info;
  } catch (error) {
    console.error("DHATHRIVA EMAIL ERROR:", error);
    throw error;
  }
}
