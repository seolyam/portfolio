import { describe, expect, it } from "vitest";
import { buildFacts } from "./facts";
import { MAX_QUESTION, cleanQuestion } from "./question";
import { instructions } from "./prompt";
import { splitLinks } from "./links";
import { createThrottle } from "./throttle";
import { projects } from "../projects";
import { site } from "../site";

describe("buildFacts", () => {
  const facts = buildFacts();

  it("carries the confirmed numbers word for word", () => {
    for (const n of ["3M+", "17.5M", "550+", "1,000+", "Magna Cum Laude"]) expect(facts).toContain(n);
  });

  it("covers every project, with case-study links for selected work", () => {
    for (const p of projects) expect(facts).toContain(p.title);
    for (const p of projects.filter((p) => p.listing === "selected")) {
      expect(facts).toContain(`${site.url}/work/${p.slug}`);
    }
  });

  it("includes the contact links and experience", () => {
    expect(facts).toContain(site.email);
    expect(facts).toContain("Negros Power");
    expect(facts).toContain("Web Development Lead");
  });

  it("never prints a missing value", () => {
    expect(facts).not.toMatch(/undefined|null|\[object Object\]/);
  });
});

describe("instructions", () => {
  it("puts the facts inside the rules and points unknowns to email", () => {
    const text = instructions("FACT-MARKER");
    expect(text).toContain("FACT-MARKER");
    expect(text).toContain(site.email);
  });
});

describe("cleanQuestion", () => {
  it("trims and accepts a normal question", () => {
    expect(cleanQuestion({ question: "  What did you build with AI?  " })).toEqual({
      ok: true,
      question: "What did you build with AI?",
    });
  });

  it("refuses empty, missing, non-text and overlong input", () => {
    expect(cleanQuestion({ question: "   " }).ok).toBe(false);
    expect(cleanQuestion(null).ok).toBe(false);
    expect(cleanQuestion({ question: 42 }).ok).toBe(false);
    expect(cleanQuestion({ question: "a".repeat(MAX_QUESTION + 1) }).ok).toBe(false);
    expect(cleanQuestion({ question: "a".repeat(MAX_QUESTION) }).ok).toBe(true);
  });
});

describe("createThrottle", () => {
  it("refuses past the limit inside the window, then lets the caller back", () => {
    let t = 0;
    const throttle = createThrottle({ windowMs: 1000, max: 2, now: () => t });
    expect(throttle.hit("a")).toBe(false);
    expect(throttle.hit("a")).toBe(false);
    expect(throttle.hit("a")).toBe(true);
    expect(throttle.hit("b")).toBe(false);
    t = 1001;
    expect(throttle.hit("a")).toBe(false);
  });
});

describe("splitLinks", () => {
  it("turns site and https links into link parts, leaving trailing punctuation as text", () => {
    expect(splitLinks("See https://seolyam.com/work/art-n-me. Or email.")).toEqual([
      { text: "See " },
      { text: "https://seolyam.com/work/art-n-me", href: "https://seolyam.com/work/art-n-me" },
      { text: ". Or email." },
    ]);
  });

  it("leaves plain text alone and never links other schemes", () => {
    expect(splitLinks("no links here")).toEqual([{ text: "no links here" }]);
    expect(splitLinks("javascript:alert(1)")).toEqual([{ text: "javascript:alert(1)" }]);
  });
});
