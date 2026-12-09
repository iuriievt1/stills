import { Check, CircleAlert, Clock, type LucideIcon } from "lucide-react";

import type { TakeStatus } from "@/domain/take";
import { cx } from "@/lib/cx";

import { Pulse } from "./pulse";

const CHIPS: Record<
  TakeStatus,
  { label: string; tone: string; icon: LucideIcon | null }
> = {
  queued: { label: "Queued", tone: "bg-ink/5 text-ink-2", icon: Clock },
  developing: {
    label: "Developing",
    tone: "bg-accent-soft text-accent",
    icon: null,
  },
  done: { label: "Done", tone: "bg-ink/5 text-ink", icon: Check },
  failed: {
    label: "Didn't come through",
    tone: "bg-accent-soft text-accent",
    icon: CircleAlert,
  },
};

type TakeStatusChipProps = {
  status: TakeStatus;
};

export function TakeStatusChip({ status }: TakeStatusChipProps) {
  const { label, tone, icon: Icon } = CHIPS[status];

  return (
    <span
      className={cx(
        "inline-flex items-center gap-1.75 rounded-full px-2.5 py-1 text-small font-medium whitespace-nowrap",
        tone,
      )}
    >
      {Icon ? <Icon aria-hidden size={13} /> : <Pulse size="small" />}
      {label}
    </span>
  );
}
