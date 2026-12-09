import Link from "next/link";

import { ACCOUNT } from "@/content/account";
import { formatCredits, formatInitials } from "@/lib/format";
import { routes } from "@/lib/routes";

import { ModeNav } from "./mode-nav";

export function AppHeader() {
  return (
    <header className="relative flex h-16 items-center justify-between px-10">
      <Link href={routes.start} className="flex items-baseline gap-0.75">
        <span className="font-serif text-wordmark">stills</span>
        <span aria-hidden className="size-1.75 rounded-full bg-accent" />
      </Link>
      <ModeNav />
      <div className="flex items-center gap-3">
        <span className="flex items-center gap-2 rounded-full bg-surface px-3.25 py-1.75 font-medium shadow-sm">
          <span aria-hidden className="size-2 rounded-full bg-accent" />
          <span className="font-mono tabular-nums">
            {formatCredits(ACCOUNT.credits)}
          </span>
          <span className="font-normal text-ink-3">credits</span>
        </span>
        <span
          role="img"
          aria-label={ACCOUNT.name}
          className="grid size-8.5 place-items-center rounded-full bg-stone text-meta font-semibold text-ink-2"
        >
          {formatInitials(ACCOUNT.name)}
        </span>
      </div>
    </header>
  );
}
