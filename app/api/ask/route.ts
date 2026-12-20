import { checkBotId } from "botid/server";
import { askModel, streamAnswer } from "@/lib/ask/answer";
import { cleanQuestion } from "@/lib/ask/question";
import { createThrottle } from "@/lib/ask/throttle";

// Public "Ask about my work" endpoint. Layers, cheapest first: the feature is
// off without a key; BotID turns away scripted clients; a per-visitor throttle;
// short questions and capped answers. The hard limit is outside the app: the
// Gemini project's spend cap and daily request quota.

export const maxDuration = 30;

const throttle = createThrottle({ windowMs: 10 * 60 * 1000, max: 8 });

export async function POST(request: Request) {
  const apiKey = process.env.GOOGLE_GENERATIVE_AI_API_KEY;
  if (!apiKey) return Response.json({ error: "Asking is off right now. Email me instead." }, { status: 503 });

  const verdict = await checkBotId();
  if (verdict.isBot) return Response.json({ error: "This looked automated, so it was blocked." }, { status: 403 });

  const visitor = request.headers.get("x-forwarded-for")?.split(",")[0]?.trim() || "unknown";
  if (throttle.hit(visitor)) {
    return Response.json({ error: "That's a lot of questions at once. Try again in a few minutes." }, { status: 429 });
  }

  const cleaned = cleanQuestion(await request.json().catch(() => null));
  if (!cleaned.ok) return Response.json({ error: cleaned.error }, { status: 400 });

  const result = streamAnswer(cleaned.question, {
    model: askModel(apiKey),
    abortSignal: AbortSignal.any([request.signal, AbortSignal.timeout(20_000)]),
  });
  return result.toTextStreamResponse();
}
