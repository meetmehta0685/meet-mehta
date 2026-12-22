'use client';

import { IconPlayerPlay } from '@tabler/icons-react';
import { Button } from '@ui-sdk/react/button';
import { useEffect, useRef, type ReactNode } from 'react';

/* The project's picture, finished from the start. Play shows the part that explains it once more. */
export function Stage({ label, text, children }: { label: string; text: string; children: ReactNode }) {
  const el = useRef<HTMLElement>(null);
  const play = () => {
    const pic = el.current!.querySelector<HTMLElement>('.pic')!;
    pic.removeAttribute('data-play');
    void pic.offsetWidth;
    pic.setAttribute('data-play', '');
  };
  return (
    <figure className="stage" aria-label={label} ref={el}>
      {children}
      <figcaption>
        <p>{text}</p>
        <Button className="play" data-variant="outline" onClick={play}><IconPlayerPlay className="icon" stroke={1.75} aria-hidden="true" />Play</Button>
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
