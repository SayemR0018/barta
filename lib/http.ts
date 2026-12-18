import { logRequest } from "@/lib/log";

export const JSON_LIMIT = 40 * 1024;
export const PDF_LIMIT = Math.floor(4.5 * 1024 * 1024);

export class ApiError extends Error {
  extra?: Record<string, string>;
  logClass?: string;

  constructor(
    public status: number,
    message: string,
    extra?: Record<string, string>,
    logClass?: string,
  ) {
    super(message);
    this.name = "ApiError";
    this.extra = extra;
    this.logClass = logClass;
  }
}

export function json(body: unknown, status = 200): Response {
  return Response.json(body, {
    status,
    headers: { "cache-control": "no-store" },
  });
}

export function originAllowed(request: Request): boolean {
  const origin = request.headers.get("origin");
  if (!origin) return true;
  let originHost: string;
  try {
    originHost = new URL(origin).host;
  } catch {
    return false;
  }
  const configured = process.env.NEXT_PUBLIC_SITE_URL;
  if (configured) {
    try {
      if (new URL(configured).host === originHost) return true;
    } catch {
      /* A malformed site URL must not open the check. */
    }
  }
  const host = request.headers.get("x-forwarded-host")?.split(",")[0]?.trim() || request.headers.get("host");
  return Boolean(host && host === originHost);
}

export async function readJson(request: Request): Promise<unknown> {
  const declared = Number(request.headers.get("content-length") || "0");
  if (Number.isFinite(declared) && declared > JSON_LIMIT) {
    throw new ApiError(413, "That request is too long. Shorten it and try again.");
  }
  const text = await request.text();
  if (text.length > JSON_LIMIT) {
    throw new ApiError(413, "That request is too long. Shorten it and try again.");
  }
  try {
    return JSON.parse(text) as unknown;
  } catch {
    throw new ApiError(400, "That request could not be read.");
  }
}

export function withApi(route: string, handler: (request: Request) => Promise<Response>) {
  return async (request: Request) => {
    const started = Date.now();
    try {
      if (!originAllowed(request)) {
        logRequest({ route, status: 403, ms: Date.now() - started });
        return json({ error: "This request did not come from BartaFlow." }, 403);
      }
      const response = await handler(request);
      logRequest({ route, status: response.status, ms: Date.now() - started });
      return response;
    } catch (error) {
      const status = error instanceof ApiError ? error.status : 500;
      const message = error instanceof ApiError ? error.message : "Something went wrong. Try again.";
      const errorClass =
        error instanceof ApiError ? error.logClass || "ApiError" : error instanceof Error ? error.name : "Error";
      logRequest({ route, status, ms: Date.now() - started, errorClass });
      const extra = error instanceof ApiError ? (error.extra ?? {}) : {};
      return json({ error: message, ...extra }, status);
    }
  };
}
