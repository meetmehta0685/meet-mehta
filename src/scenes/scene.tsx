import { useMemo, useRef } from 'react';
import type { Act } from '@/stageshow';

export type Phase = 'idle' | 'broken' | 'recovered';
export type SceneProps = { playing: boolean; onPhase: (p: Phase) => void };

/* Every scene is one design for its tile and a closer crop for phones. At rest it is a still of the product
   working; `playing` starts the script, which plays once and holds the recovered screen. */
export const size = { width: 524, height: 340, compact: { below: 440, width: 350, height: 300 }, fill: true, play: 'once' } as const;

export function useScript<S extends object>(run: (a: Act<S>, phase: (p: Phase) => void) => Promise<void>, { playing, onPhase }: SceneProps, poster: NoInfer<S>) {
  const say = useRef(onPhase);
  say.current = onPhase;
  const script = useMemo(() => (a: Act<S>) => run(a, (p) => say.current(p)), [run]);
  return playing ? { script, poster } : {};
}
