import type { Metadata } from "next";
import { ResultView } from "@/components/ResultCard";

export const metadata: Metadata = { title: "Message" };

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
