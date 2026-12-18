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
- `src/components/Stage.tsx`: the stage, its scrolling and the break controls.
- `src/components/scene.ts`: the 3D scene (three.js).
- `src/app/globals.css`: colours and page styles. `DESIGN.md` explains the rules behind them.
- `public/Meet-Mehta-Resume.pdf`: the résumé behind the download button.
