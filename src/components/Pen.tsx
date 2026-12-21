'use client';

import { useEffect, useRef, type CSSProperties } from 'react';

/* Meet's red pen: at most one mark on a page, pointing at something true. It draws itself once, when it comes into
   view or when `on` happens in the window. With reduced motion, or without scripts, it is simply there. */
const shapes = {
  /* from the note, up to the name */
  arrow: { box: '0 0 56 48', paths: ['M3 41C20 43 38 34 42 7', 'M33 15C37 12 40 9 42 5C44 9 47 12 51 14'] },
  /* under or through words, stretched to their width */
  line: { box: '0 0 100 8', paths: ['M1 5C20 2 42 3 60 4S88 5 99 2'] },
} as const;
const rings = ['M25-6C8-10-31-10-33 2C-34 13-7 14 11 12C30 10 36 5 33-1C29-8 9-10-9-8', 'M21-7C3-11-32-7-32 3C-31 13 0 14 16 11C32 8 36 2 30-2C22-9 4-10-14-7'];

function useInk(on?: string) {
  const ref = useRef<SVGSVGElement>(null);
  useEffect(() => {
    const el = ref.current!, draw = () => el.setAttribute('data-on', '');
    if (on) { addEventListener(on, draw, { once: true }); return () => removeEventListener(on, draw); }
    const io = new IntersectionObserver(([e]) => { if (e?.isIntersecting) { draw(); io.disconnect(); } }, { rootMargin: '0px 0px -20% 0px' });
    io.observe(el);
    return () => io.disconnect();
  }, [on]);
  return ref;
}

export function Pen({ shape, on }: { shape: keyof typeof shapes; on?: string }) {
  const { box, paths } = shapes[shape];
  return (
    <svg ref={useInk(on)} className={`ink ink--${shape}`} viewBox={box} preserveAspectRatio={shape === 'line' ? 'none' : undefined} aria-hidden="true">
      {paths.map((d, i) => <path key={d} d={d} pathLength={shape === 'line' ? undefined : 1} style={{ '--n': i } as CSSProperties} />)}
    </svg>
  );
}

/* Circles on a picture, placed in its own pixels. */
export function Rings({ marks, width, height }: { marks: { x: number; y: number }[]; width: number; height: number }) {
  return (
    <svg ref={useInk()} className="ink ink--rings" viewBox={`0 0 ${width} ${height}`} aria-hidden="true">
      {marks.map((m, i) => <path key={i} d={rings[i % rings.length]} transform={`translate(${m.x} ${m.y})`} pathLength={1} style={{ '--n': i } as CSSProperties} />)}
    </svg>
  );
}
