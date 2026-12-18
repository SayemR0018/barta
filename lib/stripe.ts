import { createHmac, timingSafeEqual } from "node:crypto";
import { sign } from "@/lib/proKey";

const PRODUCT = "bartaflow-pro";
const SESSION_ID = /^cs_(test|live)_[A-Za-z0-9]+$/;

export function stripeConfigured(): boolean {
  return Boolean(process.env.STRIPE_SECRET_KEY && process.env.STRIPE_PRICE_ID);
}

export function checkoutMode(): "subscription" | "payment" {
  return process.env.STRIPE_CHECKOUT_MODE === "payment" ? "payment" : "subscription";
}

export function keyDays(): number {
  const days = Number(process.env.STRIPE_KEY_DAYS || "32");
  if (!Number.isFinite(days) || days < 1 || days > 366) return 32;
  return Math.floor(days);
}

export function isCheckoutSessionId(value: string): boolean {
  return SESSION_ID.test(value);
}

export function verifyStripeSignature(
  payload: string,
  header: string | null,
  secret: string,
  nowMs = Date.now(),
): boolean {
  if (!header) return false;
  const parts = header.split(",").map((part) => {
    const index = part.indexOf("=");
    return [part.slice(0, index), part.slice(index + 1)] as const;
  });
  const timestamp = parts.find(([name]) => name === "t")?.[1];
  const signatures = parts.filter(([name]) => name === "v1").map(([, value]) => value);
  if (!timestamp || signatures.length === 0) return false;
  const age = Math.abs(nowMs / 1000 - Number(timestamp));
  if (!Number.isFinite(age) || age > 300) return false;
  const expected = createHmac("sha256", secret).update(`${timestamp}.${payload}`).digest("hex");
  const expectedBuf = Buffer.from(expected);
  return signatures.some((signature) => {
    const actual = Buffer.from(signature);
    return actual.length === expectedBuf.length && timingSafeEqual(actual, expectedBuf);
  });
}

type StripeSession = {
  id?: string;
  url?: string | null;
  status?: string;
  payment_status?: string;
  metadata?: { product?: string };
  subscription?: { current_period_end?: number } | string | null;
};

async function stripeForm(path: string, params: URLSearchParams, method = "POST"): Promise<StripeSession> {
  const secret = process.env.STRIPE_SECRET_KEY;
  if (!secret) throw new Error("Stripe is not configured");
  const response = await fetch(`https://api.stripe.com/v1/${path}`, {
    method,
    headers: {
      authorization: `Bearer ${secret}`,
      "content-type": "application/x-www-form-urlencoded",
    },
    body: method === "GET" ? undefined : params,
    signal: AbortSignal.timeout(20_000),
  });
  if (!response.ok) {
    const error = new Error(`StripeStatus${response.status}`);
    error.name = error.message;
    throw error;
  }
  return (await response.json()) as StripeSession;
}

export async function createCheckoutSession(origin: string): Promise<string> {
  const price = process.env.STRIPE_PRICE_ID;
  if (!price || !process.env.STRIPE_SECRET_KEY) throw new Error("Stripe is not configured");
  const params = new URLSearchParams();
  params.set("mode", checkoutMode());
  params.set("line_items[0][price]", price);
  params.set("line_items[0][quantity]", "1");
  params.set("success_url", `${origin}/checkout?session_id={CHECKOUT_SESSION_ID}`);
  params.set("cancel_url", `${origin}/checkout?cancelled=1`);
  params.set("metadata[product]", PRODUCT);
  params.set("allow_promotion_codes", "true");
  const session = await stripeForm("checkout/sessions", params);
  if (!session.url) {
    const error = new Error("StripeStatus");
    error.name = error.message;
    throw error;
  }
  return session.url;
}

export async function paidKeyForSession(sessionId: string, nowSeconds = Math.floor(Date.now() / 1000)): Promise<{
  key: string;
  expiresAt: string;
}> {
  if (!isCheckoutSessionId(sessionId)) {
    const error = new Error("InvalidSession");
    error.name = error.message;
    throw error;
  }
  const params = new URLSearchParams();
  params.set("expand[]", "subscription");
  const session = await stripeForm(`checkout/sessions/${sessionId}?${params.toString()}`, new URLSearchParams(), "GET");
  if (session.metadata?.product !== PRODUCT) {
    const error = new Error("WrongProduct");
    error.name = error.message;
    throw error;
  }
  const paid = session.payment_status === "paid" || session.status === "complete";
  if (!paid) {
    const error = new Error("Unpaid");
    error.name = error.message;
    throw error;
  }
  const periodEnd =
    session.subscription && typeof session.subscription === "object" ? session.subscription.current_period_end : undefined;
  const exp = typeof periodEnd === "number" && periodEnd > nowSeconds ? periodEnd : nowSeconds + keyDays() * 24 * 60 * 60;
  const key = sign({ id: `stripe_${sessionId}`, plan: "pro", exp });
  return { key, expiresAt: new Date(exp * 1000).toISOString() };
}
