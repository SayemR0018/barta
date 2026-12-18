import type { Metadata } from "next";
import { OutreachList } from "@/components/OutreachList";

export const metadata: Metadata = { title: "Outreach", description: "Messages you marked sent or replied, kept on this device." };

export default function OutreachPage() {
  return (
    <main className="page">
      <div className="wrap">
        <OutreachList />
      </div>
    </main>
  );
}
