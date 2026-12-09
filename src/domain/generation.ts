import type { CameraMove } from "./camera-motion";
import type { Photo } from "./photo";
import type {
  MotionSpeedId,
  RenderQualityId,
  VideoFormatId,
  VideoLength,
} from "./video";

export type Still = {
  src: string;
  alt: string;
};

export type StillsRequest = {
  prompt: string;
  seed: number;
};

export type RenderRequest = {
  photo: Photo;
  prompt: string;
  keepStill: readonly string[];
  move: CameraMove;
  format: VideoFormatId;
  length: VideoLength;
  speed: MotionSpeedId;
  quality: RenderQualityId;
};

export type PromptCheck =
  { allowed: true } | { allowed: false; realPerson: string };

export interface GenerationProvider {
  checkPrompt(prompt: string): Promise<PromptCheck>;
  makeStills(
    request: StillsRequest,
    signal: AbortSignal,
  ): Promise<readonly Still[]>;
  // Resolves once the video is rendered, reporting progress from 0 to 1.
  renderVideo(
    request: RenderRequest,
    signal: AbortSignal,
    onProgress: (progress: number) => void,
  ): Promise<void>;
}

export const STILLS_PER_BATCH = 4;
export const STILLS_BATCH_PRICE = 4;
