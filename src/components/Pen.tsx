'use client';

import { useEffect, useRef, type CSSProperties } from 'react';

/* Meet's red pen, for circling something true on a screenshot. It draws itself once, when it comes into view. With reduced
   motion, or without scripts, it is simply there. */
const rings = ['M25-6C8-10-31-10-33 2C-34 13-7 14 11 12C30 10 36 5 33-1C29-8 9-10-9-8', 'M21-7C3-11-32-7-32 3C-31 13 0 14 16 11C32 8 36 2 30-2C22-9 4-10-14-7'];

export type Mark = { x: number; y: number; w?: number; h?: number };

/* the paths are drawn around about 70 by 26. The pen stays as thick when a ring is larger, so only its points move */
const ring = (i: number, { w = 70, h = 26 }: Mark) => { let n = 0; return rings[i % rings.length]!.replace(/-?\d+/g, (v) => ` ${Math.round(+v * (n++ % 2 ? h / 26 : w / 70))}`); };

function useInk() {
  const ref = useRef<SVGSVGElement>(null);
  useEffect(() => {
    const el = ref.current!;
    const io = new IntersectionObserver(([e]) => { if (e?.isIntersecting) { el.setAttribute('data-on', ''); io.disconnect(); } }, { rootMargin: '0px 0px -20% 0px' });
    io.observe(el);
    return () => io.disconnect();
  }, []);
  return ref;
}

/* Circles on a picture, placed in its own pixels. */
export function Rings({ marks, width, height }: { marks: Mark[]; width: number; height: number }) {
  return (
    <svg ref={useInk()} className="ink ink--rings" viewBox={`0 0 ${width} ${height}`} aria-hidden="true">
      {marks.map((m, i) => <path key={i} d={ring(i, m)} transform={`translate(${m.x} ${m.y})`} pathLength={1} style={{ '--n': i } as CSSProperties} />)}
    </svg>
  );
}
