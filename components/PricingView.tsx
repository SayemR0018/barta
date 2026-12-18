"use client";

import Link from "next/link";
import { Fragment, useEffect, useState } from "react";
import { UnlockProDialog } from "@/components/UnlockProDialog";
import { getJson } from "@/lib/clientApi";
import type { Usage } from "@/lib/types";

const ROWS: [string, string, string][] = [
  ["Receiver profile", "Locked. Placeholders instead of a guessed name", "Name, role, company, bio, URL, a recent post, a shared interest"],
  ["What the writer knows", "Your sentence, your answers, your sender profile", "All of that, plus the receiver profile"],
  ["Clarifying questions", "1 to 2, about your goal and what you bring", "1 to 3, and they can ask about the receiver"],
  ["Message", "One draft with [placeholders] and a fill list", "A ready-to-send message with real names and 1 to 2 hooks"],
  ["Variants", "1", "3: Short, Standard, Bold"],
  ["Subject lines", "1", "5"],
  ["Follow-ups", "None", "Day 3 and Day 7"],
  ["Why this works", "No", "Yes, 2 to 3 lines naming the hook"],
  ["Edit", "Regenerate the whole message", "Regenerate the whole message or one paragraph. Tone: Warm, Neutral, Formal"],
  ["Daily generations", "5 per day", "100 per day per key"],
  ["Outreach tracker", "Last 10 items on this device", "Unlimited on this device, with follow-up due badges"],
  ["Saved receivers", "No", "Yes, off by default"],
];

export function PricingView() {
  const [usage, setUsage] = useState<Usage | null>(null);
  const [unlock, setUnlock] = useState(false);
  const price = process.env.NEXT_PUBLIC_PRO_PRICE_LABEL || "BDT 499 / month";

  useEffect(() => {
    getJson<Usage>("/api/usage").then(setUsage).catch(() => setUsage(null));
  }, []);

  const plan = usage?.plan ?? "free";

  return (
    <div className="stack">
      <header className="split-head">
        <p className="eyebrow">Pricing</p>
        <h1>Free to try. Pro when you have a name.</h1>
        <p className="lede">
          {price}. Pay with Stripe and a Pro key is saved on this device. There is still no account.
        </p>
      </header>
      <div className="hairline compare">
        <div className="head"> </div>
        <div className="head">
          Free {plan === "free" ? <span className="pill"><i /> Current</span> : null}
        </div>
        <div className="head">
          Pro {plan === "pro" ? <span className="pill"><i /> Current</span> : null}
        </div>
        {ROWS.map(([feature, free, pro]) => (
          <Fragment key={feature}>
            <div>{feature}</div>
            <div>{free}</div>
            <div>{pro}</div>
          </Fragment>
        ))}
      </div>
      <div className="cta-invert">
        <span className="watermark" aria-hidden="true">
          Pro
        </span>
        <h2>Get Pro</h2>
        <p>{price}. Checkout opens on Stripe. When it succeeds, the key is saved in this browser.</p>
        <div className="row" style={{ marginTop: 16, position: "relative" }}>
          <Link className="btn btn-brand" href="/checkout">
            Continue to checkout <span className="arrow">→</span>
          </Link>
          <button type="button" className="btn btn-ghost" onClick={() => setUnlock(true)}>
            Enter a key
          </button>
        </div>
      </div>
      <UnlockProDialog
        open={unlock}
        onClose={() => setUnlock(false)}
        onUnlocked={() => {
          setUnlock(false);
          getJson<Usage>("/api/usage").then(setUsage).catch(() => setUsage(null));
        }}
      />
    </div>
  );
}
