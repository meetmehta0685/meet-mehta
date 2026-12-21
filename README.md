<img src="assets/icon.svg" width="64" height="64" alt="">

# Meet Mehta, portfolio

A static Next.js site: one home page and a page for each featured project at `/work/<slug>/`.

```bash
npm install
npm run dev      # http://localhost:3000
npm run build    # static site in out/
```

- `src/data/site.ts`: projects, faults, links and skills. Start here to change content.
- `src/app/page.tsx`: the home page, with the About and Experience text.
- `src/scenes/`: the animated product scenes, one file each.
- `src/stageshow/`: the kit they are built with (Stageshow by Benji Taylor, MIT).
- `src/components/Name.tsx` and `shatter.ts`: the large name that breaks and recovers. `Feel.tsx` holds every hover that follows the mouse.
- `src/components/Play.tsx`: when the scenes play, on the home page and on project pages.
- `src/app/globals.css`: colours and page styles. `DESIGN.md` explains the rules behind them.
- `public/Meet_Mehta_FullStack.pdf`, `public/Meet_Mehta_SDE.pdf`: the résumés. `vercel.json` sends the old résumé link to the first one.
