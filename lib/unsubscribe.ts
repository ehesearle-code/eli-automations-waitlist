import { createHmac, timingSafeEqual } from "node:crypto";

export function normalizeEmail(email: string) {
  return email.trim().toLowerCase();
}

function secret() {
  const value = process.env.ADMIN_SESSION_SECRET;
  if (!value) throw new Error("Unsubscribe links are not configured.");
  return value;
}

export function unsubscribeToken(email: string) {
  return createHmac("sha256", secret()).update(`unsubscribe:${normalizeEmail(email)}`).digest("hex");
}

export function unsubscribeLink(origin: string, email: string) {
  const normalized = normalizeEmail(email);
  const token = unsubscribeToken(normalized);
  return `${origin}/unsubscribe?email=${encodeURIComponent(normalized)}&token=${token}`;
}

export function validUnsubscribeToken(email: string, token: string) {
  const expected = unsubscribeToken(email);
  const actual = Buffer.from(token);
  const wanted = Buffer.from(expected);
  if (actual.length !== wanted.length) return false;
  return timingSafeEqual(actual, wanted);
}
