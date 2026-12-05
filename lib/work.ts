import { projects, type Project } from "./projects";

export type NextCaseStudy = {
  label: "The other half" | "Next project";
  project: Project;
};

export function getSelectedProjects(): Project[] {
  return projects.filter((project) => project.listing === "selected");
}

export function getAlsoProjects(): Project[] {
  return projects.filter((project) => project.listing === "also");
}

export function getSelectedProjectBySlug(slug: string): Project | undefined {
  return getSelectedProjects().find((project) => project.slug === slug);
}

/**
 * Resolves the footer link at the bottom of a case study:
 * "The other half" when pairedSlug is set, otherwise "Next project" wrapping to the first.
 */
export function resolveNextCaseStudy(slug: string): NextCaseStudy | null {
  const selected = getSelectedProjects();
  const index = selected.findIndex((project) => project.slug === slug);
  if (index === -1) return null;

  const current = selected[index];
  if (current.pairedSlug) {
    const partner = selected.find((project) => project.slug === current.pairedSlug);
    if (partner) {
      return { label: "The other half", project: partner };
    }
  }

  const next = selected[(index + 1) % selected.length];
  return { label: "Next project", project: next };
}

/** Fits a meta description to search snippets (<= max chars), cutting at a word boundary. */
export function clampDescription(text: string, max = 160): string {
  if (text.length <= max) return text;
  const cut = text.slice(0, max - 1);
  const atWord = cut.slice(0, cut.lastIndexOf(" ")).replace(/[\s,;:.]+$/, "");
  return atWord + "…";
}
