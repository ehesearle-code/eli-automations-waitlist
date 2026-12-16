import { ADMIN_COOKIE } from "@/lib/admin-session";

export async function POST() {
  const response = Response.json({ ok: true });
  response.headers.set("Set-Cookie", `${ADMIN_COOKIE}=; Path=/; HttpOnly; Secure; SameSite=Lax; Max-Age=0`);
  return response;
}
