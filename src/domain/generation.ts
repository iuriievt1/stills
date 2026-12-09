export type Still = {
  src: string;
  alt: string;
};

export type StillsRequest = {
  prompt: string;
  seed: number;
};

export type PromptCheck =
  { allowed: true } | { allowed: false; realPerson: string };

export interface GenerationProvider {
  checkPrompt(prompt: string): Promise<PromptCheck>;
  makeStills(
    request: StillsRequest,
    signal: AbortSignal,
  ): Promise<readonly Still[]>;
}

export const STILLS_PER_BATCH = 4;
export const STILLS_BATCH_PRICE = 4;
