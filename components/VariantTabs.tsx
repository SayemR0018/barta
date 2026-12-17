"use client";

import type { Variant } from "@/lib/types";

const LABELS: Record<Variant["variant"], string> = {
  single: "Message",
  short: "Short",
  standard: "Standard",
  bold: "Bold",
};

export function VariantTabs({
  variants,
  active,
  onChange,
}: {
  variants: Variant[];
  active: Variant["variant"];
  onChange: (variant: Variant["variant"]) => void;
}) {
  if (variants.length < 2) return null;
  return (
    <div className="seg" role="tablist" aria-label="Variants">
      {variants.map((variant) => (
        <button
          key={variant.variant}
          type="button"
          role="tab"
          aria-selected={active === variant.variant}
          onClick={() => onChange(variant.variant)}
        >
          <span className="dot" />
          {LABELS[variant.variant]}
        </button>
      ))}
    </div>
  );
}
