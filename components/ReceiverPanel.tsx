"use client";

import { useId, useState } from "react";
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
  const [open, setOpen] = useState(true);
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
        <span className="watermark" aria-hidden="true" />
        <div className="lock-note">
          <LockIcon />
          <p className="row-title">Write to a real person.</p>
        </div>
        <ul>
          <li>Their name, role and company, used for one draft</li>
          <li>Three variants, subjects and two follow-ups</li>
          <li>A short note on why the draft works</li>
        </ul>
        <button type="button" className="btn btn-brand" style={{ marginTop: 16, position: "relative" }} onClick={onUnlock}>
          Unlock Pro
        </button>
      </section>
    );
  }

  return (
    <section className="card" aria-label="Receiver profile">
      <button type="button" className="collapse-toggle" aria-expanded={open} onClick={() => setOpen((value) => !value)}>
        <span>
          <span className="eyebrow">Receiver</span>
          <span className="row-title">Who is this for?</span>
        </span>
        <span className="faint">{open ? "Hide" : "Show"}</span>
      </button>
      <div className={open ? "collapse open" : "collapse"}>
        <div className="collapse-inner">
          <div style={{ paddingTop: 14 }}>{fields}</div>
        </div>
      </div>
    </section>
  );
}
