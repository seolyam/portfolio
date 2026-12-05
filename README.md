# Portfolio

Personal site of Lhiam Andrei Lingco, live at [seoldev.vercel.app](https://seoldev.vercel.app). A single page set like a chess game: Opening, Record, Selected moves, Arsenal and Endgame.

## Stack

Next.js (App Router), React, strict TypeScript, Tailwind CSS, GSAP, Vitest.

## Where the content lives

All copy is data, so editing the site rarely means touching a component:

| File | What it holds |
|---|---|
| `lib/site.ts` | Name, bio, contact links, principles, metadata description |
| `lib/projects.ts` | Selected moves: projects, metrics, stacks, links |
| `lib/record.ts` | Experience and education |
| `lib/arsenal.ts` | Tools, grouped by purpose, each pointing at a project |

Every claim must trace to `public/resume.pdf` or the project's repository. `lib/content.test.ts` checks that each Arsenal group names a project that is actually on the page.

## Scripts

```bash
pnpm dev        # local dev server
pnpm test       # vitest
pnpm typecheck  # tsc --noEmit
pnpm lint
pnpm build
```

CI (`.github/workflows/ci.yml`) runs lint, typecheck, test and build on every push.
