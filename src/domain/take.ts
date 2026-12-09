import { lerpFrame, type Frame } from "./camera";
import type { CameraMove } from "./camera-motion";
import type { RenderRequest } from "./generation";
import type { Photo } from "./photo";
import type { Sentence, SentenceLabel } from "./scene";
import { easeMotion, type MotionSpeedId } from "./video";

export type TakeStatus = "queued" | "developing" | "done" | "failed";

export type Take = {
  id: number;
  // Counts the takes of one photo: Take 1, Take 2…
  number: number;
  request: RenderRequest;
  sentence: Sentence;
  labels: readonly SentenceLabel[];
  credits: number;
  seconds: number;
  status: TakeStatus;
  progress: number;
};

// Frames shown while a take develops, from the first moment to the last.
export const TAKE_FRAME_COUNT = 8;

// Where each frame sits in the clip, from 0 to 1.
export const FRAME_MOMENTS: readonly number[] = Array.from(
  { length: TAKE_FRAME_COUNT },
  (_, index) => index / (TAKE_FRAME_COUNT - 1),
);

export function isUnfinished({ status }: Take): boolean {
  return status === "queued" || status === "developing";
}

// The shot at a moment of the clip.
export function frameAt(
  move: CameraMove,
  speed: MotionSpeedId,
  moment: number,
): Frame {
  return lerpFrame(move.start, move.end, easeMotion(speed, moment));
}

// A frame is ready once rendering has passed its moment.
export function readyFrames({ status, progress }: Take): number {
  if (status === "queued") return 0;
  if (status === "done") return TAKE_FRAME_COUNT;
  return Math.floor(progress * (TAKE_FRAME_COUNT - 1)) + 1;
}

export function secondsLeft({ progress, seconds }: Take): number {
  return (1 - progress) * seconds;
}

// How long until a queued take starts, counting the takes ahead of it.
export function secondsUntilStart(takes: readonly Take[], take: Take): number {
  let total = 0;
  for (const other of takes) {
    if (other.id === take.id) break;
    if (other.status === "developing") total += secondsLeft(other);
    if (other.status === "queued") total += other.seconds;
  }
  return total;
}

// The take to show: the one developing, else the next in line, else the
// latest to finish.
export function focusTake(takes: readonly Take[]): Take | undefined {
  return (
    takes.find(({ status }) => status === "developing") ??
    takes.find(({ status }) => status === "queued") ??
    takes.findLast(({ status }) => status === "done" || status === "failed")
  );
}

export function nextTakeNumber(takes: readonly Take[], photo: Photo): number {
  return (
    takes
      .filter((take) => take.request.photo.url === photo.url)
      .reduce((highest, take) => Math.max(highest, take.number), 0) + 1
  );
}
