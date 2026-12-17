import type { Metadata } from "next";
import { ImpactMetrics } from "@/components/ImpactMetrics";

export const metadata: Metadata = { title: "Impact" };

export default function ImpactPage() {
  return (
    <main className="page">
      <div className="wrap">
        <ImpactMetrics />
      </div>
    </main>
  );
}
