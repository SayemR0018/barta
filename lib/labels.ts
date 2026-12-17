import type { Channel, Intent, OutreachStatus, Tone } from "@/lib/types";

export const INTENT_LABELS: Record<Intent, string> = {
  job_internship: "Internship",
  collaboration: "Collaboration",
  sponsorship: "Sponsorship",
  partnership: "Partnership",
  sales_intro: "Sales intro",
  mentor_request: "Mentor",
  press_pitch: "Press",
  event_invite: "Event",
  offer_service: "Offer of service",
  follow_up: "Follow-up",
  thank_you: "Thank-you",
  other: "Other",
};

export const CHANNEL_LABELS: Record<Channel, string> = {
  email: "Email",
  linkedin: "LinkedIn",
  whatsapp: "WhatsApp",
  telegram: "Telegram",
};

export const TONE_LABELS: Record<Tone, string> = {
  warm: "Warm",
  neutral: "Neutral",
  formal: "Formal",
};

export const STATUS_LABELS: Record<OutreachStatus, string> = {
  drafted: "Drafted",
  sent: "Sent",
  replied: "Replied",
  no_reply: "No reply",
  closed: "Closed",
};

export const INTENTS = Object.keys(INTENT_LABELS) as Intent[];
export const CHANNELS = Object.keys(CHANNEL_LABELS) as Channel[];
export const TONES = Object.keys(TONE_LABELS) as Tone[];

export const ROLES = ["student", "job seeker", "freelancer", "founder", "other"] as const;
