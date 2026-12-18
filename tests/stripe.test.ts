import { createHmac } from "node:crypto";
import { describe, expect, it } from "vitest";
import { isCheckoutSessionId, verifyStripeSignature } from "@/lib/stripe";

describe("stripe", () => {
  it("accepts a fresh Stripe signature and rejects a changed body", () => {
    const secret = "whsec_test";
    const payload = JSON.stringify({ type: "checkout.session.completed" });
    const timestamp = "1700000000";
    const signature = createHmac("sha256", secret).update(`${timestamp}.${payload}`).digest("hex");
    const header = `t=${timestamp},v1=${signature}`;
    expect(verifyStripeSignature(payload, header, secret, 1700000000 * 1000)).toBe(true);
    expect(verifyStripeSignature(`${payload} `, header, secret, 1700000000 * 1000)).toBe(false);
  });

  it("rejects a signature older than five minutes", () => {
    const secret = "whsec_test";
    const payload = "{}";
    const timestamp = "1700000000";
    const signature = createHmac("sha256", secret).update(`${timestamp}.${payload}`).digest("hex");
    expect(verifyStripeSignature(payload, `t=${timestamp},v1=${signature}`, secret, (1700000000 + 301) * 1000)).toBe(false);
  });

  it("accepts only Stripe Checkout session ids", () => {
    expect(isCheckoutSessionId("cs_test_a1b2c3")).toBe(true);
    expect(isCheckoutSessionId("cs_live_a1b2c3")).toBe(true);
    expect(isCheckoutSessionId("https://example.com")).toBe(false);
    expect(isCheckoutSessionId("../secret")).toBe(false);
  });
});
