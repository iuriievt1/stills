import { PUBLIC_FIGURES } from "@/content/public-figures";
import type {
  GenerationProvider,
  PromptCheck,
  Still,
  StillsRequest,
} from "@/domain/generation";
import { mentions } from "@/lib/text";
import { wait } from "@/lib/wait";

import { matchStills } from "./still-matcher";

const STILLS_DURATION_MS = 2400;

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
}
