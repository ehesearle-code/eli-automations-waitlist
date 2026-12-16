"use client";

import { useEffect, useState } from "react";

type Row = Record<string, unknown>;

export default function AdminPage() {
  const [ready, setReady] = useState(false);
  const [authed, setAuthed] = useState(false);
  const [rows, setRows] = useState<Row[]>([]);
  const [error, setError] = useState("");
  const [username, setUsername] = useState("");
  const [password, setPassword] = useState("");
  const [subject, setSubject] = useState("");
  const [message, setMessage] = useState("");
  const [notice, setNotice] = useState("");

  async function load() {
    const response = await fetch("/api/admin/signups");
    if (response.status === 401) {
      setAuthed(false);
      setReady(true);
      return;
    }
    const data = (await response.json()) as { rows?: Row[]; message?: string };
    if (!response.ok) {
      setError(data.message ?? "The signups could not be loaded.");
      setReady(true);
      return;
    }
    setRows(data.rows ?? []);
    setAuthed(true);
    setReady(true);
  }

  useEffect(() => {
    void load();
  }, []);

  async function login(event: React.FormEvent) {
    event.preventDefault();
    setError("");
    const response = await fetch("/api/admin/login", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ username, password }),
    });
    if (!response.ok) {
      const data = (await response.json()) as { message?: string };
      setError(data.message ?? "Those details don't match.");
      return;
    }
    setUsername("");
    setPassword("");
    await load();
  }

  async function sendUpdate(event: React.FormEvent) {
    event.preventDefault();
    setNotice("");
    setError("");
    const response = await fetch("/api/admin/newsletter", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ subject, message }),
    });
    const data = (await response.json()) as { message?: string };
    if (!response.ok) {
      setError(data.message ?? "The update could not be sent.");
      return;
    }
    setNotice(data.message ?? "Sent.");
    setSubject("");
    setMessage("");
  }

  async function logout() {
    await fetch("/api/admin/logout", { method: "POST" });
    setAuthed(false);
    setRows([]);
  }

  return (
    <main className="shell" style={{ maxWidth: 1100, margin: "0 auto", padding: "32px 20px 64px" }}>
      <p className="kicker">Private</p>
      <h1 className="pitch" style={{ maxWidth: "none" }}>
        Waitlist admin dashboard
      </h1>
      <p>Private dashboard for waitlist signups and call requests.</p>
      {!ready ? <p>Checking admin session...</p> : null}
      {ready && !authed ? (
        <form onSubmit={login} style={{ display: "grid", gap: 12, maxWidth: 360, marginTop: 24 }}>
          <input className="line-input" style={{ fontSize: 22 }} value={username} placeholder="Username" onChange={(event) => setUsername(event.target.value)} />
          <input className="line-input" style={{ fontSize: 22 }} type="password" value={password} placeholder="Password" onChange={(event) => setPassword(event.target.value)} />
          {error ? <p className="banner bad">{error}</p> : null}
          <button className="btn ink" type="submit">
            Sign in
          </button>
        </form>
      ) : null}
      {ready && authed ? (
        <>
          <button className="btn ghost" type="button" onClick={logout} style={{ margin: "18px 0" }}>
            Sign out
          </button>
          <p>
            {rows.filter((row) => row.updates_opt_in === true).length} people are opted in to build updates. Each email includes an unsubscribe link.
          </p>
          <form onSubmit={sendUpdate} style={{ display: "grid", gap: 12, maxWidth: 640, margin: "18px 0 28px" }}>
            <input className="line-input" style={{ fontSize: 22 }} value={subject} placeholder="Subject" onChange={(event) => setSubject(event.target.value)} />
            <textarea className="line-area" value={message} placeholder="Write the update" onChange={(event) => setMessage(event.target.value)} />
            <button className="btn ink" type="submit">
              Send build update
            </button>
          </form>
          {notice ? <p className="banner good">{notice}</p> : null}
          {error ? <p className="banner bad">{error}</p> : null}
          <div style={{ overflowX: "auto" }}>
            <table style={{ width: "100%", borderCollapse: "collapse", fontSize: 14 }}>
              <thead>
                <tr>
                  {["submitted_at", "name", "business_name", "email", "phone", "package_selected", "updates_opt_in"].map((heading) => (
                    <th key={heading} style={{ textAlign: "left", borderBottom: "1px solid #1b140f", padding: "8px 10px" }}>
                      {heading}
                    </th>
                  ))}
                </tr>
              </thead>
              <tbody>
                {rows.map((row) => (
                  <tr key={String(row.id)}>
                    {["submitted_at", "name", "business_name", "email", "phone", "package_selected", "updates_opt_in"].map((key) => (
                      <td key={key} style={{ borderBottom: "1px solid #d8c8b2", padding: "8px 10px", verticalAlign: "top" }}>
                        {row[key] == null ? "" : String(row[key])}
                      </td>
                    ))}
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </>
      ) : null}
    </main>
  );
}
