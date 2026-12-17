"use client";

import { useId } from "react";
import type { ReceiverInput, SavedReceiver } from "@/lib/types";

function LockIcon() {
  return (
    <svg width="16" height="16" viewBox="0 0 16 16" aria-hidden="true">
      <rect x="3" y="7" width="10" height="7" rx="1.5" fill="none" stroke="currentColor" strokeWidth="1.4" />
      <path d="M5.5 7V5a2.5 2.5 0 0 1 5 0v2" fill="none" stroke="currentColor" strokeWidth="1.4" />
    </svg>
  );
}

export function ReceiverPanel({
  locked,
  value,
  saved,
  onChange,
  onUnlock,
}: {
  locked: boolean;
  value: ReceiverInput;
  saved: SavedReceiver[];
  onChange: (next: ReceiverInput) => void;
  onUnlock: () => void;
}) {
  const base = useId();
  const fields = (
    <div className="stack">
      {!locked && saved.length > 0 ? (
        <label className="field">
          <span>Saved contact</span>
          <select
            value=""
            onChange={(event) => {
              const found = saved.find((item) => item.id === event.target.value);
              if (!found) return;
              onChange({
                ...value,
                name: found.name,
                role: found.role,
                company: found.company,
                profileText: found.profileText,
              });
            }}
          >
            <option value="">Use a saved contact</option>
            {saved.map((item) => (
              <option key={item.id} value={item.id}>
                {[item.name, item.company].filter(Boolean).join(" · ") || "Saved contact"}
              </option>
            ))}
          </select>
        </label>
      ) : null}
      <div className="stack" style={{ display: "grid", gridTemplateColumns: "repeat(auto-fit, minmax(160px, 1fr))", gap: 12 }}>
        {(
          [
            ["name", "Name"],
            ["role", "Role"],
            ["company", "Company"],
          ] as const
        ).map(([key, label]) => (
          <label className="field" key={key} htmlFor={`${base}-${key}`}>
            <span>{label}</span>
            <input
              id={`${base}-${key}`}
              value={value[key]}
              disabled={locked}
              onChange={(event) => onChange({ ...value, [key]: event.target.value })}
            />
          </label>
        ))}
      </div>
      <label className="field" htmlFor={`${base}-profile`}>
        <span>Bio, About text, or company page</span>
        <textarea
          id={`${base}-profile`}
          value={value.profileText}
          disabled={locked}
          onChange={(event) => onChange({ ...value, profileText: event.target.value })}
        />
      </label>
      <label className="field" htmlFor={`${base}-url`}>
        <span>Public URL</span>
        <input
          id={`${base}-url`}
          value={value.url}
          disabled={locked}
          placeholder="https://"
          onChange={(event) => onChange({ ...value, url: event.target.value })}
        />
      </label>
      <label className="field" htmlFor={`${base}-post`}>
        <span>Recent post or news</span>
        <textarea
          id={`${base}-post`}
          value={value.recentPost}
          disabled={locked}
          onChange={(event) => onChange({ ...value, recentPost: event.target.value })}
        />
      </label>
      <label className="field" htmlFor={`${base}-shared`}>
        <span>Shared connection or interest</span>
        <input
          id={`${base}-shared`}
          value={value.shared}
          disabled={locked}
          onChange={(event) => onChange({ ...value, shared: event.target.value })}
        />
      </label>
      {!locked ? (
        <label className="check">
          <input
            type="checkbox"
            checked={value.saveContact}
            onChange={(event) => onChange({ ...value, saveContact: event.target.checked })}
          />
          <span>Save this contact on this device</span>
        </label>
      ) : null}
    </div>
  );

  if (locked) {
    return (
      <section className="cta-invert" aria-label="Receiver profile">
        <span className="watermark" aria-hidden="true">
          Pro
        </span>
        <div className="lock-note">
          <LockIcon />
          <p>These fields add their real name and one or two specific hooks. Free messages use placeholders instead.</p>
        </div>
        <div style={{ marginTop: 16, position: "relative" }}>{fields}</div>
        <button type="button" className="btn btn-brand" style={{ marginTop: 16 }} onClick={onUnlock}>
          Unlock Pro
        </button>
      </section>
    );
  }

  return (
    <section className="card" aria-label="Receiver profile">
      <p className="eyebrow">Receiver</p>
      <h3>Who is this for?</h3>
      <div style={{ marginTop: 14 }}>{fields}</div>
    </section>
  );
}
