/** Longest question accepted, in characters. */
export const MAX_QUESTION = 400;

export type CleanQuestion = { ok: true; question: string } | { ok: false; error: string };

/** Validates the request body of /api/ask: { question: string }. */
export function cleanQuestion(body: unknown): CleanQuestion {
  const raw = (body as { question?: unknown } | null)?.question;
  if (typeof raw !== "string") return { ok: false, error: "Send a question." };
  const question = raw.trim();
  if (!question) return { ok: false, error: "Send a question." };
  if (question.length > MAX_QUESTION) return { ok: false, error: `Keep it under ${MAX_QUESTION} characters.` };
  return { ok: true, question };
}
