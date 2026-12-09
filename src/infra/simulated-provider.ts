import { PUBLIC_FIGURES } from "@/content/public-figures";
import type {
  GenerationProvider,
  PromptCheck,
  RenderRequest,
  Still,
  StillsRequest,
} from "@/domain/generation";
import { renderEstimate } from "@/domain/video";
import { mentions } from "@/lib/text";
import { MILLISECONDS_PER_SECOND } from "@/lib/units";
import { wait } from "@/lib/wait";

import { matchStills } from "./still-matcher";

const STILLS_DURATION_MS = 2400;
const RENDER_TICK_MS = 100;

export class SimulatedProvider implements GenerationProvider {
  async checkPrompt(prompt: string): Promise<PromptCheck> {
    const realPerson = PUBLIC_FIGURES.find((name) => mentions(prompt, name));
    return realPerson ? { allowed: false, realPerson } : { allowed: true };
  }

  async makeStills(
    request: StillsRequest,
    signal: AbortSignal,
  ): Promise<readonly Still[]> {
    await wait(STILLS_DURATION_MS, signal);
    return matchStills(request);
  }

  // Takes as long as the estimate shown on the button.
  async renderVideo(
    request: RenderRequest,
    signal: AbortSignal,
    onProgress: (progress: number) => void,
  ): Promise<void> {
    const { seconds } = renderEstimate(request.quality, request.length);
    const duration = seconds * MILLISECONDS_PER_SECOND;
    const startedAt = performance.now();
    let progress = 0;
    while (progress < 1) {
      await wait(RENDER_TICK_MS, signal);
      progress = Math.min(1, (performance.now() - startedAt) / duration);
      onProgress(progress);
    }
  }
}
