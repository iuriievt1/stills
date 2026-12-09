import type { LucideIcon } from "lucide-react";
import type { ReactNode } from "react";

type NoticeProps = {
  icon: LucideIcon;
  title: string;
  children: ReactNode;
  action?: ReactNode;
};

export function Notice({ icon: Icon, title, children, action }: NoticeProps) {
  return (
    <div
      role="alert"
      className="flex flex-col items-center gap-1.5 rounded-thumb bg-ink/4 px-5 py-7 text-center"
    >
      <p className="flex items-center gap-1.75 font-medium text-accent">
        <Icon aria-hidden />
        {title}
      </p>
      <p className="text-note text-balance text-ink-2">{children}</p>
      {action && <div className="mt-2.5">{action}</div>}
    </div>
  );
}
