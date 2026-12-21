# Design: Meet Mehta portfolio

Simple, and about one person: Meet, a developer. The page is plain. The character comes from the name, a red pen and how carefully things are made.

The projects are separate pieces of work shown inside the portfolio. None of them sets its theme, wording or look. A project's colour, story and failure demo stay on its card and its own page.

This file describes the current look. The look may change when the owner agrees to it; the quality may not drop. `PRODUCT.md` has the idea behind the site, the test for new ideas, and what counts as quality.

## Colour
Pitch black (`#000`), for every visitor. White is for names and headings, grey for text. Each project has one hue: deep behind its picture (`--tile`), light for its short description (`--ink`). Other colour comes only from things that are broken for a moment (one gradient, yellow to mint), the light inside a cracked button, the red pen (`--pen`), and the portrait.

## The system
Every number comes from a token at the top of `globals.css`. `npm run check` fails when one does not, or when something on a built page leaves the grid.
- **Columns**: 12 inside `min(1080px, 100% - 48px)`, 24px apart. On phones 4, 16px apart. Labels take three and their content nine. A lead project splits eight and four, the same line the portrait stands on. Press G on the site to see them.
- **Space**: 4, 8, 12, 16 inside a group. 24, 32, 48 between groups. 96, 160 between parts of the page.
- **Corners**: 8 for small things, 12 for controls, 20 for pictures. A corner inside a corner is the outer one less the gap.
- **Speed**: 140ms answers, 240ms changes, 480ms moves, and one spring.

## Type
Hanken Grotesk for everything, in six sizes. Line heights are whole steps of 4px.
1. The name: up to 128px, weight 700. On a phone it fills the width.
2. Parts of the page, and a project's name on its page: 64px (48, then 40 on phones).
3. Lead projects, and headings on project pages: 36px.
4. The other projects, the opening lines and the email address: 24px.
5. Text: 18px, 16 on phones. Names of jobs and features are the same size at weight 600.
6. The menu, what a project is built with, and notes: 15px.

Large letters carry more empty space on their left than small ones. `flush` in `Loose.tsx` pulls headings back so their ink lines up with the text below.

The tab icon is the same 800-weight M, near-black on the yellow of the first tile. `public/favicon.svg`, `public/apple-touch-icon.png` and `assets/icon.svg` are the same drawing.

## Layout
After the opening, the home page has three parts, and the menu names the same three: Projects, About, Contact. The bar stays at the top and shows the current part in white.
- **Opening**: name, job, the role Meet is looking for, two buttons. The second opens the résumé. Short enough that the first project shows on a laptop.
- **Projects**: the first two in `site.ts` lead with a full row each. The rest follow two to a row, and share their rows, so the same line of both cards is level. Every card says what the project is and what it is built with.
- **About**: Experience, Education and Skills, each under a thin line with its label on the left.
- **Contact**: one sentence, the email address, then links.

**Résumé** (`/resume/` and `/resume/sde/`) uses the rows of About. Its words are read from the PDFs while the site is built (`src/data/resume.ts`), so the PDFs stay the only copy. The build stops if a PDF cannot be read in full. Every résumé link opens the page. Downloading the PDF is a button on it.

## The red pen
Meet's own hand on the page (`Pen.tsx`): an arrow, an underline, a circle or a crossing-out, drawn as SVG.
- At most one mark on a page, and none on most pages. `npm run check` counts them.
- It points at something true that is worth noticing, next to a short note in plain words or the first person.
- It draws itself once, in 480ms a stroke, when it comes into view. With reduced motion it is simply there.
- Always the same red, on every page. No handwriting font, no doodles, no mascot.
- Today: an arrow from "Take my name apart" to the name (wide screens only), the two model costs on ResQRoute, "press a single piece" on ClipSync, and the wrong address on the 404 page. Never on the résumé.

## Moving parts
Every movement answers the visitor or shows how something works.
- **Name** (`Name.tsx`, `shatter.ts`): on arrival the name opens into about a thousand triangles, turns once in space and lines up again (2.7s). The mouse tears pieces off as it passes. A click, or "Take my name apart", drops all of it onto the line. WebGL draws the pieces; the page's own text is there before and after, and nothing covers the job line or the buttons. It does not play when returning from a project.
- **Headings and lists** (`Loose.tsx`, `Feel.tsx`): letters and skills are knocked aside by the mouse and spring back, in the name's gradient.
- **Projects**: the picture leans towards the mouse and its scene plays. Nothing else moves, so the product keeps the attention.
- **Lost chunks** (`Chunks.tsx`, on the ClipSync page): the visitor drops 30% of a photo in 60 pieces. ClipSync's receiver notices, asks for only the missing ones, and they are sent again, as in the project's own test.
- **Buttons**: crack open on hover with light inside. Pressing snaps them shut.
- **Links**: the line runs off and a coloured one takes its place.
- **Scenes** (`src/scenes/`): a small working picture of each product, built with the Stageshow kit in `src/stageshow/`. Each has two scripts. On the home page the product does its normal job, on hover or focus, or once on scroll for touch screens. On its own page a button shows what it does when something goes wrong.
- **404** (`Lost.tsx`): the pen crosses out the wrong address, and the closest page is offered, as a command line does with a typo.
- **Copy email**: the label swaps to "Copied".
- **Grid** (`Grid.tsx`): appears at once with G, with no animation.
- With reduced motion nothing follows the mouse, the name fades instead of breaking, and scenes cut straight to their last screen.

## Rules
- A scene only shows a recovery the real project performs. Names, times and scores in it are sample data.
- Each scene uses its product's own colours, in Hanken, on its tile colour. The window sits inset and runs off the bottom edge.
- Phones get their own crop, so text in a scene stays readable.
- No other decoration, and no animation on sections as they scroll in.
