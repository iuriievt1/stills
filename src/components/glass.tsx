import type { ReactNode } from "react";

import { cx } from "@/lib/cx";

type GlassProps = {
  className?: string;
  children: ReactNode;
};

export function Glass({ className, children }: GlassProps) {
  return (
    <span
      className={cx(
        "inline-flex items-center gap-1.75 rounded-full bg-glass px-2.75 py-1.5 text-small whitespace-nowrap text-white backdrop-blur-md",
        className,
      )}
    >
      {children}
    </span>
  );
}
