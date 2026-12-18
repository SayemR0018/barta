"use client";

import { useRouter } from "next/navigation";
import { useEffect, useId, useState } from "react";
import { AboutYouCard } from "@/components/AboutYouCard";
import { BriefCard } from "@/components/BriefCard";
import { ClarifyCard } from "@/components/ClarifyCard";
import { PathSwitch } from "@/components/PathSwitch";
import { ReceiverPanel } from "@/components/ReceiverPanel";
import { UnlockProDialog } from "@/components/UnlockProDialog";
import styles from "@/components/composer.module.css";
import { ClientError, getJson, postJson } from "@/lib/clientApi";
import { EXAMPLES } from "@/lib/examples";
import { formatClarification, hintLine, limitCopy } from "@/lib/format";
import { CHANNELS, CHANNEL_LABELS } from "@/lib/labels";
import { recordsFromGeneration } from "@/lib/persist";
import { getProKey, getReceivers, getSender, saveOutreachItem, saveReceiver, saveResult, saveSender } from "@/lib/storage";
import type { Brief, Channel, Mode, Path, ReceiverInput, SavedReceiver, Usage } from "@/lib/types";
import type { ClarifyOutput, GenerateOutput } from "@/lib/schemas";

const EMPTY_RECEIVER: ReceiverInput = {
  name: "",
  role: "",
  company: "",
  profileText: "",
  url: "",
  recentPost: "",
  shared: "",
  saveContact: false,
};

