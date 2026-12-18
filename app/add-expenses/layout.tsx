"use client";

import { useRouter } from "next/navigation";
import { IconArrowLeft } from "@tabler/icons-react";

export default function AddExpenseLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  const router = useRouter();

  return (
    <div className="app-frame flex h-dvh flex-col overflow-hidden md:h-[calc(100dvh-48px)]">
      <div className="shrink-0 px-5 pt-5">
        <button
          aria-label="Back"
          onClick={() => router.back()}
          className="-ml-1 flex h-11 w-11 items-center justify-center rounded-full text-foreground transition hover:bg-card active:scale-95"
        >
          <IconArrowLeft size={22} stroke={2} />
        </button>
      </div>
      <div className="min-h-0 flex-1">{children}</div>
    </div>
  );
}