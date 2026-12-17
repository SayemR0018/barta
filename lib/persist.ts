import type { Brief, GenResult, Mode, OutreachItem, Path, ReceiverInput, SavedReceiver } from "@/lib/types";
import type { GenerateOutput } from "@/lib/schemas";

export function recordsFromGeneration(
  input: {
    output: GenerateOutput;
    rawPrompt: string;
    path: Path;
    mode: Mode;
    brief: Brief;
    channel: GenResult["channel"];
    clarificationAnswer?: string;
    receiver?: Pick<ReceiverInput, "name" | "role" | "company" | "profileText" | "saveContact">;
  },
  ids?: { resultId?: string; outreachId?: string; receiverId?: string },
  now = new Date().toISOString(),
): { result: GenResult; outreach: OutreachItem; savedReceiver: SavedReceiver | null } {
  const result: GenResult = {
    id: ids?.resultId ?? crypto.randomUUID(),
    createdAt: now,
    mode: input.mode,
    path: input.path,
    rawPrompt: input.rawPrompt,
    brief: {
      ...input.brief,
      channel: input.channel,
      hooks: input.mode === "free" ? [] : input.brief.hooks.slice(0, 4),
    },
    channel: input.channel,
    variants: input.output.variants.map((variant) => ({
      variant: variant.variant,
      subject: variant.subject,
      body: variant.body,
    })),
    subjectOptions: input.output.subjectOptions,
    followups: input.output.followups.map((item) => ({ day: item.day, body: item.body })),
    whyThisWorks: input.output.whyThisWorks,
    fillList: input.output.fillList,
    clarificationAnswer: input.clarificationAnswer,
  };
  const label = input.receiver?.name || input.receiver?.company || undefined;
  const outreach: OutreachItem = {
    id: ids?.outreachId ?? crypto.randomUUID(),
    resultId: result.id,
    title: input.brief.goal.slice(0, 240),
    receiverLabel: label,
    intent: input.brief.intent,
    channel: input.channel,
    status: "drafted",
    variantUsed: result.variants[0]?.variant,
    notes: "",
    events: [{ kind: "drafted", at: now }],
  };
  const savedReceiver =
    input.mode === "pro" && input.receiver?.saveContact
      ? {
          id: ids?.receiverId ?? crypto.randomUUID(),
          name: input.receiver.name,
          role: input.receiver.role,
          company: input.receiver.company,
          profileText: input.receiver.profileText,
        }
      : null;
  return { result, outreach, savedReceiver };
}
