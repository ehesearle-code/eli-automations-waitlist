const table = process.env.SUPABASE_WAITLIST_TABLE ?? "waitlist_signups";

function config() {
  const url = process.env.NEXT_PUBLIC_SUPABASE_URL;
  const key = process.env.SUPABASE_SERVICE_ROLE_KEY;
  if (!url || !key) {
    throw new Error("Supabase is not configured.");
  }
  return { url, key, table };
}

export async function insertSignup(row: Record<string, unknown>) {
  const { url, key, table: name } = config();
  const response = await fetch(`${url}/rest/v1/${name}`, {
    method: "POST",
    headers: {
      apikey: key,
      Authorization: `Bearer ${key}`,
      "Content-Type": "application/json",
      Prefer: "return=minimal",
    },
    body: JSON.stringify(row),
  });
  if (!response.ok) {
    throw new Error("Signup insert failed.");
  }
}

export async function unsubscribeEmail(email: string) {
  const { url, key, table: name } = config();
  const safe = email.replace(/[%_,]/g, "");
  const response = await fetch(`${url}/rest/v1/${name}?email=ilike.${encodeURIComponent(safe)}`, {
    method: "PATCH",
    headers: {
      apikey: key,
      Authorization: `Bearer ${key}`,
      "Content-Type": "application/json",
      Prefer: "return=representation",
    },
    body: JSON.stringify({ updates_opt_in: false }),
  });
  if (!response.ok) {
    throw new Error("Unsubscribe failed.");
  }
  const rows = (await response.json()) as unknown[];
  return rows.length;
}

export async function listSignups() {
  const { url, key, table: name } = config();
  const response = await fetch(`${url}/rest/v1/${name}?select=*&order=submitted_at.desc&limit=200`, {
    headers: {
      apikey: key,
      Authorization: `Bearer ${key}`,
    },
  });
  if (!response.ok) {
    throw new Error("Signup list failed.");
  }
  return (await response.json()) as Array<Record<string, unknown>>;
}
