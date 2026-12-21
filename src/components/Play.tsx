'use client';

import { useCallback, useEffect, useRef, useState } from 'react';
import { Toy, type Phase } from '@/components/Toy';
import type { Project } from '@/data/site';

const BROKEN_MS = 1900, SHOW_MS = 3400;

/* Runs a cartoon: idle, broken, recovered. `run` counts up so that starting again rebuilds the drawing. */
function useToy() {
  const [state, set] = useState<{ phase: Phase; run: number }>({ phase: 'idle', run: 0 });
  const timers = useRef<ReturnType<typeof setTimeout>[]>([]);
  const clear = () => { timers.current.forEach(clearTimeout); timers.current = []; };
  const reset = useCallback(() => { clear(); set((s) => (s.phase === 'idle' ? s : { phase: 'idle', run: s.run + 1 })); }, []);
  const play = useCallback(() => {
    clear();
    set((s) => ({ phase: s.phase === 'idle' ? 'broken' : 'idle', run: s.phase === 'idle' ? s.run : s.run + 1 }));
    /* a replay shows the start for a moment first */
    timers.current.push(setTimeout(() => set((s) => ({ ...s, phase: 'broken' })), 60), setTimeout(() => set((s) => ({ ...s, phase: 'recovered' })), BROKEN_MS));
  }, []);
  useEffect(() => clear, []);
  return { ...state, play, reset, busy: () => timers.current.length > 0 };
}

/* The project list. A row plays its cartoon when pointed at or focused. Without a mouse, it plays once when it
   reaches the middle of the screen. */
export function Projects({ projects }: { projects: Project[] }) {
  return <ul className="rows">{projects.map((p) => <Row key={p.slug} p={p} />)}</ul>;
}

function Row({ p }: { p: Project }) {
  const { phase, run, play, reset } = useToy();
  const el = useRef<HTMLLIElement>(null);
  const until = useRef(0);
  const later = useRef<ReturnType<typeof setTimeout>>(undefined);

  const start = useCallback(() => {
    clearTimeout(later.current);
    if (performance.now() < until.current) return;
    until.current = performance.now() + BROKEN_MS + SHOW_MS;
    play();
  }, [play]);
  /* let the story finish before going back to the start */
  const stop = useCallback(() => {
    clearTimeout(later.current);
    later.current = setTimeout(() => { until.current = 0; reset(); }, Math.max(0, until.current - performance.now()));
  }, [reset]);

  useEffect(() => {
    if (matchMedia('(hover: hover)').matches) return;
    const io = new IntersectionObserver(([e]) => { if (e?.isIntersecting) start(); else if (until.current) stop(); }, { rootMargin: '-38% 0px -38% 0px' });
    io.observe(el.current!);
    return () => io.disconnect();
  }, [start, stop]);
  useEffect(() => () => clearTimeout(later.current), []);

  return (
    <li className="row" ref={el} onPointerEnter={(e) => e.pointerType === 'mouse' && start()} onPointerLeave={(e) => e.pointerType === 'mouse' && stop()} onFocus={start} onBlur={stop}>
      <div className="row__toy" data-toy={p.slug} style={{ viewTransitionName: `toy-${p.slug}` }}><Toy key={run} slug={p.slug} phase={phase} /></div>
      <div className="row__text">
        <h3><a href={`/work/${p.slug}/`}>{p.name}</a></h3>
        <p>{p.card}</p>
      </div>
      <a className="row__out" href={p.live ?? p.code} aria-label={`${p.live ? 'Live site' : 'Code'} for ${p.name}`}>{p.live ? 'Live site' : 'Code'}</a>
    </li>
  );
}

/* The same cartoon on the project page, with a button and a sentence for each step. */
export function Stage({ p }: { p: Project }) {
  const { phase, run, play, reset } = useToy();
  return (
    <figure className="stage" aria-label={`How ${p.name} recovers`}>
      <div className="stage__toy" data-toy={p.slug} style={{ viewTransitionName: `toy-${p.slug}` }}><Toy key={run} slug={p.slug} phase={phase} /></div>
      <figcaption>
        <p role="status">
          {phase === 'idle' && 'Everything is running.'}
          {phase === 'broken' && p.fault.broken}
          {phase === 'recovered' && p.fault.recovered}
        </p>
        <button type="button" className="btn btn--line" onClick={phase === 'idle' ? play : reset}>{phase === 'idle' ? p.fault.action : 'Start over'}</button>
      </figcaption>
    </figure>
  );
}
