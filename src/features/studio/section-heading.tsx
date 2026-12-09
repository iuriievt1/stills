import type { ReactNode } from "react";

import { cx } from "@/lib/cx";

type SectionHeadingProps = {
  id?: string;
  className?: string;
  children: ReactNode;
};

export function SectionHeading({
  id,
  className,
  children,
}: SectionHeadingProps) {
  return (
    <h2
      id={id}
      className={cx(
        "text-label leading-5 font-medium tracking-widest text-ink-3 uppercase",
        className,
      )}
    >
      {children}
    </h2>
  );
}
