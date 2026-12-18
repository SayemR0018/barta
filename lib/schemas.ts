import { z } from "zod";
import type { Mode } from "@/lib/types";

export const INTENTS = [
  "job_internship",
  "collaboration",
  "sponsorship",
  "partnership",
  "sales_intro",
  "mentor_request",
  "press_pitch",
  "event_invite",
  "offer_service",
  "follow_up",
  "thank_you",
  "other",
] as const;

export const BriefSchema = z.object({
  intent: z.enum(INTENTS),
  receiverType: z.enum(["person", "company", "team", "unknown"]),
  goal: z.string().trim().min(1).max(240),
  ask: z.string().trim().min(1).max(400),
  senderStrengths: z.array(z.string().trim().min(1).max(120)).max(4),
  tone: z.enum(["warm", "neutral", "formal"]),
  channel: z.enum(["email", "linkedin", "whatsapp", "telegram"]),
  missing: z.array(z.string().trim().min(1).max(160)).max(8),
  hooks: z
    .array(
      z.object({
        fact: z.string().trim().min(1).max(300),
        source: z.string().trim().min(1).max(80),
      }),
    )
    .max(4),
});

export const SenderSchema = z.object({
  name: z.string().trim().max(80).default(""),
  role: z.string().trim().max(40).default(""),
  organisation: z.string().trim().max(80).default(""),
  links: z.array(z.string().trim().max(300)).max(5).default([]),
  about: z.string().trim().max(800).default(""),
  skills: z.array(z.string().trim().max(40)).max(12).default([]),
});

export const ReceiverSchema = z
  .object({
    name: z.string().trim().max(120).default(""),
    role: z.string().trim().max(120).default(""),
    company: z.string().trim().max(160).default(""),
    profileText: z.string().trim().max(8000).default(""),
    url: z.string().trim().max(500).default(""),
    recentPost: z.string().trim().max(4000).default(""),
    shared: z.string().trim().max(500).default(""),
    saveContact: z.boolean().optional().default(false),
  })
  .superRefine((value, ctx) => {
    const total =
      value.name.length +
      value.role.length +
      value.company.length +
      value.profileText.length +
      value.url.length +
      value.recentPost.length +
      value.shared.length;
    if (total > 8000) {
      ctx.addIssue({
        code: z.ZodIssueCode.custom,
        path: ["profileText"],
        message: "too_long",
      });
    }
  });

export const ClarifyRequestSchema = z.object({
  mode: z.enum(["free", "pro"]),
  path: z.enum(["ask", "offer"]),
  rawPrompt: z.string().trim().min(1).max(600),
  channel: z.enum(["email", "linkedin", "whatsapp", "telegram"]).optional(),
  senderProfile: SenderSchema.optional(),
  receiver: ReceiverSchema.optional(),
});

export const GenerateRequestSchema = z.object({
  mode: z.enum(["free", "pro"]),
  path: z.enum(["ask", "offer"]),
  rawPrompt: z.string().trim().min(1).max(600),
  clarificationAnswer: z.string().trim().max(2000).optional(),
  brief: BriefSchema,
  channel: z.enum(["email", "linkedin", "whatsapp", "telegram"]),
  senderProfile: SenderSchema.optional(),
  receiver: ReceiverSchema.optional(),
  tone: z.enum(["warm", "neutral", "formal"]).optional(),
  regenerateParagraph: z.string().trim().max(1500).optional(),
  variant: z.enum(["single", "short", "standard", "bold"]).optional(),
});

export const KeyRequestSchema = z.object({
  key: z.string().trim().min(10).max(4000),
});

export const CvTextSchema = z.object({
  text: z.string().trim().min(40).max(12000),
});

const VariantSchema = z.object({
  variant: z.enum(["single", "short", "standard", "bold"]),
  subject: z.string().trim().min(1).max(80).optional(),
  body: z.string().trim().min(1).max(5000),
});

const GenerateSchema = z.object({
  variants: z.array(VariantSchema).min(1).max(3),
  subjectOptions: z.array(z.string().trim().min(1).max(80)).max(5),
  fillList: z.array(z.string().trim().min(1).max(200)).max(6),
  followups: z
    .array(
      z.object({
        day: z.union([z.literal(3), z.literal(7)]),
        body: z.string().trim().min(1).max(2000),
      }),
    )
    .max(2),
  whyThisWorks: z.string().max(800),
});

export const ClarifyOutputSchema = z.object({
  needsClarification: z.boolean(),
  questions: z.array(z.string().trim().min(1).max(240)).max(3),
  brief: BriefSchema,
});

export const CvOutputSchema = z.object({
  about: z.string().trim().min(40).max(800),
  skills: z.array(z.string().trim().min(1).max(40)).min(5).max(8),
});

export const RefusedSchema = z.object({
  refused: z.literal(true),
  reason: z.string().trim().min(1).max(300),
});

export type ClarifyOutput = z.infer<typeof ClarifyOutputSchema>;
export type GenerateOutput = z.infer<typeof GenerateSchema>;
export type CvOutput = z.infer<typeof CvOutputSchema>;

export function formatIssues(error: z.ZodError): string {
  return error.issues
    .map((issue) => `${issue.path.join(".") || "root"}:${issue.code}`)
    .join(", ")
    .slice(0, 500);
}

function wordCount(value: string): number {
  return value.trim().split(/\s+/).filter(Boolean).length;
}

