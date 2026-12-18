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

export function limitCopy(message: string, resetsAt: string | undefined, plan: "free" | "pro"): string {
  if (message.startsWith("BartaFlow is resting")) return message;
  if (!resetsAt) return message;
  const when = formatWhen(resetsAt);
  if (plan === "free") return `You've used today's free messages. They reset ${when}. Pro raises the limit.`;
  return `You've used today's messages. They reset ${when}.`;
}
