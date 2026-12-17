import { describe, expect, it } from "vitest";
import { canTransition, isFollowUpDue, transition } from "@/lib/status";
import type { OutreachItem } from "@/lib/types";

function item(status: OutreachItem["status"]): OutreachItem {
  return {
    id: "o1",
    resultId: "r1",
    title: "Internship",
    intent: "job_internship",
    channel: "email",
    status,
    notes: "",
    events: [{ kind: "drafted", at: "2026-12-01T00:00:00.000Z" }],
  };
}

describe("status transitions", () => {
  it("allows drafted to sent, sent to replied or closed, and replied to closed", () => {
    expect(canTransition("drafted", "sent")).toBe(true);
    expect(canTransition("sent", "replied")).toBe(true);
    expect(canTransition("sent", "no_reply")).toBe(true);
    expect(canTransition("sent", "closed")).toBe(true);
    expect(canTransition("replied", "closed")).toBe(true);
    expect(canTransition("drafted", "replied")).toBe(false);
    expect(canTransition("closed", "sent")).toBe(false);
  });

  it("appends an event and a follow-up date when marked sent", () => {
    const next = transition(item("drafted"), "sent", {
      at: "2026-12-18T00:00:00.000Z",
      followUpAt: "2026-12-21",
    });
    expect(next.status).toBe("sent");
    expect(next.sentAt).toBe("2026-12-18T00:00:00.000Z");
    expect(next.followUpAt).toBe("2026-12-21");
    expect(next.events.map((event) => event.kind)).toEqual(["drafted", "sent", "follow-up"]);
  });

  it("shows follow-up due only after the date for a sent item", () => {
    const sent = transition(item("drafted"), "sent", {
      at: "2026-12-01T00:00:00.000Z",
      followUpAt: "2026-12-10",
    });
    expect(isFollowUpDue(sent, new Date("2026-12-09T12:00:00"))).toBe(false);
    expect(isFollowUpDue(sent, new Date("2026-12-10T12:00:00"))).toBe(true);
    const replied = transition(sent, "replied", { at: "2026-12-11T00:00:00.000Z" });
    expect(isFollowUpDue(replied, new Date("2026-12-20T00:00:00"))).toBe(false);
  });
});