export function parseClarify(
  mode: Mode,
  data: unknown,
): { ok: true; value: ClarifyOutput } | { ok: false; error: string } {
  const parsed = ClarifyOutputSchema.safeParse(data);
  if (!parsed.success) return { ok: false, error: formatIssues(parsed.error) };
  const maxQuestions = mode === "pro" ? 3 : 2;
  if (parsed.data.questions.length > maxQuestions) {
    return { ok: false, error: "questions:too_big" };
  }
  if (!parsed.data.needsClarification && parsed.data.questions.length > 0) {
    return { ok: false, error: "questions:not_empty" };
  }
  if (parsed.data.needsClarification && parsed.data.questions.length === 0) {
    return { ok: false, error: "questions:empty" };
  }
  if (mode === "free" && parsed.data.brief.hooks.length > 0) {
    return { ok: false, error: "brief.hooks:not_empty" };
  }
  return { ok: true, value: parsed.data };
}

export function parseGenerate(
  mode: Mode,
  channel: "email" | "linkedin" | "whatsapp" | "telegram",
  data: unknown,
): { ok: true; value: GenerateOutput } | { ok: false; error: string } {
  const parsed = GenerateSchema.safeParse(data);
  if (!parsed.success) return { ok: false, error: formatIssues(parsed.error) };
  const value = parsed.data;
  const subjects = [
    ...value.subjectOptions,
    ...value.variants.map((variant) => variant.subject ?? ""),
  ].filter(Boolean);
  if (subjects.some((subject) => wordCount(subject) > 8)) {
    return { ok: false, error: "subject:too_big" };
  }
  if (mode === "free") {
    if (value.variants.length !== 1 || value.variants[0]?.variant !== "single") {
      return { ok: false, error: "variants:free_shape" };
    }
    if (value.followups.length !== 0) return { ok: false, error: "followups:not_empty" };
    if (value.whyThisWorks !== "") return { ok: false, error: "whyThisWorks:not_empty" };
    if (value.subjectOptions.length !== 0) return { ok: false, error: "subjectOptions:not_empty" };
    if (value.fillList.length > 3) return { ok: false, error: "fillList:too_big" };
    if (channel === "email" && !value.variants[0]?.subject) {
      return { ok: false, error: "variants.0.subject:required" };
    }
    return { ok: true, value };
  }
  const names = value.variants.map((variant) => variant.variant);
  const expected = ["short", "standard", "bold"];
  if (names.length !== 3 || expected.some((name) => !names.includes(name as "short"))) {
    return { ok: false, error: "variants:pro_shape" };
  }
  const days = value.followups.map((item) => item.day).sort();
  if (days.length !== 2 || days[0] !== 3 || days[1] !== 7) {
    return { ok: false, error: "followups:pro_shape" };
  }
  if (value.whyThisWorks.trim().length < 8) return { ok: false, error: "whyThisWorks:too_small" };
  if (value.fillList.length !== 0) return { ok: false, error: "fillList:not_empty" };
  if (channel === "email") {
    if (value.subjectOptions.length !== 5) return { ok: false, error: "subjectOptions:email" };
    if (value.variants.some((variant) => !variant.subject)) {
      return { ok: false, error: "variants.subject:required" };
    }
  }
  return { ok: true, value };
}

export function parseCv(data: unknown): { ok: true; value: CvOutput } | { ok: false; error: string } {
  const parsed = CvOutputSchema.safeParse(data);
  if (!parsed.success) return { ok: false, error: formatIssues(parsed.error) };
  const words = wordCount(parsed.data.about);
  if (words < 40 || words > 120) return { ok: false, error: "about:word_count" };
  return { ok: true, value: parsed.data };
}

export function asRefused(data: unknown): string | null {
  const parsed = RefusedSchema.safeParse(data);
  return parsed.success ? parsed.data.reason : null;
}

const StoredVariant = VariantSchema;
const StoredFollowup = z.object({
  day: z.union([z.literal(3), z.literal(7)]),
  body: z.string().max(2000),
});

export const StoredResultSchema = z.object({
  id: z.string().min(1).max(80),
  createdAt: z.string().min(4).max(40),
  mode: z.enum(["free", "pro"]),
  path: z.enum(["ask", "offer"]),
  rawPrompt: z.string().max(600),
  brief: BriefSchema,
  channel: z.enum(["email", "linkedin", "whatsapp", "telegram"]),
  variants: z.array(StoredVariant).min(1).max(3),
  subjectOptions: z.array(z.string().max(80)).max(5),
  followups: z.array(StoredFollowup).max(2),
  whyThisWorks: z.string().max(800),
  fillList: z.array(z.string().max(200)).max(6),
  clarificationAnswer: z.string().max(2000).optional(),
});

export const StoredOutreachSchema = z.object({
  id: z.string().min(1).max(80),
  resultId: z.string().min(1).max(80),
  title: z.string().max(240),
  receiverLabel: z.string().max(160).optional(),
  intent: z.string().max(40),
  channel: z.enum(["email", "linkedin", "whatsapp", "telegram"]),
  status: z.enum(["drafted", "sent", "replied", "no_reply", "closed"]),
  variantUsed: z.string().max(20).optional(),
  sentAt: z.string().max(40).optional(),
  followUpAt: z.string().max(40).optional(),
  repliedAt: z.string().max(40).optional(),
  notes: z.string().max(2000),
  events: z.array(z.object({ kind: z.string().max(40), at: z.string().max(40) })).max(30),
});

export const StoredReceiverSchema = z.object({
  id: z.string().min(1).max(80),
  name: z.string().max(120),
  role: z.string().max(120),
  company: z.string().max(160),
  profileText: z.string().max(8000),
});

export const BackupSchema = z.object({
  version: z.literal(1),
  sender: SenderSchema.nullable(),
  results: z.array(StoredResultSchema).max(200),
  outreach: z.array(StoredOutreachSchema).max(500),
  receivers: z.array(StoredReceiverSchema).max(200),
  proKey: z.string().max(4000).nullable().optional(),
});

export type BackupFile = z.infer<typeof BackupSchema>;
