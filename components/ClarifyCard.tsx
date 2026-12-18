"use client";

import { useEffect, useId, useRef, useState } from "react";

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
  const field = useRef<HTMLTextAreaElement>(null);
  const [index, setIndex] = useState(0);
  const last = index >= questions.length - 1;
  const question = questions[index] ?? "";

  useEffect(() => {
    field.current?.focus();
  }, [index]);

  function advance(skip: boolean) {
    if (skip) onAnswer(index, "");
    if (last) onDone();
    else setIndex((current) => current + 1);
  }

  return (
    <section className="callout" aria-label="Clarification">
      <div aria-live="polite">
        <p className="eyebrow">
          Question {index + 1} of {questions.length}
        </p>
        <h3>{question}</h3>
      </div>
      <p className="muted">One detail makes the message specific. Skip it if you would rather leave a placeholder.</p>
      <label className="field" htmlFor={id}>
        <span>Your answer</span>
        <textarea
          ref={field}
          id={id}
          value={answers[index] ?? ""}
          maxLength={400}
          placeholder="A short fact. Dates, skills, or the exact ask."
          onChange={(event) => onAnswer(index, event.target.value)}
        />
      </label>
      <div className="action-bar">
        <button type="button" className="btn btn-ghost" onClick={() => setIndex((current) => Math.max(0, current - 1))} disabled={busy || index === 0}>
          Back
        </button>
        <button type="button" className="btn btn-ghost" onClick={() => advance(true)} disabled={busy}>
          Skip
        </button>
        <button type="button" className="btn btn-primary" onClick={() => advance(false)} disabled={busy}>
          {busy ? <span className="mint-dot" /> : null}
          {last ? "Review the brief" : "Next"} <span className="arrow">→</span>
        </button>
      </div>
    </section>
  );
}
