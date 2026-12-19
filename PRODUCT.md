# Product

<!-- impeccable:product-schema 1 -->

## Platform

web

## Users
Primary: recruiters and HR screening candidates for full-stack and SDE roles. They skim for under a minute and need role, proof and résumé at once, with depth a click away. Secondary: the engineers they forward the link to.

## Product Purpose
Meet Mehta's portfolio. Success is a recruiter emailing Meet or downloading the résumé, and remembering the projects they could play with.

## Positioning
Meet's projects plan for failure: ClipSync rebuilds images from lost chunks, PrepRoom switches to curated questions when its AI is down, and Food Rescue Network finds another volunteer when an offer expires. Visitors can break small simulations of these systems and watch them recover.

## Capabilities and Constraints
- Next.js static export (`output: 'export'`, trailing slashes). A home page plus `/work/<slug>/` for each of six main projects.
- Content lives in `src/data/site.ts`.
- Wording may be rewritten; facts may not change.
- The site shows six main projects. The "More work" section was removed at the owner's request; smaller projects live on GitHub.
- The home page stays short: opening, a list of all six projects, a short About me, experience and contact in about three screens on desktop. No project gallery and no game, at the owner's request. 3D belongs to the project pages.
- Dark until the visitor picks light.
- Demos run in the browser and must be labelled as simulations.

## Evidence on Hand
- Résumés: `public/Meet_Mehta_FullStack.pdf` and `public/Meet_Mehta_SDE.pdf`. Project screenshots: `public/shots/`.
- Internship: Appendo, May to July 2026. Adani University, B.Tech CSE (AI and ML), 2023 to 2027.
- Portrait: `public/meet.webp`, a cut-out.
- No testimonials, user counts or production metrics. Do not invent any.

## Product Principles
1. Role, proof and résumé are reachable in the first screen.
2. Show the system working; do not only describe it.
3. State known limits plainly.
4. Never gate the work behind an intro or loader.
