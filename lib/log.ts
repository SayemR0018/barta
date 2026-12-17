const ALLOWED = ["route", "status", "ms", "errorClass"] as const;

export function logRequest(fields: Record<string, unknown>): void {
  const out: Record<string, unknown> = {};
  for (const key of ALLOWED) {
    if (fields[key] !== undefined) out[key] = fields[key];
  }
  console.info(JSON.stringify(out));
}
