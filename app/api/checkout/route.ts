import { ApiError, json, withApi } from "@/lib/http";
import { createCheckoutSession, paidKeyForSession, stripeConfigured } from "@/lib/stripe";

export const runtime = "nodejs";
export const dynamic = "force-dynamic";
export const maxDuration = 30;

function originOf(request: Request): string {
  const configured = process.env.NEXT_PUBLIC_SITE_URL;
  if (configured) {
    try {
      return new URL(configured).origin;
    } catch {
      /* Fall through to the request host. */
    }
  }
  const host = request.headers.get("x-forwarded-host")?.split(",")[0]?.trim() || request.headers.get("host");
  const proto = request.headers.get("x-forwarded-proto")?.split(",")[0]?.trim() || "http";
  if (!host) throw new ApiError(500, "Checkout could not tell which site this is.");
  return `${proto}://${host}`;
}

export const GET = withApi("/api/checkout", async (request) => {
  const sessionId = new URL(request.url).searchParams.get("session_id");
  if (!sessionId) return json({ configured: stripeConfigured() });
  if (!stripeConfigured()) throw new ApiError(503, "Checkout is not configured yet.");
  try {
    return json(await paidKeyForSession(sessionId));
  } catch (error) {
    const name = error instanceof Error ? error.name || error.message : "Stripe";
    if (name === "InvalidSession" || name === "WrongProduct") {
      throw new ApiError(400, "That checkout session is not for BartaFlow.", undefined, name);
    }
    if (name === "Unpaid") throw new ApiError(402, "That payment is not complete yet.", undefined, name);
    throw new ApiError(502, "The Pro key could not be prepared. Try the link from Stripe again.", undefined, name);
  }
});

export const POST = withApi("/api/checkout", async (request) => {
  if (!stripeConfigured()) throw new ApiError(503, "Checkout is not configured yet.");
  try {
    const url = await createCheckoutSession(originOf(request));
    return json({ url });
  } catch (error) {
    const name = error instanceof Error ? error.name : "Stripe";
    throw new ApiError(502, "Checkout could not be started. Try again.", undefined, name);
  }
});
