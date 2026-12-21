# Design: Meet Mehta portfolio

Simple, with one idea: things that recover when they break. The page is plain. The delight is in things that move.

## Colour
Pitch black (`#000`) with near-white text, for every visitor. Tokens are at the top of `globals.css`. Colour comes only from the six project tiles, the loose letters and the portrait.

## Type
Hanken Grotesk for everything. 800 for the name, project names on their own pages and the closing line; 700 for headings; 400 for text.

The tab icon is the same 800-weight M, near-black on the yellow of the first tile. `public/favicon.svg`, `public/apple-touch-icon.png` and `assets/icon.svg` are the same drawing.

## Layout
One column, `min(1080px, 100% - 40px)`. Sections put the heading in a 264px column on the left, lined up with the text above. Projects are a two-column grid, one column on phones.

## Moving parts
- **Name** (`Name.tsx`): letters can be dragged, thrown, tapped, or all knocked over with "Try it". They land on the line under the opening and spring back. While loose they take a tile colour and pass behind the text and portrait, so nothing becomes unreadable.
- **Scenes** (`src/scenes/`): a small working picture of each product, built with the Stageshow kit in `src/stageshow/`. Each one breaks, recovers and holds the recovered screen. They play on hover or focus, once on scroll for touch screens, and from a button on the project page.
- **Copy email**: the label swaps to "Copied".
- With reduced motion, letters stay put and scenes cut straight to the recovered screen.

## Rules
- A scene only shows a recovery the real project performs. Names, times and scores in it are sample data.
- Each scene uses its product's own colours, in Hanken, on its tile colour. The window sits inset and runs off the bottom edge.
- Phones get their own crop, so text in a scene stays readable.
- No other decoration, and no animation on sections as they scroll in.
