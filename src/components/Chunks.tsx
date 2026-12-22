'use client';

import { Button } from '@ui-sdk/react/button';
import { useCallback, useEffect, useRef, useState, type CSSProperties } from 'react';
import { Pen } from '@/components/Pen';

const COLS = 10, ALL = 60, DROP = ALL * 0.3;
const STALL_MS = 1500, SEND_MS = 55;

/* fixed for each piece, so the server and the browser draw the same thing */
const looks = Array.from({ length: ALL }, (_, i) => {
  const r = (i * 37) % 11, row = Math.floor(i / COLS);
  return { '--x': `${((i % COLS) / (COLS - 1)) * 100}%`, '--y': `${((row + 0.1) / 9.4) * 100}%`, '--fall': `${28 + r * 6}px`, '--spin': `${(r - 5) * 5}deg`, '--wait': `${r * 14}ms` } as CSSProperties;
});
const pieces = (n: number) => `${n} ${n === 1 ? 'chunk' : 'chunks'}`;

type State = { step: 'whole' | 'lost' | 'asking' | 'rebuilt'; lost: number[]; total: number };

/* ClipSync's own test, acted out: 30% of a 60-chunk image never arrives, the receiver notices that nothing more is
   coming, asks for only the missing numbers, and they are sent again. Pressing a piece loses just that one. */
export function Chunks() {
  const [s, set] = useState<State>({ step: 'whole', lost: [], total: 0 });
  const timer = useRef<ReturnType<typeof setTimeout>>(undefined);
  useEffect(() => () => clearTimeout(timer.current), []);

  const send = useCallback(() => {
    set((v) => { const lost = v.lost.slice(1); return { ...v, lost, step: lost.length ? 'asking' : 'rebuilt' }; });
    timer.current = setTimeout(send, SEND_MS);
  }, []);
  useEffect(() => { if (s.step === 'rebuilt') clearTimeout(timer.current); }, [s.step]);

  const lose = (more: number[]) => {
    clearTimeout(timer.current);
    set((v) => { const lost = [...new Set([...v.lost, ...more])].sort((a, b) => a - b); return { step: 'lost', lost, total: lost.length }; });
    timer.current = setTimeout(() => {
      set((v) => ({ ...v, step: 'asking' }));
      timer.current = setTimeout(send, 700);
    }, STALL_MS);
  };
  const drop = () => {
    const here = Array.from({ length: ALL }, (_, i) => i).filter((i) => !s.lost.includes(i));
    for (let i = here.length - 1; i > 0; i--) { const k = Math.floor(Math.random() * (i + 1)); [here[i], here[k]] = [here[k]!, here[i]!]; }
    lose(here.slice(0, Math.max(0, DROP - s.lost.length)));
  };

  return (
    <div className="chunks__box">
      <div className="chunks__picture" role="img" aria-label="A photo of Meet, in 60 pieces">
        {looks.map((style, i) => <div key={i} className="slot"><div className="chunk" style={style} data-lost={s.lost.includes(i) || undefined} onClick={() => lose([i])} /></div>)}
      </div>
      <div className="chunks__text">
        <p className="chunks__count">{ALL - s.lost.length} <span>of {ALL}</span></p>
        <p className="chunks__say" role="status">
          {s.step === 'whole' && 'Every chunk of this photo arrived.'}
          {s.step === 'lost' && `${pieces(s.total)} never arrived.`}
          {s.step === 'asking' && `The receiver asks for only the ${pieces(s.total)} it is missing.`}
          {s.step === 'rebuilt' && `${pieces(s.total)} sent again. The photo is whole.`}
        </p>
        <Button onClick={drop}>Drop 30%</Button>
        <p className="chunks__note">This acts out ClipSync’s own test. You can also <span className="penned">press a single piece<Pen shape="line" /></span>.</p>
      </div>
    </div>
  );
}
