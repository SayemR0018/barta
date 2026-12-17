import { createHmac, timingSafeEqual } from "node:crypto";

export type KeyPayload = { id: string; plan: "pro"; exp: number };

export type VerifyResult =
  | { ok: true; id: string; exp: number }
  | { ok: false; reason: string };

function secret(): string | null {
  const value = process.env.PRO_KEY_SECRET;
  return value && value.length > 0 ? value : null;
}

export function sign(payload: KeyPayload, secretOverride?: string): string {
  const key = secretOverride ?? secret();
  if (!key) throw new Error("PRO_KEY_SECRET is not set");
  const body = Buffer.from(JSON.stringify(payload)).toString("base64url");
  const signature = createHmac("sha256", key).update(body).digest("base64url");
  return `BARTA-${body}.${signature}`;
}

export function verify(token: string, nowSeconds = Math.floor(Date.now() / 1000)): VerifyResult {
  const key = secret();
  if (!key) return { ok: false, reason: "Pro keys are not configured." };
  if (!token.startsWith("BARTA-")) return { ok: false, reason: "That key is not valid." };
  const rest = token.slice("BARTA-".length);
  const dot = rest.lastIndexOf(".");
  if (dot <= 0) return { ok: false, reason: "That key is not valid." };
  const body = rest.slice(0, dot);
  const given = rest.slice(dot + 1);
  const expected = createHmac("sha256", key).update(body).digest();
  let actual: Buffer;
  try {
    actual = Buffer.from(given, "base64url");
  } catch {
    return { ok: false, reason: "That key is not valid." };
  }
  if (actual.length !== expected.length || !timingSafeEqual(actual, expected)) {
    return { ok: false, reason: "That key is not valid." };
  }
  let payload: KeyPayload;
  try {
    payload = JSON.parse(Buffer.from(body, "base64url").toString("utf8")) as KeyPayload;
  } catch {
    return { ok: false, reason: "That key is not valid." };
  }
  if (!payload || payload.plan !== "pro" || typeof payload.id !== "string" || typeof payload.exp !== "number") {
    return { ok: false, reason: "That key is not valid." };
  }
  if (!Number.isFinite(payload.exp) || payload.exp <= nowSeconds) {
    return { ok: false, reason: "That key has expired." };
  }
  const revoked = (process.env.REVOKED_KEY_IDS ?? "")
    .split(",")
    .map((item) => item.trim())
    .filter(Boolean);
  if (revoked.includes(payload.id)) return { ok: false, reason: "That key has been revoked." };
  return { ok: true, id: payload.id, exp: payload.exp };
}

export function planFromHeader(header: string | null): VerifyResult | { ok: false; reason: "" } {
  const token = header?.trim() ?? "";
  if (!token) return { ok: false, reason: "" };
  return verify(token);
}
