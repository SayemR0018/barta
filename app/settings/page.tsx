import type { Metadata } from "next";
import { SettingsPanel } from "@/components/SettingsPanel";

export const metadata: Metadata = { title: "Settings" };

export default function SettingsPage() {
  return (
    <main className="page">
      <div className="wrap">
        <SettingsPanel />
      </div>
    </main>
  );
}
