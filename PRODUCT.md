# Product

<!-- impeccable:product-schema 1 -->

## Platform

web

## Users
Primary: recruiters and HR screening candidates for full-stack and SDE roles. They skim for under a minute and need role, proof and résumé at once, with depth a click away. Secondary: the engineers they forward the link to.

## Product Purpose
Meet Mehta's portfolio. Success is a recruiter emailing Meet or reading the résumé, and remembering who Meet is and what Meet has built.

## The idea
The portfolio introduces Meet as a developer. The projects are proof of what Meet can do, not the theme of the site. Within a minute, someone hiring should know who Meet is, what Meet builds and how to get in touch.
1. **Opening**: the name, which shatters as a playful first moment, and a plain line saying what Meet builds.
2. **Projects**: what each one is, what it is built with, and a picture of it working normally.
3. **Project pages**: each project gets its own world, with real depth for engineers.
4. **About, résumé, contact**: a short, true picture of Meet, a résumé that opens to read, and an easy way to make contact.

**Test for a new idea**: does it help someone understand or remember Meet as a developer? If it only explains one project, it goes on that project's page. If it does neither, leave it out.

## What can change and what cannot
- **Looks can change.** In the owner's words, "nothing is sacred, we can always push for better things". The black ground, typeface, grid, layout, cards, scenes and motion are the current choice, not a law. Follow them until a change is agreed with the owner, so the site stays consistent.
- **Quality cannot.** Spacing, type, alignment and timing are deliberate, including hover, focus, loading and error states. Motion has a purpose, answers at once and can be interrupted. Pages load fast, nothing jumps, and everything works by keyboard, on phones and with reduced motion. Only true facts about Meet.
- The name shatter stays, by the owner's choice. How it looks and moves can still improve.
- Aim for one or two memorable things done exceptionally well, with everything around them done right. Not the most effects.

## Positioning
A developer's portfolio. It is about Meet: a full-stack developer who builds web apps in Next.js and backend systems in Go, studies at Adani University and interned at Appendo. The projects are independent of each other and of the site. Each is shown for what it is and does not influence the portfolio's theme. How a project handles failure is a fact about that project, for its own page only.

## Capabilities and Constraints
- Next.js static export (`output: 'export'`, trailing slashes). A home page, `/work/<slug>/` for each of six main projects, and `/resume/` with `/resume/sde/`.
- Content lives in `src/data/site.ts`. The résumé pages read the PDFs in `public/`.
- Nobody has to download the résumé to read it, at the owner's request.
- Wording may be rewritten; facts may not change.
- The site shows six main projects. The "More work" section was removed at the owner's request; smaller projects live on GitHub.
- Simple yet delightful, at the owner's request: no textures, no 3D, one typeface (Hanken Grotesk). The home page is an opening, then Projects, About (experience, education, skills) and Contact.
- Pitch black for everyone, at the owner's request. No light theme. This is a current choice (see above).
- Personality, not a mascot, at the owner's request. Do not invent hobbies, quotes, opinions or numbers.
- The animated scenes are illustrations with sample data, not live demos.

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
