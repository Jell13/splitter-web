"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import { IconCheck, IconCopy } from "@tabler/icons-react";
import { toast } from "sonner";
import { usePhotoStore } from "@/app/stores/photo-upload";
import { computeItemShares, copyToClipboard, formatMoney } from "@/app/lib/split";
import { toneFor } from "@/app/lib/person-tone";
import Zigzag from "@/app/components/Zigzag";
import ZelleToggle from "@/app/components/ZelleToggle";
import { useUserStore } from "@/app/stores/user-store";
import { formatZelle } from "@/app/lib/zelle";

export default function PhotoSummaryPage() {
  const router = useRouter();

  const description = usePhotoStore((state) => state.description);
  const tax = usePhotoStore((state) => state.tax);
  const tip = usePhotoStore((state) => state.tip);
  const items = usePhotoStore((state) => state.items);
  const participants = usePhotoStore((state) => state.participants);
  const hasHydrated = usePhotoStore((state) => state.hasHydrated);
  const reset = usePhotoStore((state) => state.reset);

  const [justCopied, setJustCopied] = useState(false);
  const zelle = useUserStore((state) => state.zelle);
  const [includeZelle, setIncludeZelle] = useState(true);

  if (!hasHydrated) return null;

  const total = items.reduce((s, i) => s + i.price, 0) + tax + tip;
  const { shares } = computeItemShares(items, participants, tax, tip);
  // You first, then everyone else.
  const ordered = [...shares].sort(
    (a, b) => Number(!!b.isSelf) - Number(!!a.isSelf),
  );

  const itemsFor = (localId: string) =>
    items
      .filter((item) => item.assignedUserIds.includes(localId))
      .map((item) =>
        item.assignedUserIds.length > 1
          ? `${item.name} (1/${item.assignedUserIds.length})`
          : item.name,
      );

  function buildShareText() {
    const lines = [
      description
        ? `${description} — Total: ${formatMoney(total)}`
        : `Total: ${formatMoney(total)}`,
      "",
      // Just names and amounts — easy to read in a group chat.
      ...ordered.map(
        (p) =>
          `${p.isSelf ? `${p.name} (you)` : p.name}: ${formatMoney(p.amount)}`,
      ),
    ];
    // Optional pay-me line, using your saved Zelle
    const me = ordered.find((p) => p.isSelf);
    if (zelle && includeZelle) {
      lines.push(
        "",
        `Zelle${me ? ` ${me.name}` : ""}: ${formatZelle(zelle)}`,
      );
    }
    return lines.join("\n");
  }

  async function handleCopy() {
    try {
      await copyToClipboard(buildShareText());
      setJustCopied(true);
      setTimeout(() => setJustCopied(false), 2000);
    } catch {
      toast.error("Couldn't copy — try again");
    }
  }

  const handleDone = () => {
    reset();
    router.push("/");
  };

  return (
    <div className="flex h-full flex-col bg-background">
      <div className="min-h-0 flex-1 overflow-y-auto px-5 pt-2">
        {/* The total, on a dark receipt */}
        <div>
          <div className="rounded-t-[26px] bg-ink px-5 pb-5 pt-5 text-ink-foreground">
            <div className="flex items-center justify-between">
              <span className="text-sm text-ink-muted">
                {description || "Split complete"}
              </span>
              <span className="flex items-center gap-1 rounded-full bg-success-soft px-2.5 py-1 text-xs font-semibold text-success-foreground">
                <IconCheck size={13} stroke={2.5} />
                All split
              </span>
            </div>
            <p className="tabular-amount mt-2 font-display text-[48px] font-extrabold leading-[52px] tracking-tight">
              {formatMoney(total)}
            </p>
            <p className="mt-1 text-sm text-ink-muted">
              Split {ordered.length} ways · tax + tip by what they had
            </p>
          </div>
          <Zigzag className="text-ink" />
        </div>

        <ul className="mt-4 flex flex-col gap-2 pb-4">
          {ordered.map((person) => {
            const tone = toneFor(participants, person.localId);
            return (
              <li
                key={person.localId}
                className="flex items-center gap-3 rounded-card py-2.5 pl-2.5 pr-4"
                style={{ backgroundColor: tone.bg, color: tone.fg }}
              >
                <span className="flex h-11 w-11 shrink-0 items-center justify-center rounded-full bg-card text-sm font-semibold">
                  {person.initials}
                </span>
                <span className="min-w-0 flex-1">
                  <span className="block truncate text-base font-semibold">
                    {person.isSelf ? `${person.name} (you)` : person.name}
                  </span>
                  <span className="block truncate text-sm opacity-80">
                    {itemsFor(person.localId).join(", ") || "Nothing"}
                  </span>
                </span>
                <span className="tabular-amount shrink-0 font-display text-xl font-extrabold">
                  {formatMoney(person.amount)}
                </span>
              </li>
            );
          })}
        </ul>
      </div>

      <div className="shrink-0 rounded-t-[28px] bg-card px-5 pb-8 pt-5 shadow-[0_-6px_24px_rgba(28,32,38,0.08)]">
        {zelle && (
          <ZelleToggle
            zelle={zelle}
            checked={includeZelle}
            onChange={setIncludeZelle}
          />
        )}
        <div className="flex gap-2.5">
          <button
            onClick={handleCopy}
            className="flex flex-1 items-center justify-center gap-2 rounded-control border-[1.5px] border-foreground py-4 text-base font-semibold text-foreground transition hover:bg-muted active:scale-[0.99]"
          >
            {justCopied ? (
              <>
                <IconCheck size={18} stroke={2.25} className="text-success" />
                Copied
              </>
            ) : (
              <>
                <IconCopy size={18} stroke={1.75} />
                Copy
              </>
            )}
          </button>
          <button
            onClick={handleDone}
            className="flex-1 rounded-control bg-primary py-4 text-base font-semibold text-primary-foreground transition hover:brightness-110 active:scale-[0.99]"
          >
            Done
          </button>
        </div>
      </div>
    </div>
  );
}
