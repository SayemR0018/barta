import { accessFromRequest, guardBurst, visitorId } from "@/lib/guard";
import { json, withApi } from "@/lib/http";
import { getCounterStore, peekUsage } from "@/lib/limits";

export const runtime = "nodejs";
export const dynamic = "force-dynamic";

export const GET = withApi("/api/usage", async (request) => {
  await guardBurst(request, 60);
  const access = accessFromRequest(request);
  const usage = await peekUsage(getCounterStore(), {
    plan: access.plan,
    visitorId: visitorId(request, access.plan, access.keyId),
  });
  return json({ plan: access.plan, ...usage });
});
