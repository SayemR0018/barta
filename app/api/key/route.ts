import { guardBurst } from "@/lib/guard";
import { ApiError, json, readJson, withApi } from "@/lib/http";
import { verify } from "@/lib/proKey";
import { KeyRequestSchema } from "@/lib/schemas";

export const runtime = "nodejs";
export const dynamic = "force-dynamic";

export const POST = withApi("/api/key", async (request) => {
  await guardBurst(request, 10);
  const body = KeyRequestSchema.safeParse(await readJson(request));
  if (!body.success) throw new ApiError(400, "That key could not be read.");
  const result = verify(body.data.key);
  if (!result.ok) return json({ ok: false, reason: result.reason });
  return json({ ok: true, expiresAt: new Date(result.exp * 1000).toISOString() });
});
