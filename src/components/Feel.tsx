'use client';

import { useEffect } from 'react';

type Spring = { x: number; v: number; to: number };
type Body = { el: HTMLElement; k: number; c: number; s: Spring[]; put: (v: number[]) => void; done?: () => void };

const REACH = 74;

/* Every hover that follows the hand, in one place, driven by one loop that stops when things are still:
     data-jolt   letters and words are knocked aside and spring back
     data-tilt   the picture inside leans towards the pointer, with a light on it
     .btn        leans a few pixels towards the pointer
     data-line   a light runs along the line above a row
   Plain state changes (cracks, underlines, colour) are transitions in globals.css. */
export function Feel() {
  useEffect(() => {
    if (matchMedia('(prefers-reduced-motion: reduce)').matches) return;
    const bodies = new Map<HTMLElement, Body>();
    let frame = 0, last = 0;

    const tick = (now: number) => {
      const dt = Math.min(0.033, last ? (now - last) / 1000 : 0.016) / 2;
      last = now;
      for (const b of bodies.values()) {
        let still = true;
        for (const s of b.s) {
          for (let i = 0; i < 2; i++) { s.v += (b.k * (s.to - s.x) - b.c * s.v) * dt; s.x += s.v * dt; }
          if (Math.abs(s.to - s.x) > 0.01 || Math.abs(s.v) > 0.1) still = false; else { s.x = s.to; s.v = 0; }
        }
        b.put(b.s.map((s) => s.x));
        if (still) { bodies.delete(b.el); if (b.s.every((s) => s.to === 0)) b.done?.(); parked.set(b.el, b); }
      }
      if (bodies.size) frame = requestAnimationFrame(tick); else frame = last = 0;
    };
    const parked = new WeakMap<HTMLElement, Body>();
    const body = (el: HTMLElement, n: number, k: number, c: number, put: Body['put'], done?: () => void) => {
      const b = bodies.get(el) ?? parked.get(el) ?? { el, k, c, put, done, s: Array.from({ length: n }, () => ({ x: 0, v: 0, to: 0 })) };
      bodies.set(el, b);
      if (!frame) frame = requestAnimationFrame(tick);
      return b;
    };
    const cap = (v: number, m: number) => Math.max(-m, Math.min(m, v));

    /* letters */
    const knock = (el: HTMLElement, vx: number, vy: number, spin: number) => {
      const b = body(el, 3, 210, 11, ([x, y, r]) => { el.style.transform = `translate(${x}px, ${y}px) rotate(${r}deg)`; }, () => { el.style.transform = ''; delete el.dataset.out; });
      el.dataset.out = '';
      b.s[0]!.v = cap(b.s[0]!.v + vx, 900); b.s[1]!.v = cap(b.s[1]!.v + vy, 900); b.s[2]!.v = cap(b.s[2]!.v + spin, 900);
    };
    const jolt = (host: Element, e: PointerEvent, vx: number, vy: number) => {
      const big = parseFloat(getComputedStyle(host).fontSize) / 60, r = Math.max(26, REACH * Math.min(1, big));
      for (const el of host.querySelectorAll<HTMLElement>('[data-k]')) {
        const q = el.getBoundingClientRect(), b = bodies.get(el);
        const dx = q.left + q.width / 2 - (b?.s[0]!.x ?? 0) - e.clientX, dy = q.top + q.height / 2 - (b?.s[1]!.x ?? 0) - e.clientY;
        const d = Math.hypot(Math.max(0, Math.abs(dx) - q.width / 2 + 6), dy);
        if (d > r) continue;
        const near = (1 - d / r) * Math.min(1, 0.35 + big), away = Math.sign(dx) || 1;
        knock(el, vx * 0.12 * near, (vy * 0.12 - 60) * near, (vx * 0.1 + away * 40) * near);
      }
    };

    /* pictures */
    let lean: HTMLElement | null = null;
    const tilt = (host: HTMLElement | null, e: PointerEvent) => {
      if (lean && lean !== host) {
        const f = lean.querySelector<HTMLElement>('.frame')!, b = bodies.get(f) ?? parked.get(f);
        /* level again; the light fades where it is */
        if (b) { b.s[0]!.to = b.s[1]!.to = 0; body(f, 4, b.k, b.c, b.put); }
      }
      const arrived = host && lean !== host;
      lean = host;
      if (!host) return;
      const f = host.querySelector<HTMLElement>('.frame')!, light = f.querySelector<HTMLElement>('.light')!, q = host.getBoundingClientRect(), at = f.offsetParent === host ? f : null;
      const w = f.offsetWidth, hh = f.offsetHeight, x = cap((e.clientX - q.left - (at?.offsetLeft ?? 0)) / w - 0.5, 0.5), y = cap((e.clientY - q.top - (at?.offsetTop ?? 0)) / hh - 0.5, 0.5);
      const b = body(f, 4, 130, 15, ([ry, rx, lx, ly]) => {
        f.style.transform = rx || ry ? `perspective(1000px) rotateX(${rx}deg) rotateY(${ry}deg)` : '';
        light.style.transform = `translate(${lx}px, ${ly}px)`;
      });
      b.s[0]!.to = x * 13; b.s[1]!.to = -y * 11; b.s[2]!.to = x * w; b.s[3]!.to = y * hh;
      if (arrived) {
        b.s[2]!.x = x * w; b.s[3]!.x = y * hh;
        /* its name hops once, letter by letter */
        host.querySelectorAll<HTMLElement>('.hop [data-k]').forEach((el, i) => {
          if (el.getAnimations().some((a) => a.id === 'hop')) return;
          el.animate([{ transform: 'none' }, { transform: `translateY(-.34em) rotate(${i % 2 ? 9 : -9}deg)`, offset: 0.35, easing: 'cubic-bezier(.34,1.56,.64,1)' }, { transform: 'none' }], { id: 'hop', duration: 520, delay: 24 * i ** 0.9, easing: 'cubic-bezier(.23,1,.32,1)' });
        });
      }
    };

    /* buttons and lines */
    let pull: HTMLElement | null = null;
    const magnet = (el: HTMLElement | null, e: PointerEvent) => {
      const put = (b: HTMLElement) => ([x, y]: number[]) => { b.style.translate = `${x}px ${y}px`; };
      if (pull && pull !== el) body(pull, 2, 260, 15, put(pull)).s.forEach((s) => { s.to = 0; });
      pull = el;
      if (!el) return;
      const q = el.getBoundingClientRect(), b = body(el, 2, 260, 15, put(el));
      b.s[0]!.to = cap((e.clientX - q.left - q.width / 2) * 0.12, 9); b.s[1]!.to = cap((e.clientY - q.top - q.height / 2) * 0.2, 6);
    };
    const line = (row: HTMLElement | null, e: PointerEvent) => {
      const glow = row?.querySelector<HTMLElement>('.glow');
      if (!row || !glow) return;
      const x = e.clientX - row.getBoundingClientRect().left, fresh = !row.matches('[data-lit]');
      document.querySelectorAll('[data-lit]').forEach((r) => r !== row && r.removeAttribute('data-lit'));
      row.dataset.lit = '';
      const b = body(glow, 1, 150, 18, ([v]) => { glow.style.transform = `translateX(${v}px)`; });
      if (fresh) b.s[0]!.x = x;
      b.s[0]!.to = x;
    };
    /* the portrait keeps an eye on the pointer */
    const opening = document.querySelector<HTMLElement>('.opening'), portrait = opening?.querySelector<HTMLElement>('.portrait');

    let was: { x: number; y: number; t: number } | null = null;
    const move = (e: PointerEvent) => {
      if (e.pointerType !== 'mouse' || !(e.target instanceof Element)) return;
      const dt = was ? Math.max(8, e.timeStamp - was.t) / 1000 : 1;
      const vx = was ? cap((e.clientX - was.x) / dt, 2600) : 0, vy = was ? cap((e.clientY - was.y) / dt, 2600) : 0;
      was = { x: e.clientX, y: e.clientY, t: e.timeStamp };
      const t = e.target, host = t.closest('[data-jolt]') ?? t.closest('h1, h2')?.querySelector('[data-jolt]');
      if (host && !host.closest('.hop')) jolt(host, e, vx, vy);
      tilt(t.closest<HTMLElement>('[data-tilt]'), e);
      magnet(t.closest<HTMLElement>('.btn'), e);
      const row = t.closest<HTMLElement>('[data-line]');
      if (row) line(row, e); else document.querySelector('[data-lit]')?.removeAttribute('data-lit');
      if (portrait && opening!.contains(t)) body(portrait, 1, 60, 14, ([x]) => { portrait.style.translate = `${x}px 0`; }).s[0]!.to = (e.clientX / innerWidth - 0.5) * 18;
    };
    /* a tap knocks the letters under the finger */
    const tap = (e: PointerEvent) => {
      const host = e.pointerType !== 'mouse' && e.target instanceof Element && (e.target.closest('[data-jolt]') ?? e.target.closest('h1, h2')?.querySelector('[data-jolt]'));
      if (host && !host.closest('.hop')) jolt(host, e, 0, -2400);
    };
    const out = (e: PointerEvent) => { tilt(null, e); magnet(null, e); was = null; document.querySelector('[data-lit]')?.removeAttribute('data-lit'); };
    addEventListener('pointermove', move, { passive: true });
    addEventListener('pointerdown', tap, { passive: true });
    document.documentElement.addEventListener('pointerleave', out);
    return () => {
      cancelAnimationFrame(frame);
      removeEventListener('pointermove', move); removeEventListener('pointerdown', tap);
      document.documentElement.removeEventListener('pointerleave', out);
    };
  }, []);
  return null;
}
