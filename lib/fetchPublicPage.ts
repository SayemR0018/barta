import { lookup } from "node:dns/promises";
import { isIP } from "node:net";

export const PASTE_INSTEAD = "Paste the text of that page instead";

const SOCIAL = [
  "linkedin.com",
  "lnkd.in",
  "facebook.com",
  "fb.com",
  "fb.me",
  "instagram.com",
  "instagr.am",
  "x.com",
  "twitter.com",
  "t.co",
];

export type LookupFn = (hostname: string) => Promise<{ address: string }[]>;

export async function defaultLookup(hostname: string): Promise<{ address: string }[]> {
  const records = await lookup(hostname, { all: true, verbatim: true });
  return records.map((record) => ({ address: record.address }));
}

export function isPrivateIp(ip: string): boolean {
  const normalized = ip.toLowerCase().replace(/^\[|\]$/g, "");
  if (normalized.startsWith("::ffff:")) return isPrivateIp(normalized.slice("::ffff:".length));
  if (isIP(normalized) === 6) {
    if (normalized === "::1" || normalized === "::") return true;
    if (normalized.startsWith("fe80:") || normalized.startsWith("fc") || normalized.startsWith("fd")) return true;
    return false;
  }
  if (isIP(normalized) !== 4) return true;
  const parts = normalized.split(".").map((part) => Number(part));
  if (parts.length !== 4 || parts.some((part) => Number.isNaN(part) || part < 0 || part > 255)) return true;
  const [a, b, c] = parts;
  if (a === 0 || a === 10 || a === 127) return true;
  if (a === 169 && b === 254) return true;
  if (a === 172 && b >= 16 && b <= 31) return true;
  if (a === 192 && b === 168) return true;
  if (a === 100 && b >= 64 && b <= 127) return true;
  if (a === 192 && b === 0 && c === 2) return true;
  if (a === 198 && b === 51 && c === 100) return true;
  if (a === 203 && b === 0 && c === 113) return true;
  if (a === 198 && (b === 18 || b === 19)) return true;
  if (a >= 224) return true;
  return false;
}

function hostnameBlock(hostname: string): string | null {
  const host = hostname.toLowerCase().replace(/\.$/, "");
  if (!host || host === "localhost" || host.endsWith(".localhost") || host.endsWith(".local") || host.endsWith(".internal")) {
    return "That link can't be opened. Paste the text instead.";
  }
  if (SOCIAL.some((domain) => host === domain || host.endsWith(`.${domain}`))) return PASTE_INSTEAD;
  if (isIP(host) && isPrivateIp(host)) return "That link can't be opened. Paste the text instead.";
  return null;
}

export async function assessUrl(
  raw: string,
  lookupFn: LookupFn = defaultLookup,
): Promise<{ ok: true; url: URL } | { ok: false; error: string }> {
  let url: URL;
  try {
    url = new URL(raw);
  } catch {
    return { ok: false, error: "That link could not be read. Paste the text instead." };
  }
  if (url.protocol !== "https:") {
    return { ok: false, error: "Only public https links can be opened. Paste the text instead." };
  }
  if (url.username || url.password) {
    return { ok: false, error: "That link can't be opened. Paste the text instead." };
  }
  const blocked = hostnameBlock(url.hostname);
  if (blocked) return { ok: false, error: blocked };
  if (isIP(url.hostname)) return { ok: true, url };
  let records: { address: string }[];
  try {
    records = await lookupFn(url.hostname);
  } catch {
    return { ok: false, error: "That link could not be resolved. Paste the text instead." };
  }
  if (records.length === 0 || records.some((record) => isPrivateIp(record.address))) {
    return { ok: false, error: "That link can't be opened. Paste the text instead." };
  }
  return { ok: true, url };
}

export function htmlToText(html: string): string {
  const stripped = html
    .replace(/<script[\s\S]*?<\/script>/gi, " ")
    .replace(/<style[\s\S]*?<\/style>/gi, " ")
    .replace(/<noscript[\s\S]*?<\/noscript>/gi, " ")
    .replace(/<svg[\s\S]*?<\/svg>/gi, " ")
    .replace(/<br\s*\/?>/gi, "\n")
    .replace(/<\/p>/gi, "\n")
    .replace(/<[^>]+>/g, " ")
    .replace(/&nbsp;/gi, " ")
    .replace(/&amp;/gi, "&")
    .replace(/&lt;/gi, "<")
    .replace(/&gt;/gi, ">")
    .replace(/&quot;/gi, '"')
    .replace(/&#39;/gi, "'");
  return stripped
    .replace(/[ \t]+\n/g, "\n")
    .replace(/\n{3,}/g, "\n\n")
    .replace(/[ \t]{2,}/g, " ")
    .trim()
    .slice(0, 6000);
}

async function readCap(response: Response, max: number): Promise<string> {
  const reader = response.body?.getReader();
  if (!reader) return "";
  const chunks: Uint8Array[] = [];
  let total = 0;
  for (;;) {
    const { done, value } = await reader.read();
    if (done) break;
    if (!value) continue;
    if (total + value.byteLength > max) {
      chunks.push(value.slice(0, max - total));
      total = max;
      await reader.cancel();
      break;
    }
    chunks.push(value);
    total += value.byteLength;
  }
  const buffer = new Uint8Array(total);
  let offset = 0;
  for (const chunk of chunks) {
    buffer.set(chunk, offset);
    offset += chunk.byteLength;
  }
  return new TextDecoder("utf-8", { fatal: false }).decode(buffer);
}

export async function fetchPublicPage(
  raw: string,
  deps?: { fetchImpl?: typeof fetch; lookupFn?: LookupFn },
): Promise<{ ok: true; text: string } | { ok: false; error: string }> {
  const fetchImpl = deps?.fetchImpl ?? fetch;
  const lookupFn = deps?.lookupFn ?? defaultLookup;
  let current = await assessUrl(raw, lookupFn);
  if (!current.ok) return current;
  let redirects = 0;
  for (;;) {
    let response: Response;
    try {
      response = await fetchImpl(current.url, {
        redirect: "manual",
        signal: AbortSignal.timeout(5000),
        headers: {
          accept: "text/html,text/plain;q=0.9",
          "user-agent": "BartaFlow/1.0 (single public page)",
        },
      });
    } catch {
      return { ok: false, error: "That page could not be read. Paste the text instead." };
    }
    if ([301, 302, 303, 307, 308].includes(response.status)) {
      redirects += 1;
      if (redirects > 2) {
        return { ok: false, error: "That page redirected too many times. Paste the text instead." };
      }
      const location = response.headers.get("location");
      if (!location) return { ok: false, error: "That page could not be read. Paste the text instead." };
      const next = await assessUrl(new URL(location, current.url).toString(), lookupFn);
      if (!next.ok) return next;
      current = next;
      continue;
    }
    if (!response.ok) return { ok: false, error: "That page could not be read. Paste the text instead." };
    const html = await readCap(response, 200_000);
    return { ok: true, text: htmlToText(html) };
  }
}
