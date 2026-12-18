import type { Metadata } from "next";
import { PricingView } from "@/components/PricingView";

export const metadata: Metadata = { title: "Pricing", description: "Free placeholders, or Pro when you have a real name to write to." };

export default function PricingPage() {
  return (
    <main className="page">
      <div className="wrap">
        <PricingView />
      </div>
    </main>
  );
}
