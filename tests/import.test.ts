import { beforeEach, describe, expect, it } from "vitest";
import { BackupSchema } from "@/lib/schemas";
import { clearAll, getResults, importAll, serializeAll, useMemoryStoreForTests } from "@/lib/storage";

const result = {
  id: "r1",
  createdAt: "2026-12-18T00:00:00.000Z",
  mode: "free",
  path: "ask",
  rawPrompt: "I want a summer internship.",
  brief: {
    intent: "job_internship",
    receiverType: "company",
    goal: "Ask for a summer internship.",
    ask: "Offer a short call.",
    senderStrengths: ["React"],
    tone: "neutral",
    channel: "email",
    missing: [],
    hooks: [],
  },
  channel: "email",
  variants: [{ variant: "single", subject: "Summer internship", body: "Hello [Receiver name]." }],
  subjectOptions: [],
  followups: [],
  whyThisWorks: "",
  fillList: ["Name"],
};

beforeEach(() => {
  useMemoryStoreForTests();
  clearAll();
});

describe("backup import", () => {
  it("restores a valid backup and drops receiver fields", () => {
    const file = {
      version: 1,
      sender: { name: "Ada", role: "student", organisation: "", links: [], about: "I build web apps.", skills: ["React"] },
      results: [{ ...result, receiverProfile: "SECRET_BIO_XYZ" }],
      outreach: [],
      receivers: [],
      proKey: null,
    };
    expect(BackupSchema.safeParse(file).success).toBe(true);
    const summary = importAll(JSON.stringify(file));
    expect(summary.results).toBe(1);
    expect(JSON.stringify(getResults())).not.toContain("SECRET_BIO_XYZ");
    expect(serializeAll().sender?.name).toBe("Ada");
  });

  it("rejects a file that is not a backup", () => {
    expect(() => importAll("{")).toThrow("That backup file could not be read.");
    expect(() => importAll(JSON.stringify({ version: 2 }))).toThrow("That backup file could not be read.");
  });
});
