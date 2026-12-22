'use client';

import { IconPlayerPlay, IconPlayerStop } from '@tabler/icons-react';
import { Button } from '@ui-sdk/react/button';
import { useCallback, useEffect, useRef, useState, type ComponentType, type ReactNode } from 'react';
import { demos } from '@/demos/demos';
import { Ended } from '@/demos/ended';
import { Picture } from '@/demos/Picture';

/* The project's screen. The still is there from the start, and the demo plays over it once and ends on the same picture. */
export function Stage({ slug, label, text }: { slug: string; label: string; text: string }) {
  const el = useRef<HTMLElement>(null);
  const [run, setRun] = useState<{ Demo: ComponentType; n: number } | null>(null);
  const [playing, setPlaying] = useState(false);
  const latest = useRef(0);

  const play = useCallback(async () => {
    const n = ++latest.current;
    setPlaying(true);
    try {
      const { default: Demo } = await demos[slug]!();
      if (latest.current === n) setRun({ Demo, n });
    } catch {
      if (latest.current === n) setPlaying(false);
    }
  }, [slug]);
  const stop = () => { latest.current++; setPlaying(false); setRun(null); };
  const ended = useCallback(() => setPlaying(false), []);

  useEffect(() => {
    if (matchMedia('(prefers-reduced-motion: reduce)').matches) return;
    const seen = new IntersectionObserver(([e]) => { if (e!.isIntersecting) { seen.disconnect(); void play(); } }, { threshold: .6 });
    seen.observe(el.current!);
    return () => { seen.disconnect(); latest.current++; };
  }, [play]);

  return (
    <figure className="stage" aria-label={label} ref={el}>
      <div className="stage__view" data-tile={slug}>
        <Picture slug={slug} at="page" named />
        {run && <div className="stage__live" key={run.n} aria-hidden="true" inert><Ended.Provider value={ended}><run.Demo /></Ended.Provider></div>}
      </div>
      <figcaption>
        <p>{text}</p>
        <Button className="play" data-variant="outline" onClick={playing ? stop : play}>
          {playing ? <IconPlayerStop className="icon" stroke={1.75} aria-hidden="true" /> : <IconPlayerPlay className="icon" stroke={1.75} aria-hidden="true" />}
          {playing ? 'Stop' : 'Play'}
        </Button>
      </figcaption>
    </figure>
  );
}

/* Pressing Next carries its small picture to the top of the next page. It is only named then, so it stays put on every other way out. */
export function NextPicture({ slug, children }: { slug: string; children: ReactNode }) {
  const el = useRef<HTMLSpanElement>(null);
  useEffect(() => {
    const link = el.current!.closest('a')!, pic = el.current!.querySelector<HTMLElement>('.pic')!;
    const name = () => { pic.style.viewTransitionName = `tile-${slug}`; }, clear = () => { pic.style.viewTransitionName = ''; };
    link.addEventListener('click', name);
    addEventListener('pageshow', clear);
    return () => { link.removeEventListener('click', name); removeEventListener('pageshow', clear); };
  }, [slug]);
  return <span className="next__pic" ref={el}>{children}</span>;
}
