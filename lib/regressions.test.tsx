import { readFileSync } from "node:fs";
import * as fc from "fast-check";
import type { ReactNode } from "react";
import { renderToStaticMarkup } from "react-dom/server";
import { afterEach, describe, expect, it, vi } from "vitest";
import sitemap from "@/app/sitemap";
import RootLayout from "@/app/layout";
import NotFound from "@/app/not-found";
import CaseStudyPage from "@/app/work/[slug]/page";
import { CopyButton } from "@/components/copy-button";
import { NumbersBand } from "@/components/home/numbers-band";
import { Statement } from "@/components/home/statement";
import { Hero } from "@/components/home/hero";
import { WorkIndex } from "@/components/home/work-index";
import { NavLinks } from "@/components/nav-links";
import { buildFacts } from "./ask/facts";
import { getSelectedProjects } from "./work";

// Every bug fixed so far whose code still exists, as a property. Names carry the fixing commit.
// Fixes to the retired chess site (f7941bb, f74ea39) have no code left to test.

const nav = vi.hoisted(() => ({ pathname: "/" }));
vi.mock("next/navigation", () => ({
  usePathname: () => nav.pathname,
  useRouter: () => ({}),
  notFound: () => {
    throw new Error("notFound");
  },
}));
vi.mock("next/font/google", () => ({ Geist: () => ({ variable: "" }), Geist_Mono: () => ({ variable: "" }) }));

const html = (node: ReactNode) => renderToStaticMarkup(node);
const textOf = (markup: string) => markup.replace(/<[^>]+>/g, " ").replace(/\s+/g, " ");
const read = (path: string) => readFileSync(new URL(`../${path}`, import.meta.url), "utf8").replace(/\r\n/g, "\n");
const css = read("app/globals.css");
const project = fc.constantFrom(...getSelectedProjects());
const page = async (slug: string) => html(await CaseStudyPage({ params: Promise.resolve({ slug }) }));

afterEach(() => {
  nav.pathname = "/";
  vi.unstubAllEnvs();
});

describe("theme tokens", () => {
  const block = (selector: string) => css.slice(css.indexOf(`\n${selector} {`)).split("\n}")[0];
  const day = block(":root");
  const night = block('[data-theme="night"]');
  const token = (theme: string, name: string) => {
    const find = (src: string) => src.match(new RegExp(`--${name}: (#[0-9a-f]{6})`))?.[1];
    return (find(theme) ?? find(day))!;
  };
  const luminance = (hex: string) =>
    [1, 3, 5]
      .map((i) => parseInt(hex.slice(i, i + 2), 16) / 255)
      .map((c) => (c <= 0.04045 ? c / 12.92 : ((c + 0.055) / 1.055) ** 2.4))
      .reduce((sum, c, i) => sum + c * [0.2126, 0.7152, 0.0722][i], 0);

  it("5101a89: text colours meet AA contrast on the ground in both themes", () => {
    for (const theme of [day, night])
      for (const name of ["ink", "muted", "accent-text"]) {
        const [a, b] = [luminance(token(theme, name)), luminance(token(theme, "ground"))].sort((x, y) => y - x);
        expect((a + 0.05) / (b + 0.05), name).toBeGreaterThanOrEqual(4.5);
      }
  });
});

