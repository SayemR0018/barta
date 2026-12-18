import type { Metadata } from "next";
import { CheckoutView } from "@/components/CheckoutView";

export const metadata: Metadata = { title: "Checkout", description: "Pay for BartaFlow Pro. The key is saved in this browser." };

export default async function CheckoutPage({
  searchParams,
}: {
  searchParams: Promise<{ session_id?: string; cancelled?: string }>;
}) {
  const params = await searchParams;
  const sessionId = typeof params.session_id === "string" ? params.session_id.slice(0, 255) : "";
  const cancelled = params.cancelled === "1";
  return (
    <main className="page">
      <div className="wrap stack">
        <header className="split-head">
          <p className="eyebrow">Checkout</p>
          <h1>Pro, paid through Stripe.</h1>
          <p className="lede">
            One payment issues a Pro key for this browser. You still edit every word, and nothing is sent for you.
          </p>
        </header>
        <CheckoutView sessionId={sessionId} cancelled={cancelled} />
      </div>
    </main>
  );
}
