export const AI_STUDIO_INPUT_CONFIG = {
  manualChunkSize: 4,
  automaticRevealDelayMs: 35,
  submitCompletionDurationMs: 600,
} as const;

export const AI_STUDIO_PLAYBACK_CONFIG = {
  responseChunkSize: 2,
  responseChunkDelayMs: 28,
  generationDelayMs: 700,
  imageLoadTimeoutMs: 12_000,
} as const;
