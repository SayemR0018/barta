"use client";

import { useId } from "react";

export function ClarifyCard({
  questions,
  answer,
  busy,
  onAnswer,
  onSubmit,
  onSkip,
}: {
  questions: string[];
  answer: string;
  busy: boolean;
  onAnswer: (value: string) => void;
  onSubmit: () => void;
  onSkip: () => void;
}) {
  const id = useId();
  return (
    <section className="callout" aria-label="Clarification">
      <p className="eyebrow">A couple of details</p>
      <h3>Help us make this message sharper</h3>
      <ol>
        {questions.map((question) => (
          <li key={question}>{question}</li>
        ))}
      </ol>
      <label className="field" htmlFor={id}>
        <span>Your reply</span>
        <textarea id={id} value={answer} maxLength={600} onChange={(event) => onAnswer(event.target.value)} />
      </label>
      <div className="row" style={{ marginTop: 12 }}>
        <button type="button" className="btn btn-primary" onClick={onSubmit} disabled={busy}>
          {busy ? <span className="mint-dot" /> : null}
          Continue
        </button>
        <button type="button" className="btn btn-ghost" onClick={onSkip} disabled={busy}>
          Skip
        </button>
      </div>
    </section>
  );
}
