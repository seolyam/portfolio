import { afterEach, beforeEach, expect, it, vi } from "vitest";

const streamAnswer = vi.hoisted(() => vi.fn(() => ({ stream: new ReadableStream({ start: (c) => c.close() }) })));
vi.mock("botid/server", () => ({ checkBotId: async () => ({ isBot: false }) }));
vi.mock("@/lib/ask/answer", () => ({ askModel: () => ({}), streamAnswer }));

const MINUTE = 60_000;
let POST: (request: Request) => Promise<Response>;

beforeEach(async () => {
  vi.useFakeTimers();
  vi.stubEnv("GOOGLE_GENERATIVE_AI_API_KEY", "test");
  vi.resetModules();
  streamAnswer.mockClear();
  ({ POST } = await import("@/app/api/ask/route"));
});
afterEach(() => {
  vi.useRealTimers();
  vi.unstubAllEnvs();
});

const ask = async (visitor: string, question = "Hi?") => {
  const headers = { "x-forwarded-for": visitor };
  return (await POST(new Request("https://x.test/api/ask", { method: "POST", headers, body: JSON.stringify({ question }) }))).status;
};

it("answers 5 questions per visitor in 10 minutes, without holding back others", async () => {
  for (let i = 0; i < 5; i++) expect(await ask("a")).toBe(200);
  expect(await ask("a")).toBe(429);
  expect(await ask("b")).toBe(200);
  vi.advanceTimersByTime(10 * MINUTE);
  expect(await ask("a")).toBe(200);
});

it("answers 15 a day per visitor, however patiently they ask", async () => {
  let answered = 0;
  for (let i = 0; i < 100; i++) {
    if ((await ask("a")) === 200) answered++;
    vi.advanceTimersByTime(10 * MINUTE);
  }
  expect(answered).toBe(15);
});

it("a question refused by one limit doesn't count toward another", async () => {
  for (let i = 0; i < 200; i++) await ask(`visitor-${i}`);
  vi.advanceTimersByTime(60 * MINUTE);
  for (let i = 0; i < 30; i++) {
    expect(await ask("late")).toBe(429);
    vi.advanceTimersByTime(3 * MINUTE);
  }
  vi.advanceTimersByTime(22 * 60 * MINUTE); // the first 200 have expired, the refusals haven't
  expect(await ask("late")).toBe(200);
});

it("never calls the model more than 200 times a day, and refused questions don't count", async () => {
  for (let i = 0; i < 20; i++) await ask("spammer");
  for (let i = 0; i < 20; i++) expect(await ask("empty", " ")).toBe(400);
  for (let i = 0; i < 250; i++) await ask(`visitor-${i}`);
  expect(streamAnswer).toHaveBeenCalledTimes(200);
  vi.advanceTimersByTime(24 * 60 * MINUTE);
  expect(await ask("tomorrow")).toBe(200);
});
