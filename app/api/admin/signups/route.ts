import { cookies } from "next/headers";
import { ADMIN_COOKIE, readAdminSession } from "@/lib/admin-session";
import { listSignups } from "@/lib/supabase";

export async function GET() {
  const jar = await cookies();
  if (!readAdminSession(jar.get(ADMIN_COOKIE)?.value)) {
    return Response.json({ message: "Sign in required." }, { status: 401 });
  }

  try {
    const rows = await listSignups();
    return Response.json({ rows });
  } catch {
    return Response.json({ message: "The signups could not be loaded." }, { status: 502 });
  }
}
