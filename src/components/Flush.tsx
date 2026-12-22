import type { CSSProperties } from 'react';

/* Letters carry a little empty space on their left, in proportion to their size, so a large heading looks indented
   next to the text under it. This pulls the text back until its ink is where small text has its own. Measured from
   Hanken Grotesk at weight 600, in em. */
const SIDE: Record<string, number> = { A: 0.011, C: 0.043, S: 0.031, T: 0.012, W: 0.017 };
export const flush = (text: string): CSSProperties => ({ marginLeft: `calc(${-(SIDE[text[0]!] ?? 0.072)}em + 1px)` });

/* `block` pulls every line back and not only the first, for text that may wrap. */
export function Flush({ children, block }: { children: string; block?: boolean }) {
  return <span style={{ ...flush(children), display: block ? 'block' : undefined }}>{children}</span>;
}
