'use client';

import { useEffect, useRef, type ReactNode } from 'react';
import { Live, PlayButton } from '@/components/Live';
import { useDemo } from '@/components/useDemo';
import { Picture } from '@/demos/Picture';

/* The project's screen. The still is there from the start, and the demo plays over it once and ends on the same picture. */
export function Stage({ slug, label, text }: { slug: string; label: string; text: string }) {
  const el = useRef<HTMLElement>(null);
  const { run, playing, play, stop, ended } = useDemo(slug);

  useEffect(() => {
    if (matchMedia('(prefers-reduced-motion: reduce)').matches) return;
    const seen = new IntersectionObserver(([e]) => { if (e!.isIntersecting) { seen.disconnect(); void play(); } }, { threshold: .6 });
    seen.observe(el.current!);
    return () => seen.disconnect();
  }, [play]);

  return (
    <figure className="stage" aria-label={label} ref={el}>
      <div className="stage__view" data-tile={slug}>
        <Picture slug={slug} at="page" named />
        <Live run={run} ended={ended} />
      </div>
      <figcaption>
        <p>{text}</p>
        <PlayButton playing={playing} play={play} stop={stop} />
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
