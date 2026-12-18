"use client";

import { useState } from "react";
import { useUserStore } from "../stores/user-store";
import { formatZelle, isValidZelle, normalizeZelle } from "../lib/zelle";

// Edit your name and (optional) Zelle. Both stay in this browser.
// Render it only while open, so each opening starts from the saved values.
export default function AboutYouDialog({ onClose }: { onClose: () => void }) {
  const name = useUserStore((state) => state.name);
  const zelle = useUserStore((state) => state.zelle);
  const setName = useUserStore((state) => state.setName);
  const setZelle = useUserStore((state) => state.setZelle);

  const [draftName, setDraftName] = useState(name ?? "");
  const [draftZelle, setDraftZelle] = useState(zelle ? formatZelle(zelle) : "");
  const [zelleError, setZelleError] = useState<string | null>(null);

  const canSave = draftName.trim() !== "";

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    const trimmedName = draftName.trim();
    if (!trimmedName) return;

    // Zelle is optional: leaving it empty clears it
    const cleaned = normalizeZelle(draftZelle);
    if (cleaned && !isValidZelle(cleaned)) {
      setZelleError("Enter a 10-digit phone number or an email");
      return;
    }

    setName(trimmedName);
    setZelle(cleaned || null);
    onClose();
  };

  return (
    <div
      onClick={onClose}
      className="fixed inset-0 z-50 flex items-center justify-center bg-foreground/45 px-6"
    >
      <form
        onSubmit={handleSubmit}
        onClick={(e) => e.stopPropagation()}
        className="w-full max-w-sm rounded-[28px] bg-card p-7"
      >
        <h2 className="text-2xl text-foreground">About you</h2>
        <p className="mt-1 text-sm text-muted-foreground">
          Used in your splits. It stays in this browser.
        </p>

        <label
          htmlFor="about-name"
          className="mb-1.5 mt-5 block text-xs font-semibold uppercase tracking-[0.08em] text-muted-foreground"
        >
          Name
        </label>
        <input
          id="about-name"
          value={draftName}
          onChange={(e) => setDraftName(e.target.value)}
          placeholder="Your name"
          autoFocus
          autoComplete="given-name"
          maxLength={30}
          className="w-full rounded-control border-[1.5px] border-input bg-background px-4 py-3.5 text-base text-foreground outline-none transition placeholder:text-muted-foreground focus:border-primary"
        />

        <label
          htmlFor="about-zelle"
          className="mb-1.5 mt-4 block text-xs font-semibold uppercase tracking-[0.08em] text-muted-foreground"
        >
          Zelle (optional)
        </label>
        <input
          id="about-zelle"
          value={draftZelle}
          onChange={(e) => {
            setDraftZelle(e.target.value);
            setZelleError(null);
          }}
          placeholder="Phone number or email"
          autoComplete="off"
          inputMode="email"
          aria-invalid={zelleError ? true : undefined}
          aria-describedby={zelleError ? "about-zelle-error" : undefined}
          className={`w-full rounded-control border-[1.5px] bg-background px-4 py-3.5 text-base text-foreground outline-none transition placeholder:text-muted-foreground focus:border-primary ${
            zelleError ? "border-destructive" : "border-input"
          }`}
        />
        {zelleError && (
          <p
            id="about-zelle-error"
            role="alert"
            className="mt-2 text-sm text-destructive"
          >
            {zelleError}
          </p>
        )}

        <div className="mt-6 flex gap-2">
          <button
            type="button"
            onClick={onClose}
            className="flex-1 rounded-control bg-muted py-3.5 text-base font-semibold text-foreground transition hover:brightness-95"
          >
            Cancel
          </button>
          <button
            type="submit"
            disabled={!canSave}
            className="flex-1 rounded-control bg-primary py-3.5 text-base font-semibold text-primary-foreground transition hover:brightness-110 disabled:bg-muted disabled:text-muted-foreground"
          >
            Save
          </button>
        </div>
      </form>
    </div>
  );
}
