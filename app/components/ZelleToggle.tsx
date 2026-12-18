"use client";

import { formatZelle } from "../lib/zelle";

// "Add my Zelle" switch shown on the summary pages when a Zelle is saved.
export default function ZelleToggle({
  zelle,
  checked,
  onChange,
}: {
  zelle: string;
  checked: boolean;
  onChange: (checked: boolean) => void;
}) {
  return (
    <div className="flex items-center gap-3 pb-4">
      <div className="min-w-0 flex-1">
        <p id="zelle-toggle-label" className="text-base font-semibold text-foreground">
          Add my Zelle
        </p>
        <p className="truncate text-sm text-muted-foreground">
          {formatZelle(zelle)}
        </p>
      </div>
      <button
        type="button"
        role="switch"
        aria-checked={checked}
        aria-labelledby="zelle-toggle-label"
        onClick={() => onChange(!checked)}
        className={`relative h-8 w-14 shrink-0 rounded-full transition ${
          checked ? "bg-primary" : "bg-input"
        }`}
      >
        <span
          aria-hidden="true"
          className={`absolute top-1 h-6 w-6 rounded-full bg-white shadow transition-all ${
            checked ? "left-7" : "left-1"
          }`}
        />
      </button>
    </div>
  );
}
