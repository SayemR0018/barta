import type { OutreachItem, OutreachStatus } from "@/lib/types";

const ALLOWED: Record<OutreachStatus, OutreachStatus[]> = {
  drafted: ["sent"],
  sent: ["replied", "no_reply", "closed"],
  replied: ["closed"],
  no_reply: ["replied", "closed"],
  closed: [],
};

export function canTransition(from: OutreachStatus, to: OutreachStatus): boolean {
  return ALLOWED[from].includes(to);
}

export function transition(
  item: OutreachItem,
  to: OutreachStatus,
  extra?: { followUpAt?: string; at?: string },
): OutreachItem {
  if (!canTransition(item.status, to)) {
    throw new Error("That status change is not allowed.");
  }
  const at = extra?.at ?? new Date().toISOString();
  const events = [...item.events, { kind: to, at }];
  const next: OutreachItem = { ...item, status: to, events };
  if (to === "sent") {
    next.sentAt = at;
    if (extra?.followUpAt) {
      next.followUpAt = extra.followUpAt;
      next.events = [...events, { kind: "follow-up", at }];
    }
  }
  if (to === "replied") next.repliedAt = at;
  return next;
}

export function localDay(date: Date): string {
  const month = String(date.getMonth() + 1).padStart(2, "0");
  const day = String(date.getDate()).padStart(2, "0");
  return `${date.getFullYear()}-${month}-${day}`;
}

export function isFollowUpDue(item: OutreachItem, now = new Date()): boolean {
  if (item.status !== "sent" || !item.followUpAt) return false;
  return item.followUpAt.slice(0, 10) <= localDay(now);
}
