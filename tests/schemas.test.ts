import { describe, expect, it } from "vitest";
import { CLARIFY_SYSTEM, GENERATE_FREE, GENERATE_PRO, GENERATE_SHARED } from "@/lib/prompts";
import { parseClarify, parseGenerate } from "@/lib/schemas";
import type { Brief } from "@/lib/types";

const brief: Brief = {
  intent: "job_internship",
  receiverType: "company",
  goal: "Ask a Dhaka fintech for a summer internship.",
  ask: "Offer a short call about a summer internship.",
  senderStrengths: ["React"],
  tone: "neutral",
  channel: "email",
  missing: [],
  hooks: [],
};

describe("model schemas", () => {
  it("accepts a free clarification with no hooks", () => {
    const parsed = parseClarify("free", {
      needsClarification: false,
      questions: [],
      brief,
    });
    expect(parsed.ok).toBe(true);
  });

  it("rejects receiver hooks in free mode", () => {
    const parsed = parseClarify("free", {
      needsClarification: false,
      questions: [],
      brief: { ...brief, hooks: [{ fact: "Shipped a payments API", source: "About text" }] },
    });
    expect(parsed.ok).toBe(false);
  });

  it("accepts a free message with placeholders", () => {
    const parsed = parseGenerate("free", "email", {
      variants: [{ variant: "single", subject: "Summer internship", body: "Hello [Receiver name]." }],
      subjectOptions: [],
      fillList: ["Put the person's name in [Receiver name]."],
      followups: [],
      whyThisWorks: "",
    });
    expect(parsed.ok).toBe(true);
  });

  it("accepts a pro message with three variants and two follow-ups", () => {
    const parsed = parseGenerate("pro", "email", {
      variants: [
        { variant: "short", subject: "Summer internship", body: "Short note." },
        { variant: "standard", subject: "Summer internship", body: "Standard note." },
        { variant: "bold", subject: "Summer internship", body: "Bold note." },
      ],
      subjectOptions: ["Summer internship", "React internship", "A summer with you", "Internship in Dhaka", "Building with React"],
      fillList: [],
      followups: [
        { day: 3, body: "A lighter follow-up." },
        { day: 7, body: "A graceful close." },
      ],
      whyThisWorks: "Uses the payments API hook because the ask is an internship.",
    });
    expect(parsed.ok).toBe(true);
  });

  it("keeps the prompt text from the spec", () => {
    expect(CLARIFY_SYSTEM.startsWith("You are the quiet assistant inside BartaFlow.")).toBe(true);
    expect(CLARIFY_SYSTEM).toContain('In free mode "hooks" must be an empty array.');
    expect(GENERATE_SHARED).toContain("You write outreach messages that a real person will send under their own name.");
    expect(GENERATE_FREE).toContain("MODE: FREE. You have no receiver profile.");
    expect(GENERATE_PRO).toContain("MODE: PRO. You have a receiver profile and its \"hooks\".");
  });
});
