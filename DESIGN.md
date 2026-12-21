# Design: Meet Mehta portfolio

Simple, with one idea: things that recover when they break. The page is plain. The delight is in things that move.

## Colour
Pitch black (`#000`), for every visitor. White is for names and headings, grey for text. Each project has one hue: deep behind its picture (`--tile`), light for its short description (`--ink`). Other colour comes only from things that are broken for a moment (one gradient, yellow to mint), the light inside a cracked button, and the portrait.

## Type
Hanken Grotesk for everything, in four steps that never look alike:
1. The name, or a project's name on its page: 66 to 128px, weight 700.
2. Parts of the page (`h2`): 60px, weight 500. On project pages, 30px in the left column.
3. Names of things: 36px for the two lead projects, 24px for the rest, 20px for jobs and features. Weight 600.
4. Text: 18px, weight 400, grey. Opening lines are 21px.

The tab icon is the same 800-weight M, near-black on the yellow of the first tile. `public/favicon.svg`, `public/apple-touch-icon.png` and `assets/icon.svg` are the same drawing.

## Layout
`min(1080px, 100% - 40px)`. After the opening, the home page has three parts, and the menu names the same three: Projects, About, Contact. The bar stays at the top and shows the current part in white.
- **Projects**: the first two in `site.ts` lead with a full row each. The rest follow in a smaller two-column grid. One column on phones.
- **About**: Experience, Education and Skills, each under a thin line with its label on the left.
- **Contact**: one sentence, the email address, then links.

## Moving parts
One idea at every size: touch it, it breaks, it recovers.
- **Name** (`Name.tsx`, `shatter.ts`): on arrival the name opens into about a thousand triangles, turns once in space and lines up again (2.7s). The mouse tears pieces off as it passes. A click, or "Try it on my name", drops all of it onto the line. WebGL draws the pieces; the page's own text is there before and after, and nothing covers the job line or the buttons. It does not play when returning from a project.
- **Headings and lists** (`Loose.tsx`, `Feel.tsx`): letters and skills are knocked aside by the mouse and spring back, in the name's gradient.
- **Projects**: the picture leans towards the mouse with a light on it, its colour spreads behind it, its name hops once, and the other projects dim.
- **Buttons**: crack open on hover with light inside. Pressing snaps them shut.
- **Links**: the line runs off and a coloured one takes its place.
- **Scenes** (`src/scenes/`): a small working picture of each product, built with the Stageshow kit in `src/stageshow/`. Each one breaks, recovers and holds the recovered screen. They play on hover or focus, once on scroll for touch screens, and from a button on the project page.
- **Copy email**: the label swaps to "Copied".
- With reduced motion nothing follows the mouse, the name fades instead of breaking, and scenes cut straight to the recovered screen.

## Rules
- A scene only shows a recovery the real project performs. Names, times and scores in it are sample data.
- Each scene uses its product's own colours, in Hanken, on its tile colour. The window sits inset and runs off the bottom edge.
- Phones get their own crop, so text in a scene stays readable.
- No other decoration, and no animation on sections as they scroll in.
