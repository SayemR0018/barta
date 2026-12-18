"use client";

import Link from "next/link";
import { useEffect, useState } from "react";
import { INTENT_LABELS, INTENTS } from "@/lib/labels";
import { getResults } from "@/lib/storage";
import type { GenResult, Intent } from "@/lib/types";

export function LibraryView() {
  const [results, setResults] = useState<GenResult[] | null>(null);
  const [query, setQuery] = useState("");
  const [intent, setIntent] = useState<Intent | "all">("all");

  useEffect(() => {
    setResults(getResults());
  }, []);

  if (!results) {
    return (
      <p className="row">
        <span className="mint-dot" /> Loading
      </p>
    );
  }

  const filtered = results.filter((item) => {
    const haystack = `${item.rawPrompt} ${item.brief.goal}`.toLowerCase();
    const matchesQuery = haystack.includes(query.trim().toLowerCase());
    const matchesIntent = intent === "all" || item.brief.intent === intent;
    return matchesQuery && matchesIntent;
  });

  return (
    <div className="stack">
      <header className="split-head">
        <p className="eyebrow">Library</p>
        <h1>Messages on this device</h1>
        <p className="lede">Reuse one as the starting sentence for a new draft.</p>
      </header>
      <label className="field">
        <span>Search</span>
        <input value={query} onChange={(event) => setQuery(event.target.value)} />
      </label>
      <div className="chips" aria-label="Intention">
        <button type="button" className="chip" aria-pressed={intent === "all"} onClick={() => setIntent("all")}>
          All
        </button>
        {INTENTS.map((item) => (
          <button key={item} type="button" className="chip" aria-pressed={intent === item} onClick={() => setIntent(item)}>
            {INTENT_LABELS[item]}
          </button>
        ))}
      </div>
      {filtered.length === 0 ? (
        <p className="notice">
          Nothing saved on this device yet. <Link href="/">Write a message</Link>
        </p>
      ) : (
        <ul className="archive">
          {filtered.map((item) => (
            <li key={item.id} className="archive-row">
              <Link className="row-title" href={`/result/${item.id}`}>
                {item.brief.goal}
              </Link>
              <p className="muted">{item.rawPrompt}</p>
              <div className="row-meta">
                <span className="meta">{INTENT_LABELS[item.brief.intent]}</span>
                <Link className="link-chip" href={`/?prompt=${encodeURIComponent(item.rawPrompt)}`}>
                  <span aria-hidden="true">↗</span> Reuse
                </Link>
              </div>
            </li>
          ))}
        </ul>
      )}
    </div>
  );
}
