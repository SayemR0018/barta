import { execFileSync } from "node:child_process";
import { afterEach, beforeEach, describe, expect, it } from "vitest";
import { sign, verify } from "@/lib/proKey";

const SECRET = "test-secret-value";

beforeEach(() => {
  process.env.PRO_KEY_SECRET = SECRET;
  delete process.env.REVOKED_KEY_IDS;
});

afterEach(() => {
  delete process.env.PRO_KEY_SECRET;
  delete process.env.REVOKED_KEY_IDS;
});

describe("pro keys", () => {
  it("accepts a signed key", () => {
    const exp = Math.floor(Date.now() / 1000) + 3600;
    const key = sign({ id: "alpha", plan: "pro", exp });
    expect(verify(key)).toEqual({ ok: true, id: "alpha", exp });
  });

  it("rejects a tampered signature", () => {
    const key = sign({ id: "alpha", plan: "pro", exp: Math.floor(Date.now() / 1000) + 3600 });
    const dot = key.lastIndexOf(".");
    const signature = key.slice(dot + 1);
    const flipped = `${key.slice(0, dot + 1)}${signature[0] === "A" ? "B" : "A"}${signature.slice(1)}`;
    expect(verify(flipped)).toMatchObject({ ok: false, reason: "That key is not valid." });
  });

  it("rejects an expired key", () => {
    const key = sign({ id: "old", plan: "pro", exp: 1_000 });
    expect(verify(key, 2_000)).toMatchObject({ ok: false, reason: "That key has expired." });
  });

  it("rejects a revoked id", () => {
    process.env.REVOKED_KEY_IDS = "keep, alpha ,other";
    const key = sign({ id: "alpha", plan: "pro", exp: Math.floor(Date.now() / 1000) + 3600 });
    expect(verify(key)).toMatchObject({ ok: false, reason: "That key has been revoked." });
  });

  it("prints a key the server can verify", () => {
    const output = execFileSync(process.execPath, ["scripts/keygen.mjs", "--days", "7", "--count", "1", "--label", "test"], {
      env: { ...process.env, PRO_KEY_SECRET: SECRET },
      encoding: "utf8",
    });
    const token = output.split(/\r?\n/).find((line) => line.startsWith("BARTA-"));
    expect(token).toBeTruthy();
    const result = verify(token ?? "");
    expect(result.ok).toBe(true);
    expect(output).not.toContain(SECRET);
  });
});
