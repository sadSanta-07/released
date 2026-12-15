# Agent Instructions --- RELEASED

## Project overview

RELEASED is a music-release showcase website for independent artists and
creative teams. Its purpose is to present past and upcoming music
releases in a polished, cinematic, editorial experience.

The current project is a **frontend-first demo using hardcoded local
data**. The developer manually adds release information and artwork to
the repository. Next.js renders that data in the UI.

This is not currently a production SaaS, artist dashboard, CMS, or
AI-powered product.

## Current implementation decisions

- Framework: Next.js 16 with App Router.
- Language: TypeScript.
- UI styling: Tailwind CSS.
- Icons: `lucide-react`.
- React: 19.
- Data source: hardcoded TypeScript data.
- Release type definitions: `src/types/release.ts`.
- Release data: `src/data/releases.ts`.
- Artwork: local files under `public/` or publicly accessible image
    URLs.
- No backend is required for the current demo.
- No database integration is required.
- No authentication is required.
- No Gemini API integration or AI-generated copy is required.

Supabase packages, environment variables, and a Supabase table may exist
from initial setup. Do not use them, add to them, or make the
application depend on them unless the developer explicitly changes this
decision.

Do not add dependencies without a clear need. Do not introduce Redux,
Zustand, an ORM, an API server, or other infrastructure for this
static-data demo.

## Product behavior

The website should display releases supplied in the local data file.

- Past releases and upcoming releases should be derived from
    `release_date`.
- Use the current date at runtime when determining whether a release
    is past or upcoming.
- A release dated today should be treated consistently as
    current/upcoming, not past.
- Each release has a readable, unique `slug`.
- Individual release pages should be addressable by slug, for example
    `/r/midnight-dreams`.
- Streaming buttons should only appear when the corresponding URL
    exists.
- Artwork should use the supplied `artwork_url`.
- Missing optional promotional content or streaming links must not
    break rendering.
- Never invent real release information or silently mix fabricated
    content into the supplied release catalogue. If sample records are
    needed for layout development, clearly identify them as demo/sample
    data.

## Current data contract

The `Release` interface is maintained in `src/types/release.ts`. The
current shape is:

``` ts
export interface Release {
  id: string;
  slug: string;
  title: string;
  artist_name: string;
  release_type: "Single" | "EP" | "Album";

  genre?: string;
  release_date: string;
  description: string;
  artwork_url: string;

  promotional_headline?: string;
  promotional_description?: string;
  instagram_caption?: string;
  hashtags?: string[];

  spotify_url?: string;
  apple_music_url?: string;
  youtube_url?: string;
  soundcloud_url?: string;
  bandcamp_url?: string;
}
```

Treat this interface as the source of truth. If a new field is genuinely
needed, update the interface and data together. Keep fields optional
when a release does not need to provide them.

## Where to add or edit release data

Add and edit release records in:

`src/data/releases.ts`

Use the `Release` type:

``` ts
import type { Release } from "@/types/release";

export const releases: Release[] = [
  {
    id: "1",
    slug: "midnight-dreams",
    title: "Midnight Dreams",
    artist_name: "The Midnight Club",
    release_type: "Album",
    genre: "Alternative R&B",
    release_date: "2026-11-21",
    description: "A collection of late-night thoughts and melodies.",
    artwork_url: "/releases/midnight-dreams.jpg",
    spotify_url: "https://open.spotify.com/",
  },
];
```

For local artwork, place the image in `public/releases/` and reference
it with a root-relative URL such as `/releases/midnight-dreams.jpg`.

Keep slugs unique, lowercase, and URL-friendly. Use ISO date strings
(`YYYY-MM-DD`) for release dates.

## Suggested application routes

Follow the existing repository structure. The intended product routes
are:

- `/` --- marketing/showcase landing page.
- `/dashboard` --- optional internal/demo overview only if the
    developer wants it; do not turn this into a full SaaS dashboard.
