'use client';

import { useCallback, useEffect, useRef, useState, type PointerEvent, type ReactNode } from 'react';
import type { Phase, Scene } from '@/components/scene';
import type { Project } from '@/data/site';

type State = { layer: string | null; phase: Phase };
const idle: State = { layer: null, phase: 'idle' };
const BROKEN_MS = 1900;

const ease = (t: number) => t * t * (3 - 2 * t);
/* 0 before `from`, 1 after `to`. */
const span = (t: number, from: number, to: number) => ease(clamp((t - from) / (to - from)));
const clamp = (t: number) => Math.min(1, Math.max(0, t));

function Breaker({ project, state, onBreak, onReset }: { project: Project; state: State; onBreak: (layer: string) => void; onReset: () => void }) {
  const fault = project.layers.find((l) => l.id === state.layer)?.fault;
  return (
    <div className="breaker" data-phase={state.phase}>
      <div className="breaker__keys" role="group" aria-label={`Break a layer of ${project.name}`}>
        {project.layers.map((l) => l.fault && (
          <button key={l.id} type="button" className="key" aria-pressed={state.layer === l.id} onClick={() => onBreak(l.id)}>{l.fault.action}</button>
        ))}
      </div>
      <p className="breaker__status" role="status">
        {!fault && <><b>Running.</b> Break a layer to see what happens.</>}
        {fault && state.phase === 'broken' && <><b>Broken.</b> {fault.broken}</>}
        {fault && state.phase === 'recovered' && <><b>Recovered.</b> {fault.recovered}</>}
      </p>
      <p className="breaker__note">
        A simulation, sped up. {state.phase === 'recovered' && <button type="button" className="undo" onClick={onReset}>Put it back</button>}
      </p>
    </div>
  );
}

/* One canvas, held in place while the chapters scroll past it. On a project page `single` puts the same
   stage in a column of its own. */
type Portrait = { src: string; width: number; height: number; alt: string };

