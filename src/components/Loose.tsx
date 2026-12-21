import type { CSSProperties } from 'react';

/* the gradient the name breaks into (shatter.ts), spread over the text from left to right */
const HUES = ['#ffcf33', '#ff9d86', '#e58bb0', '#7fa2ff', '#9fd2ff', '#7fdcb0'];
const hue = (t: number) => {
  const p = t * (HUES.length - 1), i = Math.min(HUES.length - 2, Math.floor(p));
  return { '--c': `color-mix(in oklab, ${HUES[i + 1]} ${Math.round((p - i) * 100)}%, ${HUES[i]})` } as CSSProperties;
};

/* Letters carry a little empty space on their left, in proportion to their size, so a large heading looks indented
   next to the text under it. This pulls the first letter back until its ink is where small text has its own.
   Measured from Hanken Grotesk at weight 600, in em. */
const SIDE: Record<string, number> = { A: 0.011, C: 0.043, S: 0.031, T: 0.012, W: 0.017 };
export const flush = (text: string): CSSProperties => ({ marginLeft: `calc(${-(SIDE[text[0]!] ?? 0.072)}em + 1px)` });

export function Flush({ children }: { children: string }) { return <span style={flush(children)}>{children}</span>; }

/* Text whose letters can be knocked by the pointer and spring back (see Feel.tsx). Screen readers get it whole.
   `block` pulls every line back and not only the first, for names that may wrap. */
export function Letters({ text, block }: { text: string; block?: boolean }) {
  const last = Math.max(1, text.replaceAll(' ', '').length - 1);
  let n = 0;
  return (
    <>
      <span className="sr">{text}</span>
      <span aria-hidden="true" data-jolt="" style={{ ...flush(text), display: block ? 'block' : undefined }}>
        {text.split(' ').map((w, k) => <span key={k}>{k > 0 && ' '}<span className="word">{[...w].map((c, i) => <span key={i} data-k="" style={hue(n++ / last)}>{c}</span>)}</span></span>)}
      </span>
    </>
  );
}

/* The same for a comma-separated list, one item at a time. */
export function Items({ text }: { text: string }) {
  const items = text.split(', ');
  return <span data-jolt="">{items.map((t, i) => <span key={t}><span data-k="" style={hue(i / Math.max(1, items.length - 1))}>{t}{i < items.length - 1 && ','}</span>{' '}</span>)}</span>;
}
