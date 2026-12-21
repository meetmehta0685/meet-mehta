'use client';

import { useCallback, useEffect, useRef, type CSSProperties, type PointerEvent } from 'react';

type Letter = {
  el: HTMLElement; cx: number; cy: number; hw: number; hh: number; // resting centre and half size, in the section's pixels
  x: number; y: number; r: number; vx: number; vy: number; vr: number;
  mode: 'home' | 'held' | 'loose' | 'back'; until: number;
};

const G = 3400, HOME_K = 170, HOME_C = 19;
const COLOURS = ['#ffcf33', '#ff9d86', '#7fa2ff', '#4fbf85', '#a9d4ff'];
const WORDS = ['Meet', 'Mehta'];

const loosen = (l: Letter) => { l.mode = 'loose'; l.el.dataset.out = ''; };

/* The name in large letters that can be picked up, thrown or knocked over. They land on the line under the
   opening, lie there for a moment, then spring back into place. Every letter can be caught at any point. */
export function Name() {
  const root = useRef<HTMLHeadingElement>(null);
  const letters = useRef<Letter[]>([]);
  const room = useRef({ w: 0, floor: 0 });
  const frame = useRef(0);
  const last = useRef(0);
  const drag = useRef<{ id: number; l: Letter; dx: number; dy: number; sx: number; sy: number; moved: boolean; trail: { x: number; y: number; t: number }[] } | null>(null);
  const still = useRef(false);

  const measure = useCallback(() => {
    const h = root.current, box = h?.closest('section');
    if (!h || !box) return;
    const b = box.getBoundingClientRect();
    room.current = { w: b.width, floor: b.height };
    const px = parseFloat(getComputedStyle(h).fontSize);
    letters.current = [...h.querySelectorAll<HTMLElement>('[data-l]')].map((el, i) => {
      const old = letters.current[i];
      const keep = old ? { x: old.x, y: old.y, r: old.r, vx: old.vx, vy: old.vy, vr: old.vr, mode: old.mode, until: old.until } : { x: 0, y: 0, r: 0, vx: 0, vy: 0, vr: 0, mode: 'home' as const, until: 0 };
      /* offsets ignore the transform, so this works mid-flight */
      let x = 0, y = 0;
      for (let n: HTMLElement | null = el; n && n !== box; n = n.offsetParent as HTMLElement | null) { x += n.offsetLeft; y += n.offsetTop; }
      const tall = /[a-z]/.test(el.textContent!) && !/[ht]/.test(el.textContent!) ? 0.52 : 0.71;
      /* the ink sits on the baseline, which is not the middle of the line box */
      const baseline = y + el.offsetHeight * 0.5 + px * 0.348, hh = (px * tall) / 2;
      el.style.transformOrigin = `50% ${baseline - hh - y}px`;
      return { el, cx: x + el.offsetWidth / 2, cy: baseline - hh, hw: el.offsetWidth * 0.46, hh, ...keep };
    });
  }, []);

  const tick = useCallback((now: number) => {
    frame.current = 0;
    const dt = Math.min(0.032, last.current ? (now - last.current) / 1000 : 0.016);
    last.current = now;
    let busy = false;
    const { w, floor } = room.current;
    for (const l of letters.current) {
      if (l.mode === 'home') continue;
      busy = true;
      if (l.mode === 'loose') {
        l.vy += G * dt; l.x += l.vx * dt; l.y += l.vy * dt; l.r += l.vr * dt;
        const s = Math.abs(Math.sin(l.r)), c = Math.abs(Math.cos(l.r));
        const low = l.hw * s + l.hh * c, wide = l.hw * c + l.hh * s;
        if (l.cy + l.y + low > floor) {
          l.y = floor - low - l.cy;
          const hit = l.vy;
          l.vy = hit > 160 ? -hit * 0.36 : 0;
          l.vx *= 0.72;
          /* roll over onto the nearest flat side */
          const flat = Math.round(l.r / (Math.PI / 2)) * (Math.PI / 2);
          l.vr = l.vr * 0.55 + (flat - l.r) * (hit > 160 ? 5 : 16);
        }
        if (l.cx + l.x - wide < 0) { l.x = wide - l.cx; l.vx = Math.abs(l.vx) * 0.5; }
        if (l.cx + l.x + wide > w) { l.x = w - wide - l.cx; l.vx = -Math.abs(l.vx) * 0.5; }
        if (now > l.until) { l.mode = 'back'; l.vy -= 500; l.r = ((l.r + Math.PI) % (Math.PI * 2) + Math.PI * 2) % (Math.PI * 2) - Math.PI; }
      } else if (l.mode === 'back') {
        l.vx += (-HOME_K * l.x - HOME_C * l.vx) * dt; l.vy += (-HOME_K * l.y - HOME_C * l.vy) * dt; l.vr += (-HOME_K * l.r - HOME_C * l.vr) * dt;
        l.x += l.vx * dt; l.y += l.vy * dt; l.r += l.vr * dt;
        if (Math.abs(l.x) + Math.abs(l.y) < 0.3 && Math.abs(l.vx) + Math.abs(l.vy) < 6 && Math.abs(l.r) < 0.004) { l.mode = 'home'; delete l.el.dataset.out; l.x = l.y = l.r = l.vx = l.vy = l.vr = 0; l.el.style.transform = ''; continue; }
      } else {
        /* held: it trails the hand a little and swings with the movement */
        l.vr += (-120 * (l.r - Math.max(-0.5, Math.min(0.5, l.vx * 0.0005))) - 12 * l.vr) * dt; l.r += l.vr * dt;
        l.vx *= 0.9;
      }
      l.el.style.transform = `translate(${l.x}px, ${l.y}px) rotate(${l.r}rad)`;
    }
    if (busy) frame.current = requestAnimationFrame(tick); else last.current = 0;
  }, []);
  const wake = useCallback(() => { if (!frame.current) { last.current = 0; frame.current = requestAnimationFrame(tick); } }, [tick]);

  useEffect(() => {
    still.current = matchMedia('(prefers-reduced-motion: reduce)').matches;
    measure();
    document.fonts.ready.then(measure);
    const ro = new ResizeObserver(measure);
    ro.observe(root.current!.closest('section')!);
    const onBreak = () => {
      if (still.current) {
        /* no movement: the name fades out and comes back */
        root.current!.animate([{ opacity: 1 }, { opacity: 0.1, offset: 0.2 }, { opacity: 0.1, offset: 0.7 }, { opacity: 1 }], 1600);
        return;
      }
      const now = performance.now();
      const { w, floor } = room.current, all = letters.current;
      /* each letter gets its own spot along the floor, in the order they stand, so they do not pile up */
      const order = [...all].sort((a, b) => a.cx - b.cx || a.cy - b.cy);
      all.forEach((l, i) => {
        if (l.mode === 'held') return;
        loosen(l);
        l.vy = -260 - Math.random() * 420; l.vr = (Math.random() - 0.5) * 9;
        const drop = Math.max(0, floor - l.hh - l.cy - l.y), t = (-l.vy + Math.sqrt(l.vy * l.vy + 2 * G * drop)) / G;
        l.vx = ((w * (order.indexOf(l) + 0.5)) / all.length - l.cx - l.x) / t;
        l.until = now + 1700 + i * 85;
      });
      wake();
    };
    addEventListener('name:break', onBreak);
    return () => { removeEventListener('name:break', onBreak); ro.disconnect(); cancelAnimationFrame(frame.current); frame.current = 0; };
  }, [measure, wake]);

  const down = (e: PointerEvent<HTMLElement>, i: number) => {
    const l = letters.current[i];
    if (!l || e.button || drag.current || still.current) return;
    e.currentTarget.setPointerCapture(e.pointerId);
    drag.current = { id: e.pointerId, l, dx: e.clientX - l.x, dy: e.clientY - l.y, sx: e.clientX, sy: e.clientY, moved: false, trail: [{ x: e.clientX, y: e.clientY, t: e.timeStamp }] };
    l.mode = 'held'; l.vx = 0;
    l.el.dataset.held = '';
    wake();
  };
  const move = (e: PointerEvent) => {
    const d = drag.current;
    if (d?.id !== e.pointerId) return;
    const x = e.clientX - d.dx;
    d.l.vx = d.l.vx * 0.6 + (x - d.l.x) * 24; d.l.x = x; d.l.y = Math.min(e.clientY - d.dy, room.current.floor - d.l.cy - d.l.hh);
    d.moved ||= Math.hypot(e.clientX - d.sx, e.clientY - d.sy) > 4;
    d.trail.push({ x: e.clientX, y: e.clientY, t: e.timeStamp });
    if (d.trail.length > 6) d.trail.shift();
  };
  const up = (e: PointerEvent) => {
    const d = drag.current;
    if (d?.id !== e.pointerId) return;
    drag.current = null;
    delete d.l.el.dataset.held;
    const a = d.trail.find((p) => e.timeStamp - p.t < 90) ?? d.trail[d.trail.length - 1]!, dt = Math.max(16, e.timeStamp - a.t) / 1000;
    const cap = (v: number) => Math.max(-2600, Math.min(2600, v));
    d.l.vx = d.moved ? cap((e.clientX - a.x) / dt) : (Math.random() - 0.5) * 260;
    d.l.vy = d.moved ? cap((e.clientY - a.y) / dt) : -620;
    d.l.vr = d.moved ? d.l.vx * 0.004 : (Math.random() - 0.5) * 10;
    loosen(d.l); d.l.until = performance.now() + 1500;
    wake();
  };

  let n = 0;
  return (
    <h1 className="name" ref={root} aria-label="Meet Mehta">
      {WORDS.map((w) => (
        <span key={w} className="name__word" aria-hidden="true">
          {[...w].map((c) => {
            const i = n++;
            return <span key={i} data-l="" style={{ '--c': COLOURS[i % COLOURS.length] } as CSSProperties} onPointerDown={(e) => down(e, i)} onPointerMove={move} onPointerUp={up} onPointerCancel={up}>{c}</span>;
          })}
        </span>
      ))}
    </h1>
  );
}

export function BreakName() {
  return <button type="button" className="try" onClick={() => dispatchEvent(new Event('name:break'))}>Try it</button>;
}
