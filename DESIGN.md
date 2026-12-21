# Design: Meet Mehta portfolio

Simple, with one idea: things that recover when they break. The page is plain. The delight is in things that move.

## Colour
White and near-black (`#16181d`), swapped when the visitor's system is dark. Tokens are at the top of `globals.css`. Colour comes only from the six cartoon tiles, the loose letters and the portrait.

## Type
Hanken Grotesk for everything. 800 for the name, project names on their own pages and the closing line; 700 for headings; 400 for text.

## Layout
One column, `min(1080px, 100% - 40px)`. Sections put the heading in a 264px column on the left, the same width as the cartoons.

## Moving parts
- **Name** (`Name.tsx`): letters can be dragged, thrown, tapped, or all knocked over with "Try it". They land on the line under the opening and spring back. While loose they take a cartoon colour and pass behind the text and portrait, so nothing becomes unreadable.
- **Cartoons** (`Toy.tsx`, `toys.css`): one per project, each with three states: idle, broken, recovered. They play on hover or focus, once on scroll for touch screens, and from a button on the project page.
- **Copy email**: the label swaps to "Copied".
- With reduced motion, letters stay put and cartoons cut between their three pictures.

## Rules
- A cartoon only shows a recovery the real project performs.
- Cartoons use flat shapes, a 5px near-black outline and no gradients.
- No other decoration, and no animation on sections as they scroll in.
