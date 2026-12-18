"use client";

import { useEffect, useId, useState } from "react";
import { ClientError, postForm, postJson } from "@/lib/clientApi";
import { limitCopy } from "@/lib/format";
import { ROLES } from "@/lib/labels";
import { getSender, saveSender } from "@/lib/storage";
import type { SenderProfile, Usage } from "@/lib/types";

const EMPTY: SenderProfile = {
  name: "",
  role: "",
  organisation: "",
  links: ["", ""],
  about: "",
  skills: [],
};

export function AboutYouCard({
  onDone,
  onSkip,
  usage,
}: {
  onDone: () => void;
  onSkip?: () => void;
  usage: Usage | null;
}) {
  const aboutId = useId();
  const [profile, setProfile] = useState<SenderProfile>(EMPTY);
  const [paste, setPaste] = useState("");
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [drafted, setDrafted] = useState(false);

  useEffect(() => {
    const saved = getSender();
    if (saved) setProfile({ ...saved, links: [saved.links[0] ?? "", saved.links[1] ?? ""] });
  }, []);

  async function draft(source: { text?: string; file?: File }) {
    if (usage && usage.remaining <= 0) {
      setError(limitCopy("Daily limit reached.", usage.resetsAt, usage.plan));
      return;
    }
    setBusy(true);
    setError(null);
    try {
      const result = source.file
        ? await postForm<{ about: string; skills: string[] }>("/api/cv", (() => {
            const form = new FormData();
            form.set("file", source.file);
            return form;
          })())
        : await postJson<{ about: string; skills: string[] }>("/api/cv", { text: source.text });
      setProfile((current) => ({ ...current, about: result.about, skills: result.skills }));
      setDrafted(true);
    } catch (caught) {
      if (caught instanceof ClientError) {
        setError(limitCopy(caught.message, caught.resetsAt, usage?.plan ?? "free"));
      } else {
        setError("The bio could not be drafted. Try again.");
      }
    } finally {
      setBusy(false);
    }
  }

  function save() {
    saveSender({
      ...profile,
      links: profile.links.map((link) => link.trim()).filter(Boolean),
      skills: profile.skills.map((skill) => skill.trim()).filter(Boolean).slice(0, 8),
    });
    onDone();
  }

  return (
    <section className="card" aria-label="About you">
      <p className="eyebrow">About you</p>
      <p className="row-title">Optional, and only on this device</p>
      <p className="muted">A CV is read once to draft a bio and skill tags. The file and its text are discarded. CV is never stored.</p>
      <div className="stack" style={{ marginTop: 14 }}>
        <label className="field">
          <span>Name</span>
          <input value={profile.name} onChange={(event) => setProfile({ ...profile, name: event.target.value })} />
        </label>
        <label className="field">
          <span>Role</span>
          <select value={profile.role} onChange={(event) => setProfile({ ...profile, role: event.target.value })}>
            <option value="">Choose</option>
            {ROLES.map((role) => (
              <option key={role} value={role}>
                {role}
              </option>
            ))}
          </select>
        </label>
        <label className="field">
          <span>Organisation</span>
          <input
            value={profile.organisation}
            onChange={(event) => setProfile({ ...profile, organisation: event.target.value })}
          />
        </label>
        <label className="field">
          <span>Link</span>
          <input
            value={profile.links[0] ?? ""}
            onChange={(event) => setProfile({ ...profile, links: [event.target.value, profile.links[1] ?? ""] })}
          />
        </label>
        <label className="field">
          <span>Second link</span>
          <input
            value={profile.links[1] ?? ""}
            onChange={(event) => setProfile({ ...profile, links: [profile.links[0] ?? "", event.target.value] })}
          />
        </label>
        <label className="field" htmlFor={aboutId}>
          <span>Paste CV text</span>
          <textarea id={aboutId} value={paste} onChange={(event) => setPaste(event.target.value)} />
        </label>
        <label className="field">
          <span>Or upload a PDF</span>
          <input
            type="file"
            accept="application/pdf,.pdf"
            onChange={(event) => {
              const file = event.target.files?.[0];
              if (file) void draft({ file });
            }}
          />
        </label>
        <div className="row">
          <button type="button" className="btn btn-ghost" disabled={busy || paste.trim().length < 40} onClick={() => void draft({ text: paste })}>
            {busy ? <span className="mint-dot" /> : null}
            Draft a bio
          </button>
        </div>
        <label className="field">
          <span>About me</span>
          <textarea value={profile.about} maxLength={800} onChange={(event) => setProfile({ ...profile, about: event.target.value })} />
        </label>
        <label className="field">
          <span>Skills</span>
          <input
            value={profile.skills.join(", ")}
            onChange={(event) =>
              setProfile({
                ...profile,
                skills: event.target.value.split(",").map((item) => item.trim()).slice(0, 8),
              })
            }
          />
        </label>
        {drafted ? <p className="notice">Review the bio and tags, then save. Nothing from the CV is kept on the server.</p> : null}
        {error ? <p className="error-line">{error}</p> : null}
        <div className="row">
          <button type="button" className="btn btn-primary" onClick={save}>
            Save on this device
          </button>
          {onSkip ? (
            <button type="button" className="btn btn-ghost" onClick={onSkip}>
              Skip
            </button>
          ) : null}
        </div>
      </div>
    </section>
  );
}
