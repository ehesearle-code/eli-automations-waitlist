"use client";

import { useMemo, useState } from "react";
import { useSearchParams } from "next/navigation";
import { Suspense } from "react";

function UnsubscribeForm() {
  const params = useSearchParams();
  const email = params.get("email") ?? "";
  const token = params.get("token") ?? "";
  const ready = useMemo(() => email.includes("@") && token.length > 10, [email, token]);
  const [status, setStatus] = useState<"idle" | "done" | "error">("idle");
  const [message, setMessage] = useState("");

  async function unsubscribe() {
    setMessage("");
    const response = await fetch("/api/unsubscribe", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ email, token }),
    });
    const data = (await response.json()) as { message?: string };
    if (!response.ok) {
      setStatus("error");
      setMessage(data.message ?? "This unsubscribe link is not valid.");
      return;
    }
    setStatus("done");
    setMessage(data.message ?? "You are unsubscribed from build updates.");
  }

  return (
    <main className="shell" style={{ maxWidth: 720, margin: "0 auto", padding: "48px 20px 80px" }}>
      <p className="kicker">Eli Automations</p>
      <h1 className="pitch" style={{ maxWidth: "12em" }}>
        Unsubscribe from build updates
      </h1>
      {status === "done" ? <p>{message}</p> : null}
      {status !== "done" && ready ? (
        <>
          <p>
            This stops build-update emails to <strong>{email}</strong>. It does not remove you from the waitlist.
          </p>
          <button className="btn" type="button" onClick={unsubscribe}>
            Unsubscribe
          </button>
          {status === "error" ? <p className="banner bad">{message}</p> : null}
        </>
      ) : null}
      {status !== "done" && !ready ? <p>This unsubscribe link is not valid.</p> : null}
    </main>
  );
}

export default function UnsubscribePage() {
  return (
    <Suspense fallback={<main className="shell" style={{ padding: 48 }}>Loading...</main>}>
      <UnsubscribeForm />
    </Suspense>
  );
}
