import { readFileSync, readdirSync, statSync } from "node:fs";
import path from "node:path";
import { describe, expect, it, vi } from "vitest";
import { originAllowed } from "@/lib/http";
import { logRequest } from "@/lib/log";
import { recordsFromGeneration } from "@/lib/persist";
import type { Brief } from "@/lib/types";

const brief: Brief = {
  intent: "job_internship",
  receiverType: "company",
  goal: "Ask for a summer internship.",
  ask: "Offer a short call.",
  senderStrengths: ["React"],
  tone: "neutral",
  channel: "email",
  missing: [],
  hooks: [{ fact: "Shipped a payments API", source: "About text" }],
};

function walk(dir: string): string[] {
  return readdirSync(dir).flatMap((entry) => {
    const full = path.join(dir, entry);
    if (entry === "node_modules" || entry === ".next") return [];
    if (statSync(full).isDirectory()) return walk(full);
    return [full];
  });
}

describe("privacy", () => {
  it("does not put receiver profile text on the result or outreach item", () => {
    const secret = "SECRET_BIO_XYZ_991";
    const records = recordsFromGeneration(
      {
        output: {
          variants: [{ variant: "short", body: "Hi." }, { variant: "standard", body: "Hello." }, { variant: "bold", body: "Hello there." }],
          subjectOptions: [],
          fillList: [],
          followups: [
            { day: 3, body: "Following up." },
            { day: 7, body: "Closing the loop." },
          ],
          whyThisWorks: "The payments hook matches the internship ask.",
        },
        rawPrompt: "I want an internship.",
        path: "ask",
        mode: "pro",
        brief,
        channel: "linkedin",
        receiver: {
          name: "Mina",
          role: "Founder",
          company: "Northwind",
          profileText: secret,
          saveContact: false,
        },
      },
      { resultId: "r", outreachId: "o" },
    );
    const stored = JSON.stringify({ result: records.result, outreach: records.outreach });
    expect(stored).not.toContain(secret);
    expect(records.savedReceiver).toBeNull();
  });

  it("stores receiver text only when save this contact is ticked", () => {
    const secret = "SECRET_BIO_SAVE_221";
    const records = recordsFromGeneration(
      {
        output: {
          variants: [{ variant: "single", body: "Hello [Receiver name]." }],
          subjectOptions: [],
          fillList: [],
          followups: [],
          whyThisWorks: "",
        },
        rawPrompt: "I want an internship.",
        path: "ask",
        mode: "pro",
        brief: { ...brief, hooks: [] },
        channel: "email",
        receiver: { name: "Mina", role: "Founder", company: "Northwind", profileText: secret, saveContact: true },
      },
      { resultId: "r", outreachId: "o", receiverId: "c" },
    );
    expect(JSON.stringify(records.result)).not.toContain(secret);
    expect(JSON.stringify(records.outreach)).not.toContain(secret);
    expect(records.savedReceiver?.profileText).toBe(secret);
  });

  it("logs status fields only", () => {
    const spy = vi.spyOn(console, "info").mockImplementation(() => undefined);
    logRequest({
      route: "/api/generate",
      status: 200,
      ms: 12,
      receiver: "SECRET_BIO_XYZ",
      rawPrompt: "secret prompt",
      cv: "curriculum",
    });
    const line = String(spy.mock.calls[0]?.[0]);
    expect(line).not.toContain("SECRET_BIO_XYZ");
    expect(line).not.toContain("secret prompt");
    expect(line).toContain("\"status\":200");
    spy.mockRestore();
  });

  it("rejects a foreign origin", () => {
    process.env.NEXT_PUBLIC_SITE_URL = "https://barta.example";
    const request = new Request("https://barta.example/api/generate", {
      headers: { origin: "https://evil.example", host: "barta.example" },
    });
    expect(originAllowed(request)).toBe(false);
    const same = new Request("https://barta.example/api/generate", {
      headers: { origin: "https://barta.example", host: "barta.example" },
    });
    expect(originAllowed(same)).toBe(true);
  });

  it("keeps the AI key out of client code and avoids box shadows", () => {
    const files = [...walk("app"), ...walk("components"), ...walk("lib")].filter((file) => /\.(ts|tsx|css)$/.test(file));
    for (const file of files) {
      const text = readFileSync(file, "utf8");
      if (text.includes('"use client"') || file.endsWith(".css")) {
        expect(text, file).not.toMatch(/AI_API_KEY|PRO_KEY_SECRET|IP_HASH_SALT/);
      }
      if (file.endsWith(".css")) expect(text, file).not.toMatch(/box-shadow/);
    }
  });
});
