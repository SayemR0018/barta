import type { Metadata } from "next";
import { ResultView } from "@/components/ResultCard";

export const metadata: Metadata = { title: "Message", description: "Edit the draft, then copy it or open it in your own mail or WhatsApp." };

export default async function ResultPage({ params }: { params: Promise<{ id: string }> }) {
  const { id } = await params;
  return (
    <main className="page">
      <div className="wrap">
        <ResultView id={id} />
      </div>
    </main>
  );
}
