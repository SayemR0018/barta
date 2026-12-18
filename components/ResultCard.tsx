"use client";

import Link from "next/link";
import { useEffect, useRef, useState } from "react";
import { VariantTabs } from "@/components/VariantTabs";
import { ClientError, getJson, postJson } from "@/lib/clientApi";
import { channelWordLimit, formatWhen, limitCopy, listPlaceholders } from "@/lib/format";
import { CHANNELS, CHANNEL_LABELS, TONES, TONE_LABELS } from "@/lib/labels";
import { mailtoLink, whatsappLink, wordCount } from "@/lib/links";
import { getOutreach, getResult, getSender, saveOutreachItem, saveResult } from "@/lib/storage";
import { localDay, transition } from "@/lib/status";
import type { Channel, GenResult, Tone, Usage, VariantName } from "@/lib/types";
import type { GenerateOutput } from "@/lib/schemas";

function plusDays(days: number): string {
  const date = new Date();
  date.setDate(date.getDate() + days);
  return localDay(date);
}

export function ResultView({ id }: { id: string }) {
  const [result, setResult] = useState<GenResult | null | undefined>(undefined);
  const [active, setActive] = useState<VariantName>("single");
  const [tone, setTone] = useState<Tone>("neutral");
  const [usage, setUsage] = useState<Usage | null>(null);
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [notice, setNotice] = useState<string | null>(null);
  const [sent, setSent] = useState(false);
  const [followDate, setFollowDate] = useState(plusDays(3));
  const [previewChannel, setPreviewChannel] = useState<Channel | null>(null);
  const bodyRef = useRef<HTMLTextAreaElement>(null);

  useEffect(() => {
    const found = getResult(id);
    setResult(found);
    if (found) {
      setActive(found.variants[0]?.variant ?? "single");
      setTone(found.brief.tone);
      setPreviewChannel(found.channel);
      const item = getOutreach().find((entry) => entry.resultId === found.id);
      setSent(item?.status === "sent" || item?.status === "replied" || item?.status === "no_reply" || item?.status === "closed");
    }
    getJson<Usage>("/api/usage").then(setUsage).catch(() => setUsage(null));
  }, [id]);

  if (result === undefined) {
    return (
      <div className="stack" aria-busy="true" aria-live="polite">
        <p className="row">
          <span className="mint-dot" /> Preparing
        </p>
        <div className="skeleton tall" />
        <div className="skeleton short" />
      </div>
    );
  }
  if (!result) {
    return (
      <section className="card">
        <h2>This message was saved on another device or cleared</h2>
        <p className="muted">BartaFlow keeps drafts in this browser only.</p>
        <Link className="btn btn-primary" href="/" style={{ marginTop: 16 }}>
          Back home
        </Link>
      </section>
    );
  }

  const variant = result.variants.find((item) => item.variant === active) ?? result.variants[0];
  const viewing = previewChannel ?? result.channel;
  const mail = mailtoLink(variant?.subject ?? "", variant?.body ?? "");
  const whatsApp = whatsappLink(variant?.body ?? "");

  function persist(next: GenResult) {
    setResult(next);
    saveResult(next);
  }

  function updateBody(body: string) {
    persist({
      ...result!,
      variants: result!.variants.map((item) => (item.variant === variant?.variant ? { ...item, body } : item)),
    });
  }

  async function regenerate(extra: { channel?: Channel; paragraph?: string }) {
    if (!result) return;
    if (usage && usage.remaining <= 0) {
      setError(limitCopy("Daily limit reached.", usage.resetsAt, usage.plan));
      return;
    }
    setBusy(true);
    setError(null);
    const channel = extra.channel ?? result.channel;
    try {
      const data = await postJson<GenerateOutput>("/api/generate", {
        mode: result.mode,
        path: result.path,
        rawPrompt: result.rawPrompt,
        clarificationAnswer: result.clarificationAnswer,
        brief: { ...result.brief, tone, channel },
        channel,
        senderProfile: getSender() ?? undefined,
        ...(result.mode === "pro" ? { tone } : {}),
        ...(extra.paragraph ? { regenerateParagraph: extra.paragraph, variant: variant?.variant } : {}),
      });
      const next: GenResult = {
        ...result,
        channel,
        brief: { ...result.brief, tone, channel, hooks: result.mode === "free" ? [] : result.brief.hooks },
        variants: data.variants,
        subjectOptions: data.subjectOptions,
        followups: data.followups,
        whyThisWorks: data.whyThisWorks,
        fillList: data.fillList,
      };
      persist(next);
      setPreviewChannel(channel);
      setActive(data.variants.find((item) => item.variant === variant?.variant)?.variant ?? data.variants[0].variant);
      setNotice(null);
      const fresh = await getJson<Usage>("/api/usage");
      setUsage(fresh);
    } catch (caught) {
      if (caught instanceof ClientError) setError(limitCopy(caught.message, caught.resetsAt, result.mode));
      else setError("The writer could not finish. Your text is still here. Try again.");
    } finally {
      setBusy(false);
    }
  }

  async function copyText(value: string) {
    try {
      await navigator.clipboard.writeText(value);
      setNotice("Copied.");
    } catch {
      setNotice("Select the message and copy it from there.");
    }
  }

  function markSent() {
    const existing = getOutreach().find((item) => item.resultId === result!.id);
    const at = new Date().toISOString();
    if (existing && existing.status !== "drafted") {
      setSent(true);
      return;
    }
    if (existing) {
      const next = transition(existing, "sent", {
        at,
        followUpAt: result!.mode === "pro" ? followDate : undefined,
      });
      next.variantUsed = variant?.variant;
      next.channel = result!.channel;
      saveOutreachItem(next);
    } else {
      saveOutreachItem({
        id: crypto.randomUUID(),
        resultId: result!.id,
        title: result!.brief.goal,
        intent: result!.brief.intent,
        channel: result!.channel,
        status: "sent",
        variantUsed: variant?.variant,
        sentAt: at,
        followUpAt: result!.mode === "pro" ? followDate : undefined,
        notes: "",
        events: [
          { kind: "sent", at },
          ...(result!.mode === "pro" ? [{ kind: "follow-up", at }] : []),
        ],
      });
    }
    setSent(true);
  }

  const paragraphs = (variant?.body ?? "").split(/\n\n/);
  const tokens = listPlaceholders(variant?.body ?? "");

  function jumpTo(token: string) {
    const field = bodyRef.current;
    if (!field) return;
    const at = field.value.indexOf(token);
    if (at < 0) return;
    field.focus();
    field.setSelectionRange(at, at + token.length);
  }

  return (
    <article className="card card-feature stack">
      <div className="spread">
        <span className="pill">
          <i />
          {result.mode === "pro" ? "Pro" : "Free"}
        </span>
        <p className="eyebrow step-label">Step 4 of 4</p>
        <p className="meta">
          {wordCount(variant?.body ?? "")} / {channelWordLimit(viewing, variant?.variant ?? "single")} words
        </p>
      </div>
      <VariantTabs variants={result.variants} active={variant?.variant ?? active} onChange={setActive} />
      <div className="seg" role="tablist" aria-label="Channel">
        {CHANNELS.map((item) => (
          <button
            key={item}
            type="button"
            aria-pressed={viewing === item}
            onClick={() => setPreviewChannel(item)}
          >
            {CHANNEL_LABELS[item]}
          </button>
        ))}
      </div>
      {viewing !== result.channel ? (
        <p className="notice">
          This draft was written for {CHANNEL_LABELS[result.channel]}.{" "}
          <button type="button" className="btn btn-ghost" disabled={busy} onClick={() => void regenerate({ channel: viewing })}>
            Rewrite for {CHANNEL_LABELS[viewing]}
          </button>
        </p>
      ) : null}
      {variant?.subject ? (
        <p>
          <span className="meta">Subject</span>
          <br />
          {variant.subject}
        </p>
      ) : null}
      <label className="field">
        <span>Message</span>
        <div className="editor">
          <div className="editor-back" aria-hidden="true">
            {(variant?.body ?? "").split(/(\[[^\[\]\n]{1,80}\])/g).map((part, index) =>
              part.startsWith("[") && part.endsWith("]") ? (
                <mark className="ph" key={`${part}-${index}`}>
                  {part}
                </mark>
              ) : (
                <span key={`${index}-${part.slice(0, 8)}`}>{part}</span>
              ),
            )}
          </div>
          <textarea
            ref={bodyRef}
            className="message"
            value={variant?.body ?? ""}
            aria-label="Message"
            onChange={(event) => updateBody(event.target.value)}
          />
        </div>
      </label>
      {tokens.length > 0 ? (
        <p className="muted">
          {tokens.length} {tokens.length === 1 ? "placeholder" : "placeholders"} still to fill{" "}
          {tokens.map((token) => (
            <button key={token} type="button" className="chip" onClick={() => jumpTo(token)}>
              {token}
            </button>
          ))}
        </p>
      ) : null}
      {result.mode === "pro" ? (
        <div className="row">
          {paragraphs.map((paragraph, index) =>
            paragraph.trim() ? (
              <button
                key={`${index}-${paragraph.slice(0, 12)}`}
                type="button"
                className="chip"
                disabled={busy}
                onClick={() => void regenerate({ paragraph })}
              >
                Rewrite paragraph {index + 1}
              </button>
            ) : null,
          )}
        </div>
      ) : null}
      {result.fillList.length > 0 ? (
        <div>
          <p className="meta">Fill in</p>
          <ul>
            {result.fillList.map((item) => (
              <li key={item}>{item}</li>
            ))}
          </ul>
        </div>
      ) : null}
      {result.subjectOptions.length > 0 ? (
        <div>
          <p className="meta">Subject lines</p>
          <div className="chips">
            {result.subjectOptions.map((subject) => (
              <button
                key={subject}
                type="button"
                className="chip"
                onClick={() => {
                  persist({
                    ...result,
                    variants: result.variants.map((item) =>
                      item.variant === variant?.variant ? { ...item, subject } : item,
                    ),
                  });
                  void copyText(subject);
                }}
              >
                {subject}
              </button>
            ))}
          </div>
        </div>
      ) : null}
      {result.followups.length > 0 ? (
        <details className="notice">
          <summary>Follow-ups</summary>
          <div className="stack" style={{ marginTop: 12 }}>
            {result.followups.map((item) => (
              <div key={item.day}>
                <p className="meta">Day {item.day}</p>
                <p className="message">{item.body}</p>
                <button type="button" className="btn btn-ghost" onClick={() => void copyText(item.body)}>
                  Copy
                </button>
              </div>
            ))}
          </div>
        </details>
      ) : null}
      {result.whyThisWorks ? (
        <aside className="callout">
          <p className="eyebrow">Why this works</p>
          <p className="message">{result.whyThisWorks}</p>
        </aside>
      ) : null}
      {result.mode === "pro" ? (
        <div className="seg" role="group" aria-label="Tone">
          {TONES.map((item) => (
            <button key={item} type="button" aria-pressed={tone === item} onClick={() => setTone(item)}>
              {TONE_LABELS[item]}
            </button>
          ))}
        </div>
      ) : null}
      {error ? (
        <p className="error-line" role="alert">
          {error}{" "}
          <button type="button" className="btn btn-ghost" onClick={() => void regenerate({})}>
            Retry
          </button>
        </p>
      ) : null}
      <p className="sr" aria-live="polite">
        {notice ?? ""}
      </p>
      {notice ? <p className="notice">{notice}</p> : null}
      <div className="result-actions row">
        <button type="button" className="btn btn-primary" onClick={() => void copyText(variant?.body ?? "")}>
          {notice === "Copied." ? "Copied" : "Copy"}
        </button>
        {mail ? (
          <a className="btn btn-ghost" href={mail}>
            Open in mail
          </a>
        ) : (
          <button type="button" className="btn btn-ghost" onClick={() => void copyText(variant?.body ?? "")}>
            Copy for mail
          </button>
        )}
        {whatsApp ? (
          <a className="btn btn-ghost" href={whatsApp} target="_blank" rel="noreferrer">
            Open WhatsApp
          </a>
        ) : (
          <button type="button" className="btn btn-ghost" onClick={() => void copyText(variant?.body ?? "")}>
            Copy for WhatsApp
          </button>
        )}
        <button type="button" className="btn btn-ghost" onClick={markSent} disabled={sent}>
          {sent ? "Saved" : "I sent it"}
        </button>
      </div>
      <button type="button" className="btn btn-ghost" disabled={busy} onClick={() => void regenerate({})}>
        {busy ? <span className="mint-dot" /> : null}
        Regenerate
      </button>
      {result.mode === "pro" ? (
        <p className="faint">Regenerate uses the brief saved on this device. The receiver paste was not kept.</p>
      ) : null}
      <div className="notice stack">
        {sent ? (
          <p>
            Saved in Outreach. <Link href="/outreach">Open the tracker</Link>
          </p>
        ) : result.mode === "pro" ? (
          <label className="field">
            <span>Follow up on</span>
            <input type="date" value={followDate} onChange={(event) => setFollowDate(event.target.value)} />
          </label>
        ) : null}
        <p className="faint">Nothing is sent for you. {usage ? `${usage.remaining} left today` : null}</p>
        {usage?.resetsAt ? <p className="faint">Resets {formatWhen(usage.resetsAt)}</p> : null}
      </div>
    </article>
  );
}
