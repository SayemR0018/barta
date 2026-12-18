import type { Metadata } from "next";
import { LibraryView } from "@/components/LibraryView";

export const metadata: Metadata = { title: "Library", description: "Drafts saved in this browser, ready to open or reuse." };

export default function LibraryPage() {
  return (
    <main className="page">
      <div className="wrap">
        <LibraryView />
      </div>
    </main>
  );
}
