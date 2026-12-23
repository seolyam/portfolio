import * as fc from "fast-check";
import { afterEach, describe, expect, it, vi } from "vitest";
import { splitLinks } from "./ask/links";
import { MAX_QUESTION, cleanQuestion } from "./ask/question";
import { SUGGESTIONS, pickSuggestions } from "./ask/suggestions";
import { createThrottle } from "./ask/throttle";
import { GLANCE_MAX_OFFSET, LID_CLOSED_Y, PUPIL_DILATE_SCALE, nextGlanceTarget } from "./blink";
import { FULL_INTRO_TIMING, SHORT_INTRO_TIMING, selectIntroTiming } from "./intro";
import { OWL_EYES, OWL_LIDS } from "./owl";
import { peekAnchor } from "./peek";
import { easeInOutCubic, interpolateRect, perchProgress, pupilOffset } from "./perch";
import { INTRO_SEEN_KEY, THEME_STORAGE_KEY, themeScript } from "./theme";
import { formatManilaTime } from "./time";
import { clampDescription, getSelectedProjects, resolveNextCaseStudy } from "./work";

// What the code assumes but never states. Each property holds for every input, not one example.

const EPS = 1e-6;
/** Evenly spread, unlike fc.double, which samples by bit pattern and crowds around zero. */
const real = (min: number, max: number) =>
  fc.integer({ min: 0, max: 4096 }).map((i) => min + ((max - min) * i) / 4096);
const px = real(-5000, 5000);
const rect = fc.record({ left: px, top: px, width: real(1, 2000) });

describe("perch", () => {
  it("easing stays in [0, 1], never runs backwards, and mirrors around 0.5", async () => {
    await fc.assert(
      fc.property(real(-2, 3), real(-2, 3), (a, b) => {
        const [lo, hi] = a < b ? [a, b] : [b, a];
        expect(easeInOutCubic(lo)).toBeGreaterThanOrEqual(0);
        expect(easeInOutCubic(hi)).toBeLessThanOrEqual(1);
        expect(easeInOutCubic(lo)).toBeLessThanOrEqual(easeInOutCubic(hi) + EPS);
        expect(easeInOutCubic(a) + easeInOutCubic(1 - a)).toBeCloseTo(1, 6);
      }),
    );
  });

  it("the owl never leaves the span between its two slots", async () => {
    await fc.assert(
      fc.property(rect, rect, px, real(1, 3000), fc.boolean(), (from, to, scrollY, vh, reduced) => {
        const pose = interpolateRect(from, to, perchProgress(scrollY, vh), reduced);
        for (const [v, a, b] of [[pose.x, from.left, to.left], [pose.y, from.top, to.top], [pose.width, from.width, to.width]]) {
          expect(v).toBeGreaterThanOrEqual(Math.min(a, b) - EPS);
          expect(v).toBeLessThanOrEqual(Math.max(a, b) + EPS);
          // Reduced motion only ever shows an endpoint.
          if (reduced) expect(Math.min(Math.abs(v - a), Math.abs(v - b))).toBeLessThan(EPS);
        }
      }),
    );
  });
});

describe("owl eyes", () => {
  const eyes = [OWL_EYES.left, OWL_EYES.right];

  it("a fully dilated pupil stays inside its eye wherever the owl looks", async () => {
    const pointer = fc.tuple(px, px, px, px).map(([x, y, cx, cy]) => pupilOffset(x, y, cx, cy, GLANCE_MAX_OFFSET));
    const idle = fc.tuple(real(0, 1), real(0, 1)).map((r) => {
      let i = 0;
      return nextGlanceTarget(GLANCE_MAX_OFFSET, () => r[i++]);
    });
    await fc.assert(
      fc.property(fc.oneof(pointer, idle), (o) => {
        for (const { cx, cy, r, pupil } of eyes) {
          const reach = Math.hypot(pupil.cx + o.x - cx, pupil.cy + o.y - cy) + pupil.r * PUPIL_DILATE_SCALE;
          expect(reach).toBeLessThanOrEqual(r);
        }
      }),
    );
  });

  it("a blink hides the whole eye in both themes, and open lids don't", async () => {
    await fc.assert(
      fc.property(fc.constantFrom("day", "night"), fc.constantFrom("left", "right"), real(0, 2 * Math.PI), (theme, side, angle) => {
        // The first two vertices are the lid edge; the eye shows below it.
        const [[x0, y0], [x1, y1]] = OWL_LIDS[theme][side].split(" ").map((p) => p.split(",").map(Number));
        const lidY = (x: number) => y0 + ((y1 - y0) * (x - x0)) / (x1 - x0);
        const { cx, cy, r } = OWL_EYES[side];
        const x = cx + r * Math.cos(angle);
        expect(lidY(x) + LID_CLOSED_Y).toBeGreaterThan(cy + r * Math.sin(angle));
        expect(lidY(cx)).toBeLessThan(cy + r);
      }),
    );
  });
});

