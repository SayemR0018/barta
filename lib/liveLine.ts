const RECEIVERS: [RegExp, string][] = [
  [/\b(team|club|society|department)\b/i, "team"],
  [/\b(clinic|clinics|fintech|company|startup|firm|agency|hospital|ngo|university|bank|shop|studio)\b/i, "company"],
  [/\b(mentor|professor|founder|manager|recruiter|journalist|editor)\b/i, "person"],
];

const TOPICS: [RegExp, string][] = [
  [/intern(ship)?/i, "internship"],
  [/\b(job|role|hiring|position)\b/i, "job"],
  [/collaborat/i, "collaboration"],
  [/sponsor/i, "sponsorship"],
  [/partner/i, "partnership"],
  [/mentor/i, "mentorship"],
  [/\b(press|journalist|coverage)\b/i, "press pitch"],
  [/\b(invite|event|speak|speaker)\b/i, "event"],
  [/thank/i, "thank-you"],
  [/follow[- ]?up/i, "follow-up"],
  [/\b(offer|offering|client|service)\b/i, "service"],
  [/\b(sell|sales|demo)\b/i, "sales intro"],
];

export function articleFor(word: string): "a" | "an" {
  return /^[aeiou]/i.test(word) ? "an" : "a";
}

export function liveParts(text: string): { receiver: string; topic: string; article: "a" | "an" } | null {
  const value = text.trim();
  if (value.length < 12) return null;
  let receiver = "";
  for (const [pattern, label] of RECEIVERS) {
    if (pattern.test(value)) {
      receiver = label;
      break;
    }
  }
  let topic = "";
  for (const [pattern, label] of TOPICS) {
    if (pattern.test(value)) {
      topic = label;
      break;
    }
  }
  if (!topic && !receiver) return null;
  const chosenTopic = topic || "request";
  return {
    receiver: receiver || "someone",
    topic: chosenTopic,
    article: articleFor(chosenTopic),
  };
}
