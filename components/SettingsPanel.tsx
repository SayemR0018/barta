"use client";

import { useEffect, useState } from "react";
import { AboutYouCard } from "@/components/AboutYouCard";
import { Dialog } from "@/components/Dialog";
import { UnlockProDialog } from "@/components/UnlockProDialog";
import { getJson } from "@/lib/clientApi";
import { clearAll, exportAll, getProKey, importAll, saveProKey } from "@/lib/storage";
import type { Usage } from "@/lib/types";

export function SettingsPanel() {
  const [usage, setUsage] = useState<Usage | null>(null);
  const [hasKey, setHasKey] = useState(false);
  const [unlock, setUnlock] = useState(false);
  const [confirmClear, setConfirmClear] = useState(false);
  const [message, setMessage] = useState<string | null>(null);
  const [error, setError] = useState<string | null>(null);

  function refresh() {
    setHasKey(Boolean(getProKey()));
    getJson<Usage>("/api/usage").then(setUsage).catch(() => setUsage(null));
  }

  useEffect(() => {
    refresh();
  }, []);

  return (
    <div className="stack">
      <header className="split-head">
        <p className="eyebrow">Settings</p>
        <h1>Your data lives in this browser</h1>
        <p className="lede">CV is never stored. Receiver text is kept only when you tick “Save this contact”.</p>
      </header>
      <section className="group">
        <AboutYouCard usage={usage} onDone={() => setMessage("Sender profile saved on this device.")} />
      </section>
      <section className="group stack">
        <h2>Pro key</h2>
        <p className="muted">{hasKey ? "A key is saved on this device." : "No key is saved on this device."}</p>
        <div className="row">
          <button type="button" className="btn btn-primary" onClick={() => setUnlock(true)}>
            {hasKey ? "Replace key" : "Enter a key"}
          </button>
          {hasKey ? (
            <button
              type="button"
              className="btn btn-ghost"
              onClick={() => {
                saveProKey(null);
                setHasKey(false);
                setMessage("Pro key removed from this device.");
                refresh();
              }}
            >
              Remove key
            </button>
          ) : null}
        </div>
      </section>
      <section className="group stack">
        <h2>Backup</h2>
        <p className="muted">This file can contain the Pro key. Keep it private.</p>
        <div className="row">
          <button type="button" className="btn btn-primary" onClick={() => exportAll()}>
            Export
          </button>
          <label className="btn btn-ghost">
            Import
            <input
              type="file"
              accept="application/json,.json"
              hidden
              onChange={async (event) => {
                const file = event.target.files?.[0];
                if (!file) return;
                try {
                  const summary = importAll(await file.text());
                  setMessage(`Restored ${summary.results} messages and ${summary.outreach} outreach items.`);
                  setError(null);
                  refresh();
                } catch (caught) {
                  setError(caught instanceof Error ? caught.message : "That backup file could not be read.");
                }
              }}
            />
          </label>
        </div>
      </section>
      <section className="group stack">
        <h2>Danger zone</h2>
        <button type="button" className="btn btn-ghost" onClick={() => setConfirmClear(true)}>
          Clear this browser
        </button>
      </section>
      <Dialog open={confirmClear} titleId="clear-title" onClose={() => setConfirmClear(false)}>
        <div className="card stack">
          <h2 id="clear-title">Clear this browser?</h2>
          <p className="muted">Drafts, the sender profile, saved contacts and the Pro key on this device will be removed.</p>
          <div className="row">
            <button
              type="button"
              className="btn btn-primary"
              onClick={() => {
                clearAll();
                setConfirmClear(false);
                setMessage("Everything saved in this browser was cleared.");
                refresh();
              }}
            >
              Clear this browser
            </button>
            <button type="button" className="btn btn-ghost" onClick={() => setConfirmClear(false)}>
              Cancel
            </button>
          </div>
        </div>
      </Dialog>
      {message ? <p className="notice">{message}</p> : null}
      {error ? <p className="error-line">{error}</p> : null}
      <UnlockProDialog
        open={unlock}
        onClose={() => setUnlock(false)}
        onUnlocked={() => {
          setUnlock(false);
          setMessage("Pro is unlocked on this device.");
          refresh();
        }}
      />
    </div>
  );
}
