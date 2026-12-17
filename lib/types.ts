export type Intent =
  | "job_internship"
  | "collaboration"
  | "sponsorship"
  | "partnership"
  | "sales_intro"
  | "mentor_request"
  | "press_pitch"
  | "event_invite"
  | "offer_service"
  | "follow_up"
  | "thank_you"
  | "other";

export type ReceiverType = "person" | "company" | "team" | "unknown";
export type Tone = "warm" | "neutral" | "formal";
export type Channel = "email" | "linkedin" | "whatsapp" | "telegram";
export type Mode = "free" | "pro";
export type Path = "ask" | "offer";
export type VariantName = "single" | "short" | "standard" | "bold";
export type OutreachStatus = "drafted" | "sent" | "replied" | "no_reply" | "closed";

export type Hook = { fact: string; source: string };

export type Brief = {
  intent: Intent;
  receiverType: ReceiverType;
  goal: string;
  ask: string;
  senderStrengths: string[];
  tone: Tone;
  channel: Channel;
  missing: string[];
  hooks: Hook[];
};

export type SenderProfile = {
  name: string;
  role: string;
  organisation: string;
  links: string[];
  about: string;
  skills: string[];
};

export type ReceiverInput = {
  name: string;
  role: string;
  company: string;
  profileText: string;
  url: string;
  recentPost: string;
  shared: string;
  saveContact: boolean;
};

export type Variant = {
  variant: VariantName;
  subject?: string;
  body: string;
};

export type Followup = { day: 3 | 7; body: string };

export type GenResult = {
  id: string;
  createdAt: string;
  mode: Mode;
  path: Path;
  rawPrompt: string;
  brief: Brief;
  channel: Channel;
  variants: Variant[];
  subjectOptions: string[];
  followups: Followup[];
  whyThisWorks: string;
  fillList: string[];
  clarificationAnswer?: string;
};

export type OutreachEvent = { kind: string; at: string };

export type OutreachItem = {
  id: string;
  resultId: string;
  title: string;
  receiverLabel?: string;
  intent: string;
  channel: Channel;
  status: OutreachStatus;
  variantUsed?: string;
  sentAt?: string;
  followUpAt?: string;
  repliedAt?: string;
  notes: string;
  events: OutreachEvent[];
};

export type SavedReceiver = {
  id: string;
  name: string;
  role: string;
  company: string;
  profileText: string;
};

export type Usage = {
  plan: Mode;
  remaining: number;
  limit: number;
  resetsAt: string;
};
