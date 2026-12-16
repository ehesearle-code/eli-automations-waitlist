import { cookies } from "next/headers";
import { ADMIN_COOKIE, readAdminSession } from "@/lib/admin-session";
import { listSignups } from "@/lib/supabase";
import { normalizeEmail, unsubscribeLink } from "@/lib/unsubscribe";

type Signup = { email?: string; name?: string; updates_opt_in?: boolean };

export async function POST(request: Request) {
  const jar = await cookies();
  if (!readAdminSession(jar.get(ADMIN_COOKIE)?.value)) {
    return Response.json({ message: "Sign in required." }, { status: 401 });
  }

  const apiKey = process.env.RESEND_API_KEY;
  const from = process.env.RESEND_FROM;
  if (!apiKey || !from) {
    return Response.json(
      {
        message:
          "Add RESEND_API_KEY and RESEND_FROM in the Vercel project settings, then send again. RESEND_FROM must be an address on a domain you have verified in Resend.",
      },
      { status: 400 },
    );
  }

  let body: { subject?: string; message?: string };
  try {
    body = (await request.json()) as { subject?: string; message?: string };
  } catch {
    return Response.json({ message: "The form could not be read." }, { status: 400 });
  }

  const subject = body.subject?.trim() ?? "";
  const message = body.message?.trim() ?? "";
  if (subject.length < 3 || message.length < 3) {
    return Response.json({ message: "Add a subject and a message." }, { status: 400 });
  }

  const rows = (await listSignups()) as Signup[];
  const seen = new Set<string>();
  const recipients = rows.filter((row) => {
    if (row.updates_opt_in !== true || typeof row.email !== "string") return false;
    const email = normalizeEmail(row.email);
    if (seen.has(email)) return false;
    seen.add(email);
    return true;
  });

  const origin = new URL(request.url).origin;
  let sent = 0;
  for (const row of recipients) {
    const email = normalizeEmail(row.email as string);
    const link = unsubscribeLink(origin, email);
    const response = await fetch("https://api.resend.com/emails", {
      method: "POST",
      headers: {
        Authorization: `Bearer ${apiKey}`,
        "Content-Type": "application/json",
      },
      body: JSON.stringify({
        from,
        to: [email],
        subject,
        headers: {
          "List-Unsubscribe": `<${link}>`,
        },
        text: `${message}\n\nYou received this because you asked for build updates from Eli Automations, Western Sydney, NSW. Contact: elisearle@elisearle.com\n\nUnsubscribe: ${link}`,
      }),
    });
    if (response.ok) sent += 1;
  }

  return Response.json({
    message: `Sent to ${sent} of ${recipients.length} people who asked for build updates.`,
    sent,
    recipients: recipients.length,
  });
}
