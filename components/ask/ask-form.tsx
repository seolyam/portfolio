"use client";

import { useEffect, useRef, useState } from "react";
import { MAX_QUESTION } from "@/lib/ask/question";
import { splitLinks } from "@/lib/ask/links";
import { END_OF_ANSWER } from "@/lib/ask/stream";
import { pickSuggestions } from "@/lib/ask/suggestions";

type State = { status: "idle" } | { status: "asking"; answer: string } | { status: "done"; answer: string; cutOff: boolean } | { status: "error"; message: string };

export function AskForm() {
  const [question, setQuestion] = useState("");
  const [state, setState] = useState<State>({ status: "idle" });
  const [suggestions, setSuggestions] = useState<string[]>([]);
  const controller = useRef<AbortController | null>(null);
  const busy = state.status === "asking";

  // Picked in the browser: the page is prerendered, so a server pick would be the same for everyone.
  useEffect(() => setSuggestions(pickSuggestions()), []);

  // Leaving the page stops the stream, so no answer is generated (and paid for) unread.
  useEffect(() => () => controller.current?.abort(), []);

  async function ask(q: string) {
    const text = q.trim();
    if (!text || busy) return;
    controller.current?.abort();
    const ac = new AbortController();
    controller.current = ac;
    setQuestion(text);
    setState({ status: "asking", answer: "" });

    try {
      const res = await fetch("/api/ask", {
        method: "POST",
        headers: { "content-type": "application/json" },
        body: JSON.stringify({ question: text }),
        signal: ac.signal,
      });
      if (!res.ok || !res.body) {
        const body = (await res.json().catch(() => null)) as { error?: string } | null;
        setState({ status: "error", message: body?.error ?? "Something went wrong. Try again, or email me." });
        return;
      }
      const reader = res.body.pipeThrough(new TextDecoderStream()).getReader();
      let answer = "";
      let cutOff = true;
      for (;;) {
        const { done, value } = await reader.read();
        if (done) break;
        if (value.includes(END_OF_ANSWER)) cutOff = false;
        answer += value.replace(END_OF_ANSWER, "");
        setState({ status: "asking", answer });
      }
      setState(
        answer.trim()
          ? { status: "done", answer, cutOff }
          : { status: "error", message: "No answer came back. Try again, or email me." },
      );
    } catch (err) {
      if ((err as Error).name === "AbortError") return;
      setState({ status: "error", message: "The connection dropped. Try again, or email me." });
    }
  }

  const answer = state.status === "asking" || state.status === "done" ? state.answer : "";

  return (
    <div className="max-w-[60ch]">
      <form
        onSubmit={(e) => {
          e.preventDefault();
          void ask(question);
        }}
        className="flex flex-col gap-3 sm:flex-row"
      >
        <label htmlFor="ask-question" className="sr-only">
          Your question
        </label>
        <input
          id="ask-question"
          value={question}
          onChange={(e) => setQuestion(e.target.value)}
          maxLength={MAX_QUESTION}
          autoComplete="off"
          placeholder="Ask about my work, stack or experience"
          className="min-h-11 flex-1 border border-line bg-transparent px-4 text-body text-ink placeholder:text-muted"
        />
        <button
          type="submit"
          disabled={busy || !question.trim()}
          className="nw-wipe inline-flex min-h-11 items-center justify-center gap-2 border border-line px-5 text-s font-medium text-ink disabled:opacity-50"
        >
          {busy ? "Thinking" : "Ask"} <span aria-hidden="true">&#x2192;</span>
        </button>
      </form>

      <ul className="mt-4 flex min-h-11 flex-wrap gap-2" aria-label="Example questions">
        {suggestions.map((s) => (
          <li key={s}>
            <button
              type="button"
              disabled={busy}
              onClick={() => void ask(s)}
              className="min-h-11 border border-line px-3 text-s text-muted hover:text-ink disabled:opacity-50"
            >
              {s}
            </button>
          </li>
        ))}
      </ul>

      <div aria-live="polite" className="mt-10 min-h-[6rem]">
        {state.status === "error" && <p className="m-0 text-body text-accent-text">{state.message}</p>}
        {answer && (
          <p className="m-0 whitespace-pre-wrap text-body leading-[1.6] text-ink">
            {splitLinks(answer).map((part, i) =>
              part.href ? (
                <a key={i} href={part.href} className="nw-inline-link break-all text-ink">
                  {part.text}
                </a>
              ) : (
                <span key={i}>{part.text}</span>
              ),
            )}
          </p>
        )}
        {state.status === "done" && state.cutOff && (
          <p className="mt-4 mb-0 text-body text-accent-text">The answer was cut off. Try again, or email me.</p>
        )}
      </div>
    </div>
  );
}
