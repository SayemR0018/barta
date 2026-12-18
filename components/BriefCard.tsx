"use client";

import { CHANNELS, CHANNEL_LABELS, INTENTS, INTENT_LABELS, TONES, TONE_LABELS } from "@/lib/labels";
import type { Brief, ReceiverType } from "@/lib/types";

export function BriefCard({
  brief,
  busy,
  details,
  onChange,
  onStartOver,
  onWrite,
}: {
  brief: Brief;
  editing?: boolean;
  busy: boolean;
  details?: { question: string; answer: string }[];
  onEdit?: () => void;
  onChange: (brief: Brief) => void;
  onStartOver: () => void;
  onWrite: () => void;
}) {
  return (
    <section className="card card-feature card-accent" aria-label="Ready for your review">
      <span className="pill">
        <i />
        Ready for your review
      </span>
      <div className="stack" style={{ marginTop: 16 }}>
        <label className="field">
          <span>Goal</span>
          <input value={brief.goal} onChange={(event) => onChange({ ...brief, goal: event.target.value })} />
        </label>
        <div className="brief-grid">
          <label className="field">
            <span>Receiver</span>
            <select
              value={brief.receiverType}
              onChange={(event) => onChange({ ...brief, receiverType: event.target.value as ReceiverType })}
            >
              {(["person", "company", "team", "unknown"] as const).map((item) => (
                <option key={item} value={item}>
                  {item}
                </option>
              ))}
            </select>
          </label>
          <label className="field">
            <span>Intention</span>
            <select value={brief.intent} onChange={(event) => onChange({ ...brief, intent: event.target.value as Brief["intent"] })}>
              {INTENTS.map((item) => (
                <option key={item} value={item}>
                  {INTENT_LABELS[item]}
                </option>
              ))}
            </select>
          </label>
          <label className="field">
            <span>Tone</span>
            <select value={brief.tone} onChange={(event) => onChange({ ...brief, tone: event.target.value as Brief["tone"] })}>
              {TONES.map((item) => (
                <option key={item} value={item}>
                  {TONE_LABELS[item]}
                </option>
              ))}
            </select>
          </label>
          <label className="field">
            <span>Channel</span>
            <select value={brief.channel} onChange={(event) => onChange({ ...brief, channel: event.target.value as Brief["channel"] })}>
              {CHANNELS.map((item) => (
                <option key={item} value={item}>
                  {CHANNEL_LABELS[item]}
                </option>
              ))}
            </select>
          </label>
        </div>
        <label className="field">
          <span>Sender strengths</span>
          <textarea
            value={brief.senderStrengths.join("\n")}
            onChange={(event) =>
              onChange({
                ...brief,
                senderStrengths: event.target.value
                  .split("\n")
                  .map((line) => line.trim())
                  .filter(Boolean)
                  .slice(0, 4),
              })
            }
          />
        </label>
        <label className="field">
          <span>Ask</span>
          <textarea value={brief.ask} onChange={(event) => onChange({ ...brief, ask: event.target.value })} />
        </label>
        {brief.hooks.length > 0 ? (
          <div>
            <p className="meta">Receiver hooks</p>
            <ul>
              {brief.hooks.map((hook) => (
                <li key={`${hook.source}-${hook.fact}`}>
                  {hook.fact} <span className="faint">({hook.source})</span>
                </li>
              ))}
            </ul>
          </div>
        ) : null}
        {details && details.length > 0 ? (
          <div className="callout stack">
            <p className="meta">Details you added</p>
            {details.map((item) => (
              <p key={item.question}>
                <span className="faint">{item.question}</span>
                <br />
                {item.answer}
              </p>
            ))}
          </div>
        ) : null}
      </div>
      <div className="action-bar brief-actions">
        <button type="button" className="btn btn-ghost" onClick={onStartOver}>
          Start over
        </button>
        <button type="button" className="btn btn-primary" onClick={onWrite} disabled={busy}>
          {busy ? <span className="mint-dot" /> : null}
          Write my message <span className="arrow">→</span>
        </button>
      </div>
    </section>
  );
}
