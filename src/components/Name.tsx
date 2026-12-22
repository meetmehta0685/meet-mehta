'use client';

import { Button } from '@ui-sdk/react/button';
import { useEffect, useRef } from 'react';
import { Pen } from '@/components/Pen';
import { Shatter } from '@/components/shatter';

const WORDS = ['Meet', 'Mehta'];

/* The name, as real text. Once on arrival it bursts into pieces and rebuilds itself. Moving through it tears pieces off; pressing it breaks all of it. A canvas behind the words draws the
   pieces, and the page's own text returns as soon as they are home. */
export function Name() {
  const root = useRef<HTMLHeadingElement>(null);
  const screen = useRef<HTMLCanvasElement>(null);

  useEffect(() => {
    const h = root.current!, canvas = screen.current!, section = h.closest('section')!;
    const still = matchMedia('(prefers-reduced-motion: reduce)').matches;
    const fade = () => h.animate([{ opacity: 1 }, { opacity: 0.1, offset: 0.2 }, { opacity: 0.1, offset: 0.7 }, { opacity: 1 }], 1600);
    /* the arrow beside the name waits for this, so it never points at pieces */
    const settled = () => dispatchEvent(new Event('name:home'));
    let it: Shatter | null = null;
    if (!still) try { it = new Shatter(canvas, (live) => { h.toggleAttribute('data-live', live); canvas.toggleAttribute('data-live', live); if (!live) settled(); }); } catch { /* no WebGL: the name only fades */ }
    if (!it) {
      document.fonts.ready.then(settled);
      addEventListener('name:break', fade);
      return () => removeEventListener('name:break', fade);
    }
    const shatter = it;

    let seen = '';
    const measure = () => {
      const c = canvas.getBoundingClientRect(), b = h.getBoundingClientRect(), css = getComputedStyle(h), size = parseFloat(css.fontSize);
      const key = [c.width, c.height, b.left - c.left, b.top - c.top, size, devicePixelRatio].map((n) => n.toFixed(1)).join();
      if (key === seen) return;
      seen = key;
      const font = `${css.fontWeight} ${size}px ${css.fontFamily}`, dpr = Math.min(devicePixelRatio || 1, 2);
      /* an empty inline box sits exactly on the baseline */
      const mark = document.createElement('i');
      mark.style.cssText = 'display:inline-block;width:0;height:0';
      const first = h.querySelector('[data-l]')!;
      first.append(mark);
      const base = Math.round((mark.getBoundingClientRect().bottom - c.top) * devicePixelRatio) / devicePixelRatio;
      mark.remove();
      const letters = [...h.querySelectorAll<HTMLElement>('[data-l]')].map((el) => ({ text: el.textContent!, x: el.getBoundingClientRect().left - c.left, y: base }));
      /* the picture of the text starts on a whole pixel, or it would be drawn soft */
      const whole = (v: number) => Math.floor(v * dpr) / dpr;
      const x = whole(letters[0]!.x - 4), y = whole(base - size * 0.8);
      shatter.measure({ w: c.width, h: c.height, floor: section.getBoundingClientRect().bottom - c.top, font, size, letters, box: { x, y, w: Math.ceil(letters.at(-1)!.x + size * 0.62 - x), h: Math.ceil(size * 0.86) } });
    };
    const portrait = section.querySelector('.portrait');
    const recoil = () => portrait?.animate([{ transform: 'none' }, { transform: 'translateX(9px) rotate(.9deg)', offset: 0.12, easing: 'cubic-bezier(.23,1,.32,1)' }, { transform: 'none' }], { duration: 900, easing: 'cubic-bezier(.23,1,.32,1)' });

    const ro = new ResizeObserver(measure);
    let intro: ReturnType<typeof setTimeout>, gone = false;
    document.fonts.ready.then(() => {
      if (gone) return;
      measure();
      ro.observe(section);
      /* only for someone arriving: not when coming back from a project or landing further down */
      const type = (performance.getEntriesByType('navigation')[0] as PerformanceNavigationTiming | undefined)?.type;
      const within = type !== 'reload' && (type === 'back_forward' || document.referrer.startsWith(location.origin));
      if (within || location.hash) { settled(); return; }
      const play = () => { if (scrollY < innerHeight * 0.4 && !shatter.broken) { shatter.burst(); recoil(); } else if (!shatter.broken) settled(); };
      intro = setTimeout(() => { if (document.hidden) document.addEventListener('visibilitychange', play, { once: true }); else play(); }, 550);
    });

    let was: { x: number; y: number; t: number } | null = null;
    const spot = (e: PointerEvent) => { const c = canvas.getBoundingClientRect(); return { x: e.clientX - c.left, y: e.clientY - c.top, t: e.timeStamp }; };
    const move = (e: PointerEvent) => {
      if (e.pointerType !== 'mouse') return;
      const p = spot(e), dt = was ? Math.max(8, p.t - was.t) / 1000 : 1;
      const vx = was ? (p.x - was.x) / dt : 0, vy = was ? (p.y - was.y) / dt : 0;
      /* fill in the path of a fast hand, so it cuts a line and not a row of holes */
      const steps = was ? Math.min(6, Math.ceil(Math.hypot(p.x - was.x, p.y - was.y) / 40)) : 1;
      for (let i = 1; i <= steps; i++) { const f = i / steps; shatter.brush(was ? was.x + (p.x - was.x) * f : p.x, was ? was.y + (p.y - was.y) * f : p.y, Math.max(-2600, Math.min(2600, vx)) / steps, Math.max(-2600, Math.min(2600, vy)) / steps); }
      was = p;
    };
    const leave = () => { was = null; };
    const press = (e: MouseEvent) => { const p = spot(e as PointerEvent); shatter.drop(p.x, p.y); recoil(); };
    const all = () => { const c = canvas.getBoundingClientRect(), b = h.getBoundingClientRect(); shatter.drop(b.left - c.left + b.width * 0.5, b.top - c.top + b.height * 0.9); recoil(); };
    h.addEventListener('pointermove', move);
    h.addEventListener('pointerleave', leave);
    h.addEventListener('click', press);
    addEventListener('name:break', all);
    return () => {
      gone = true;
      clearTimeout(intro); ro.disconnect(); shatter.destroy();
      h.removeEventListener('pointermove', move); h.removeEventListener('pointerleave', leave); h.removeEventListener('click', press);
      removeEventListener('name:break', all);
    };
  }, []);

  return (
    <>
      <canvas className="shards" ref={screen} aria-hidden="true" />
      <h1 className="name" ref={root} aria-label="Meet Mehta">
        {WORDS.map((w) => (
          <span key={w} className="name__word" aria-hidden="true">{[...w].map((c, i) => <span key={i} data-l="">{c}</span>)}</span>
        ))}
      </h1>
    </>
  );
}

export function BreakName() {
  return (
    <p className="try">
      <Button className="link" data-variant="link" onClick={() => { dispatchEvent(new Event('name:break')); }}>Take my name apart</Button>
      <Pen shape="arrow" on="name:home" />
    </p>
  );
}
