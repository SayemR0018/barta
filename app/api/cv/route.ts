import { accessFromRequest, guardBurst, visitorId } from "@/lib/guard";
import { ApiError, PDF_LIMIT, json, readJson, withApi } from "@/lib/http";
import { consumeGeneration, getCounterStore } from "@/lib/limits";
import { completeValidated } from "@/lib/llm";
import { CV_SYSTEM } from "@/lib/prompts";
import { asRefused, CvTextSchema, parseCv } from "@/lib/schemas";

export const runtime = "nodejs";
export const dynamic = "force-dynamic";
export const maxDuration = 60;

async function extractPdf(file: File): Promise<string> {
  if (file.size > PDF_LIMIT) {
    throw new ApiError(413, "That PDF is too large. Keep it under 4.5 MB.");
  }
  const bytes = Buffer.from(await file.arrayBuffer());
  const mod = await import("pdf-parse/lib/pdf-parse.js");
  const pdfParse = mod.default;
  const parsed = await pdfParse(bytes);
  return parsed.text.slice(0, 12000);
}

export const POST = withApi("/api/cv", async (request) => {
  await guardBurst(request, 10);
  const contentType = request.headers.get("content-type") || "";
  let source = "";
  if (contentType.includes("multipart/form-data")) {
    const length = Number(request.headers.get("content-length") || "0");
    if (Number.isFinite(length) && length > PDF_LIMIT) {
      throw new ApiError(413, "That PDF is too large. Keep it under 4.5 MB.");
    }
    const form = await request.formData();
    const file = form.get("file");
    const pasted = form.get("text");
    if (file instanceof File && file.size > 0) {
      const looksPdf = file.type === "application/pdf" || file.name.toLowerCase().endsWith(".pdf");
      if (file.type && file.type !== "application/pdf" && !file.name.toLowerCase().endsWith(".pdf")) {
        throw new ApiError(400, "Upload a PDF, or paste the text instead.");
      }
      if (!looksPdf && file.type) {
        throw new ApiError(400, "Upload a PDF, or paste the text instead.");
      }
      try {
        source = await extractPdf(file);
      } catch (error) {
        if (error instanceof ApiError) throw error;
        throw new ApiError(422, "That PDF could not be read. Paste the text instead.");
      }
    } else if (typeof pasted === "string") {
      source = pasted.slice(0, 12000);
    }
  } else {
    const body = CvTextSchema.safeParse(await readJson(request));
    if (!body.success) throw new ApiError(400, "Paste a little more of the CV, or shorten it.");
    source = body.data.text;
  }
  const text = source.replace(/\s+/g, " ").trim().slice(0, 12000);
  if (text.length < 40) throw new ApiError(400, "Paste a little more of the CV so a bio can be drafted.");

  const access = accessFromRequest(request);
  const charge = await consumeGeneration(getCounterStore(), {
    plan: access.plan,
    visitorId: visitorId(request, access.plan, access.keyId),
  });
  if (!charge.ok) throw new ApiError(429, charge.error, { resetsAt: charge.resetsAt });

  try {
    const result = await completeValidated({
      system: CV_SYSTEM,
      user: { source: text },
      fast: true,
      maxTokens: 700,
      refused: asRefused,
      parse: parseCv,
    });
    if (!result.ok) {
      await charge.refund();
      if (result.kind === "refused") throw new ApiError(422, result.reason);
      throw new ApiError(502, "The bio could not be drafted. Your generation was not used. Try again.");
    }
    return json(result.value);
  } catch (error) {
    if (!(error instanceof ApiError)) await charge.refund();
    throw error;
  }
});
