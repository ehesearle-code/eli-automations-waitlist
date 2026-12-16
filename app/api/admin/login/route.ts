import { ADMIN_COOKIE, credentialsMatch, signAdminSession } from "@/lib/admin-session";

export async function POST(request: Request) {
  let body: { username?: string; password?: string };
  try {
    body = (await request.json()) as { username?: string; password?: string };
  } catch {
    return Response.json({ message: "The form could not be read." }, { status: 400 });
  }

  if (!credentialsMatch(body.username ?? "", body.password ?? "")) {
    return Response.json({ message: "Those details don't match." }, { status: 401 });
  }

  const response = Response.json({ ok: true });
  response.headers.set(
    "Set-Cookie",
    `${ADMIN_COOKIE}=${signAdminSession()}; Path=/; HttpOnly; Secure; SameSite=Lax; Max-Age=43200`,
  );
  return response;
}