describe("intro", () => {
  it("every device gets a timeline whose beats finish before the flight they lead into", async () => {
    await fc.assert(
      fc.property(fc.nat(8000), fc.option(real(-4, 256), { nil: undefined }), (width, cores) => {
        const t = selectIntroTiming(width, cores);
        expect([FULL_INTRO_TIMING, SHORT_INTRO_TIMING]).toContain(t);
        if (width < 640) expect(t).toBe(SHORT_INTRO_TIMING);
        for (const end of [t.lidsAt + t.lidsDuration, t.beakAt + t.beakDuration, t.vAt + t.vDuration, t.pupilAt + t.pupilDuration, t.glowSettleAt + t.glowSettleDuration]) {
          expect(end).toBeLessThanOrEqual(t.flyAt + EPS);
        }
        for (const end of [t.pupilResetDuration, t.curtainDuration, t.themeAt + t.themeDuration]) {
          expect(end).toBeLessThanOrEqual(t.flyDuration + EPS);
        }
      }),
    );
  });
});

describe("work preview", () => {
  it("never covers row text, never leaves the list, and stays below the header when it fits", async () => {
    const layout = fc.record({
      list: fc.record({ top: px, right: real(0, 4000), bottom: px }),
      rowCenterY: px,
      textRight: real(0, 4000),
      arrowLeft: real(0, 4000),
      box: fc.record({ width: real(1, 400), height: real(1, 300) }),
      headerBottom: real(0, 200),
      viewportHeight: real(300, 3000),
    });
    await fc.assert(
      fc.property(layout, (l) => {
        const at = peekAnchor(l);
        const room = l.list.right - l.textRight - 16 >= l.box.width;
        if (!at) {
          expect(room && l.textRight > EPS).toBe(false);
          return;
        }
        expect(at.x).toBeGreaterThanOrEqual(l.textRight + 16 - EPS);
        expect(at.x + l.box.width).toBeLessThanOrEqual(l.list.right + EPS);
        const top = Math.max(l.list.top, l.headerBottom + 12);
        if (top + l.box.height <= Math.min(l.list.bottom, l.viewportHeight - 16) - EPS) {
          expect(at.y - l.box.height / 2).toBeGreaterThanOrEqual(top - EPS);
        }
      }),
      { numRuns: 500 },
    );
  });
});

describe("theme script", () => {
  const BLOCKED = Symbol("storage throws");
  const storage = (key: string, value: unknown) => ({
    getItem(k: string) {
      if (value === BLOCKED) throw new Error("SecurityError");
      return k === key ? value : null;
    },
  });

  // The input space is finite, so this checks all of it.
  it("follows stored choice, then the system, in every combination of settings", () => {
    for (const stored of [null, "day", "night", "junk", BLOCKED])
      for (const dark of [true, false])
        for (const reduced of [true, false])
          for (const seen of [null, "1", BLOCKED])
            for (const pathname of ["/", "/ask"]) {
              const classes = new Set<string>();
              const root = { classList: { add: (c: string) => classes.add(c) }, dataset: {} as Record<string, string> };
              const matchMedia = (q: string) => ({ matches: q.includes("dark") ? dark : reduced });
              new Function("document", "localStorage", "sessionStorage", "matchMedia", "location", themeScript)(
                { documentElement: root }, storage(THEME_STORAGE_KEY, stored), storage(INTRO_SEEN_KEY, seen), matchMedia, { pathname },
              );
              expect(root.dataset.theme).toBe(stored === "day" || stored === "night" ? stored : dark ? "night" : "day");
              expect(classes.has("js")).toBe(true);
              expect(classes.has("intro")).toBe(pathname === "/" && !reduced && seen === null);
              expect(root.dataset.perch).toBe(pathname === "/" ? "hero" : undefined);
            }
  });
});

