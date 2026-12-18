import { json } from "@/lib/http";
import { logRequest } from "@/lib/log";
import { verifyStripeSignature } from "@/lib/stripe";

export const runtime = "nodejs";
export const dynamic = "force-dynamic";
export const maxDuration = 30;

export async function POST(request: Request) {
  const started = Date.now();
  const secret = process.env.STRIPE_WEBHOOK_SECRET;
  if (!secret) {
    logRequest({ route: "/api/stripe/webhook", status: 503, ms: Date.now() - started, errorClass: "NotConfigured" });
    return json({ error: "Stripe webhooks are not configured." }, 503);
  }
  const payload = await request.text();
  const signature = request.headers.get("stripe-signature");
  if (!verifyStripeSignature(payload, signature, secret)) {
    logRequest({ route: "/api/stripe/webhook", status: 400, ms: Date.now() - started, errorClass: "BadSignature" });
    return json({ error: "That Stripe signature is not valid." }, 400);
  }
  logRequest({ route: "/api/stripe/webhook", status: 200, ms: Date.now() - started });
  return json({ received: true });
}
