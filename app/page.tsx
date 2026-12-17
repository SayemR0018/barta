import { Composer } from "@/components/Composer";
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
          <p className="eyebrow">BARTA · বার্তা</p>
          <h1>One sentence. The message to send.</h1>
          <p className="lede">
            Tell BARTA who you want to reach, and why. It clarifies, writes, and stops. You edit every word and send it yourself.
          </p>
          <Composer initialPrompt={prompt} />
        </div>
      </section>
      <TrustStrip />
    </main>
  );
}
