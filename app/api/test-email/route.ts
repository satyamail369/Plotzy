
import { NextResponse } from "next/server";
import { sendDhathrivaEmail } from "@/lib/email";

export async function GET() {
  try {
    await sendDhathrivaEmail(
      process.env.GMAIL_USER!,
      "Dhathriva SMTP Test",
      "<h2>Congratulations!</h2><p>Dhathriva Gmail SMTP is working successfully.</p>"
    );

    return NextResponse.json({
      success: true,
      message: "Test email sent successfully",
    });
  } catch (error) {
    console.error("SMTP error:", error);

    return NextResponse.json(
      { success: false, message: "Email sending failed" },
      { status: 500 }
    );
  }
}
