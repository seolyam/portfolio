import { existsSync } from "node:fs";
import { join } from "node:path";
import { describe, expect, it } from "vitest";
import { arsenal } from "./arsenal";
import { projects } from "./projects";
import { experience } from "./record";

const projectNames = projects.flatMap((p) => [p.title, ...(p.subItems ?? []).map((s) => s.title)]);
const recordText = experience.flatMap((e) => e.points).join(" ");

describe("arsenal", () => {
  it("points every group at a project or record entry on this page", () => {
    for (const group of arsenal) {
      for (const name of group.proof) {
        const onPage = projectNames.includes(name) || recordText.includes(name);
        expect(onPage, `${group.title} → "${name}"`).toBe(true);
      }
    }
  });

  it("names AI tooling and proves it with Art N Me", () => {
    const ai = arsenal.find((group) => group.items.includes("AI SDK"));
    expect(ai?.proof).toContain("Art N Me");
  });
});

describe("projects", () => {
  it("has unique titles, so React keys and anchors stay stable", () => {
    expect(new Set(projectNames).size).toBe(projectNames.length);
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

  it("labels each figure of a slideshow, so its controls can name them", () => {
    for (const project of projects.filter((p) => (p.plates?.length ?? 0) > 1)) {
      for (const plate of project.plates!) {
        expect(plate.label, `${project.title} → ${plate.src}`).toBeTruthy();
      }
    }
  });

  it("shows Eclipse and Eclipse Web in pictures", () => {
    for (const title of ["Eclipse", "Eclipse Web"]) {
      const project = projects.find((p) => p.title === title);
      expect(project?.plates?.length, title).toBeGreaterThan(1);
    }
  });
});
