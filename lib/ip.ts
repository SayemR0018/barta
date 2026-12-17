import { createHash } from "node:crypto";

let saltWarned = false;

export function clientIp(forwardedFor: string | null): string {
  if (!forwardedFor) return "unknown";
  const first = forwardedFor.split(",")[0]?.trim() || "unknown";
  return first.slice(0, 80);
}

export function hashIp(ip: string, salt: string): string {
  return createHash("sha256").update(`${ip}${salt}`).digest("hex");
}

export function ipSalt(): string {
  const salt = process.env.IP_HASH_SALT;
  if (salt) return salt;
  if (!saltWarned) {
    saltWarned = true;
    console.warn("IP_HASH_SALT is not set. Visitor limits are weaker until it is.");
  }
  return "missing-salt";
}

export function resetSaltWarningForTests(): void {
  saltWarned = false;
}
