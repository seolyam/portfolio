import { simulateReadableStream } from "ai";
import { MockLanguageModelV4 } from "ai/test";
import { expect, it } from "vitest";
import { streamAnswer } from "./answer";
import { END_OF_ANSWER, answerResponse } from "./stream";

type Part = Awaited<ReturnType<MockLanguageModelV4["doStream"]>>["stream"] extends ReadableStream<infer P> ? P : never;

const usage = {
  inputTokens: { total: 1, noCache: 1, cacheRead: 0, cacheWrite: 0 },
  outputTokens: { total: 1, text: 1, reasoning: 0 },
};
const finish = (unified: "stop" | "length"): Part => ({ type: "finish", finishReason: { unified, raw: unified }, usage });

const body = (tail: Part[]) => {
  const chunks: Part[] = [
    { type: "stream-start", warnings: [] },
    { type: "text-start", id: "1" },
    { type: "text-delta", id: "1", delta: "Lhiam built " },
    ...tail,
  ];
  const model = new MockLanguageModelV4({ doStream: async () => ({ stream: simulateReadableStream({ chunks }) }) });
  return answerResponse(streamAnswer("Hi?", { model })).text();
};

it("marks the end of a whole answer, and leaves a cut-off one unmarked", async () => {
  expect(await body([{ type: "text-end", id: "1" }, finish("stop")])).toBe("Lhiam built " + END_OF_ANSWER);
  expect(await body([{ type: "text-end", id: "1" }, finish("length")])).toBe("Lhiam built ");
  expect(await body([{ type: "error", error: new Error("overloaded") }])).toBe("Lhiam built ");
});

it("leaves an answer unmarked when the time limit stops it", async () => {
  const abort = new AbortController();
  const model = new MockLanguageModelV4({
    doStream: async ({ abortSignal }) => ({
      stream: new ReadableStream<Part>({
        start(c) {
          c.enqueue({ type: "text-start", id: "1" });
          c.enqueue({ type: "text-delta", id: "1", delta: "Lhiam built " });
          abortSignal?.addEventListener("abort", () => c.error(abortSignal.reason));
          setTimeout(() => abort.abort(new DOMException("Too slow", "TimeoutError")), 20);
        },
      }),
    }),
  });
  expect(await answerResponse(streamAnswer("Hi?", { model, abortSignal: abort.signal })).text()).toBe("Lhiam built ");
});
