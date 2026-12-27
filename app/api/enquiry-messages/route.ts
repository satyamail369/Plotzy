
import { NextResponse } from "next/server";
import { createClient } from "@/lib/supabase/server";
import { createClient as createAdminClient } from "@supabase/supabase-js";

export const dynamic = "force-dynamic";

function escapeHtml(value: string) {
  return value.replace(/[&<>"']/g, (char) => ({
    "&": "&amp;",
    "<": "&lt;",
    ">": "&gt;",
    '"': "&quot;",
    "'": "&#039;",
  })[char] ?? char);
}

export async function POST(request: Request) {
  try {
    // Verify the logged-in user.
    const supabase = await createClient();
    const {
      data: { user },
      error: authError,
    } = await supabase.auth.getUser();

    if (authError || !user) {
      return NextResponse.json(
        { error: "Please log in to send a message." },
        { status: 401 }
      );
    }

    // Validate request.
    const body = await request.json();
    const enquiryId = body?.enquiryId;
    const message =
      typeof body?.message === "string" ? body.message.trim() : "";

    if (
      typeof enquiryId !== "string" ||
      !/^[0-9a-f-]{36}$/i.test(enquiryId) ||
      !message ||
      message.length > 5000
    ) {
      return NextResponse.json(
        { error: "Enter a valid enquiry and a message of up to 5000 characters." },
        { status: 400 }
      );
    }

    // Check server environment variables.
    const url = process.env.NEXT_PUBLIC_SUPABASE_URL;
    const serviceKey = process.env.SUPABASE_SERVICE_ROLE_KEY;

    if (!url || !serviceKey) {
      console.error("Missing Supabase URL or service role key.");
      return NextResponse.json(
        { error: "Server configuration is incomplete." },
        { status: 500 }
      );
    }

    // Admin client: server-side only.
    const admin = createAdminClient(url, serviceKey, {
      auth: {
        autoRefreshToken: false,
        persistSession: false,
      },
    });

    // Fetch enquiry WITHOUT joining the properties table.
    const { data: enquiry, error: enquiryError } = await admin
      .from("property_enquiries")
      .select("id,property_id,buyer_id,seller_id")
      .eq("id", enquiryId)
      .maybeSingle();

    if (enquiryError) {
      console.error("Enquiry lookup database error:", enquiryError);

      return NextResponse.json(
        { error: "Unable to verify this enquiry. Please try again." },
        { status: 500 }
      );
    }

console.error(
  "ENQUIRY DATABASE ERROR:",
  JSON.stringify(enquiryError, null, 2)
);

    if (!enquiry) {
      console.error("Enquiry ID does not exist:", enquiryId);

      return NextResponse.json(
        { error: "Enquiry not found. Please refresh the page." },
        { status: 404 }
      );
    }

    // Only the buyer or seller can participate.
    const isBuyer = enquiry.buyer_id === user.id;
    const isSeller = enquiry.seller_id === user.id;

    if (!isBuyer && !isSeller) {
      console.error("User is not an enquiry participant:", {
        userId: user.id,
        buyerId: enquiry.buyer_id,
        sellerId: enquiry.seller_id,
      });

      return NextResponse.json(
        { error: "You are not a participant in this enquiry." },
        { status: 403 }
      );
    }

    const recipientId = isBuyer
      ? enquiry.seller_id
      : enquiry.buyer_id;

    // Save the message first.
    const { data: savedMessage, error: insertError } = await admin
      .from("enquiry_messages")
      .insert({
        enquiry_id: enquiryId,
        sender_id: user.id,
        message,
      })
      .select("id,enquiry_id,sender_id,message,created_at")
      .single();

    if (insertError || !savedMessage) {
      console.error("Message insert database error:", insertError);

      return NextResponse.json(
        { error: "Unable to save your message. Please try again." },
        { status: 500 }
      );
    }

    // Email notification is optional.
    let emailSent = false;

    const resendKey = process.env.RESEND_API_KEY;
    const emailFrom = process.env.EMAIL_FROM;
    const siteUrl = process.env.NEXT_PUBLIC_SITE_URL;

    if (resendKey && emailFrom && siteUrl && recipientId) {
      try {
        const { data: recipientResult, error: recipientError } =
          await admin.auth.admin.getUserById(recipientId);

        const recipientEmail = recipientResult?.user?.email;

        if (recipientError) {
          console.error("Recipient lookup failed:", recipientError);
        }

        if (!recipientError && recipientEmail) {
          // Fetch property title separately.
          let propertyTitle = "your property enquiry";

          if (enquiry.property_id) {
            const { data: property, error: propertyError } = await admin
              .from("properties")
              .select("title")
              .eq("id", enquiry.property_id)
              .maybeSingle();

            if (propertyError) {
              console.error("Property title lookup failed:", propertyError);
            } else if (property?.title) {
              propertyTitle = String(property.title);
            }
          }

          const senderName = escapeHtml(
            String(
              user.user_metadata?.full_name ||
              user.email ||
              "A Plotzy user"
            )
          );

          const safeMessage = escapeHtml(message).replace(/\r?\n/g, "<br>");
          const safePropertyTitle = escapeHtml(propertyTitle);
          const conversationUrl =
            `${siteUrl.replace(/\/$/, "")}/dashboard#enquiry-${encodeURIComponent(enquiryId)}`;

          const emailResponse = await fetch(
            "https://api.resend.com/emails",
            {
              method: "POST",
              headers: {
                Authorization: `Bearer ${resendKey}`,
                "Content-Type": "application/json",
              },
              body: JSON.stringify({
                from: emailFrom,
                to: [recipientEmail],
                subject: "New message on your Plotzy property enquiry",
                html: `
                  <div style="font-family:Arial,sans-serif;max-width:600px;margin:auto;color:#10243a">
                    <h2>You have a new Plotzy message</h2>
                    <p>
                      <strong>${senderName}</strong> sent a message about
                      <strong>${safePropertyTitle}</strong>.
                    </p>
                    <div style="padding:16px;background:#f1f5f9;border-radius:8px;line-height:1.6">
                      ${safeMessage}
                    </div>
                    <p style="margin-top:24px">
                      <a href="${conversationUrl}"
                        style="background:#047857;color:white;padding:12px 18px;border-radius:6px;text-decoration:none">
                        Open conversation on Plotzy
                      </a>
                    </p>
                    <p style="font-size:12px;color:#64748b">
                      Please sign in to Plotzy to reply.
                    </p>
                  </div>
                `,
              }),
            }
          );

          emailSent = emailResponse.ok;

          if (!emailSent) {
            console.error(
              "Resend rejected email:",
              await emailResponse.text()
            );
          }
        }
      } catch (emailError) {
        console.error("Email notification failed:", emailError);
      }
    } else {
      console.warn(
        "Email notification skipped: Resend environment variables are missing."
      );
    }

    return NextResponse.json({
      success: true,
      message: savedMessage,
      emailSent,
    });
  } catch (error) {
    console.error("Enquiry messaging API error:", error);

    return NextResponse.json(
      { error: "Unexpected server error. Check the terminal for details." },
      { status: 500 }
    );
  }
}
