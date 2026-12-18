import { describe, expect, it } from "vitest";
import { channelWordLimit, formatClarification, hintLine, listPlaceholders } from "@/lib/format";

describe("formatClarification", () => {
  it("keeps each answer beside its question and drops blanks", () => {
    const text = formatClarification(
      ["What months are you free?", "What should the work cover?"],
      ["June to August", ""],
    );
    expect(text).toBe("Q: What months are you free?\nA: June to August");
  });
});

describe("hintLine", () => {
  it("stays quiet until a receiver or intention is obvious", () => {
    expect(hintLine("hello")).toBeNull();
    expect(hintLine("I want to ask a Dhaka fintech for a summer internship")).toBe(
      "A message to a company about an internship.",
    );
  });
});

describe("channelWordLimit", () => {
  it("uses the channel cap, and a shorter cap for the short variant", () => {
    expect(channelWordLimit("email")).toBe(150);
    expect(channelWordLimit("whatsapp")).toBe(90);
    expect(channelWordLimit("email", "short")).toBe(60);
  });
});

describe("listPlaceholders", () => {
  it("lists each bracket once", () => {
    expect(listPlaceholders("Hello [Receiver name], from [Your name] and [Receiver name].")).toEqual([
      "[Receiver name]",
      "[Your name]",
    ]);
  });
});