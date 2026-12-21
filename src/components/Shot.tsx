import type { CSSProperties } from 'react';
import { Rings } from '@/components/Pen';
import type { Project } from '@/data/site';

const W = 1256, H = 785;

/* A real screenshot. With `close`, phones show only that part, large enough to read. */
export function Shot({ shot }: { shot: NonNullable<Project['shot']> }) {
  const c = shot.close;
  const close = c && ({ '--ratio': `${c.w} / ${c.h}`, '--zoom': `${(W / c.w) * 100}%`, '--left': `${(-c.x / W) * 100}%`, '--top': `${(-c.y / H) * 100}%` } as CSSProperties);
  return (
    <figure className="wrap">
      <div className="shot" data-close={c ? '' : undefined} style={close}>
        <div>
          <img src={shot.src} alt={shot.alt} width={W} height={H} loading="lazy" decoding="async" />
          {shot.marks && <Rings marks={shot.marks} width={W} height={H} />}
        </div>
      </div>
      {shot.note && <figcaption className="shot__note">{shot.note}</figcaption>}
    </figure>
  );
}
