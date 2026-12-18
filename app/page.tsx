"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import { useUserStore } from "./stores/user-store";
import { useManualStore } from "./stores/manual-bill";
import { usePhotoStore } from "./stores/photo-upload";
import NameEntryPrompt from "./components/NameEntryPrompt";
import { getInitials } from "./lib/split";
import { formatZelle } from "./lib/zelle";
import AboutYouDialog from "./components/AboutYouDialog";
import {
  IconCamera,
  IconInfoCircle,
  IconPencil,
  IconPhoto,
  IconX,
} from "@tabler/icons-react";

type StartOption = "scan" | "photo" | "manual";

const options: {
  key: StartOption;
  icon: typeof IconCamera;
  title: string;
  description: string;
}[] = [
  {
    key: "scan",
    icon: IconCamera,
    title: "Scan receipt",
    description: "Snap the receipt and we'll read the items for you",
  },
  {
    key: "photo",
    icon: IconPhoto,
    title: "Choose photo",
    description: "Already took a picture? Pick it from your library",
  },
  {
    key: "manual",
    icon: IconPencil,
    title: "Enter manually",
    description: "Just the total, tax, and tip — split evenly",
  },
];

function getFormattedDate(date: Date): string {
  return new Intl.DateTimeFormat("en-US", {
    weekday: "long",
    day: "numeric",
    month: "long",
  }).format(date);
}

