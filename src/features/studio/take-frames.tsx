import { useEffect, useId, useRef } from "react";

import { closestZoom, moveLabel } from "@/domain/camera-motion";
import {
  FRAME_MOMENTS,
  TAKE_FRAME_COUNT,
  frameAt,
  isUnfinished,
  readyFrames,
  type Take,
} from "@/domain/take";
import { RENDER_QUALITIES, VIDEO_FORMATS } from "@/domain/video";
import { cx } from "@/lib/cx";
import { formatCount, formatSeconds, formatTimecode } from "@/lib/format";
import { revealInStrip } from "@/lib/scroll";

import { FrameImage } from "./frame-image";
import { SectionHeading } from "./section-heading";
import { STAGE_WIDTH_PX, Shot, fixedSizes } from "./stage";

// A frame is never wider than its share of the stage.
const FRAME_WIDTH_PX = STAGE_WIDTH_PX / TAKE_FRAME_COUNT;

type TakeFramesProps = {
  take: Take;
  className?: string;
};

// Frames of the take at even moments, filled in as rendering passes them.
export function TakeFrames({ take, className }: TakeFramesProps) {
  const headingId = useId();
  const listRef = useRef<HTMLOListElement>(null);
  const { photo, move, speed, format, length, quality } = take.request;
  const ready = readyFrames(take);
  const isDone = take.status === "done";
  const next = isUnfinished(take) ? ready : null;
  const sizes = fixedSizes(FRAME_WIDTH_PX, closestZoom(move));

  // On a phone the frames are a strip wider than the screen: it follows the
  // latest ready one.
  useEffect(() => {
    const list = listRef.current;
    const latest = list?.children[ready - 1];
    if (list && latest) revealInStrip(list, latest);
  }, [take.id, ready]);

  return (
    <section aria-labelledby={headingId} className={className}>
      <div className="flex items-baseline justify-between gap-3 px-5 lg:px-0">
        <h2 id={headingId} className="text-subhead font-medium">
          {isDone ? (
            "Frames"
          ) : (
            <>
              Frames so far{" "}
              <span className="font-normal text-ink-3">
                · {formatCount(ready)} of {formatCount(TAKE_FRAME_COUNT)}
              </span>
            </>
          )}
        </h2>
        <SectionHeading as="p" className="max-lg:hidden">
          {moveLabel(move)} · {formatSeconds(length)} ·{" "}
          {RENDER_QUALITIES[quality].label}
        </SectionHeading>
      </div>
      <ol
        ref={listRef}
        className="mt-3 flex gap-2.5 overflow-x-auto px-5 py-1 lg:grid lg:grid-cols-8 lg:overflow-visible lg:px-0"
      >
        {FRAME_MOMENTS.map((moment, index) => {
          const timecode = formatTimecode(moment * length);
          const isReady = index < ready;
          return (
            <li key={moment} className="w-24 flex-none lg:w-auto">
              <div
                className={cx(
                  "relative aspect-video overflow-hidden rounded-mini",
                  isReady ? "bg-backdrop" : "skeleton",
                  index === next && "outline-2 outline-offset-2 outline-accent",
                )}
              >
                {isReady && (
                  <Shot format={VIDEO_FORMATS[format]}>
                    <FrameImage
                      photo={photo}
                      frame={frameAt(move, speed, moment)}
                      sizes={sizes}
                      alt={`Frame at ${timecode}`}
                    />
                  </Shot>
                )}
              </div>
              <p className="mt-1.5 font-mono text-label text-ink-3">
                {timecode}
              </p>
            </li>
          );
        })}
      </ol>
    </section>
  );
}
