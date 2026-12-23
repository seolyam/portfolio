/** Sent after the last word of a whole answer (ASCII end-of-text). The connection closes the same
 *  way when the model fails or runs out of time, so an answer without it was cut off. */
export const END_OF_ANSWER = "\u0003";

type AnswerPart = { type: string; text?: string; finishReason?: string };

/** Streams the answer as plain text, ending with END_OF_ANSWER only if the model finished it. */
export function answerResponse({ stream }: { stream: ReadableStream<AnswerPart> }): Response {
  const text = stream.pipeThrough(
    new TransformStream<AnswerPart, string>({
      transform(part, controller) {
        if (part.type === "text-delta" && part.text) controller.enqueue(part.text);
        if (part.type === "finish" && part.finishReason === "stop") controller.enqueue(END_OF_ANSWER);
      },
    }),
  );
  return new Response(text.pipeThrough(new TextEncoderStream()), {
    headers: { "content-type": "text/plain; charset=utf-8" },
  });
}
