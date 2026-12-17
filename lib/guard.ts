import { ApiError } from "@/lib/http";
import { clientIp, hashIp, ipSalt } from "@/lib/ip";
import { consumeBurst, getCounterStore } from "@/lib/limits";
import { planFromHeader } from "@/lib/proKey";

export function accessFromRequest(request: Request): {
  plan: "free" | "pro";
  keyId?: string;
  exp?: number;
  keyError?: string;
} {
  const header = request.headers.get("x-barta-key");
  const result = planFromHeader(header);
  if (!result.ok) return { plan: "free", keyError: result.reason || undefined };
  return { plan: "pro", keyId: result.id, exp: result.exp };
}

export function visitorId(request: Request, plan: "free" | "pro", keyId?: string): string {
  if (plan === "pro" && keyId) return keyId;
  return hashIp(clientIp(request.headers.get("x-forwarded-for")), ipSalt());
}

export async function guardBurst(request: Request, limit: number): Promise<void> {
  const access = accessFromRequest(request);
  const id = visitorId(request, access.plan, access.keyId);
  const result = await consumeBurst(getCounterStore(), id, new Date(), limit);
  if (!result.ok) throw new ApiError(429, "Too many requests. Wait a minute and try again.");
}
