const UPSTREAM = process.env.WAITLIST_UPSTREAM ?? "https://eli-automations-waitlist.vercel.app/api/waitlist";

export async function POST(request: Request) {
  const host = request.headers.get("host") ?? "";
  if (host.includes("eli-automations-waitlist.vercel.app")) {
    return Response.json(
      {
        message:
          "This deployment replaced the original waitlist API. Point WAITLIST_UPSTREAM at the service that stores signups.",
      },
      { status: 500 },
    );
  }

  let payload: unknown;
  try {
    payload = await request.json();
  } catch {
    return Response.json({ message: "The form could not be read." }, { status: 400 });
  }

  try {
    const upstream = await fetch(UPSTREAM, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify(payload),
    });
    const data = (await upstream.json().catch(() => null)) as { message?: string } | null;
    return Response.json(
      { message: data?.message ?? (upstream.ok ? "Thanks! You're on the waitlist." : "Something went wrong. Please try again in a moment.") },
      { status: upstream.status },
    );
  } catch {
    return Response.json(
      { message: "The form could not be sent right now. Please try again shortly." },
      { status: 502 },
    );
  }
}
