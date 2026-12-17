import { describe, expect, it } from "vitest";
import { assessUrl, fetchPublicPage, htmlToText, isPrivateIp, PASTE_INSTEAD } from "@/lib/fetchPublicPage";

const publicLookup = async () => [{ address: "1.1.1.1" }];
const privateLookup = async () => [{ address: "10.0.0.8" }];

describe("public page guard", () => {
  it("blocks private, loopback and link-local addresses", () => {
    expect(isPrivateIp("127.0.0.1")).toBe(true);
    expect(isPrivateIp("10.1.1.1")).toBe(true);
    expect(isPrivateIp("192.168.1.9")).toBe(true);
    expect(isPrivateIp("172.16.4.4")).toBe(true);
    expect(isPrivateIp("169.254.1.1")).toBe(true);
    expect(isPrivateIp("::1")).toBe(true);
    expect(isPrivateIp("8.8.8.8")).toBe(false);
  });

  it("allows only public https pages", async () => {
    expect((await assessUrl("http://example.com", publicLookup)).ok).toBe(false);
    expect((await assessUrl("https://127.0.0.1/secret", publicLookup)).ok).toBe(false);
    expect((await assessUrl("https://evil.example", privateLookup)).ok).toBe(false);
    expect((await assessUrl("https://public.example/about", publicLookup)).ok).toBe(true);
  });

  it("refuses social sites with the paste message", async () => {
    const result = await assessUrl("https://www.linkedin.com/in/someone", publicLookup);
    expect(result).toEqual({ ok: false, error: PASTE_INSTEAD });
  });

  it("rechecks redirects and strips scripts", async () => {
    const fetchImpl = async (input: RequestInfo | URL) => {
      const url = String(input);
      if (url.includes("public.example")) {
        return new Response(null, { status: 302, headers: { location: "https://linkedin.com/in/x" } });
      }
      return new Response("<html><script>secret()</script><style>body{}</style><p>Hello there</p></html>", { status: 200 });
    };
    const redirected = await fetchPublicPage("https://public.example/about", { fetchImpl, lookupFn: publicLookup });
    expect(redirected).toEqual({ ok: false, error: PASTE_INSTEAD });
    expect(htmlToText("<script>SECRET_BIO</script><p>Visible</p>")).toBe("Visible");
    expect(htmlToText("<script>SECRET_BIO</script><p>Visible</p>")).not.toContain("SECRET_BIO");
  });
});
