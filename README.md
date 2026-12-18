<img src="assets/icon.svg" width="64" height="64" alt="">

# Meet Mehta, portfolio

A static Next.js site: one home page and a page for each featured project at `/work/<slug>/`.

```bash
npm install
npm run dev      # http://localhost:3000
npm run build    # static site in out/
```

- `src/data/site.ts`: projects, layers, faults, links and skills. Start here to change content.
- `src/app/page.tsx`: the home page, with the headline and experience text.
- `src/components/Opening.tsx`: the greeting, clock and links. The greeting follows India time.
- `src/components/Projects.tsx`: the project list and its hover previews.
- `src/components/SearchDock.tsx`: the search bar, opened with `/`.
- `src/components/Stage.tsx`, `scene.ts`: the 3D stack on each project page (three.js).
- `src/app/globals.css`: colours, themes and page styles. `DESIGN.md` explains the rules behind them.
- `public/Meet_Mehta_FullStack.pdf`, `public/Meet_Mehta_SDE.pdf`: the résumés. `vercel.json` sends the old résumé link to the first one.
