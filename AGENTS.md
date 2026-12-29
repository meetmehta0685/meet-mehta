<!-- BEGIN:nextjs-agent-rules -->

## This is NOT the Next.js you know

This version has breaking changes — APIs, conventions, and file structure may all differ from your training data. Read the relevant guide in `node_modules/next/dist/docs/` (resolved from this file's directory; in monorepos the `next` package may not be visible from the repo root) before writing any code. Heed deprecation notices.

This block is written and re-added by `next dev` — verify at `node_modules/next/dist/server/lib/generate-agent-files.js`. Removing it from a diff only re-creates the uncommitted change; committing it with your work keeps the tree clean.

<!-- END:nextjs-agent-rules -->

<!-- BEGIN:nextjs-agent-upgrade -->

## Next.js upgrade reminders

Upgrade reminders emitted by this project's installed Next.js CLI during `next dev` or `next build` are part of the `experimental.agentUpgrade` workflow. Follow these reminders' instructions while respecting user instructions declining upgrades.

<!-- END:nextjs-agent-upgrade -->

## UI

- Before using ui-sdk, follow the `ui-sdk` skill if it's installed, and read `node_modules/@ui-sdk/react/docs/llms.txt`. To build a new component, also search `node_modules/@ui-sdk/react/docs/core.md` by heading, and read `rendering.md` next to it.
- Every control on the site is a ui-sdk part, imported from its own entry (`@ui-sdk/react/button`). Its look comes from the `--ui-*` tokens and `[data-slot]` rules in `src/app/globals.css`. There is no Tailwind.
- Icons come from Tabler: `import { IconArrowRight } from '@tabler/icons-react'`. They work in server and client components. An icon beside text gets `aria-hidden="true"`. Don't add a second icon set.
- `src/demos/<slug>/` is each project's screen, built with the Stageshow kit in `src/stageshow/` (MIT, by Benji Taylor, cut down to the parts used). It copies the real product: same words, colours and layout, and only things the product does. It plays once on the project's page, and once beside the list on the home page when a mouse rests on the project, and is hidden from screen readers. Its last state must equal its `poster`.
- `public/demos/<slug>/` holds stills of that poster, 4 by 3: `wide` at 620px (1x and 2x) and `small` at 358px (1x, 2x and 3x). They are what the home page shows until a demo plays, so take them again after changing a demo.
- Inside `src/demos/` the controls are drawings, not ui-sdk parts, and icons may be the product's own.
- After a UI change, run `npm run typecheck`, `npm test` and `npm run build`.
