# Design: Meet Mehta portfolio

Simple, with one idea: things that recover when they break. The page is plain. The delight is in things that move.

## Colour
Pitch black (`#000`), for every visitor. White is for names and headings, grey for text. Each project has one hue: deep behind its picture (`--tile`), light for its short description (`--ink`). Other colour comes only from things that are broken for a moment (one gradient, yellow to mint), the light inside a cracked button, and the portrait.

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
6. The menu, what breaks and recovers, and notes: 15px.

Large letters carry more empty space on their left than small ones. `flush` in `Loose.tsx` pulls headings back so their ink lines up with the text below.

The tab icon is the same 800-weight M, near-black on the yellow of the first tile. `public/favicon.svg`, `public/apple-touch-icon.png` and `assets/icon.svg` are the same drawing.

## Layout
After the opening, the home page has three parts, and the menu names the same three: Projects, About, Contact. The bar stays at the top and shows the current part in white.
- **Opening**: name, job, the role Meet is looking for, two buttons. Short enough that the first project shows on a laptop.
- **Projects**: the first two in `site.ts` lead with a full row each. The rest follow two to a row, and share their rows, so the same line of both cards is level. Every card says what breaks and what recovers.
- **About**: Experience, Education and Skills, each under a thin line with its label on the left.
- **Contact**: one sentence, the email address, then links.

## Moving parts
One idea at every size: touch it, it breaks, it recovers.
- **Name** (`Name.tsx`, `shatter.ts`): on arrival the name opens into about a thousand triangles, turns once in space and lines up again (2.7s). The mouse tears pieces off as it passes. A click, or "Try it on my name", drops all of it onto the line. WebGL draws the pieces; the page's own text is there before and after, and nothing covers the job line or the buttons. It does not play when returning from a project.
- **Headings and lists** (`Loose.tsx`, `Feel.tsx`): letters and skills are knocked aside by the mouse and spring back, in the name's gradient.
- **Projects**: the picture leans towards the mouse. While its scene plays, the matching line, Breaks or Recovers, lights up. Nothing else moves, so the product keeps the attention.
- **Lost chunks** (`Chunks.tsx`, on the ClipSync page): the visitor drops 30% of a photo in 60 pieces. ClipSync's receiver notices, asks for only the missing ones, and they are sent again, as in the project's own test.
- **Buttons**: crack open on hover with light inside. Pressing snaps them shut.
- **Links**: the line runs off and a coloured one takes its place.
- **Scenes** (`src/scenes/`): a small working picture of each product, built with the Stageshow kit in `src/stageshow/`. Each one breaks, recovers and holds the recovered screen. They play on hover or focus, once on scroll for touch screens, and from a button on the project page.
- **Copy email**: the label swaps to "Copied".
- **Grid** (`Grid.tsx`): appears at once, with no animation.
- With reduced motion nothing follows the mouse, the name fades instead of breaking, and scenes cut straight to the recovered screen.

## Rules
- A scene only shows a recovery the real project performs. Names, times and scores in it are sample data.
- Each scene uses its product's own colours, in Hanken, on its tile colour. The window sits inset and runs off the bottom edge.
- Phones get their own crop, so text in a scene stays readable.
- No other decoration, and no animation on sections as they scroll in.