describe("stacking and visibility rules", () => {
  const rule = (selector: string) => css.slice(css.indexOf(selector)).split("}")[0];
  const z = (selector: string) => Number(rule(`\n${selector} {`).match(/z-index: (\d+)/)![1]);

  it("1ca7fc0: skip link > owl > curtain > blink bars > header > work preview", () => {
    const layout = html(<RootLayout>{null}</RootLayout>);
    const skip = Number(layout.match(/href="#main" class="[^"]*\bz-(\d+)/)![1]);
    const header = Number(layout.match(/site-header fixed[^"]*\bz-(\d+)/)![1]);
    const order = [skip, z(".owl-stage"), z(".nw-intro-curtain"), z(".nw-blink-bars"), header, z(".work-peek")];
    expect(order).toEqual([...new Set(order)].sort((a, b) => b - a));
  });

  it("1ca7fc0, 5101a89: the header mark is hidden until the owl perches, reduced motion included", () => {
    expect(rule('html[data-perch="hero"] .site-header-brand')).toContain("visibility: hidden");
    expect(rule('html[data-perch="hero"] [data-owl-slot="header"]')).toContain("visibility: hidden");
    const reduced = css.slice(css.indexOf("prefers-reduced-motion: reduce"));
    expect(reduced).toMatch(/html\[data-perch="hero"\] \.site-header-brand \{\s*display: none/);
  });

  it("ad182a8: the 404 carries the hook that hides the header owl on phones", () => {
    expect(html(<NotFound />)).toContain("data-not-found");
    expect(css).toMatch(/body:has\(\[data-not-found\]\) \.owl-stage[\s\S]*?visibility: hidden/);
  });

  it("ad182a8: the row flood covers both hairlines", () => {
    expect(rule(".work-row-link::before")).toContain("inset-block: -1px");
  });
});

describe("case studies", () => {
  it("2b0a1bb: the role line names a status only when it isn't Live", async () => {
    await fc.assert(
      fc.property(project, fc.constantFrom("Live", "In development", "Archived"), async (p, status) => {
        const before = p.status;
        p.status = status as typeof before;
        const role = textOf((await page(p.slug)).match(/Role<\/dt><dd[^>]*>(.*?)<\/dd>/)![1]).trim();
        p.status = before;
        expect(role).toBe(status === "Live" ? p.role : `${p.role} · ${status}`);
      }),
    );
  });

  it("5101a89: phones get the phone capture wherever one exists", async () => {
    for (const p of getSelectedProjects()) {
      const source = (await page(p.slug)).match(/<source media="\(max-width: 639px\)"[^>]*>/)?.[0];
      if (p.cover?.mobileSrc) expect(source, p.slug).toContain(encodeURIComponent(p.cover.mobileSrc));
      else expect(source, p.slug).toBeUndefined();
    }
  });

  it("1ca7fc0, ad182a8: the next-project link shows focus and draws the owl's gaze", async () => {
    for (const p of getSelectedProjects()) {
      const link = (await page(p.slug)).match(/<nav aria-label="(?:Next project|The other half)".*?<a [^>]*>/)![0];
      expect(link).toContain("focus-visible:outline-2");
      expect(link).toContain("data-owl-watch");
    }
  });
});

describe("home and navigation", () => {
  it("ad182a8: every work row draws the owl's gaze", () => {
    const rows = html(<WorkIndex />).match(/<a [^>]*work-row-link[^>]*>/g)!;
    expect(rows).toHaveLength(getSelectedProjects().length);
    for (const row of rows) expect(row).toContain("data-owl-watch");
  });

  it("3b0eb34: source labels break only at their separator", () => {
    const sources = html(<NumbersBand />).match(/<p class="[^"]*font-mono[^"]*">.*?<\/p>/g)!;
    expect(sources).toHaveLength(4);
    for (const s of sources) expect(s).toMatch(/nowrap">[^<]+ ·<\/span> <span class="whitespace-nowrap">[^<]+<\/span><\/p>$/);
  });

  it("3b0eb34: the statement repeats no sentence of the hero", () => {
    const hero = textOf(html(<Hero />));
    const sentences = textOf(html(<Statement />)).split(/(?<=\.)\s+/).map((s) => s.trim()).filter(Boolean);
    expect(sentences.length).toBeGreaterThan(3);
    expect(sentences.filter((s) => hero.includes(s))).toEqual([]);
  });

  it("6a5f461: exactly the Work link is current on any page under /work/", async () => {
    await fc.assert(
      fc.property(fc.stringMatching(/^[a-z0-9-]{1,30}$/), (slug) => {
        nav.pathname = `/work/${slug}`;
        const current = html(<NavLinks />).match(/<a [^>]*aria-current[^>]*>[^<]*/g)!;
        expect(current).toHaveLength(1);
        expect(current[0]).toMatch(/>Work$/);
      }),
    );
  });

  it("ad182a8: the copy button keeps to the right edge", async () => {
    await fc.assert(
      fc.property(fc.string(), fc.string(), (value, label) => {
        expect(html(<CopyButton value={value} label={label} />)).toMatch(/^<button[^>]*\bml-auto\b/);
      }),
    );
  });
});

describe("metadata, numbers and dependencies", () => {
  it("5f67808: any Facebook app id is emitted as a property, and none without one", async () => {
    await fc.assert(
      fc.property(fc.stringMatching(/^\d{0,20}$/), (id) => {
        vi.stubEnv("NEXT_PUBLIC_FB_APP_ID", id);
        const meta = html(<RootLayout>{null}</RootLayout>).match(/<meta property="fb:app_id"[^>]*>/)?.[0];
        if (id) expect(meta).toContain(`content="${id}"`);
        else expect(meta).toBeUndefined();
      }),
    );
  });

  it("f2103d4: every mention of a headline metric states the same number", () => {
    const copy = `${buildFacts()} ${textOf(html(<NumbersBand />))}`;
    const stated = (re: RegExp) => new Set([...copy.matchAll(re)].map((m) => m[1]));
    expect(stated(/([\d.]+)(?:M\+?| million) users/g)).toEqual(new Set(["3"]));
    expect(stated(/([\d.]+)(?:M\+?| million) (?:page )?visits/g)).toEqual(new Set(["17.5"]));
    expect(stated(/([\d,]+)\+ concurrent/g)).toEqual(new Set(["1,000"]));
    expect(stated(/([\d,]+)\+ (?:chapter )?members?\b(?! Discord)/g)).toEqual(new Set(["550"]));
    expect(stated(/([\d,]+)\+ (?:member Discord|Discord members)/g)).toEqual(new Set(["900"]));
  });

  it("a869eb0: no locked postcss is below the patched 8.5.23", () => {
    const versions = [...read("pnpm-lock.yaml").matchAll(/^  postcss@(\d+)\.(\d+)\.(\d+):/gm)].map((m) => m.slice(1).map(Number));
    expect(versions.length).toBeGreaterThan(0);
    for (const [major, minor, patch] of versions) {
      expect(major * 1e6 + minor * 1e3 + patch).toBeGreaterThanOrEqual(8_005_023);
    }
  });

  it("the sitemap lists every page the nav and work index link to, once", () => {
    const linked = html(<><NavLinks /><WorkIndex /></>).matchAll(/href="(\/[^"#]*)/g);
    const listed = sitemap().map((e) => new URL(e.url).pathname);
    expect(new Set(listed).size).toBe(listed.length);
    for (const [, path] of linked) expect(listed).toContain(path);
  });
});
