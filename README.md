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
- `src/components/Network.tsx`: the breakable network in the opening.
- `src/components/Projects.tsx`: the project grid and its Gallery/List switch.
- `src/components/SearchDock.tsx`: the search bar, opened with `/`.
- `src/components/Stage.tsx`, `scene.ts`: the 3D stack on each project page (three.js).
- `src/app/globals.css`: colours, themes and page styles. `DESIGN.md` explains the rules behind them.
- `public/Meet-Mehta-Resume.pdf`: the résumé behind the download button.
