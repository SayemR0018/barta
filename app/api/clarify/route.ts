import { accessFromRequest, guardBurst } from "@/lib/guard";
import { ApiError, json, readJson, withApi } from "@/lib/http";
import { completeValidated } from "@/lib/llm";
import { CLARIFY_SYSTEM } from "@/lib/prompts";
import { receiverProfileForModel } from "@/lib/receiverContext";
import { asRefused, ClarifyRequestSchema, parseClarify } from "@/lib/schemas";

export const runtime = "nodejs";
export const dynamic = "force-dynamic";
export const maxDuration = 60;

export const POST = withApi("/api/clarify", async (request) => {
  await guardBurst(request, 10);
  const body = ClarifyRequestSchema.safeParse(await readJson(request));
  if (!body.success) throw new ApiError(400, "Some of that input is missing or too long.");
  const access = accessFromRequest(request);
  if (body.data.mode === "pro" && access.plan !== "pro") {
    throw new ApiError(403, access.keyError || "A valid Pro key is required for that.");
  }
  if (body.data.receiver && access.plan !== "pro") {
    throw new ApiError(403, "A receiver profile needs a valid Pro key.");
  }
  const receiver =
    access.plan === "pro" && body.data.mode === "pro"
      ? await receiverProfileForModel(body.data.receiver)
      : {};
  const sender = body.data.senderProfile;
  const result = await completeValidated({
    system: CLARIFY_SYSTEM,
    fast: true,
    maxTokens: 700,
    refused: asRefused,
    parse: (data) => parseClarify(body.data.mode, data),
    user: {
      mode: body.data.mode,
      path: body.data.path,
      rawPrompt: body.data.rawPrompt,
      channel: body.data.channel ?? "",
      senderProfile: sender
        ? {
            name: sender.name,
            role: sender.role,
            organisation: sender.organisation,
            about: sender.about,
            skills: sender.skills,
          }
        : null,
      ...(receiver.profile ? { receiverProfile: receiver.profile } : {}),
    },
  });
  if (!result.ok && result.kind === "refused") throw new ApiError(422, result.reason, undefined, "Refused");
  if (!result.ok) {
    const errorClass = result.kind === "provider" ? result.errorClass : "InvalidJSON";
    throw new ApiError(502, "The questions could not be prepared. Your text is still here. Try again.", undefined, errorClass);
  }
  return json({ ...result.value, pageWarning: receiver.warning });
});
