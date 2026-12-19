'use client';

import { useRef, useState, type FocusEvent, type PointerEvent } from 'react';
import type { Project } from '@/data/site';

/* lazy everywhere: a picture inside a hidden box never loads, so phones skip the hover set */
function Picture({ project: p }: { project: Project }) {
  return p.shot
    ? <img src={p.shot.src} alt="" width={1256} height={785} loading="lazy" fetchPriority="low" decoding="async" />
    : <div className="peek__face">{p.face?.map((l, i) => (i ? <code key={l}>{l}</code> : <b key={l}>{l}</b>))}</div>;
}

/* A plain list. With a mouse, the hovered project's picture floats beside the pointer; with a keyboard it
   sits beside the focused row. Touch screens cannot hover, so there each row carries its picture, which
   swings up in 3D as it scrolls into view (see .row__pic). The picture repeats what the row says, so it is hidden from assistive tech. */
export function Projects({ projects }: { projects: Project[] }) {
  const peek = useRef<HTMLDivElement>(null);
  const [shown, setShown] = useState<string | null>(null);

  const place = (x: number, y: number) => {
    const el = peek.current;
    if (!el) return;
    const w = el.offsetWidth, h = el.offsetHeight, gap = 28;
    const left = x + gap + w > innerWidth - 12 ? x - gap - w : x + gap;
    const top = Math.min(Math.max(y - h / 2, 12), innerHeight - h - 12);
    el.style.transform = `translate(${Math.max(12, left)}px, ${top}px)`;
  };
  const onMove = (e: PointerEvent, slug: string) => {
    if (e.pointerType !== 'mouse') return;
    place(e.clientX, e.clientY);
    setShown(slug);
  };
  const onFocus = (e: FocusEvent<HTMLElement>, slug: string) => {
    if (!e.target.matches(':focus-visible')) return;
    const r = e.currentTarget.getBoundingClientRect();
    place(r.right, r.top + r.height / 2);
    setShown(slug);
  };
  const hide = () => setShown(null);

  return (
    <section className="wrap projects" id="projects" aria-labelledby="projects-h">
      <h2 id="projects-h">Projects</h2>
      <ul className="rows" onPointerLeave={hide} onBlur={hide}>
        {projects.map((p) => (
          <li key={p.slug} className="row" onPointerMove={(e) => onMove(e, p.slug)} onFocus={(e) => onFocus(e, p.slug)}>
            <div>
              <h3><a href={`/work/${p.slug}/`}>{p.name}</a></h3>
              <p className="row__kind">{p.kind}</p>
            </div>
            <p className="row__text">{p.card}</p>
            <p className="row__foot">
              <span>{p.stack.slice(0, 3).join(', ')}</span>
              <a href={p.live ?? p.code} aria-label={`${p.live ? 'Live site' : 'Code'} for ${p.name}`}>{p.live ? 'Live site' : 'Code'}</a>
            </p>
            <div className="row__pic" data-tint={p.slug} aria-hidden="true"><Picture project={p} /></div>
          </li>
        ))}
      </ul>
      <div className="peek" ref={peek} data-on={shown ? '' : undefined} aria-hidden="true">
        {projects.map((p) => (
          <div key={p.slug} className="peek__view" data-tint={p.slug} data-on={shown === p.slug ? '' : undefined}>
            <Picture project={p} />
          </div>
        ))}
      </div>
    </section>
  );
}
