/**
 * Grouped by what each set of tools is for, not by tool type. Recruiters still scan
 * for the names; hiring managers look for where they were used, so every group
 * points at a project on this page.
 */
export const arsenal = [
  {
    title: "Interface",
    summary: "Typed, responsive product UI, rendered on the server where it counts.",
    items: ["TypeScript", "React", "Next.js", "Tailwind CSS"],
    proof: ["Art N Me", "GDGOC Event Platform"],
  },
  {
    title: "Backend & data",
    summary: "Schemas, queries, auth and game-to-web sync behind the interface.",
    items: ["Node.js", "PostgreSQL / Supabase", "SQL", "Drizzle ORM", "Turso"],
    proof: ["Art N Me", "Eclipse Web", "Transmorpher Hub"],
  },
  {
    title: "AI",
    summary: "The model extracts, code decides, staff approve. Structured output, guardrails and live evals.",
    items: ["AI SDK", "Vercel AI Gateway", "Gemini", "Zod schemas", "LLM evals"],
    proof: ["Art N Me"],
  },
  {
    title: "3D",
    summary: "Real-time 3D in the browser, from a 360° apparel customizer to game items on a character.",
    items: ["Three.js", "React Three Fiber"],
    proof: ["Art N Me", "Eclipse Web"],
  },
  {
    title: "Game clients",
    summary: "Client-side scripts, mods and automation for native game clients.",
    items: ["C++", "Python", "Direct3D 9", "Lua", "C#"],
    proof: ["Eclipse", "Transmorpher", "Skua"],
  },
  {
    title: "Quality & delivery",
    summary: "Unit, end-to-end and model tests, QA at 3M users, and CI from first commit to production.",
    items: ["Vitest", "Playwright", "QA testing", "Git", "GitHub Actions", "Vercel", "Railway"],
    proof: ["Umamin", "Art N Me", "GDGOC Event Platform"],
  },
];
