import type { CSSProperties } from 'react';

/* Where a picture has 480px or more: the same limit at which Demo.tsx switches from its small design to its wide one. */
const WIDE = {
  home: '(min-width: 960px) and (hover: hover) and (pointer: fine) and (not (any-pointer: coarse))',
  page: '(min-width: 512px)',
  small: null,
};
const set = (slug: string, size: 'wide' | 'small', widths: number[]) => widths.map((w) => `/demos/${slug}/${size}-${w}.webp ${w}w`).join(', ');

/* The last frame of the project's demo, as a still. With `named`, the browser carries it from one page to the next. */
export function Picture({ slug, at, named, lazy, thumb }: { slug: string; at: keyof typeof WIDE; named?: boolean; lazy?: boolean; thumb?: boolean }) {
  return (
    <span className="pic" data-tile={slug} aria-hidden="true" style={named ? { viewTransitionName: `tile-${slug}`, viewTransitionClass: 'tile' } as CSSProperties : undefined}>
      <picture>
        {WIDE[at] && <source media={WIDE[at]} srcSet={set(slug, 'wide', [620, 1240])} sizes={at === 'home' ? '620px' : '(max-width: 959px) 100vw, 620px'} width={1240} height={930} />}
        <img src={`/demos/${slug}/small-716.webp`} srcSet={set(slug, 'small', [358, 716, 1074])} sizes={`(max-width: 619px) ${thumb ? '104px' : '100vw'}, 45vw`} width={1074} height={806} alt="" decoding="async" loading={lazy ? 'lazy' : undefined} fetchPriority={at === 'page' ? 'high' : undefined} />
      </picture>
    </span>
  );
}