export function Stage({ projects, children, portrait, single = false }: { projects: Project[]; children?: ReactNode; portrait?: Portrait; single?: boolean }) {
  const root = useRef<HTMLDivElement>(null);
  const canvas = useRef<HTMLCanvasElement>(null);
  const scene = useRef<Scene | null>(null);
  const timers = useRef<(ReturnType<typeof setTimeout> | undefined)[]>([]);
  const drag = useRef<{ id: number; x: number } | null>(null);
  const [states, setStates] = useState<State[]>(() => projects.map(() => idle));
  const [current, setCurrent] = useState(0);
  const [live, setLive] = useState<'wait' | 'on' | 'off'>('wait');

  const set = useCallback((i: number, next: State) => {
    setStates((all) => all.map((s, k) => (k === i ? next : s)));
    scene.current?.setFault(i, next.layer, next.phase);
  }, []);
  const reset = useCallback((i: number) => { clearTimeout(timers.current[i]); set(i, idle); }, [set]);
  const breakLayer = useCallback((i: number, layer: string) => {
    clearTimeout(timers.current[i]);
    set(i, { layer, phase: 'broken' });
    timers.current[i] = setTimeout(() => set(i, { layer, phase: 'recovered' }), BROKEN_MS);
  }, [set]);

  /* The portrait holds still, drifts inward and dissolves; the opening words go first. Kept apart from the
     3D setup so it also works while the scene loads, or when it cannot. */
  useEffect(() => {
    const el = root.current;
    if (!el || single) return;
    let queued = 0;
    const read = () => {
      queued = 0;
      const t = clamp(-el.getBoundingClientRect().top / innerHeight);
      el.style.setProperty('--drift', String(span(t, 0, 0.8)));
      /* on phones the machine passes straight over the portrait, so it clears sooner */
      el.style.setProperty('--portrait', String(1 - (innerWidth < 900 ? span(t, 0.25, 0.6) : span(t, 0.3, 0.82))));
      el.style.setProperty('--words', String(1 - span(t, 0.03, 0.3)));
    };
    const onScroll = () => { if (!queued) queued = requestAnimationFrame(read); };
    addEventListener('scroll', onScroll, { passive: true });
    addEventListener('resize', onScroll);
    read();
    return () => { removeEventListener('scroll', onScroll); removeEventListener('resize', onScroll); cancelAnimationFrame(queued); };
  }, [single]);

  useEffect(() => {
    const el = root.current, cv = canvas.current;
    if (!el || !cv) return;
    let gone = false, queued = 0;
    const cleanup: (() => void)[] = [];

    (async () => {
      const font = getComputedStyle(document.body).fontFamily;
      const [{ createScene }] = await Promise.all([
        import('@/components/scene'),
        document.fonts.load(`800 92px ${font}`),
        document.fonts.load(`500 44px ${font}`),
      ]);
      if (gone) return;
      const s = createScene(cv, projects, { reduced: matchMedia('(prefers-reduced-motion: reduce)').matches, font, single });
      scene.current = s;
      cleanup.push(() => { s.dispose(); scene.current = null; });

      const chapters = [...el.querySelectorAll<HTMLElement>('[data-chapter]')];
      const read = () => {
        queued = 0;
        const vh = innerHeight;
        const arrive = (c: HTMLElement) => ease(clamp((vh * 0.82 - c.getBoundingClientRect().top) / (vh * 0.7)));
        const hero = single ? 0 : 1 - span(clamp(-el.getBoundingClientRect().top / vh), 0.3, 0.95);
        const position = chapters.slice(1).reduce((sum, c) => sum + arrive(c), 0);
        /* the first machine waits below the frame, then rises while the portrait is still dissolving */
        s.setView(position - hero);
        setCurrent(Math.round(position));
      };
      const onScroll = () => { if (!queued) queued = requestAnimationFrame(read); };
      const size = new ResizeObserver(() => { s.resize(); onScroll(); });
      const seen = new IntersectionObserver(([e]) => s.setActive(!!e?.isIntersecting));
      size.observe(cv); seen.observe(el);
      addEventListener('scroll', onScroll, { passive: true });
      cleanup.push(() => { size.disconnect(); seen.disconnect(); removeEventListener('scroll', onScroll); cancelAnimationFrame(queued); });
      read();
      setLive('on');
    })().catch(() => { if (!gone) setLive('off'); });

    const pending = timers.current;
    return () => { gone = true; pending.forEach(clearTimeout); cleanup.forEach((f) => f()); };
  }, [projects, single]);

  const down = (e: PointerEvent) => {
    if (e.button || (e.target as HTMLElement).closest('a, button, p, h1, h2')) return;
    drag.current = { id: e.pointerId, x: e.clientX };
  };
  const move = (e: PointerEvent) => {
    if (drag.current?.id !== e.pointerId) return;
    scene.current?.turn(e.clientX - drag.current.x);
    drag.current.x = e.clientX;
  };
  const up = () => { if (drag.current) { drag.current = null; scene.current?.release(); } };

  const panel = (p: Project, i: number) => <Breaker project={p} state={states[i] ?? idle} onBreak={(l) => breakLayer(i, l)} onReset={() => reset(i)} />;
  const parts = (p: Project) => (
    <ol className="parts" aria-label={`Layers of ${p.name}, top to bottom`}>
      {p.layers.map((l) => <li key={l.id}><b>{l.name}</b> {l.role}</li>)}
    </ol>
  );

  return (
    <div ref={root} className={`stage ${single ? 'stage--single' : 'stage--home'}`} data-live={live} data-tint={projects[current]?.slug}
      onPointerDown={down} onPointerMove={move} onPointerUp={up} onPointerCancel={up} onPointerLeave={up}>
      <div className="stage__set">
        <canvas ref={canvas} aria-hidden="true" />
        {portrait && <img className="portrait" src={portrait.src} width={portrait.width} height={portrait.height} alt={portrait.alt} fetchPriority="high" draggable={false} />}
      </div>
      {single && projects[0] ? <div className="stage__desk">{parts(projects[0])}{panel(projects[0], 0)}</div> : (
        <>
          <section className="opening" aria-labelledby="name">{children}</section>
          <div id="projects">
            {projects.map((p, i) => (
              <section key={p.slug} className="chapter" data-chapter aria-labelledby={`c-${p.slug}`}>
                <div className="chapter__text">
                  <h2 id={`c-${p.slug}`}>{p.name}</h2>
                  <p className="chapter__lead">{p.card}</p>
                  {parts(p)}
                  {panel(p, i)}
                  <p className="chapter__links">
                    <a href={`/work/${p.slug}/`}>How {p.name} works</a>
                    {p.live ? <a href={p.live}>Open live site</a> : <a href={p.code}>Read the code</a>}
                  </p>
                </div>
              </section>
            ))}
          </div>
        </>
      )}
    </div>
  );
}