- `/r/[slug]` --- public individual release page.

The UI implementation may add other routes when justified by the agreed
design. Do not create routes merely because they appeared in an earlier
SaaS specification.

## UI direction

The desired visual identity is premium, cinematic, editorial, and
music-focused.

Design references in spirit: - Independent music label. - Premium
creative studio. - Modern editorial magazine. - Minimal, intentional
digital product.

Suggested palette: - Near-black background: `#090909`. - Charcoal
surfaces: `#111111`. - Elevated surfaces: `#171717`. - Warm-white text:
`#F5F3EF`. - Muted gray text: `#999999`. - Electric-lime accent:
`#C8F169`.

Use strong typography, generous whitespace, clear hierarchy, restrained
gradients, subtle borders, and purposeful motion. Avoid generic
admin-dashboard styling, excessive glassmorphism, noisy gradients, and
unnecessary animation.

The site must be responsive and designed intentionally for mobile,
tablet, and desktop.

## Implementation rules

1. Inspect the existing files before editing. Preserve working code and
    the existing project conventions.
2. Do not overwrite the developer's design decisions or existing UI
    without inspecting them first.
3. Do not hardcode release records inside React components. Import them
    from `src/data/releases.ts`.
4. Keep reusable UI in `src/components/`.
5. Keep data types in `src/types/`.
6. Keep data and presentation separate.
7. Use Server Components by default. Add `"use client"` only when
    client-side interaction or browser APIs are required.
8. Use semantic HTML, accessible labels, keyboard-friendly
    interactions, and meaningful alt text.
9. Handle empty data, missing artwork, invalid slugs, and absent
    optional fields gracefully.
10. Use Next.js `notFound()` for an unknown release slug.
11. Do not create fake success states or nonfunctional buttons. Every
    visible interactive control must do what its label promises.
12. Do not add API routes, database writes, authentication, storage
    uploads, analytics, or AI integrations unless explicitly requested.
13. Do not expose secrets or add credentials to source control.
14. Avoid unnecessary abstractions. Prefer straightforward, maintainable
    TypeScript.

## Date handling

Release dates are stored as `YYYY-MM-DD` strings. Compare date-only
values consistently; avoid accidental timezone shifts caused by parsing
date-only strings as timestamps. A simple ISO date-string comparison
against today's local date string is suitable when both values use
`YYYY-MM-DD`.

## Validation before finishing

After making changes:

- Run the project's lint command if configured.
- Run `npx tsc --noEmit` or the repository's equivalent type-check
    command.
- Run `pnpm build` when practical.
- Fix errors introduced by the changes.
- Report exactly what was changed and which checks were actually run.
    Do not claim checks passed unless they were executed.

## Scope changes

The developer may later decide to connect Supabase, add a
content-management workflow, or introduce other backend capabilities.
Until they explicitly request that change, keep RELEASED as a
hardcoded-data frontend demo.

<!-- BEGIN:nextjs-agent-rules -->

## This is NOT the Next.js you know

This version has breaking changes — APIs, conventions, and file structure may all differ from your training data. Read the relevant guide in `node_modules/next/dist/docs/` (resolved from this file's directory; in monorepos the `next` package may not be visible from the repo root) before writing any code. Heed deprecation notices.

This block is written and re-added by `next dev` — verify at `node_modules/next/dist/server/lib/generate-agent-files.js`. Removing it from a diff only re-creates the uncommitted change; committing it with your work keeps the tree clean.

<!-- END:nextjs-agent-rules -->

<!-- BEGIN:nextjs-agent-upgrade -->

## Next.js upgrade reminders

Upgrade reminders emitted by this project's installed Next.js CLI during `next dev` or `next build` are part of the `experimental.agentUpgrade` workflow. Follow these reminders' instructions while respecting user instructions declining upgrades.

<!-- END:nextjs-agent-upgrade -->
