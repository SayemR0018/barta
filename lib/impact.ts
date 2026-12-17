import type { OutreachItem } from "@/lib/types";

export type ImpactSummary = {
  sent: number;
  replies: number;
  replyRate: number;
  intentions: { intent: string; sent: number; replies: number }[];
  variants: { variant: string; sent: number; replies: number }[];
  log: OutreachItem[];
};

function wasSent(item: OutreachItem): boolean {
  return Boolean(item.sentAt) || item.status === "sent" || item.status === "replied" || item.status === "no_reply";
}

export function summarizeImpact(items: OutreachItem[]): ImpactSummary {
  const sentItems = items.filter(wasSent);
  const replies = items.filter((item) => item.status === "replied" || Boolean(item.repliedAt)).length;
  const sent = sentItems.length;
  const intentions = new Map<string, { sent: number; replies: number }>();
  const variants = new Map<string, { sent: number; replies: number }>();
  for (const item of sentItems) {
    const intent = intentions.get(item.intent) ?? { sent: 0, replies: 0 };
    intent.sent += 1;
    if (item.status === "replied" || item.repliedAt) intent.replies += 1;
    intentions.set(item.intent, intent);
    const key = item.variantUsed || "single";
    const variant = variants.get(key) ?? { sent: 0, replies: 0 };
    variant.sent += 1;
    if (item.status === "replied" || item.repliedAt) variant.replies += 1;
    variants.set(key, variant);
  }
  return {
    sent,
    replies,
    replyRate: sent === 0 ? 0 : Math.round((replies / sent) * 100),
    intentions: [...intentions.entries()].map(([intent, counts]) => ({ intent, ...counts })),
    variants: [...variants.entries()].map(([variant, counts]) => ({ variant, ...counts })),
    log: [...items].sort((a, b) => {
      const aAt = a.events[a.events.length - 1]?.at ?? "";
      const bAt = b.events[b.events.length - 1]?.at ?? "";
      return aAt < bAt ? 1 : -1;
    }),
  };
}
