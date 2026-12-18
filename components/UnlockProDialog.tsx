"use client";

import Link from "next/link";
import { useId, useState } from "react";
import { Dialog } from "@/components/Dialog";
import { ClientError, postJson } from "@/lib/clientApi";
import { saveProKey } from "@/lib/storage";

type Status = "empty" | "checking" | "valid" | "invalid" | "expired" | "revoked";

const COPY: Record<Status, string> = {
  empty: "Paste a key to continue.",
  checking: "Checking this key.",
  valid: "This key is valid.",
  invalid: "That key is not valid.",
  expired: "That key has expired.",
  revoked: "That key has been revoked.",
};

export function UnlockProDialog({
  open,
  onClose,
  onUnlocked,
}: {
  open: boolean;
  onClose: () => void;
  onUnlocked: () => void;
}) {
  const titleId = useId();
  const inputId = useId();
  const [key, setKey] = useState("");
  const [status, setStatus] = useState<Status>("empty");
  const price = process.env.NEXT_PUBLIC_PRO_PRICE_LABEL || "BDT 499 / month";

  async function unlock() {
    const token = key.trim();
    if (token.length < 10) {
      setStatus("empty");
      return;
    }
    setStatus("checking");
    try {
      const result = await postJson<{ ok: boolean; reason?: string }>("/api/key", { key: token });
      if (!result.ok) {
        const reason = result.reason ?? "";
        if (reason.toLowerCase().includes("expired")) setStatus("expired");
        else if (reason.toLowerCase().includes("revoked")) setStatus("revoked");
        else setStatus("invalid");
        return;
      }
      setStatus("valid");
      saveProKey(token);
      setKey("");
      onUnlocked();
    } catch (caught) {
      setStatus("invalid");
      if (!(caught instanceof ClientError)) setStatus("invalid");
    }
  }

  return (
    <Dialog open={open} titleId={titleId} onClose={onClose}>
      <div className="cta-invert">
        <span className="watermark" aria-hidden="true" />
        <p className="eyebrow">Unlock Pro</p>
        <h2 id={titleId}>Write to one real person.</h2>
        <p style={{ marginTop: 8 }}>{price}. Pay on the checkout page, or paste a key you already have.</p>
        <div className="stack" style={{ marginTop: 16, position: "relative" }}>
          <label className="field" htmlFor={inputId}>
            <span>Pro access key</span>
            <input
              id={inputId}
              value={key}
              autoComplete="off"
              spellCheck={false}
              onChange={(event) => {
                setKey(event.target.value);
                setStatus(event.target.value.trim() ? "empty" : "empty");
              }}
            />
          </label>
          <p className={status === "invalid" || status === "expired" || status === "revoked" ? "error-line" : "muted"} role="status">
            {!key.trim() ? COPY.empty : status === "empty" ? "\u00a0" : COPY[status]}
          </p>
          <div className="row">
            <button type="button" className="btn btn-brand" onClick={() => void unlock()} disabled={status === "checking"}>
              {status === "checking" ? <span className="mint-dot" /> : null}
              Unlock
            </button>
            <button type="button" className="btn btn-ghost" onClick={onClose}>
              Close
            </button>
            <Link className="btn btn-ghost" href="/checkout" onClick={onClose}>
              Checkout
            </Link>
          </div>
        </div>
      </div>
    </Dialog>
  );
}
