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
          <p className="lede">One sentence about who you want to reach, and why. You edit the message and send it yourself.</p>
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
    </main>
  );
}
