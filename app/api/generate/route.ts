import { accessFromRequest, guardBurst, visitorId } from "@/lib/guard";
import { ApiError, json, readJson, withApi } from "@/lib/http";
import { consumeGeneration, getCounterStore } from "@/lib/limits";
import { completeValidated } from "@/lib/llm";
import { generateSystem } from "@/lib/prompts";
import { receiverProfileForModel } from "@/lib/receiverContext";
import { asRefused, GenerateRequestSchema, parseGenerate } from "@/lib/schemas";

export const runtime = "nodejs";
export const dynamic = "force-dynamic";
export const maxDuration = 60;

export const POST = withApi("/api/generate", async (request) => {
  await guardBurst(request, 10);
  const parsed = GenerateRequestSchema.safeParse(await readJson(request));
  if (!parsed.success) throw new ApiError(400, "Some of that input is missing or too long.");
  const body = parsed.data;
  const access = accessFromRequest(request);
  if (body.mode === "pro" && access.plan !== "pro") {
    throw new ApiError(403, access.keyError || "A valid Pro key is required for that.");
  }
  if (body.receiver && access.plan !== "pro") {
    throw new ApiError(403, "A receiver profile needs a valid Pro key.");
  }
  if (access.plan !== "pro" && (body.regenerateParagraph || body.tone)) {
    throw new ApiError(403, "That control is part of Pro.");
  }

  const pro = access.plan === "pro" && body.mode === "pro";
  const receiver = pro ? await receiverProfileForModel(body.receiver) : {};
  const charge = await consumeGeneration(getCounterStore(), {
    plan: pro ? "pro" : "free",
    visitorId: visitorId(request, pro ? "pro" : "free", access.keyId),
  });
  if (!charge.ok) throw new ApiError(429, charge.error, { resetsAt: charge.resetsAt });

  try {
    const sender = body.senderProfile;
    const tone = body.tone ?? body.brief.tone;
    const brief = {
      ...body.brief,
      channel: body.channel,
      tone,
      hooks: body.mode === "free" ? [] : body.brief.hooks,
    };
    const result = await completeValidated({
      system: generateSystem(body.mode),
      fast: false,
      maxTokens: 1800,
      refused: asRefused,
      parse: (data) => parseGenerate(body.mode, body.channel, data),
      user: {
        mode: body.mode,
        path: body.path,
        rawPrompt: body.rawPrompt,
        clarificationAnswer: body.clarificationAnswer ?? "",
        brief,
        channel: body.channel,
        tone,
        senderProfile: {
          name: sender?.name ?? "",
          role: sender?.role ?? "",
          organisation: sender?.organisation ?? "",
          about: sender?.about ?? "",
          skills: sender?.skills ?? [],
        },
        ...(receiver.profile ? { receiverProfile: receiver.profile } : {}),
        ...(body.regenerateParagraph
          ? { regenerateParagraph: body.regenerateParagraph, variant: body.variant ?? "" }
          : {}),
      },
    });
    if (!result.ok && result.kind === "refused") {
      await charge.refund();
      throw new ApiError(422, result.reason);
    }
    if (!result.ok) {
      await charge.refund();
      const errorClass = result.kind === "provider" ? result.errorClass : "InvalidJSON";
      throw new ApiError(502, "The writer could not finish. Your generation was not used. Try again.", undefined, errorClass);
    }
    return json({ ...result.value, pageWarning: receiver.warning });
  } catch (error) {
    if (!(error instanceof ApiError)) await charge.refund();
    throw error;
  }
});
