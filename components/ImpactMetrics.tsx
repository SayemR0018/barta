"use client";

import Link from "next/link";
import { useEffect, useState } from "react";
import { summarizeImpact } from "@/lib/impact";
import { formatWhen } from "@/lib/format";
import { INTENT_LABELS, STATUS_LABELS } from "@/lib/labels";
import { getOutreach } from "@/lib/storage";
import type { Intent, OutreachItem } from "@/lib/types";

export function ImpactMetrics() {
  const [items, setItems] = useState<OutreachItem[] | null>(null);

  useEffect(() => {
    setItems(getOutreach());
  }, []);

  if (!items) {
    return (
      <p className="row">
        <span className="mint-dot" /> Loading
      </p>
    );
  }

  const impact = summarizeImpact(items);
  const maxSent = Math.max(1, ...impact.intentions.map((item) => item.sent));

  return (
    <div className="stack">
      <header className="split-head">
        <p className="eyebrow">Impact</p>
        <h1>What got a reply</h1>
        <p className="lede">Counted on this device from the messages you marked sent or replied.</p>
      </header>
      <div className="hairline metrics">
        <article className="metric">
          <p className="meta">Messages sent</p>
          <p className="metric-num">{items.length === 0 ? "—" : impact.sent}</p>
        </article>
        <article className="metric">
          <p className="meta">Replies</p>
          <p className="metric-num">{items.length === 0 ? "—" : impact.replies}</p>
        </article>
        <article className="metric">
          <p className="meta">Reply rate</p>
          <p className="metric-num">{impact.sent === 0 ? "—" : `${impact.replyRate}%`}</p>
        </article>
      </div>
      <section className="block stack">
        <h2>Intentions in motion</h2>
        {impact.intentions.length === 0 ? (
          <p className="notice">
            Nothing counted yet. <Link href="/">Write a message</Link>, then mark what happens.
          </p>
        ) : (
          <div className="cloud" aria-label="Intentions">
            {impact.intentions.map((item) => (
              <span key={item.intent} style={{ fontSize: `${0.95 + (item.sent / maxSent) * 0.9}rem` }}>
                {INTENT_LABELS[item.intent as Intent] ?? item.intent} · {item.replies} replies
              </span>
            ))}
          </div>
        )}
      </section>
      {impact.variants.length > 0 ? (
        <section className="block stack">
          <h3>Variants that were sent</h3>
          <ul>
            {impact.variants.map((item) => (
              <li key={item.variant}>
                {item.variant}: {item.replies} replies from {item.sent} sent
              </li>
            ))}
          </ul>
        </section>
      ) : null}
      {items.length > 0 ? <section className="block stack">
        <h2>Log</h2>
        <ul className="archive">
          {impact.log.map((item) => {
            const last = item.events[item.events.length - 1];
            return (
              <li key={item.id} className="archive-row">
                <p className="row-title">{item.title}</p>
                <p className="row-meta">
                  <span className="meta">{STATUS_LABELS[item.status]}</span>
                  {last ? <span className="meta">{formatWhen(last.at)}</span> : null}
                  <Link className="link-chip" href={`/result/${item.resultId}`}>
                    Open message
                  </Link>
                </p>
              </li>
            );
          })}
        </ul>
      </section> : null}
    </div>
  );
}
