import { NextResponse } from "next/server";
import { createClient as createSupabaseAdminClient } from "@supabase/supabase-js";
import { sendDhathrivaEmail } from "@/lib/email";

export const dynamic = "force-dynamic";
export const runtime = "nodejs";

type ContactBody = { name?: unknown; email?: unknown; phone?: unknown; subject?: unknown; message?: unknown };

function escapeHtml(value: string) {
  const entities: Record<string, string> = {
    "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#039;",
  };
  return value.replace(/[&<>"']/g, (character) => entities[character] ?? character);
}

function clean(value: unknown) {
  return typeof value === "string" ? value.trim() : "";
}

export async function POST(request: Request) {
  try {
    const body = (await request.json()) as ContactBody;
    const name = clean(body.name);
    const email = clean(body.email).toLowerCase();
    const phone = clean(body.phone);
    const subject = clean(body.subject);
    const message = clean(body.message);

    if (name.length < 1 || name.length > 100 || email.length < 3 || email.length > 254 ||
      !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email) || phone.length > 20 ||
      subject.length < 1 || subject.length > 150 || message.length < 10 || message.length > 5000) {
      return NextResponse.json({ success: false, error: "Please check the form fields and try again." }, { status: 400 });
    }

    const supabaseUrl = process.env.NEXT_PUBLIC_SUPABASE_URL;
    const serviceRoleKey = process.env.SUPABASE_SERVICE_ROLE_KEY;
    if (!supabaseUrl || !serviceRoleKey) {
      console.error("Contact API: Supabase server environment variables are missing.");
      return NextResponse.json({ success: false, error: "The contact service is temporarily unavailable. Please try again later." }, { status: 500 });
    }

    const adminClient = createSupabaseAdminClient(supabaseUrl, serviceRoleKey, {
      auth: { autoRefreshToken: false, persistSession: false },
    });

    // Persist first; email delivery failures must not discard the customer's message.
    const { data: savedMessage, error: insertError } = await adminClient
      .from("contact_messages")
      .insert({ name, email, phone: phone || null, subject, message })
      .select("id,created_at")
      .single();

    if (insertError || !savedMessage) {
      console.error("Contact message database insert failed:", insertError);
      return NextResponse.json({ success: false, error: "Unable to save your message. Please try again later." }, { status: 500 });
    }

    const safeName = escapeHtml(name);
    const safeEmail = escapeHtml(email);
    const safePhone = escapeHtml(phone || "Not provided");
    const safeSubject = escapeHtml(subject);
    const safeMessage = escapeHtml(message).replace(/\r?\n/g, "<br>");
    const submittedAt = new Date(savedMessage.created_at).toLocaleString("en-IN", {
      dateStyle: "medium", timeStyle: "medium", timeZone: "Asia/Kolkata",
    });
    const safeSubmittedAt = escapeHtml(submittedAt);
    const adminText = [
      "NEW CONTACT US ENQUIRY - DHATHRIVA",
      "",
      `Customer name: ${name}`,
      `Customer email: ${email}`,
      `Customer phone: ${phone || "Not provided"}`,
      `Subject: ${subject}`,
      `Submitted: ${submittedAt} (IST)`,
      `Contact message ID: ${savedMessage.id}`,
      "",
      "CUSTOMER MESSAGE / DESCRIPTION:",
      message,
      "",
      "Please sign in to Dhathriva to review and follow up on this enquiry.",
    ].join("\n");

    const adminHtml = `<div style="font-family:Arial,sans-serif;max-width:680px;margin:auto;color:#10243a;line-height:1.6">
      <h2>New Contact Us enquiry – Dhathriva</h2>
      <p>A customer has submitted a message through the Dhathriva website. Full details are below.</p>
      <h3>Customer details</h3>
      <table style="border-collapse:collapse;width:100%">
        <tr><td style="padding:9px;border:1px solid #cbd5e1;width:180px"><strong>Customer name</strong></td><td style="padding:9px;border:1px solid #cbd5e1">${safeName}</td></tr>
        <tr><td style="padding:9px;border:1px solid #cbd5e1"><strong>Customer email</strong></td><td style="padding:9px;border:1px solid #cbd5e1"><a href="mailto:${safeEmail}">${safeEmail}</a></td></tr>
        <tr><td style="padding:9px;border:1px solid #cbd5e1"><strong>Customer phone</strong></td><td style="padding:9px;border:1px solid #cbd5e1">${safePhone}</td></tr>
        <tr><td style="padding:9px;border:1px solid #cbd5e1"><strong>Subject</strong></td><td style="padding:9px;border:1px solid #cbd5e1">${safeSubject}</td></tr>
        <tr><td style="padding:9px;border:1px solid #cbd5e1"><strong>Submitted (IST)</strong></td><td style="padding:9px;border:1px solid #cbd5e1">${safeSubmittedAt}</td></tr>
        <tr><td style="padding:9px;border:1px solid #cbd5e1"><strong>Message ID</strong></td><td style="padding:9px;border:1px solid #cbd5e1">${savedMessage.id}</td></tr>
      </table>
      <h3>Complete customer message / description</h3>
      <div style="padding:16px;border:1px solid #cbd5e1;background:#f8fafc;border-radius:8px;white-space:normal;overflow-wrap:anywhere">${safeMessage}</div>
      <p>Please reply directly to the customer using the email address above, or sign in to Dhathriva to follow up.</p>
    </div>`;

    const customerText = [
      `Hello ${name},`,
      "",
      "Thank you for contacting Dhathriva.",
      `We have received your enquiry: ${subject}`,
      "Our team will review your message and get back to you if a response is required.",
      "",
      "Regards,",
      "Dhathriva Support Team",
    ].join("\n");
    const customerHtml = `<div style="font-family:Arial,sans-serif;max-width:600px;margin:auto;color:#10243a;line-height:1.6">
      <h2>Thank you for contacting Dhathriva, ${safeName}.</h2>
      <p>We have received your message about <strong>${safeSubject}</strong>.</p>
      <p>Our team will review your enquiry and get back to you if a response is required.</p>
      <p>Regards,<br><strong>Dhathriva Support Team</strong></p></div>`;

    let adminEmails: string[] = [];
    let adminEmailLookupFailed = false;
    try {
      const { data: admins, error: adminsError } = await adminClient
        .from("profiles").select("id").eq("role", "admin");
      if (adminsError) throw adminsError;

      for (const admin of admins ?? []) {
        const { data: authUser, error: authUserError } = await adminClient.auth.admin.getUserById(admin.id);
        if (authUserError) {
          console.error("Unable to retrieve an admin auth user:", admin.id, authUserError);
          continue;
        }
        const adminEmail = authUser.user?.email?.trim();
        if (adminEmail && !adminEmails.includes(adminEmail)) adminEmails.push(adminEmail);
      }
    } catch (lookupError) {
      adminEmailLookupFailed = true;
      console.error("Contact API: admin email lookup failed:", lookupError);
    }

    const emailResults = await Promise.allSettled([
      ...adminEmails.map((adminEmail) => sendDhathrivaEmail(adminEmail, `New Contact Us enquiry: ${subject}`, adminHtml, adminText)),
      sendDhathrivaEmail(email, "We received your message – Dhathriva", customerHtml, customerText),
    ]);
    const adminEmailCount = adminEmails.length;
    const adminEmailsSent = emailResults.slice(0, adminEmailCount).filter((result) => result.status === "fulfilled").length;
    const customerEmailSent = emailResults[emailResults.length - 1]?.status === "fulfilled";

    emailResults.forEach((result, index) => {
      if (result.status === "rejected") {
        console.error(index < adminEmailCount
          ? `Contact API: admin notification email failed (${adminEmails[index]}):`
          : "Contact API: customer acknowledgement email failed:", result.reason);
      }
    });

    return NextResponse.json({
      success: true,
      message: "Your message has been received successfully.",
      emailNotifications: { adminEmailsFound: adminEmailCount, adminEmailsSent, customerEmailSent, adminEmailLookupFailed },
    });
  } catch (error) {
    console.error("Contact API unexpected error:", error);
    return NextResponse.json({ success: false, error: "Unable to submit your message. Please try again later." }, { status: 500 });
  }
}
