'use client';

import { useEffect, useRef, type ReactNode } from 'react';

const STAGE = '(min-width: 960px) and (hover: hover) and (pointer: fine) and (not (any-pointer: coarse))';
const INTENT_MS = 120, SWAP_MS = 220;

/* Coming back from a project, its picture is the one on show, so the browser can carry it home. Runs before the first
   paint. The referrer alone is not enough: after Back it is still the page before this one. */
const RETURN = `(()=>{const n=window.navigation?.activation,s=((n?.from?.url||document.referrer).match(/\\/work\\/([\\w-]+)/)||[])[1],l=document.querySelector('.index'),i=[...l.children].findIndex(e=>e.dataset.tile===s);if(i<1)return;l.firstElementChild.removeAttribute('data-on');l.children[i].setAttribute('data-on','');l.dataset.tile=s;l.style.setProperty('--at',i)})()`;

type Layer = { pic: HTMLElement; moves: Animation[] };

/* The seven projects. Every picture sits in its own link and arrives with the page. With a mouse they share one place
   beside the list, and the one pointed at or focused is uncovered over the last. Anywhere else each is shown in its row.

   A picture opens over the ones already there, which stay until it covers them, so there is always something to see.
   Going back to one that is still underneath closes what is on top from wherever it had got to. From the keyboard it
   changes at once. */
export function Index({ children }: { children: ReactNode }) {
  const ref = useRef<HTMLUListElement>(null);

  useEffect(() => {
    const list = ref.current!, rows = [...list.children] as HTMLElement[];
    const stage = matchMedia(STAGE), still = matchMedia('(prefers-reduced-motion: reduce)');
    const picture = (row: HTMLElement) => row.querySelector<HTMLElement>('.pic')!;
    let now = Math.max(0, rows.findIndex((r) => r.hasAttribute('data-on')));
    let layers: Layer[] = [{ pic: picture(rows[now]!), moves: [] }];
    let timer: ReturnType<typeof setTimeout> | undefined, warm = false;

    const drop = (l: Layer) => { for (const m of l.moves) m.cancel(); l.pic.removeAttribute('data-layer'); l.pic.style.zIndex = ''; };
    const settle = () => layers.forEach((l, i) => { l.pic.setAttribute('data-layer', ''); l.pic.style.zIndex = `${i + 1}`; });

    const show = (next: number, instant = false) => {
      clearTimeout(timer);
      if (next === now) return;
      const down = next > now, row = rows[next]!, pic = picture(row);
      rows[now]!.removeAttribute('data-on');
      row.setAttribute('data-on', '');
      list.dataset.tile = row.dataset.tile;
      list.style.setProperty('--at', `${next}`);
      now = next;
      list.toggleAttribute('data-instant', instant);
      if (instant || !stage.matches || still.matches) { layers.forEach(drop); layers = [{ pic, moves: [] }]; return; }

      const under = layers.findIndex((l) => l.pic === pic);
      if (under >= 0) {
        layers.forEach((l, i) => { for (const m of l.moves) m.updatePlaybackRate(i > under ? -1 : 1), m.play(); });
        return;
      }
      pic.removeAttribute('data-play');
      const timing = { duration: SWAP_MS, easing: 'cubic-bezier(.32, .72, 0, 1)', fill: 'both' } as const;
      const moves = [
        pic.animate({ clipPath: [down ? 'inset(100% 0 0 0)' : 'inset(0 0 100% 0)', 'inset(0 0 0 0)'] }, timing),
        pic.firstElementChild!.animate({ transform: [`translateY(${down ? 7 : -7}%)`, 'none'] }, timing),
      ];
      const layer: Layer = { pic, moves };
      layers.push(layer);
      settle();
      pic.setAttribute('data-play', '');
      moves[0]!.onfinish = () => {
        const at = layers.indexOf(layer);
        if (at < 0) return;
        if (moves[0]!.playbackRate < 0) { layers.splice(at, 1); drop(layer); pic.removeAttribute('data-play'); } else {
          layers.splice(0, at).forEach((l) => { drop(l); l.pic.removeAttribute('data-play'); });
          for (const m of moves) m.cancel();
          layer.moves = [];
        }
        settle();
      };
    };

    const rowOf = (e: Event) => rows.findIndex((r) => r.contains(e.target as Node));
    const over = (e: PointerEvent) => {
      if (e.pointerType !== 'mouse') return;
      const at = rowOf(e);
      clearTimeout(timer);
      if (at < 0) return;
      if (warm) show(at); else timer = setTimeout(() => { warm = true; show(at); }, INTENT_MS);
    };
    const leave = () => { clearTimeout(timer); warm = false; };
    const focus = (e: FocusEvent) => { if ((e.target as HTMLElement).matches(':focus-visible')) show(rowOf(e), true); };
    list.addEventListener('pointerover', over);
    list.addEventListener('pointerleave', leave);
    list.addEventListener('focusin', focus);
    return () => { leave(); list.removeEventListener('pointerover', over); list.removeEventListener('pointerleave', leave); list.removeEventListener('focusin', focus); layers.forEach(drop); };
  }, []);

  return (
    <>
      <ul className="index" ref={ref} data-tile="clipsync" suppressHydrationWarning>{children}</ul>
      <script dangerouslySetInnerHTML={{ __html: RETURN }} />
    </>
  );
}
