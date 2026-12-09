import { Kbd } from "@/components/kbd";
import { RENDER_QUALITIES, type RenderQualityId } from "@/domain/video";
import { useShortcutLabel } from "@/hooks/use-shortcut-label";
import { creditUnit, formatCredits, formatSeconds } from "@/lib/format";

type GenerateButtonProps = {
  quality: RenderQualityId;
  estimate: { credits: number; seconds: number };
  disabled: boolean;
  onGenerate: () => void;
};

export function GenerateButton({
  quality,
  estimate,
  disabled,
  onGenerate,
}: GenerateButtonProps) {
  const shortcut = useShortcutLabel("↵");

  return (
    <button
      type="button"
      disabled={disabled}
      onClick={onGenerate}
      className="flex h-14 w-full items-center justify-between gap-3 rounded-2xl bg-ink pr-3 pl-5.5 text-white shadow-action disabled:bg-ink-3 disabled:shadow-none lg:h-14.5"
    >
      <span className="text-action font-semibold">
        Generate {RENDER_QUALITIES[quality].label.toLowerCase()}
      </span>
      <span className="flex items-center gap-3 text-note whitespace-nowrap text-white/62">
        <span>
          <span className="font-mono">{formatCredits(estimate.credits)}</span>{" "}
          {creditUnit(estimate.credits)} · ~{formatSeconds(estimate.seconds)}
        </span>
        <span className="max-lg:hidden">
          <Kbd tone="dark">{shortcut}</Kbd>
        </span>
      </span>
    </button>
  );
}
