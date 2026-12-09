import { useRef, type ChangeEvent } from "react";

import { Kbd } from "@/components/kbd";
import {
  PHOTO_FORMATS,
  PHOTO_MAX_BYTES,
  type PhotoProblem,
} from "@/domain/photo";
import type { PhotoIntake } from "@/features/photo/use-photo-intake";
import { useShortcutLabel } from "@/hooks/use-shortcut-label";
import { cx } from "@/lib/cx";
import { formatAlternatives, formatMegabytes } from "@/lib/format";

import { PhotoFan } from "./photo-fan";

const PHOTO_ACCEPT = PHOTO_FORMATS.flatMap(({ mimeTypes, extensions }) => [
  ...mimeTypes,
  ...extensions,
]).join(",");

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

  function handleChange(event: ChangeEvent<HTMLInputElement>) {
    const file = event.currentTarget.files?.item(0);
    event.currentTarget.value = "";
    if (file) onFile(file);
  }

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
      <input
        ref={inputRef}
        type="file"
        accept={PHOTO_ACCEPT}
        hidden
        onChange={handleChange}
      />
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
      return describeProblem(intake.problem);
  }
}

function describeProblem(problem: PhotoProblem): string {
  switch (problem.kind) {
    case "format":
      return "That format isn't supported";
    case "size":
      return `That photo is ${formatMegabytes(problem.bytes)}`;
    case "unreadable":
      return "That photo couldn't be opened";
  }
}
