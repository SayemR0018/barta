const DEFAULT_BASE = "https://api.openai.com/v1";

export function stripFences(text: string): string {
  const trimmed = text.trim();
  const fenced = trimmed.match(/^```(?:json)?\s*([\s\S]*?)\s*```$/i);
  return (fenced ? fenced[1] : trimmed).trim();
}

type CompleteResult = { ok: true; text: string } | { ok: false; errorClass: string };

export async function complete(options: {
  system: string;
  user: unknown;
  fast: boolean;
  maxTokens: number;
}): Promise<CompleteResult> {
  const provider = (process.env.AI_PROVIDER || "openai").toLowerCase();
  if (provider !== "openai") return { ok: false, errorClass: "ProviderError" };
  const apiKey = process.env.AI_API_KEY;
  if (!apiKey) return { ok: false, errorClass: "ConfigError" };
  const base = (process.env.AI_BASE_URL || DEFAULT_BASE).replace(/\/$/, "");
  const model = options.fast ? process.env.AI_MODEL_FAST || "gpt-5.4-mini" : process.env.AI_MODEL || "gpt-5.4";
  const payload: Record<string, unknown> = {
    model,
    max_completion_tokens: options.maxTokens,
    reasoning_effort: "low",
    response_format: { type: "json_object" },
    messages: [
      { role: "system", content: options.system },
      { role: "user", content: JSON.stringify(options.user) },
    ],
  };
  try {
    let response = await post(base, apiKey, payload);
    if (response.status === 400) {
      const errText = await response.text();
      if (/reasoning_effort/i.test(errText)) {
        delete payload.reasoning_effort;
        response = await post(base, apiKey, payload);
      } else {
        return { ok: false, errorClass: "ProviderStatus400" };
      }
    }
    if (!response.ok) return { ok: false, errorClass: `ProviderStatus${response.status}` };
    const data = (await response.json()) as {
      choices?: { message?: { content?: string | null } }[];
    };
    const text = data.choices?.[0]?.message?.content;
    if (!text || !text.trim()) return { ok: false, errorClass: "EmptyCompletion" };
    return { ok: true, text };
  } catch (error) {
    const name = error instanceof Error ? error.name : "Error";
    if (name === "TimeoutError" || name === "AbortError") return { ok: false, errorClass: "Timeout" };
    return { ok: false, errorClass: "NetworkError" };
  }
}

function post(base: string, apiKey: string, payload: Record<string, unknown>): Promise<Response> {
  return fetch(`${base}/chat/completions`, {
    method: "POST",
    headers: {
      authorization: `Bearer ${apiKey}`,
      "content-type": "application/json",
    },
    body: JSON.stringify(payload),
    signal: AbortSignal.timeout(30_000),
  });
}

export type Validated<T> =
  | { ok: true; value: T }
  | { ok: false; kind: "provider"; errorClass: string }
  | { ok: false; kind: "refused"; reason: string }
  | { ok: false; kind: "invalid" };

export async function completeValidated<T>(options: {
  system: string;
  user: unknown;
  fast: boolean;
  maxTokens: number;
  parse: (data: unknown) => { ok: true; value: T } | { ok: false; error: string };
  refused: (data: unknown) => string | null;
}): Promise<Validated<T>> {
  let note = "";
  for (let attempt = 0; attempt < 2; attempt += 1) {
    const system = note
      ? `${options.system}\n\nThe previous JSON failed validation: ${note}\nReturn corrected JSON only.`
      : options.system;
    const result = await complete({ ...options, system });
    if (!result.ok) return { ok: false, kind: "provider", errorClass: result.errorClass };
    let data: unknown;
    try {
      data = JSON.parse(stripFences(result.text)) as unknown;
    } catch {
      note = "Response was not valid JSON";
      continue;
    }
    const reason = options.refused(data);
    if (reason) return { ok: false, kind: "refused", reason };
    const parsed = options.parse(data);
    if (parsed.ok) return { ok: true, value: parsed.value };
    note = parsed.error;
  }
  return { ok: false, kind: "invalid" };
}