export function Composer({ initialPrompt = "" }: { initialPrompt?: string }) {
  const router = useRouter();
  const promptId = useId();
  const [path, setPath] = useState<Path>("ask");
  const [mode, setMode] = useState<Mode>("free");
  const [raw, setRaw] = useState(initialPrompt);
  const [channel, setChannel] = useState<Channel | "">("");
  const [receiver, setReceiver] = useState<ReceiverInput>(EMPTY_RECEIVER);
  const [stage, setStage] = useState<"compose" | "clarify" | "review">("compose");
  const [questions, setQuestions] = useState<string[]>([]);
  const [brief, setBrief] = useState<Brief | null>(null);
  const [answers, setAnswers] = useState<string[]>([]);
  const [busy, setBusy] = useState(false);
  const [moreExamples, setMoreExamples] = useState(false);
  const [touch, setTouch] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [usage, setUsage] = useState<Usage | null>(null);
  const [unlockOpen, setUnlockOpen] = useState(false);
  const [showAbout, setShowAbout] = useState(false);
  const [savedReceivers, setSavedReceivers] = useState<SavedReceiver[]>([]);

  async function refreshUsage() {
    try {
      setUsage(await getJson<Usage>("/api/usage"));
    } catch {
      setUsage(null);
    }
  }

  useEffect(() => {
    setShowAbout(getSender() === null);
    setSavedReceivers(getReceivers());
    setTouch(window.matchMedia("(pointer: coarse)").matches);
    void refreshUsage();
  }, []);

  useEffect(() => {
    if (initialPrompt) setRaw(initialPrompt.slice(0, 600));
  }, [initialPrompt]);

  function chooseMode(next: Mode) {
    if (next === "pro" && usage?.plan !== "pro") {
      if (!usage && getProKey()) {
        setMode("pro");
        return;
      }
      setUnlockOpen(true);
      return;
    }
    setMode(next);
  }

  function senderPayload() {
    const sender = getSender();
    if (!sender) return undefined;
    return sender;
  }

  async function clarify() {
    const prompt = raw.trim();
    if (!prompt) {
      setError("Write one sentence about who you want to reach.");
      return;
    }
    setBusy(true);
    setError(null);
    try {
      const data = await postJson<ClarifyOutput & { pageWarning?: string }>("/api/clarify", {
        mode,
        path,
        rawPrompt: prompt,
        channel: channel || undefined,
        senderProfile: senderPayload(),
        ...(mode === "pro" ? { receiver } : {}),
      });
      setBrief(data.brief);
      if (data.pageWarning) setError(data.pageWarning);
      if (data.needsClarification && data.questions.length > 0) {
        setQuestions(data.questions);
        setAnswers(data.questions.map(() => ""));
        setStage("clarify");
      } else {
        setAnswers([]);
        setStage("review");
      }
    } catch (caught) {
      setError(caught instanceof ClientError ? caught.message : "The questions could not be prepared. Your text is still here. Try again.");
    } finally {
      setBusy(false);
    }
  }

  function toReview() {
    setStage("review");
  }

  async function writeMessage(nextBrief: Brief) {
    if (usage && usage.remaining <= 0) {
      setError(limitCopy("Daily limit reached.", usage.resetsAt, usage.plan));
      return;
    }
    setBusy(true);
    setError(null);
    try {
      const clarificationAnswer = formatClarification(questions, answers);
      const data = await postJson<GenerateOutput & { pageWarning?: string }>("/api/generate", {
        mode,
        path,
        rawPrompt: raw.trim(),
        clarificationAnswer: clarificationAnswer || undefined,
        brief: nextBrief,
        channel: nextBrief.channel,
        senderProfile: senderPayload(),
        ...(mode === "pro" ? { receiver } : {}),
      });
      const records = recordsFromGeneration({
        output: data,
        rawPrompt: raw.trim(),
        path,
        mode,
        brief: nextBrief,
        channel: nextBrief.channel,
        clarificationAnswer: formatClarification(questions, answers) || undefined,
        receiver: mode === "pro" ? receiver : undefined,
      });
      saveResult(records.result);
      saveOutreachItem(records.outreach);
      if (records.savedReceiver) saveReceiver(records.savedReceiver);
      router.push(`/result/${records.result.id}`);
    } catch (caught) {
      if (caught instanceof ClientError) setError(limitCopy(caught.message, caught.resetsAt, mode));
      else setError("The writer could not finish. Your text is still here. Try again.");
      void refreshUsage();
    } finally {
      setBusy(false);
    }
  }

  const hint = hintLine(raw);
  const step = stage === "compose" ? 1 : stage === "clarify" ? 2 : 3;
  const examples = moreExamples ? EXAMPLES : EXAMPLES.slice(0, 3);

  return (
    <div className={styles.composer}>
      <form
        className="card card-feature stack"
        onSubmit={(event) => {
          event.preventDefault();
          if (stage === "compose") void clarify();
        }}
      >
        <p className="eyebrow step-label">Step {step} of 4</p>
        <PathSwitch path={path} onChange={setPath} />
        {usage ? (
          <p className="meta">
            {usage.remaining} of {usage.limit} left today
          </p>
        ) : null}
        <div key={stage} className="stage">
        {stage === "compose" ? (
          <>
            <div className="field-head">
              <label className="field" htmlFor={promptId}>
                <span>One sentence</span>
              </label>
              <div className="seg plan" role="group" aria-label="Plan">
                <button type="button" aria-pressed={mode === "free"} onClick={() => chooseMode("free")}>
                  <span className="dot" />
                  Free
                </button>
                <button type="button" aria-pressed={mode === "pro"} onClick={() => chooseMode("pro")}>
                  <span className="dot" />
                  Pro
                </button>
              </div>
            </div>
            <textarea
              id={promptId}
              value={raw}
              maxLength={600}
              placeholder="I want to ask a Dhaka fintech for a summer internship, I know React and Supabase"
              onChange={(event) => setRaw(event.target.value)}
              onKeyDown={(event) => {
                if (event.key === "Enter" && (event.metaKey || event.ctrlKey)) {
                  event.preventDefault();
                  void clarify();
                }
              }}
            />
            <p className="live" aria-live="polite">
              {hint || "\u00a0"}
            </p>
            <div className={styles.actions}>
              <button type="submit" className="btn btn-primary continue" disabled={busy}>
                {busy ? <span className="mint-dot" /> : null}
                Continue <span className="arrow">→</span>
              </button>
              {touch ? null : <span className="faint kbd">Ctrl+Enter</span>}
            </div>
            <div className="examples" aria-label="Examples">
              {examples.map((example) => (
                <button
                  key={example.text}
                  type="button"
                  className="chip example"
                  title={example.text}
                  aria-label={example.text}
                  onClick={() => {
                    setRaw(example.text);
                    setPath(example.path);
                  }}
                >
                  {example.text}
                </button>
              ))}
              <button type="button" className="chip" onClick={() => setMoreExamples((value) => !value)}>
                {moreExamples ? "Fewer examples" : "More examples"}
              </button>
            </div>
            <label className="field">
              <span>Channel</span>
              <select
                value={channel}
                data-chosen={channel ? "true" : "false"}
                onChange={(event) => setChannel(event.target.value as Channel | "")}
              >
                <option value="">Ask me if it is missing</option>
                {CHANNELS.map((item) => (
                  <option key={item} value={item}>
                    {CHANNEL_LABELS[item]}
                  </option>
                ))}
              </select>
            </label>
            <ReceiverPanel
              locked={mode !== "pro"}
              value={receiver}
              saved={savedReceivers}
              onChange={setReceiver}
              onUnlock={() => setUnlockOpen(true)}
            />
            {error ? (
              <p className="error-line" role="alert">
                {error}{" "}
                <button type="button" className="btn btn-ghost" onClick={() => void clarify()}>
                  Retry
                </button>
                {usage?.plan === "free" && error.includes("Pro") ? <a href="/pricing">See Pro</a> : null}
              </p>
            ) : null}
          </>
        ) : null}
        {stage === "clarify" ? (
          <>
            <ClarifyCard
              questions={questions}
              answers={answers}
              busy={busy}
              onAnswer={(index, value) =>
                setAnswers((current) => current.map((item, itemIndex) => (itemIndex === index ? value : item)))
              }
              onDone={toReview}
            />
            {error ? <p className="error-line">{error}</p> : null}
          </>
        ) : null}
        {stage === "review" && brief ? (
          <>
            <BriefCard
              brief={brief}
              busy={busy}
              details={questions
                .map((question, index) => ({ question, answer: answers[index]?.trim() ?? "" }))
                .filter((item) => item.answer)}
              onChange={setBrief}
              onStartOver={() => {
                setStage("compose");
                setQuestions([]);
                setAnswers([]);
                setError(null);
              }}
              onWrite={() => void writeMessage(brief)}
            />
            {error ? (
              <p className="error-line" role="alert">
                {error}{" "}
                <button type="button" className="btn btn-ghost" onClick={() => void writeMessage(brief)}>
                  Retry
                </button>
              </p>
            ) : null}
          </>
        ) : null}
        </div>
      </form>
      {showAbout ? (
        <AboutYouCard
          usage={usage}
          onDone={() => setShowAbout(false)}
          onSkip={() => {
            saveSender({ name: "", role: "", organisation: "", links: [], about: "", skills: [] });
            setShowAbout(false);
          }}
        />
      ) : null}
      <UnlockProDialog
        open={unlockOpen}
        onClose={() => setUnlockOpen(false)}
        onUnlocked={() => {
          setUnlockOpen(false);
          setMode("pro");
          void refreshUsage();
        }}
      />
    </div>
  );
}
