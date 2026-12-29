
import { NextResponse } from "next/server";
import { sendPlotzyEmail } from "@/lib/email";

export async function GET() {
  try {
    await sendPlotzyEmail(
      process.env.GMAIL_USER!,
      "Plotzy SMTP Test",
      "<h2>Congratulations!</h2><p>Plotzy Gmail SMTP is working successfully.</p>"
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
