import type { Metadata } from "next";
import { PricingView } from "@/components/PricingView";

export const metadata: Metadata = { title: "Pricing" };

export default function PricingPage() {
  return (
    <main className="page">
      <div className="wrap">
        <PricingView />
      </div>
    </main>
  );
}