export default function HomePage() {
  const [aboutOpen, setAboutOpen] = useState(false);
  const [editingYou, setEditingYou] = useState(false);
  const router = useRouter();

  const name = useUserStore((state) => state.name);
  const setName = useUserStore((state) => state.setName);
  const zelle = useUserStore((state) => state.zelle);
  const resetManual = useManualStore((state) => state.reset);
  const resetPhoto = usePhotoStore((state) => state.reset);

  // Every split starts from a clean slate, so an abandoned draft never
  // leaks old numbers or people into a new bill.
  const handleStart = (option: StartOption) => {
    if (option === "manual") {
      resetManual();
      router.push("/add-expenses/manual/bill-details");
    } else {
      resetPhoto();
      router.push(
        `/add-expenses/photo/confirm?source=${option === "scan" ? "camera" : "gallery"}`,
      );
    }
  };

  const [scan, photo, manual] = options;

  return (
    <main className="app-frame flex h-dvh flex-col overflow-hidden px-5 pb-8 pt-6 short:pb-5 short:pt-4 md:h-[calc(100dvh-48px)]">
      {!name && <NameEntryPrompt onSubmit={setName} />}

      <header className="flex items-center justify-between gap-3">
        <div className="flex min-w-0 items-center gap-3">
          <span
            aria-hidden="true"
            className="flex h-11 w-11 shrink-0 items-center justify-center rounded-full bg-[#FFD9BF] text-sm font-semibold text-[#5C2600]"
          >
            {name ? getInitials(name) : "?"}
          </span>
          <div className="min-w-0">
            <p className="truncate text-sm font-semibold text-foreground">
              Hey{name ? ` ${name}` : ""}
            </p>
            <p className="truncate text-sm text-muted-foreground">
              {zelle
                ? `Zelle · ${formatZelle(zelle)}`
                : getFormattedDate(new Date())}
            </p>
          </div>
        </div>
        <div className="flex shrink-0 items-center gap-2">
          <button
            onClick={() => setEditingYou(true)}
            aria-label="Edit your name and Zelle"
            className="h-11 rounded-full border-[1.5px] border-foreground px-4 text-sm font-semibold text-foreground transition hover:bg-card"
          >
            Edit
          </button>
          <button
            aria-label="About"
            onClick={() => setAboutOpen(true)}
            className="flex h-11 w-11 items-center justify-center rounded-full border-[1.5px] border-foreground text-foreground transition hover:bg-card"
          >
            <IconInfoCircle size={20} stroke={1.75} />
          </button>
        </div>
      </header>

      {editingYou && <AboutYouDialog onClose={() => setEditingYou(false)} />}

      <h1 className="mt-8 shrink-0 text-[44px] leading-[46px] short:mt-5 short:text-[36px] short:leading-[38px] tiny:text-[32px] tiny:leading-[34px]">
        Who owes
        <br />
        what?
      </h1>
      <p className="mt-2 shrink-0 text-base text-muted-foreground short:text-sm">
        No account needed. Snap the receipt, we do the math.
      </p>

      {/* Main action: scan */}
      <button
        aria-label={scan.title}
        onClick={() => handleStart(scan.key)}
        className="relative mt-7 flex min-h-[150px] max-h-60 flex-1 flex-col justify-between short:mt-5 short:min-h-[130px] short:p-5 overflow-hidden rounded-[28px] bg-primary p-6 text-left text-primary-foreground transition hover:brightness-105 active:scale-[0.99]"
      >
        <span className="flex h-13 w-13 items-center justify-center rounded-2xl bg-card text-primary">
          <scan.icon size={26} stroke={2} />
        </span>
        <span>
          <span className="block font-display text-[28px] font-extrabold leading-8">
            {scan.title}
          </span>
          <span className="mt-1 block max-w-[70%] text-sm text-[#E3EAFF]">
            {scan.description}
          </span>
        </span>
        {/* Decorative mini receipt */}
        <span
          aria-hidden="true"
          className="absolute -right-2 top-5 flex h-40 w-28 rotate-[8deg] flex-col gap-2.5 rounded-md bg-white/15 px-4 pt-5"
        >
          <span className="h-1.5 w-14 rounded-full bg-white/50" />
          <span className="mt-2 h-1.5 w-20 rounded-full bg-white/35" />
          <span className="h-1.5 w-16 rounded-full bg-white/35" />
          <span className="h-1.5 w-[4.5rem] rounded-full bg-white/35" />
          <span className="mt-3 h-2 w-20 rounded-full bg-white/55" />
        </span>
      </button>

      {/* Other ways to start */}
      <div className="mt-3 grid shrink-0 grid-cols-2 gap-3">
        {[
          { option: photo, bg: "bg-[#FFD9BF]", fg: "text-[#5C2600]" },
          { option: manual, bg: "bg-[#CDEFDD]", fg: "text-[#134A31]" },
        ].map(({ option, bg, fg }) => (
          <button
            key={option.key}
            aria-label={option.title}
            onClick={() => handleStart(option.key)}
            className={`flex h-36 flex-col justify-between rounded-3xl p-4 short:h-28 text-left transition hover:brightness-[1.03] active:scale-[0.98] ${bg} ${fg}`}
          >
            <option.icon size={26} stroke={2} />
            <span>
              <span className="block font-display text-xl font-extrabold leading-6">
                {option.title}
              </span>
              <span className="mt-1 block text-xs leading-4 opacity-80 short:hidden">
                {option.description}
              </span>
            </span>
          </button>
        ))}
      </div>

      {/* How it works */}
      <p className="mt-8 shrink-0 text-xs font-semibold uppercase tracking-[0.08em] text-muted-foreground short:mt-5 tiny:hidden">
        How it works
      </p>
      <ol className="mt-3 grid shrink-0 grid-cols-3 gap-2 short:mt-2 tiny:hidden">
        {[
          { n: "01", text: "Snap the receipt", color: "text-primary" },
          { n: "02", text: "Add who's there", color: "text-warning" },
          { n: "03", text: "Tap who had what", color: "text-success" },
        ].map((step) => (
          <li
            key={step.n}
            className="rounded-[18px] border border-border bg-card p-3 short:p-2.5"
          >
            <span className={`font-display text-[22px] font-extrabold ${step.color}`}>
              {step.n}
            </span>
            <p className="mt-1 text-xs leading-4 text-foreground">{step.text}</p>
          </li>
        ))}
      </ol>

      {aboutOpen && (
        <div
          onClick={() => setAboutOpen(false)}
          className="fixed inset-0 z-50 flex items-end justify-center bg-foreground/45 md:items-center"
        >
          <div
            onClick={(e) => e.stopPropagation()}
            className="w-full max-w-md rounded-t-[28px] bg-card p-6 pb-10 md:rounded-[28px] md:pb-6"
          >
            <div className="flex items-center justify-between">
              <h2 className="text-xl text-foreground">About this app</h2>
              <button
                aria-label="Close"
                onClick={() => setAboutOpen(false)}
                className="flex h-10 w-10 items-center justify-center rounded-full bg-muted text-foreground"
              >
                <IconX size={16} stroke={2} />
              </button>
            </div>
            <p className="mt-3 text-base text-muted-foreground">
              Scan a receipt and assign items to whoever ordered them — tax
              and tip are split in proportion to what each person had. Or
              enter a total and split it evenly. Everything works right away
              as a guest.
            </p>
          </div>
        </div>
      )}
    </main>
  );
}
