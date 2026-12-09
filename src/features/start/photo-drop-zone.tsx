import { useRef } from "react";

import { Kbd } from "@/components/kbd";
import { PHOTO_FORMATS, PHOTO_MAX_BYTES } from "@/domain/photo";
import { describePhotoProblem } from "@/features/photo/describe-photo-problem";
import { PhotoFileInput } from "@/features/photo/photo-file-input";
import type { PhotoIntake } from "@/features/photo/use-photo-intake";
import { useShortcutLabel } from "@/hooks/use-shortcut-label";
import { cx } from "@/lib/cx";
import { formatAlternatives, formatMegabytes } from "@/lib/format";

import { PhotoFan } from "./photo-fan";

const PHOTO_RULES = `${formatAlternatives(PHOTO_FORMATS.map(({ label }) => label))} up to ${formatMegabytes(PHOTO_MAX_BYTES)}`;

type PhotoDropZoneProps = {
  intake: PhotoIntake;
  isDragging: boolean;
  onFile: (file: File) => void;
};

export function PhotoDropZone({
  intake,
  isDragging,
  onFile,
}: PhotoDropZoneProps) {
  const inputRef = useRef<HTMLInputElement>(null);
  const pasteShortcut = useShortcutLabel("V");

  return (
    <div className="mt-9 h-72.5 rounded-drop bg-surface p-2.5 shadow-lg">
      <button
        type="button"
        onClick={() => inputRef.current?.click()}
        aria-busy={intake.status === "opening"}
        className={cx(
          "flex size-full flex-col items-center justify-center rounded-stage border-stroke border-dashed transition-colors",
          isDragging ? "border-accent bg-accent-soft" : "border-line-2",
        )}
      >
        <PhotoFan />
        <span
          aria-live="polite"
          className={cx(
            "mt-5.5 text-title font-medium",
            intake.status === "failed" && "text-accent",
          )}
        >
          {describeIntake(intake)}
        </span>
        <span className="mt-1.5 flex items-center gap-1.5 text-ink-3">
          <span>or</span>
          <span className="text-ink underline decoration-line-2 underline-offset-3">
            choose a file
          </span>
          <span>· paste with</span>
          <Kbd>{pasteShortcut}</Kbd>
          <span>· {PHOTO_RULES}</span>
        </span>
      </button>
      <PhotoFileInput ref={inputRef} onFile={onFile} />
    </div>
  );
}

function describeIntake(intake: PhotoIntake): string {
  switch (intake.status) {
    case "idle":
      return "Drop a photo here";
    case "opening":
      return `Opening ${intake.name}…`;
    case "failed":
      return describePhotoProblem(intake.problem);
  }
}
