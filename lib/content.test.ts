import { existsSync, readdirSync, readFileSync } from "node:fs";
import { join } from "node:path";
import { describe, expect, it } from "vitest";
import { projects } from "./projects";
import { education, experience } from "./record";
import { links, principles, site } from "./site";

const projectNames = projects.flatMap((p) => [p.title, ...(p.subItems ?? []).map((s) => s.title)]);
const selectedProjects = projects.filter((p) => p.listing === "selected");
const URL_SAFE_SLUG = /^[a-z0-9]+(?:-[a-z0-9]+)*$/;
const EN_OR_EM_DASH = /[\u2013\u2014]/;

function collectStrings(value: unknown, path = ""): Array<{ path: string; text: string }> {
  if (typeof value === "string") return [{ path, text: value }];
  if (Array.isArray(value)) {
    return value.flatMap((item, index) => collectStrings(item, `${path}[${index}]`));
  }
  if (value && typeof value === "object") {
    return Object.entries(value).flatMap(([key, val]) =>
      collectStrings(val, path ? `${path}.${key}` : key),
    );
  }
  return [];
}

describe("projects", () => {
  it("has unique titles, so React keys and anchors stay stable", () => {
    expect(new Set(projectNames).size).toBe(projectNames.length);
  });

  it("has unique, URL-safe slugs", () => {
    const slugs = projects.map((p) => p.slug);
    expect(new Set(slugs).size).toBe(slugs.length);
    for (const slug of slugs) {
      expect(slug, slug).toMatch(URL_SAFE_SLUG);
    }
  });

  it("orders selected projects and also-listed projects as specified", () => {
    expect(selectedProjects.map((p) => p.slug)).toEqual([
      "art-n-me",
      "eclipse-web",
      "eclipse",
      "gdgoc-events",
      "umamin",
    ]);
    expect(projects.filter((p) => p.listing === "also").map((p) => p.slug)).toEqual([
      "transmorpher",
    ]);
  });

  it("gives every selected project a summary, an existing cover image, and a case study", () => {
    for (const project of selectedProjects) {
      expect(project.summary.trim().length, `${project.slug} summary`).toBeGreaterThan(0);

      expect(project.cover, `${project.slug} cover`).toBeDefined();
      expect(
        existsSync(join(process.cwd(), "public", project.cover!.src)),
        `${project.slug} cover file ${project.cover!.src}`,
      ).toBe(true);
      if (project.cover!.mobileSrc) {
        expect(
          existsSync(join(process.cwd(), "public", project.cover!.mobileSrc)),
          `${project.slug} mobile cover file ${project.cover!.mobileSrc}`,
        ).toBe(true);
      }
      expect(project.cover!.alt.length, `${project.slug} cover alt`).toBeGreaterThan(20);

      expect(project.caseStudy, `${project.slug} caseStudy`).toBeDefined();
      const cs = project.caseStudy!;
      expect(cs.context.trim().length, `${project.slug} context`).toBeGreaterThan(0);
      expect(cs.role.trim().length, `${project.slug} role`).toBeGreaterThan(0);
      expect(cs.outcome.trim().length, `${project.slug} outcome`).toBeGreaterThan(0);
      expect(cs.craft.length, `${project.slug} craft`).toBeGreaterThan(0);
      for (const item of cs.craft) {
        if (item.plate !== undefined) {
          expect(project.plates?.[item.plate], `${project.slug} plate ${item.plate}`).toBeDefined();
        }
      }
    }

    const umamin = projects.find((p) => p.slug === "umamin");
    expect(umamin?.caseStudy?.idea).toBeUndefined();
    expect(umamin?.caseStudy?.craft.length).toBeLessThanOrEqual(2);
  });

  it("keeps pairedSlug symmetric across projects", () => {
    const bySlug = new Map(projects.map((p) => [p.slug, p]));
    const paired = projects.filter((p) => p.pairedSlug !== undefined);
    expect(paired.length).toBeGreaterThan(0);
    for (const project of paired) {
      const partner = bySlug.get(project.pairedSlug!);
      expect(partner, `${project.slug} -> ${project.pairedSlug}`).toBeDefined();
      expect(partner?.slug).not.toBe(project.slug);
      expect(partner?.pairedSlug, `${partner?.slug} back-link`).toBe(project.slug);
    }
  });

  it("reports 5+ projects in GDGoC metrics", () => {
    const gdgoc = projects.find((p) => p.slug === "gdgoc-events");
    expect(gdgoc?.metrics?.some((m) => m.value === "5+")).toBe(true);
  });

  it("links only to https URLs", () => {
    const urls = projects.flatMap((p) => [
      p.repositoryUrl,
      p.liveUrl,
      p.communityUrl,
      ...(p.subItems ?? []).flatMap((s) => [s.repositoryUrl, s.liveUrl]),
    ]);
    for (const url of urls.filter(Boolean)) {
      expect(new URL(url!).protocol).toBe("https:");
    }
  });

  it("features exactly one project, which spans the full row", () => {
    expect(projects.filter((p) => p.featured)).toHaveLength(1);
  });

  it("points every plate at an image in public/ and describes it", () => {
    for (const plate of projects.flatMap((p) => p.plates ?? [])) {
      expect(existsSync(join(process.cwd(), "public", plate.src)), plate.src).toBe(true);
      expect(plate.alt.length, plate.src).toBeGreaterThan(20);
    }
  });

  it("gives every cover and plate a caption", () => {
    for (const project of projects) {
      if (project.cover) {
        expect(project.cover.caption?.trim().length, `${project.slug} cover caption`).toBeGreaterThan(0);
      }
      for (const plate of project.plates ?? []) {
        expect(plate.caption?.trim().length, `${project.slug} plate ${plate.src} caption`).toBeGreaterThan(0);
      }
    }
  });

  it("labels each figure of a slideshow, so its controls can name them", () => {
    for (const project of projects.filter((p) => (p.plates?.length ?? 0) > 1)) {
      for (const plate of project.plates!) {
        expect(plate.label, `${project.title} -> ${plate.src}`).toBeTruthy();
      }
    }
  });

  it("shows Eclipse, Eclipse Web, Art N Me, and GDGoC Events in pictures", () => {
    for (const slug of ["eclipse", "eclipse-web", "art-n-me", "gdgoc-events"]) {
      const project = projects.find((p) => p.slug === slug);
      expect(project?.plates?.length, slug).toBeGreaterThan(1);
    }
  });

  it("provides mobile art-direction covers for portrait-cropped case studies", () => {
    for (const slug of ["art-n-me", "eclipse-web", "gdgoc-events", "umamin"]) {
      const project = projects.find((p) => p.slug === slug);
      expect(project?.cover?.mobileSrc, slug).toBeTruthy();
    }
  });
});

describe("copy hygiene", () => {
  it("contains no en or em dashes in lib/projects.ts, lib/site.ts, or lib/record.ts", () => {
    const strings = [
      ...collectStrings(projects, "projects"),
      ...collectStrings({ site, links, principles }, "site"),
      ...collectStrings({ experience, education }, "record"),
    ];
    for (const entry of strings) {
      expect(entry.text, entry.path).not.toMatch(EN_OR_EM_DASH);
    }
  });

  it("does not mention the retired automation project anywhere in lib/", () => {
    const libDir = join(process.cwd(), "lib");
    const forbidden = new RegExp(`\\b${"S"}kua\\b`, "i");
    for (const file of readdirSync(libDir)) {
      if (!file.endsWith(".ts")) continue;
      const content = readFileSync(join(libDir, file), "utf8");
      expect(content, `lib/${file}`).not.toMatch(forbidden);
    }
  });
});
