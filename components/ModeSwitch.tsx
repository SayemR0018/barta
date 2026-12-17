"use client";

import type { Mode } from "@/lib/types";

export function ModeSwitch({ mode, onChange }: { mode: Mode; onChange: (mode: Mode) => void }) {
  return (
    <div className="seg" role="group" aria-label="Mode">
      {(["free", "pro"] as const).map((item) => (
        <button key={item} type="button" aria-pressed={mode === item} onClick={() => onChange(item)}>
          <span className="dot" />
          {item === "free" ? "Free" : "Pro"}
        </button>
      ))}
    </div>
  );
}
