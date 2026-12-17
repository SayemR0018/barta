import type { Metadata } from "next";

export const metadata: Metadata = { title: "Privacy" };

export default function PrivacyPage() {
  return (
    <main className="page">
      <div className="wrap stack">
        <p className="eyebrow">Privacy</p>
        <h1>What BARTA keeps, and what it drops.</h1>
        <section className="stack">
          <h2>Nothing is sent for you</h2>
          <p className="lede">
            BARTA has no send button that leaves this site. It copies text, or opens a prefilled mail or WhatsApp link in your own app. You send the message.
          </p>
        </section>
        <section className="stack">
          <h2>No account, no server copy</h2>
          <p className="lede">
            There is no login and no database. Your sender profile, messages, outreach notes and saved contacts live in this browser. Saved on this device only. Export a backup to move it.
          </p>
        </section>
        <section className="stack">
          <h2>Receiver details</h2>
          <p className="lede">
            In Pro, a receiver profile is sent with that one writing request and then dropped. It is not logged. It is saved on this device only if you tick “Save this contact”.
          </p>
        </section>
        <section className="stack">
          <h2>CVs</h2>
          <p className="lede">
            A CV is read in memory to draft a short bio and a few skill tags. The file and the extracted text are discarded immediately. CV is never stored.
          </p>
        </section>
        <section className="stack">
          <h2>You stay in control</h2>
          <p className="lede">
            The writer can clarify and draft. You review the brief, edit the words, and decide whether anything was sent or answered. Only you change those statuses.
          </p>
        </section>
        <section className="stack">
          <h2>The owner’s key</h2>
          <p className="lede">
            The OpenAI key stays on the server. Daily limits, a global cap, a short burst limit and a length cap keep the bill predictable. API responses never include that key.
          </p>
        </section>
      </div>
    </main>
  );
}
