import { describe, expect, it } from "vitest";
import { consumeBurst, consumeGeneration, createMemoryCounterStore, peekUsage } from "@/lib/limits";

const now = new Date("2026-12-18T12:00:00Z");

describe("daily limits", () => {
  it("blocks the 6th free generation and keeps the counter at the cap", async () => {
    const store = createMemoryCounterStore();
    for (let count = 0; count < 5; count += 1) {
      const charge = await consumeGeneration(store, {
        plan: "free",
        visitorId: "visitor",
        now,
        freeLimit: 5,
        globalCap: 500,
      });
      expect(charge.ok).toBe(true);
    }
    const blocked = await consumeGeneration(store, {
      plan: "free",
      visitorId: "visitor",
      now,
      freeLimit: 5,
      globalCap: 500,
    });
    expect(blocked.ok).toBe(false);
    if (!blocked.ok) expect(blocked.error).toBe("Daily limit reached.");
    const usage = await peekUsage(store, { plan: "free", visitorId: "visitor", now });
    expect(usage.remaining).toBe(0);
  });

  it("refunds a failed generation", async () => {
    const store = createMemoryCounterStore();
    const first = await consumeGeneration(store, {
      plan: "free",
      visitorId: "visitor",
      now,
      freeLimit: 1,
      globalCap: 10,
    });
    expect(first.ok).toBe(true);
    if (first.ok) await first.refund();
    const second = await consumeGeneration(store, {
      plan: "free",
      visitorId: "visitor",
      now,
      freeLimit: 1,
      globalCap: 10,
    });
    expect(second.ok).toBe(true);
  });

  it("stops everyone when the global cap is reached", async () => {
    const store = createMemoryCounterStore();
    const first = await consumeGeneration(store, {
      plan: "free",
      visitorId: "one",
      now,
      freeLimit: 5,
      globalCap: 1,
    });
    expect(first.ok).toBe(true);
    const second = await consumeGeneration(store, {
      plan: "pro",
      visitorId: "key-1",
      now,
      proLimit: 100,
      globalCap: 1,
    });
    expect(second.ok).toBe(false);
    if (!second.ok) expect(second.error).toBe("BartaFlow is resting for today. Please come back tomorrow");
    const usage = await peekUsage(store, { plan: "free", visitorId: "one", now });
    expect(usage.remaining).toBe(4);
  });

  it("burst-limits the 11th call in a minute", async () => {
    const store = createMemoryCounterStore();
    for (let count = 0; count < 10; count += 1) {
      expect((await consumeBurst(store, "visitor", now, 10)).ok).toBe(true);
    }
    expect((await consumeBurst(store, "visitor", now, 10)).ok).toBe(false);
  });
});
