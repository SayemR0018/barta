"use client";

import type { Path } from "@/lib/types";

export function PathSwitch({ path, onChange }: { path: Path; onChange: (path: Path) => void }) {
  return (
    <div className="seg offer" role="group" aria-label="Path">
      <button type="button" aria-pressed={path === "ask"} onClick={() => onChange("ask")}>
        <span className="dot" />
        I’m asking for something
      </button>
      <button type="button" aria-pressed={path === "offer"} onClick={() => onChange("offer")}>
        <span className="dot" />
        I’m offering something
      </button>
    </div>
  );
}