describe("ask", () => {
  it("cleanQuestion never throws, and what it accepts is trimmed, bounded and stable", async () => {
    const body = fc.oneof(fc.anything(), fc.record({ question: fc.string({ maxLength: MAX_QUESTION + 50 }) }));
    await fc.assert(
      fc.property(body, (b) => {
        const res = cleanQuestion(b);
        if (!res.ok) {
          expect(res.error).toBeTruthy();
          return;
        }
        expect(res.question.length).toBeGreaterThan(0);
        expect(res.question.length).toBeLessThanOrEqual(MAX_QUESTION);
        expect(cleanQuestion({ question: res.question })).toEqual(res);
      }),
    );
  });

  it("suggestions are three different valid questions, and every one gets a turn", async () => {
    for (const q of SUGGESTIONS) expect(cleanQuestion({ question: q })).toEqual({ ok: true, question: q });
    await fc.assert(
      fc.property(fc.array(fc.integer({ min: 0, max: 999 }), { minLength: 3, maxLength: 3 }), (rolls) => {
        let i = 0;
        const picked = pickSuggestions(3, () => rolls[i++] / 1000);
        expect(new Set(picked).size).toBe(3);
        for (const q of picked) expect(SUGGESTIONS).toContain(q);
      }),
    );
    const firsts = SUGGESTIONS.map((_, i) => pickSuggestions(1, () => (i + 0.5) / SUGGESTIONS.length)[0]);
    expect(firsts).toEqual(SUGGESTIONS);
  });

  it("splitLinks loses no text and only links valid https URLs, without markdown or punctuation", async () => {
    const chunk = fc.oneof(fc.string(), fc.constantFrom("https://", "https://a.co/x", "**", ".", "](", ")", " ", "javascript:", "…"));
    await fc.assert(
      fc.property(fc.array(chunk).map((c) => c.join("")), (text) => {
        const parts = splitLinks(text);
        expect(parts.map((p) => p.text).join("")).toBe(text);
        for (const { text: shown, href } of parts) {
          if (href === undefined) continue;
          expect(href).toBe(shown);
          expect(new URL(href).protocol).toBe("https:");
          expect(href).not.toMatch(/[\s<>"'*.,]$/);
        }
      }),
      { numRuns: 1000 },
    );
  });

  it("throttle accepts at most max hits per window, refuses only then, and forgets idle callers", async () => {
    const windowMs = 1000;
    const hits = fc.array(fc.record({ key: fc.constantFrom("a", "b", "c", "d"), wait: fc.nat(700) }), { maxLength: 60 });
    await fc.assert(
      fc.property(hits, fc.integer({ min: 1, max: 4 }), (sequence, max) => {
        let t = 0;
        const throttle = createThrottle({ windowMs, max, now: () => t });
        let accepted: Array<{ key: string; at: number }> = [];
        for (const { key, wait } of sequence) {
          t += wait;
          accepted = accepted.filter((h) => t - h.at < windowMs);
          const full = accepted.filter((h) => h.key === key).length >= max;
          expect(throttle.hit(key)).toBe(full);
          if (full) continue;
          accepted.push({ key, at: t });
          expect(throttle.size).toBe(new Set(accepted.map((h) => h.key)).size);
        }
      }),
    );
  });
});

describe("content helpers", () => {
  it("clampDescription fits the limit and never cuts a word", async () => {
    const words = fc.array(fc.stringMatching(/^[a-z]{1,12}[,.;:]?$/), { minLength: 1, maxLength: 60 });
    await fc.assert(
      fc.property(words, fc.integer({ min: 20, max: 200 }), (list, max) => {
        const text = list.join(" ");
        const out = clampDescription(text, max);
        expect(out.length).toBeLessThanOrEqual(max);
        if (out === text) return;
        const kept = out.slice(0, -1);
        expect(text.startsWith(kept)).toBe(true);
        expect(text[kept.length]).toMatch(/[\s,;:.]/);
      }),
    );
  });

  it("following the footer links from any case study visits all of them", () => {
    const all = getSelectedProjects().map((p) => p.slug);
    for (const start of all) {
      const visited = new Set<string>();
      for (let slug = start; !visited.has(slug); slug = resolveNextCaseStudy(slug)!.project.slug) visited.add(slug);
      expect([...visited].sort(), `from ${start}`).toEqual([...all].sort());
    }
  });

  it("Manila time is UTC+8 as HH:MM, midnight included", async () => {
    await fc.assert(
      fc.property(fc.date({ min: new Date("2000-01-01"), max: new Date("2100-01-01"), noInvalidDate: true }), (date) => {
        expect(formatManilaTime(date)).toBe(new Date(date.getTime() + 8 * 3_600_000).toISOString().slice(11, 16));
      }),
    );
  });
});

describe("site url", () => {
  afterEach(() => {
    vi.unstubAllEnvs();
    vi.resetModules();
  });

  it.each(["", "https://seolyam.com", "https://seolyam.com/", "https://seolyam.com//"])("is absolute with no trailing slash for env %j", async (env) => {
    vi.stubEnv("NEXT_PUBLIC_SITE_URL", env);
    vi.resetModules();
    const { site } = await import("./site");
    expect(site.url).toBe("https://seolyam.com");
  });
});
