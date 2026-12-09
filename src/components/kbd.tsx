import type { ReactNode } from "react";

export function Kbd({ children }: { children: ReactNode }) {
  return (
    <kbd className="rounded-kbd bg-ink/6 px-1.5 py-0.5 font-mono text-kbd font-medium text-ink-2">
      {children}
    </kbd>
  );
}
