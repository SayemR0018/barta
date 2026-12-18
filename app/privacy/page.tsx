import type { Metadata } from "next";

export const metadata: Metadata = {
  title: "Privacy",
  description: "Drafts stay in this browser. BartaFlow never sends a message, and there is no account.",
};

const SECTIONS: [string, string][] = [
  [
    "Nothing is sent for you",
    "BartaFlow has no send button that leaves this site. It copies text, or opens a prefilled mail or WhatsApp link in your own app. You send the message.",
  ],
  [
    "No account, no server copy",
    "There is no login and no database. Your sender profile, messages, outreach notes and saved contacts live in this browser. Saved on this device only. Export a backup to move it.",
  ],
  [
    "Receiver details",
    "In Pro, a receiver profile is sent with that one writing request and then dropped. It is not logged. It is saved on this device only if you tick “Save this contact”.",
  ],
  [
    "CVs",
    "A CV is read in memory to draft a short bio and a few skill tags. The file and the extracted text are discarded immediately. CV is never stored.",
  ],
  [
    "You stay in control",
    "The writer can clarify and draft. You review the brief, edit the words, and decide whether anything was sent or answered. Only you change those statuses.",
  ],
  [
    "The owner’s key",
    "The OpenAI key stays on the server. Daily limits, a global cap, a short burst limit and a length cap keep the bill predictable. API responses never include that key.",
  ],
];

export default function PrivacyPage() {
  return (
    <main>
      <section className="section">
        <div className="wrap">
          <header className="split-head">
            <p className="eyebrow">Privacy</p>
            <h1>What BartaFlow keeps, and what it drops.</h1>
            <p className="lede">
              Drafts stay in this browser. The writer never sends a message, and there is no account to hold a copy.
            </p>
          </header>
        </div>
      </section>
      <section className="section">
        <div className="wrap measure stack">
          {SECTIONS.map(([title, body]) => (
            <article key={title} className="group">
              <h2>{title}</h2>
              <p className="lede">{body}</p>
            </article>
          ))}
        </div>
      </section>
    </main>
  );
}
