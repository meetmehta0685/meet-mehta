'use client';

import { useEffect, useRef, useState, type PointerEvent } from 'react';
import type { Phase, Scene } from '@/components/scene';
import { Stack } from '@/components/Stack';
import type { Project } from '@/data/site';

type State = { layer: string | null; phase: Phase };
const idle: State = { layer: null, phase: 'idle' };
const BROKEN_MS = 1900;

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

/* A project's 3D stack and its break controls, on the project page. */
export function Stage({ project }: { project: Project }) {
  const canvas = useRef<HTMLCanvasElement>(null);
  const scene = useRef<Scene | null>(null);
  const timer = useRef<ReturnType<typeof setTimeout>>(undefined);
  const drag = useRef<{ id: number; x: number } | null>(null);
  const [state, setState] = useState<State>(idle);
  const [turn, setTurn] = useState(0);
  const [live, setLive] = useState<'wait' | 'on' | 'off'>('wait');

  const set = (next: State) => { setState(next); scene.current?.setFault(next.layer, next.phase); };
  const reset = () => { clearTimeout(timer.current); set(idle); };
  const breakLayer = (layer: string) => {
    clearTimeout(timer.current);
    set({ layer, phase: 'broken' });
    timer.current = setTimeout(() => set({ layer, phase: 'recovered' }), BROKEN_MS);
  };

  useEffect(() => {
    const cv = canvas.current;
    if (!cv) return;
    let gone = false;
    const cleanup: (() => void)[] = [];

    (async () => {
      const font = getComputedStyle(document.body).fontFamily;
      /* a font that fails to load must not cost the visitor the 3D */
      const fonts = Promise.allSettled([document.fonts.load(`800 92px ${font}`), document.fonts.load(`500 44px ${font}`)]);
      const { createScene } = await import('@/components/scene');
      await fonts;
      if (gone) return;
      const s = createScene(cv, project, { reduced: matchMedia('(prefers-reduced-motion: reduce)').matches, font });
      scene.current = s;
      cleanup.push(() => { s.dispose(); scene.current = null; });
      const size = new ResizeObserver(() => s.resize());
      const seen = new IntersectionObserver(([e]) => s.setActive(!!e?.isIntersecting));
      size.observe(cv); seen.observe(cv);
      cleanup.push(() => { size.disconnect(); seen.disconnect(); });
      const lost = () => { s.setActive(false); size.disconnect(); seen.disconnect(); setLive('off'); };
      cv.addEventListener('webglcontextlost', lost);
      cleanup.unshift(() => cv.removeEventListener('webglcontextlost', lost));
      setLive('on');
    })().catch((e) => { if (!gone) { console.warn('WebGL did not start, using the CSS stack.', e); setLive('off'); } });

    return () => { gone = true; clearTimeout(timer.current); cleanup.forEach((f) => f()); };
  }, [project]);

  const down = (e: PointerEvent) => { if (!e.button) drag.current = { id: e.pointerId, x: e.clientX }; };
  const move = (e: PointerEvent) => {
    if (drag.current?.id !== e.pointerId) return;
    const dx = e.clientX - drag.current.x;
    scene.current?.turn(dx);
    if (live === 'off') setTurn((t) => Math.min(Math.max(t + dx * 0.29, -31), 34));
    drag.current.x = e.clientX;
  };
  const up = () => { if (drag.current) { drag.current = null; scene.current?.release(); setTurn(0); } };

  return (
    <div className="stage" data-live={live} data-tint={project.slug}>
      <div className="stage__set" onPointerDown={down} onPointerMove={move} onPointerUp={up} onPointerCancel={up} onPointerLeave={up}>
        <canvas ref={canvas} aria-hidden="true" />
        {live === 'off' && <Stack project={project} layer={state.layer} phase={state.phase} turn={turn} />}
        <ol className="parts" aria-label={`Layers of ${project.name}, top to bottom`}>
          {project.layers.map((l) => <li key={l.id}><b>{l.name}</b> {l.role}</li>)}
        </ol>
      </div>
      <Breaker project={project} state={state} onBreak={breakLayer} onReset={reset} />
    </div>
  );
}
