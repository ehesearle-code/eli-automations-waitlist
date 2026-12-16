import { unsubscribeEmail } from "@/lib/supabase";
import { normalizeEmail, validUnsubscribeToken } from "@/lib/unsubscribe";

export async function POST(request: Request) {
  let body: { email?: string; token?: string };
  try {
    body = (await request.json()) as { email?: string; token?: string };
  } catch {
    return Response.json({ message: "The form could not be read." }, { status: 400 });
  }

  const email = normalizeEmail(body.email ?? "");
  const token = body.token ?? "";
  if (!email.includes("@") || !validUnsubscribeToken(email, token)) {
    return Response.json({ message: "This unsubscribe link is not valid." }, { status: 400 });
  }

  try {
    await unsubscribeEmail(email);
  } catch {
    return Response.json({ message: "Unsubscribe could not be saved. Please try again shortly." }, { status: 502 });
  }

  return Response.json({ message: "You are unsubscribed from build updates." });
}
