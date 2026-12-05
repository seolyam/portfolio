import { describe, expect, it } from "vitest";
import {
  clampDescription,
  getAlsoProjects,
  getSelectedProjectBySlug,
  getSelectedProjects,
  resolveNextCaseStudy,
} from "./work";

describe("work helpers", () => {
  it("returns the five selected projects in data order and the also project separately", () => {
    expect(getSelectedProjects().map((p) => p.slug)).toEqual([
      "art-n-me",
      "eclipse-web",
      "eclipse",
      "gdgoc-events",
      "umamin",
    ]);
    expect(getAlsoProjects().map((p) => p.slug)).toEqual(["transmorpher"]);
  });

  it("looks up only selected projects by slug", () => {
    expect(getSelectedProjectBySlug("art-n-me")?.title).toBe("Art N Me");
    expect(getSelectedProjectBySlug("transmorpher")).toBeUndefined();
    expect(getSelectedProjectBySlug("nonexistent")).toBeUndefined();
  });

  it("resolves pairedSlug as 'The other half' and wraps the last selected project to the first", () => {
    expect(resolveNextCaseStudy("art-n-me")).toMatchObject({
      label: "Next project",
      project: { slug: "eclipse-web" },
    });
    expect(resolveNextCaseStudy("eclipse-web")).toMatchObject({
      label: "The other half",
      project: { slug: "eclipse" },
    });
    expect(resolveNextCaseStudy("eclipse")).toMatchObject({
      label: "The other half",
      project: { slug: "eclipse-web" },
    });
    expect(resolveNextCaseStudy("gdgoc-events")).toMatchObject({
      label: "Next project",
      project: { slug: "umamin" },
    });
    expect(resolveNextCaseStudy("umamin")).toMatchObject({
      label: "Next project",
      project: { slug: "art-n-me" },
    });
    expect(resolveNextCaseStudy("unknown")).toBeNull();
  });
});

describe("clampDescription", () => {
  it("keeps short text unchanged", () => {
    expect(clampDescription("Short and sweet.")).toBe("Short and sweet.");
  });
  it("cuts long text at a word boundary within the limit", () => {
    const long = "word ".repeat(60).trim();
    const out = clampDescription(long);
    expect(out.length).toBeLessThanOrEqual(160);
    expect(out.endsWith("word…")).toBe(true);
  });
});
