"use client";

import { CHANNELS, CHANNEL_LABELS, INTENTS, INTENT_LABELS, TONES, TONE_LABELS } from "@/lib/labels";
import type { Brief, ReceiverType } from "@/lib/types";

export function BriefCard({
  brief,
  editing,
  busy,
  details,
  onEdit,
  onChange,
  onStartOver,
  onWrite,
}: {
  brief: Brief;
  editing: boolean;
  busy: boolean;
  details?: { question: string; answer: string }[];
  onEdit: () => void;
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
          {editing ? (
            <input value={brief.goal} onChange={(event) => onChange({ ...brief, goal: event.target.value })} />
          ) : (
            <p>{brief.goal}</p>
          )}
        </label>
        <div className="row">
          <label className="field">
            <span>Receiver</span>
            {editing ? (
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
            ) : (
              <p>{brief.receiverType}</p>
            )}
          </label>
          <label className="field">
            <span>Intention</span>
            {editing ? (
              <select
                value={brief.intent}
                onChange={(event) => onChange({ ...brief, intent: event.target.value as Brief["intent"] })}
              >
                {INTENTS.map((item) => (
                  <option key={item} value={item}>
                    {INTENT_LABELS[item]}
                  </option>
                ))}
              </select>
            ) : (
              <p>{INTENT_LABELS[brief.intent]}</p>
            )}
          </label>
          <label className="field">
            <span>Tone</span>
            {editing ? (
              <select
                value={brief.tone}
                onChange={(event) => onChange({ ...brief, tone: event.target.value as Brief["tone"] })}
              >
                {TONES.map((item) => (
                  <option key={item} value={item}>
                    {TONE_LABELS[item]}
                  </option>
                ))}
              </select>
            ) : (
              <p>{TONE_LABELS[brief.tone]}</p>
            )}
          </label>
          <label className="field">
            <span>Channel</span>
            {editing ? (
              <select
                value={brief.channel}
                onChange={(event) => onChange({ ...brief, channel: event.target.value as Brief["channel"] })}
              >
                {CHANNELS.map((item) => (
                  <option key={item} value={item}>
                    {CHANNEL_LABELS[item]}
                  </option>
                ))}
              </select>
            ) : (
              <p>{CHANNEL_LABELS[brief.channel]}</p>
            )}
          </label>
        </div>
        <div>
          <p className="meta">Sender strengths</p>
          {editing ? (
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
          ) : (
            <p>{brief.senderStrengths.join(" · ") || "None confirmed yet."}</p>
          )}
        </div>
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
        <p className="muted">Ask: {brief.ask}</p>
        {details && details.length > 0 ? (
          <div className="stack">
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
      <div className="row" style={{ marginTop: 16 }}>
        <button type="button" className="btn btn-ghost" onClick={onEdit}>
          Edit
        </button>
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
