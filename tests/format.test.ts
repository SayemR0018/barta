import { describe, expect, it } from "vitest";
import { formatClarification } from "@/lib/format";

describe("formatClarification", () => {
  it("keeps each answer beside its question and drops blanks", () => {
    const text = formatClarification(
      ["What months are you free?", "What should the work cover?"],
      ["June to August", ""],
    );
    expect(text).toBe("Q: What months are you free?\nA: June to August");
  });
});