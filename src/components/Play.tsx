'use client';

import { IconArrowUpRight, IconBrandGithub } from '@tabler/icons-react';
import { Button } from '@ui-sdk/react/button';
import { useCallback, useEffect, useRef, useState } from 'react';
import { flush } from '@/components/Loose';
import type { Project } from '@/data/site';
import { scenes } from '@/scenes';
import type { Phase, SceneProps } from '@/scenes/scene';

const STORY_MS = 6500;

/* A scene rests on a still of the product, plays its script once, and holds the last screen.
   `run` counts up so that going back to the start is a fresh scene. */
function useScene() {
  const [state, set] = useState({ playing: false, phase: 'idle' as Phase, run: 0 });
  const play = useCallback(() => {
    set((s) => ({ ...s, playing: true, phase: matchMedia('(prefers-reduced-motion: reduce)').matches ? 'recovered' : s.phase }));
  }, []);
  const reset = useCallback(() => set((s) => (s.playing ? { playing: false, phase: 'idle', run: s.run + 1 } : s)), []);
  const onPhase = useCallback((phase: Phase) => set((s) => ({ ...s, phase })), []);
  return { ...state, play, reset, onPhase };
}

/* `run` remounts the scene. The tile stays blank until the scene has chosen its phone or desktop layout. */
function Tile({ slug, run = 0, playing, onPhase, job, named }: { slug: string; named?: boolean; run?: number } & SceneProps) {
  const Scene = scenes[slug]!;
  const [ready, setReady] = useState(false);
  useEffect(() => setReady(true), []);
  return (
    <div className="frame">
    <div className="tile" data-tile={slug} data-ready={ready || undefined} style={named ? { viewTransitionName: `tile-${slug}` } : undefined} aria-hidden="true">
      <Scene key={run} playing={playing} onPhase={onPhase} job={job} />
    </div>
    </div>
  );
}

/* The first two projects lead with a full row each; the rest follow in a smaller grid. A tile plays when pointed at or focused. Without a mouse, it plays once when it reaches the
   middle of the screen. */
export function Projects({ projects }: { projects: Project[] }) {
  return <ul className="cards grid">{projects.map((p, i) => <Item key={p.slug} p={p} lead={i < 2} />)}</ul>;
}

function Item({ p, lead }: { p: Project; lead: boolean }) {
  const s = useScene();
  const { play, reset } = s;
  const el = useRef<HTMLLIElement>(null);
  const until = useRef(0);
  const later = useRef<ReturnType<typeof setTimeout>>(undefined);

  const start = useCallback(() => {
    clearTimeout(later.current);
    if (until.current) return;
    until.current = performance.now() + STORY_MS;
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
    <li className={lead ? 'card card--lead' : 'card card--half'} data-tile={p.slug} data-tilt="" ref={el} onPointerEnter={(e) => e.pointerType === 'mouse' && start()} onPointerLeave={(e) => e.pointerType === 'mouse' && stop()} onFocus={start} onBlur={stop}>
      <Tile named slug={p.slug} run={s.run} playing={s.playing} job="work" />
      <div className="card__text">
        <h3><a href={`/work/${p.slug}/`} style={flush(p.name)}>{p.name}</a></h3>
        <p className="kind">{p.kind}</p>
        <p className="card__about">{p.card}</p>
        <p className="card__stack"><span className="sr">Built with </span>{p.stack.join(', ')}</p>
        <p className="card__links">
          <span className="link" aria-hidden="true">See project</span>
          <a className="link" href={p.live ?? p.code} aria-label={`${p.live ? 'Live site' : 'Code'} for ${p.name}`}>{p.live ? <>Live site<IconArrowUpRight className="icon icon--end" stroke={1.75} aria-hidden="true" /></> : <><IconBrandGithub className="icon" stroke={1.75} aria-hidden="true" />Code</>}</a>
        </p>
      </div>
    </li>
  );
}

/* On the project page the scene shows what happens when something goes wrong, with a button and a sentence for each step. */
export function Stage({ p }: { p: Project }) {
  const s = useScene();
  return (
    <figure className="stage" data-tile={p.slug} data-tilt="" aria-label={`How ${p.name} recovers, as an illustration`}>
      <Tile named slug={p.slug} run={s.run} playing={s.playing} onPhase={s.onPhase} />
      <figcaption>
        <p role="status">
          {s.phase === 'idle' && 'Everything is running.'}
          {s.phase === 'broken' && p.fault.broken}
          {s.phase === 'recovered' && p.fault.recovered}
        </p>
        <Button data-variant="outline" onClick={s.playing ? s.reset : s.play}>{s.playing ? 'Start over' : p.fault.action}</Button>
      </figcaption>
    </figure>
  );
}
export function StillTile({ slug }: { slug: string }) {
  return <Tile slug={slug} playing={false} />;
}
