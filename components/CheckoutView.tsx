"use client";

import Link from "next/link";
import { useEffect, useState } from "react";
import { ClientError, getJson, postJson } from "@/lib/clientApi";
import { saveProKey } from "@/lib/storage";

const INCLUDED = [
  "A receiver profile, used for that one draft and then dropped",
  "Three variants: Short, Standard, and Bold",
  "Five email subjects, plus day-3 and day-7 follow-ups",
  "100 generations a day on this key",
];

export function CheckoutView({ sessionId, cancelled }: { sessionId: string; cancelled: boolean }) {
  const price = process.env.NEXT_PUBLIC_PRO_PRICE_LABEL || "BDT 499 / month";
  const [configured, setConfigured] = useState<boolean | null>(null);
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [key, setKey] = useState<string | null>(null);
  const [expiresAt, setExpiresAt] = useState<string | null>(null);
  const [copied, setCopied] = useState(false);

  useEffect(() => {
    if (!sessionId) {
      getJson<{ configured: boolean }>("/api/checkout")
        .then((result) => setConfigured(result.configured))
        .catch(() => setConfigured(false));
      return;
    }
    setBusy(true);
    getJson<{ key: string; expiresAt: string }>(`/api/checkout?session_id=${encodeURIComponent(sessionId)}`)
      .then((result) => {
        saveProKey(result.key);
        setKey(result.key);
        setExpiresAt(result.expiresAt);
        setConfigured(true);
      })
      .catch((caught) => {
        setError(caught instanceof ClientError ? caught.message : "The Pro key could not be prepared.");
        setConfigured(true);
      })
      .finally(() => setBusy(false));
  }, [sessionId]);

  async function pay() {
    setBusy(true);
    setError(null);
    try {
      const result = await postJson<{ url: string }>("/api/checkout", {});
      window.location.assign(result.url);
    } catch (caught) {
      setError(caught instanceof ClientError ? caught.message : "Checkout could not be started. Try again.");
      setBusy(false);
    }
  }

  async function copyKey() {
    if (!key) return;
    try {
      await navigator.clipboard.writeText(key);
      setCopied(true);
    } catch {
      setCopied(false);
    }
  }

  if (key) {
    return (
      <section className="card card-feature stack">
        <p className="eyebrow">Paid</p>
        <h2>Pro is on this device.</h2>
        <p className="lede">
          The key is saved in this browser. Keep a copy. It works until {expiresAt ? expiresAt.slice(0, 10) : "it expires"}.
        </p>
        <label className="field">
          <span>Pro access key</span>
          <textarea className="message" readOnly value={key} />
        </label>
        <div className="row">
          <button type="button" className="btn btn-primary" onClick={() => void copyKey()}>
            {copied ? "Copied" : "Copy key"}
          </button>
          <Link className="btn btn-ghost" href="/">
            Write a message
          </Link>
        </div>
      </section>
    );
  }

  return (
    <div className="stack">
      {cancelled ? <p className="notice">Checkout was cancelled. Nothing was charged.</p> : null}
      {busy && sessionId ? <p className="notice">Confirming the payment.</p> : null}
      {busy && !sessionId ? <p className="notice">Redirecting to Stripe.</p> : null}
      {configured === null && !sessionId ? <p className="notice">Checking whether Stripe is connected.</p> : null}
      {configured === false ? <p className="notice">Stripe is not connected on this server yet. You can still paste a key from Pricing if you already have one.</p> : null}
      {error ? <p className="error-line">{error}</p> : null}
      <div className="checkout-grid">
        <section className="card stack">
          <p className="meta">Order</p>
          <h2>BartaFlow Pro</h2>
          <p className="lede">{price}</p>
          <ul>
            {INCLUDED.map((item) => (
              <li key={item}>{item}</li>
            ))}
          </ul>
          <p className="faint">There is no account. The key lives in this browser, and you can export it from Settings.</p>
        </section>
        <section className="cta-invert">
          <span className="watermark" aria-hidden="true" />
          <p className="eyebrow">Stripe</p>
          <h2>Pay, then write to a real person.</h2>
          <p>Card details are entered on Stripe. BartaFlow never sees the card number.</p>
          <div className="row" style={{ marginTop: 16, position: "relative" }}>
            <button type="button" className="btn btn-brand" onClick={() => void pay()} disabled={busy || configured === false}>
              {busy ? <span className="mint-dot" /> : null}
              Continue to Stripe <span className="arrow">→</span>
            </button>
            <Link className="btn btn-ghost" href="/pricing">
              Back
            </Link>
          </div>
          {configured === false ? (
            <p style={{ marginTop: 16, position: "relative" }}>The pay button stays off until Stripe is connected.</p>
          ) : null}
        </section>
      </div>
    </div>
  );
}
