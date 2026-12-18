import { liveParts } from "@/lib/liveLine";
import type { Channel, VariantName } from "@/lib/types";

export function hintLine(text: string): string | null {
  const parts = liveParts(text);
  if (!parts) return null;
  return `A message to a ${parts.receiver} about ${parts.article} ${parts.topic}.`;
}

export function channelWordLimit(channel: Channel, variant: VariantName = "single"): number {
  if (variant === "short") return 60;
  if (channel === "email") return 150;
  return 90;
}

export function listPlaceholders(body: string): string[] {
  const found = body.match(/\[[^\[\]\n]{1,80}\]/g) ?? [];
  return [...new Set(found)];
}

export function formatWhen(iso: string): string {
  const date = new Date(iso);
  if (Number.isNaN(date.getTime())) return "midnight UTC";
  return date.toLocaleString(undefined, {
    month: "short",
    day: "numeric",
    hour: "numeric",
    minute: "2-digit",
  });
}

export function formatClarification(questions: string[], answers: string[]): string {
  const pairs = questions
    .map((question, index) => {
      const answer = answers[index]?.trim();
      if (!answer) return "";
      return `Q: ${question.trim()}\nA: ${answer}`;
    })
    .filter(Boolean);
  return pairs.join("\n").slice(0, 2000);
}

export function limitCopy(message: string, resetsAt: string | undefined, plan: "free" | "pro"): string {
  if (message.startsWith("BartaFlow is resting")) return message;
  if (!resetsAt) return message;
  const when = formatWhen(resetsAt);
  if (plan === "free") return `You've used today's free messages. They reset ${when}. Pro raises the limit.`;
  return `You've used today's messages. They reset ${when}.`;
}
