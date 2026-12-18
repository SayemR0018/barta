import { Composer } from "@/components/Composer";
import { FlowDemo } from "@/components/FlowDemo";
import { TrustStrip } from "@/components/TrustStrip";

export default async function Home({
  searchParams,
}: {
  searchParams: Promise<{ prompt?: string }>;
}) {
  const params = await searchParams;
  const prompt = typeof params.prompt === "string" ? params.prompt.slice(0, 600) : "";
  return (
    <main>
      <section className="hero">
        <div className="wrap">
          <p className="eyebrow">BartaFlow · বার্তা</p>
          <h1>One sentence. The message to send.</h1>
          <p className="lede">
            Tell BartaFlow who you want to reach, and why. If the sentence is thin, it asks one specific question at a time, then shows the brief. You edit every word and send it yourself.
          </p>
          <Composer initialPrompt={prompt} />
        </div>
      </section>
      <TrustStrip />
      <section className="section">
        <div className="wrap">
          <header className="split-head">
            <p className="eyebrow">How a message is made</p>
            <h2>Four quiet steps. Then it stops.</h2>
            <p className="lede">
              A thin sentence gets one question at a time. Each answer is a fact the draft is allowed to use. Then you correct the brief. BartaFlow never sends.
            </p>
          </header>
          <FlowDemo />
        </div>
      </section>
      <section className="section">
        <div className="wrap">
          <header className="split-head">
            <p className="eyebrow">What stays with you</p>
            <h2>The draft lives in this browser.</h2>
            <p className="lede">
              Free writes with placeholders. Pro, with a key you paste, can use a receiver profile for that one draft and then drop it.
            </p>
          </header>
          <div className="hairline metrics">
            <article className="metric">
              <p className="meta">Free</p>
              <h3>Placeholders</h3>
              <p className="muted">One message, a fill list, and five generations a day. No receiver profile.</p>
            </article>
            <article className="metric">
              <p className="meta">Pro</p>
              <h3>A real name</h3>
              <p className="muted">Three variants, subjects, follow-ups, and a short note on why the draft works.</p>
            </article>
            <article className="metric">
              <p className="meta">After you send</p>
              <h3>Your tracker</h3>
              <p className="muted">Mark sent or replied yourself. Impact counts only what this device recorded.</p>
            </article>
          </div>
        </div>
      </section>
    </main>
  );
}
