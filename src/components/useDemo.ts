'use client';

import { useCallback, useEffect, useRef, useState, type ComponentType } from 'react';
import { demos } from '@/demos/demos';

export type Run = { slug: string; Demo: ComponentType; n: number };

/* Fetches a project's demo when it is wanted and says whether it is playing. Another slug stops it. */
export function useDemo(slug: string) {
  const [run, setRun] = useState<Run | null>(null);
  const [busy, setBusy] = useState<string | null>(null);
  const latest = useRef(0);

  const play = useCallback(async () => {
    const n = ++latest.current;
    setBusy(slug);
    try {
      const { default: Demo } = await demos[slug]!();
      if (latest.current === n) setRun({ slug, Demo, n });
    } catch {
      if (latest.current === n) setBusy(null);
    }
  }, [slug]);
  const stop = useCallback(() => { latest.current++; setBusy(null); setRun(null); }, []);
  const ended = useCallback(() => setBusy(null), []);
  useEffect(() => stop, [slug, stop]);

  return { run: run?.slug === slug ? run : null, playing: busy === slug, play, stop, ended };
}
