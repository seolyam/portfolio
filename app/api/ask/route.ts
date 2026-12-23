import { checkBotId } from "botid/server";
import { askModel, streamAnswer } from "@/lib/ask/answer";
import { cleanQuestion } from "@/lib/ask/question";
import { answerResponse } from "@/lib/ask/stream";
import { createThrottle } from "@/lib/ask/throttle";

// Public "Ask about my work" endpoint. Layers, cheapest first: the feature is
// off without a key; BotID turns away scripted clients; short questions and
// capped answers; limits per visitor and for everyone. Those limits are counted
// per server instance, so the hard limit is outside the app: the
// Gemini project's spend cap and daily request quota.

export const maxDuration = 30;

const MINUTE = 60 * 1000;
const DAY = 24 * 60 * MINUTE;
const visitorBurst = createThrottle({ windowMs: 10 * MINUTE, max: 5 });
const visitorDay = createThrottle({ windowMs: DAY, max: 15 });
/** About $0.28 a day at the measured cost per answer. */
const everyoneDay = createThrottle({ windowMs: DAY, max: 200 });

const tooMany = (error: string) => Response.json({ error }, { status: 429 });

export async function POST(request: Request) {
  const apiKey = process.env.GOOGLE_GENERATIVE_AI_API_KEY;
  if (!apiKey) return Response.json({ error: "Asking is off right now. Email me instead." }, { status: 503 });

  const verdict = await checkBotId();
  if (verdict.isBot) return Response.json({ error: "This looked automated, so it was blocked." }, { status: 403 });

  const cleaned = cleanQuestion(await request.json().catch(() => null));
  if (!cleaned.ok) return Response.json({ error: cleaned.error }, { status: 400 });

  // Every limit is checked before any is counted, so a refused question uses up none of them.
  const visitor = request.headers.get("x-forwarded-for")?.split(",")[0]?.trim() || "unknown";
  if (visitorBurst.isFull(visitor)) return tooMany("That's a lot of questions at once. Try again in a few minutes.");
  if (visitorDay.isFull(visitor)) return tooMany("That's the limit for today. Come back tomorrow, or email me.");
  if (everyoneDay.isFull("everyone")) return tooMany("Ask has reached its limit for today. Come back tomorrow, or email me.");
  visitorBurst.hit(visitor);
  visitorDay.hit(visitor);
  everyoneDay.hit("everyone");

  const result = streamAnswer(cleaned.question, {
    model: askModel(apiKey),
    abortSignal: AbortSignal.any([request.signal, AbortSignal.timeout(20_000)]),
  });
  return answerResponse(result);
}
