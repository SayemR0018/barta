"use client";

import Link from "next/link";
import { useEffect, useState } from "react";
import { getJson } from "@/lib/clientApi";
import { formatWhen } from "@/lib/format";
import { CHANNEL_LABELS, INTENT_LABELS, STATUS_LABELS } from "@/lib/labels";
import { getOutreach, getResult, saveOutreachItem } from "@/lib/storage";
import { isFollowUpDue, localDay, transition } from "@/lib/status";
import type { Intent, OutreachItem, OutreachStatus, Usage } from "@/lib/types";

const TABS = ["All", "Drafted", "Sent", "Replied", "Follow-up due", "Closed"] as const;

function visibleStatus(tab: (typeof TABS)[number], item: OutreachItem): boolean {
  if (tab === "All") return true;
  if (tab === "Follow-up due") return isFollowUpDue(item);
  if (tab === "Drafted") return item.status === "drafted";
  if (tab === "Sent") return item.status === "sent";
  if (tab === "Replied") return item.status === "replied";
  return item.status === "closed";
}

export function OutreachList() {
  const [items, setItems] = useState<OutreachItem[]>([]);
  const [tab, setTab] = useState<(typeof TABS)[number]>("All");
  const [openId, setOpenId] = useState<string | null>(null);
  const [plan, setPlan] = useState<"free" | "pro">("free");
  const [error, setError] = useState<string | null>(null);
  const [notice, setNotice] = useState<string | null>(null);

  function reload() {
    setItems(getOutreach());
  }

  useEffect(() => {
    reload();
    getJson<Usage>("/api/usage")
      .then((usage) => setPlan(usage.plan))
      .catch(() => setPlan("free"));
  }, []);

  function apply(item: OutreachItem, to: OutreachStatus, followUpAt?: string) {
    try {
      saveOutreachItem(transition(item, to, followUpAt ? { followUpAt } : undefined));
      reload();
      setError(null);
    } catch {
      setError("That status change is not allowed.");
    }
  }

  async function copyFollowup(item: OutreachItem) {
    const result = getResult(item.resultId);
    const body = result?.followups[0]?.body;
    if (!body) {
      setError("This follow-up was saved on another device or cleared.");
      return;
    }
    try {
      await navigator.clipboard.writeText(body);
      setNotice("Follow-up copied.");
    } catch {
      setNotice("Select the follow-up from the message and copy it there.");
    }
  }

  const filtered = items.filter((item) => visibleStatus(tab, item));
  const shown = plan === "pro" ? filtered : filtered.slice(0, 10);

  return (
    <div className="stack">
      <header className="split-head">
        <p className="eyebrow">Outreach</p>
        <h1>Saved on this device only</h1>
        <p className="lede">Export a backup to move it. Only you can mark a message sent or replied.</p>
      </header>
      <div className="seg" role="tablist" aria-label="Outreach status">
        {TABS.map((item) => {
          const count = items.filter((entry) => visibleStatus(item, entry)).length;
          return (
            <button key={item} type="button" aria-pressed={tab === item} onClick={() => setTab(item)}>
              {item} {count}
            </button>
          );
        })}
      </div>
      {plan !== "pro" && items.length > 10 ? (
        <p className="notice">Free shows the last 10 items. Pro shows the full list on this device.</p>
      ) : null}
      {error ? <p className="error-line">{error}</p> : null}
      {notice ? <p className="notice">{notice}</p> : null}
      {shown.length === 0 ? (
        <p className="notice">
          No messages tracked on this device yet. <Link href="/">Write the first one</Link>
        </p>
      ) : (
        <ul className="archive">
          {shown.map((item) => {
            const open = openId === item.id;
            const intent = INTENT_LABELS[item.intent as Intent] ?? item.intent;
            return (
              <li key={item.id}>
                <button type="button" className="archive-row" onClick={() => setOpenId(open ? null : item.id)}>
                  <span className="row-title">{item.title}</span>
                  <span className="row-meta">
                    <span className="pill">
                      <i />
                      {STATUS_LABELS[item.status]}
                    </span>
                    {isFollowUpDue(item) ? <span className="pill">Follow-up due</span> : null}
                    <span className="meta">{intent}</span>
                    <span className="meta">{CHANNEL_LABELS[item.channel]}</span>
                    {item.sentAt ? <span className="meta">Sent {formatWhen(item.sentAt)}</span> : null}
                    {item.followUpAt ? <span className="meta">Follow-up {item.followUpAt.slice(0, 10)}</span> : null}
                  </span>
                </button>
                {open ? (
                  <div className="stack" style={{ paddingBottom: 16 }}>
                    {item.receiverLabel ? <p className="muted">{item.receiverLabel}</p> : null}
                    <div className="timeline">
                      {item.events.map((event, index) => (
                        <div className="tl-row" key={`${event.kind}-${event.at}-${index}`}>
                          <div className="tl-label">{formatWhen(event.at)}</div>
                          <div className="tl-rail">
                            <div className="tl-node" />
                          </div>
                          <div>
                            <Link className="link-chip" href={`/result/${item.resultId}`}>
                              <span aria-hidden="true">↗</span> {event.kind}
                            </Link>
                          </div>
                        </div>
                      ))}
                    </div>
                    <label className="field">
                      <span>Notes</span>
                      <textarea
                        value={item.notes}
                        onChange={(event) => {
                          const notes = event.target.value.slice(0, 2000);
                          saveOutreachItem({ ...item, notes });
                          reload();
                        }}
                      />
                    </label>
                    <div className="row">
                      {item.status === "drafted" ? (
                        <button
                          type="button"
                          className="btn btn-primary"
                          onClick={() => {
                            const date = new Date();
                            date.setDate(date.getDate() + 3);
                            const followUpAt = getResult(item.resultId)?.mode === "pro" ? localDay(date) : undefined;
                            apply(item, "sent", followUpAt);
                          }}
                        >
                          I sent it
                        </button>
                      ) : null}
                      {item.status === "sent" || item.status === "no_reply" ? (
                        <button type="button" className="btn btn-primary" onClick={() => apply(item, "replied")}>
                          Got a reply
                        </button>
                      ) : null}
                      {item.status === "sent" ? (
                        <button type="button" className="btn btn-ghost" onClick={() => apply(item, "no_reply")}>
                          No reply
                        </button>
                      ) : null}
                      {item.status !== "closed" && item.status !== "drafted" ? (
                        <button type="button" className="btn btn-ghost" onClick={() => apply(item, "closed")}>
                          Close
                        </button>
                      ) : null}
                      {getResult(item.resultId)?.followups.length ? (
                        <button type="button" className="btn btn-ghost" onClick={() => void copyFollowup(item)}>
                          Copy follow-up
                        </button>
                      ) : null}
                    </div>
                  </div>
                ) : null}
              </li>
            );
          })}
        </ul>
      )}
    </div>
  );
}
