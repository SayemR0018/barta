"use client";

import { useEffect, useRef, useState } from "react";
import styles from "@/components/flow.module.css";

const STEPS = [
  {
    id: "sentence",
    label: "One sentence",
    detail: "Who you want to reach, and why.",
    kicker: "You write",
    sheet: (
      <>
        <p className="meta">Sentence</p>
        <p className={styles.typed}>
          I want to ask a Dhaka fintech for a summer internship, I know React and Supabase
          <span className={styles.caret} aria-hidden="true" />
        </p>
      </>
    ),
  },
  {
    id: "clarify",
    label: "One question at a time",
    detail: "Only the fact that makes the ask specific.",
    kicker: "BartaFlow asks",
    sheet: (
      <>
        <p className="meta">Question 1 of 2</p>
        <p>What should the internship cover, and which months are you free?</p>
        <p className={styles.answer}>The web product, from June to August.</p>
      </>
    ),
  },
  {
    id: "brief",
    label: "A brief you can edit",
    detail: "Goal, receiver, tone and channel, before any draft.",
    kicker: "You review",
    sheet: (
      <>
        <p className="meta">Brief</p>
        <p>
          <strong>Goal.</strong> Summer internship
        </p>
        <p>
          <strong>Receiver.</strong> A company
        </p>
        <p>
          <strong>You bring.</strong> React, Supabase
        </p>
        <p>
          <strong>Channel.</strong> Email
        </p>
      </>
    ),
  },
  {
    id: "message",
    label: "The message",
    detail: "You copy it, or open it in your own mail or WhatsApp.",
    kicker: "You send",
    sheet: (
      <>
        <p className="meta">Email</p>
        <p className={styles.subject}>Summer internship, React and Supabase</p>
        <p>
          Hello <em>[Receiver name]</em>, I am looking for a summer internship and I build with React and Supabase.
          Could I spend a few months with your team?
        </p>
      </>
    ),
  },
] as const;

export function FlowDemo() {
  const root = useRef<HTMLDivElement>(null);
  const [step, setStep] = useState(0);
  const [held, setHeld] = useState(false);
  const [paused, setPaused] = useState(false);
  const [visible, setVisible] = useState(false);
  const [reduce, setReduce] = useState(false);

  useEffect(() => {
    const media = window.matchMedia("(prefers-reduced-motion: reduce)");
    const apply = () => setReduce(media.matches);
    apply();
    media.addEventListener("change", apply);
    return () => media.removeEventListener("change", apply);
  }, []);

  useEffect(() => {
    const node = root.current;
    if (!node) return;
    const observer = new IntersectionObserver(([entry]) => setVisible(entry.isIntersecting), { threshold: 0.45 });
    observer.observe(node);
    return () => observer.disconnect();
  }, []);

  useEffect(() => {
    if (reduce || held || paused || !visible) return;
    const timer = window.setInterval(() => {
      setStep((current) => (current + 1) % STEPS.length);
    }, 3400);
    return () => window.clearInterval(timer);
  }, [reduce, held, paused, visible]);

  function move(delta: number) {
    setHeld(true);
    setStep((current) => {
      const next = (current + delta + STEPS.length) % STEPS.length;
      queueMicrotask(() => root.current?.querySelectorAll<HTMLButtonElement>('[role="tab"]')[next]?.focus());
      return next;
    });
  }

  const active = STEPS[step];

  return (
    <div
      ref={root}
      className={styles.layout}
      onMouseEnter={() => setPaused(true)}
      onMouseLeave={() => setPaused(false)}
      onFocus={() => setPaused(true)}
      onBlur={() => setPaused(false)}
    >
      <div className={styles.steps} role="tablist" aria-label="How a message is made" onKeyDown={(event) => {
        if (event.key === "ArrowDown" || event.key === "ArrowRight") {
          event.preventDefault();
          move(1);
        }
        if (event.key === "ArrowUp" || event.key === "ArrowLeft") {
          event.preventDefault();
          move(-1);
        }
      }}>
        {STEPS.map((item, index) => {
          const on = index === step;
          return (
            <div key={item.id}>
              <button
                type="button"
                role="tab"
                id={`flow-${item.id}`}
                className={on ? styles.stepOn : styles.step}
                aria-selected={on}
                tabIndex={on ? 0 : -1}
                onClick={() => {
                  setHeld(true);
                  setStep(index);
                }}
              >
                <span className={styles.node} aria-hidden="true" />
                <span>
                  <span className="meta">{String(index + 1).padStart(2, "0")}</span>
                  <span className={styles.stepTitle}>{item.label}</span>
                  <span className={styles.stepDetail}>{item.detail}</span>
                </span>
              </button>
            </div>
          );
        })}
      </div>
      <article className={styles.paper} role="tabpanel" aria-labelledby={`flow-${active.id}`}>
        <p className="eyebrow">{active.kicker}</p>
        <div key={active.id} className={styles.sheet}>
          {active.sheet}
        </div>
        <p className={styles.note}>Nothing here is sent. The draft waits until you copy it.</p>
      </article>
    </div>
  );
}
