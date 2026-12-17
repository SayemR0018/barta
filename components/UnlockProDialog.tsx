"use client";

import { useEffect, useId, useRef, useState } from "react";
import { ClientError, postJson } from "@/lib/clientApi";
import { saveProKey } from "@/lib/storage";

export function UnlockProDialog({
  open,
  onClose,
  onUnlocked,
}: {
  open: boolean;
  onClose: () => void;
  onUnlocked: () => void;
}) {
  const ref = useRef<HTMLDialogElement>(null);
  const inputId = useId();
  const [key, setKey] = useState("");
  const [error, setError] = useState<string | null>(null);
  const [busy, setBusy] = useState(false);
  const buyUrl = process.env.NEXT_PUBLIC_BUY_URL || "";
  const price = process.env.NEXT_PUBLIC_PRO_PRICE_LABEL || "BDT 499 / month";

  useEffect(() => {
    const dialog = ref.current;
    if (!dialog) return;
    if (open && !dialog.open) dialog.showModal();
    if (!open && dialog.open) dialog.close();
  }, [open]);

  async function unlock() {
    setBusy(true);
    setError(null);
    try {
      const result = await postJson<{ ok: boolean; reason?: string; expiresAt?: string }>("/api/key", { key });
      if (!result.ok) {
        setError(result.reason || "That key is not valid.");
        return;
      }
      saveProKey(key.trim());
      setKey("");
      onUnlocked();
    } catch (caught) {
      setError(caught instanceof ClientError ? caught.message : "That key could not be checked. Try again.");
    } finally {
      setBusy(false);
    }
  }

  return (
    <dialog
      ref={ref}
      className="sheet"
      aria-labelledby="unlock-title"
      onClose={onClose}
    >
      <div className="cta-invert">
        <span className="watermark" aria-hidden="true">
          Pro
        </span>
        <p className="eyebrow">Unlock Pro</p>
        <h2 id="unlock-title">Write to one real person.</h2>
        <p style={{ marginTop: 8 }}>
          {price}. Paste a key from the owner. There is no checkout in the app.
        </p>
        <div className="stack" style={{ marginTop: 16, position: "relative" }}>
          <label className="field" htmlFor={inputId}>
            <span>Pro access key</span>
            <input
              id={inputId}
              value={key}
              autoComplete="off"
              spellCheck={false}
              onChange={(event) => setKey(event.target.value)}
            />
          </label>
          {error ? <p className="error-line">{error}</p> : null}
          <div className="row">
            <button type="button" className="btn btn-brand" onClick={() => void unlock()} disabled={busy || key.trim().length < 10}>
              {busy ? <span className="mint-dot" /> : null}
              Unlock
            </button>
            <button type="button" className="btn btn-ghost" onClick={onClose}>
              Close
            </button>
            {buyUrl ? (
              <a className="btn btn-ghost" href={buyUrl} target="_blank" rel="noreferrer">
                Get a key
              </a>
            ) : null}
          </div>
        </div>
      </div>
    </dialog>
  );
}
