// The model behind /api/ask, called directly on the Gemini API with the
// GOOGLE_GENERATIVE_AI_API_KEY of a Google Cloud project that has a spend cap.
// Measured with `pnpm eval` (lib/ask/ask.eval.ts) before changing it.
export const ASK_MODEL = "gemini-3.5-flash-lite";

/** USD per 1M tokens (Vercel AI Gateway list price for the same model,
 *  checked 2026-11-29); for cost estimates in logs and evals, not billing. */
export const ASK_PRICE = { input: 0.3, output: 2.5 };

export function estimateCostUsd(usage: { inputTokens?: number; outputTokens?: number }): number {
  return ((usage.inputTokens ?? 0) * ASK_PRICE.input + (usage.outputTokens ?? 0) * ASK_PRICE.output) / 1_000_000;
}

/** Caps per answer, so one visitor can't run up a long, expensive reply. */
export const MAX_ANSWER_TOKENS = 400;
