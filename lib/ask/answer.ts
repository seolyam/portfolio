import { createGoogleGenerativeAI } from "@ai-sdk/google";
import { streamText, type LanguageModel } from "ai";
import { buildFacts } from "./facts";
import { ASK_MODEL, MAX_ANSWER_TOKENS, estimateCostUsd } from "./model";
import { instructions } from "./prompt";

// Built once per server instance: the site's content only changes on deploy.
const INSTRUCTIONS = instructions(buildFacts());

export function askModel(apiKey: string): LanguageModel {
  return createGoogleGenerativeAI({ apiKey })(ASK_MODEL);
}

/** Streams an answer grounded in the site's facts. Logs counts, never text. */
export function streamAnswer(question: string, { model, abortSignal }: { model: LanguageModel; abortSignal?: AbortSignal }) {
  const started = performance.now();
  return streamText({
    model,
    instructions: INSTRUCTIONS,
    prompt: question,
    temperature: 0.2,
    maxOutputTokens: MAX_ANSWER_TOKENS,
    abortSignal,
    onEnd: ({ usage }) => {
      console.info(
        `ask model=${ASK_MODEL} in=${usage.inputTokens ?? 0} out=${usage.outputTokens ?? 0} ms=${Math.round(performance.now() - started)} usd=${estimateCostUsd(usage).toFixed(5)}`,
      );
    },
  });
}
