import type { Metadata } from "next";
import { SettingsPanel } from "@/components/SettingsPanel";

export const metadata: Metadata = { title: "Settings", description: "Sender profile, Pro key and a backup that stays on this device." };

export default function SettingsPage() {
  return (
    <main className="page">
      <div className="wrap">
        <SettingsPanel />
      </div>
    </main>
  );
}
