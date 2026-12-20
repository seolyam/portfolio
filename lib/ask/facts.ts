import { projects, type Project } from "../projects";
import { education, experience, type Entry } from "../record";
import { links, principles, site } from "../site";

// The only knowledge the Ask feature has: this site's own verified content
// (lib/site.ts, lib/record.ts, lib/projects.ts), flattened to plain text. A
// change to the site is a change to what the model can say.

function entry(e: Entry): string {
  return [`### ${e.title}, ${e.org} (${e.period})`, ...e.points.map((p) => `- ${p}`)].join("\n");
}

function project(p: Project): string {
  const lines = [`### ${p.title}`, `Role: ${p.role}. Status: ${p.status}.`, `Summary: ${p.summary}`];
  if (p.credit) lines.push(`Credit: ${p.credit}`);
  if (p.description?.length) lines.push(`Description: ${p.description.map((s) => s.text).join("").replace(/\s+/g, " ").trim()}`);
  const cs = p.caseStudy;
  if (cs) {
    lines.push(`Context: ${cs.context}`, `What Lhiam did: ${cs.role}`);
    if (cs.idea) lines.push(`Key idea: ${cs.idea}`);
    for (const c of cs.craft) lines.push(`- ${c.title}: ${c.body}`);
    lines.push(`Outcome: ${cs.outcome}`);
  }
  if (p.metrics?.length) lines.push(`Numbers: ${p.metrics.map((m) => `${m.value} ${m.label}`).join("; ")}`);
  if (p.stack?.length) lines.push(`Stack: ${p.stack.join(", ")}`);
  for (const s of p.subItems ?? []) {
    lines.push(`- Part: ${s.title}. ${s.description} Stack: ${s.stack.join(", ")}. Source: ${s.repositoryUrl}${s.liveUrl ? `. Live: ${s.liveUrl}` : ""}`);
  }
  if (p.listing === "selected") lines.push(`Case study: ${site.url}/work/${p.slug}`);
  if (p.liveUrl) lines.push(`Live: ${p.liveUrl}`);
  if (p.repositoryUrl) lines.push(`Source: ${p.repositoryUrl}`);
  if (p.communityUrl) lines.push(`Community: ${p.communityUrl}`);
  return lines.join("\n");
}

export function buildFacts(): string {
  const contact = links.map((l) => `${l.label}: ${l.href.startsWith("/") ? site.url + l.href : l.href}`);
  return [
    "## Profile",
    `Name: ${site.name}. Role: ${site.role}. Based in the Philippines (UTC+8). Open to roles.`,
    `Summary: ${site.description}`,
    `In Lhiam's words: ${site.bio.lead} ${site.bio.aside}`,
    `Focus: ${site.focus}. ${site.lead}. ${site.scale}. ${site.education}.`,
    `Email: ${site.email}. ${contact.join(". ")}.`,
    "## Principles",
    ...principles.map((p) => `- ${p.title} ${p.body}`),
    "## Experience",
    ...experience.map(entry),
    "## Education",
    ...education.map(entry),
    "## Projects",
    ...projects.map(project),
  ].join("\n");
}
