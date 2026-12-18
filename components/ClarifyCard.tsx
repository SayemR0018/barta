"use client";

import { useId, useState } from "react";

export function ClarifyCard({
  questions,
  answers,
  busy,
  onAnswer,
  onDone,
}: {
  questions: string[];
  answers: string[];
  busy: boolean;
  onAnswer: (index: number, value: string) => void;
  onDone: () => void;
}) {
  const id = useId();
  const [index, setIndex] = useState(0);
  const last = index >= questions.length - 1;
  const question = questions[index] ?? "";

  function advance(skip: boolean) {
    if (skip) onAnswer(index, "");
    if (last) onDone();
    else setIndex((current) => current + 1);
  }

  return (
    <section className="callout" aria-label="Clarification">
      <p className="eyebrow">
        Question {index + 1} of {questions.length}
      </p>
      <h3>{question}</h3>
      <p className="muted">One detail makes the message specific. Skip it if you would rather leave a placeholder.</p>
      <label className="field" htmlFor={id}>
        <span>Your answer</span>
        <textarea
          id={id}
          value={answers[index] ?? ""}
          maxLength={400}
          placeholder="A short fact. Dates, skills, or the exact ask."
          onChange={(event) => onAnswer(index, event.target.value)}
        />
      </label>
      <div className="row" style={{ marginTop: 12 }}>
        {index > 0 ? (
          <button type="button" className="btn btn-ghost" onClick={() => setIndex((current) => current - 1)} disabled={busy}>
            Back
          </button>
        ) : null}
        <button type="button" className="btn btn-primary" onClick={() => advance(false)} disabled={busy}>
          {busy ? <span className="mint-dot" /> : null}
          {last ? "Review the brief" : "Next"} <span className="arrow">→</span>
        </button>
        <button type="button" className="btn btn-ghost" onClick={() => advance(true)} disabled={busy}>
          {last ? "Skip this" : "Skip"}
        </button>
      </div>
    </section>
  );
}
