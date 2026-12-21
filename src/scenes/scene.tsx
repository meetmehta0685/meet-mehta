import { useMemo, useRef } from 'react';
import type { Act } from '@/stageshow';

export type Phase = 'idle' | 'broken' | 'recovered';
export type SceneProps = { playing: boolean; onPhase?: (p: Phase) => void; job?: 'work' | 'fail' };
type Script<S extends object> = (a: Act<S>, phase: (p: Phase) => void) => Promise<void>;

/* Every scene is one design for its tile and a closer crop for phones. At rest it is a still of the product. `playing`
   starts one of two scripts, which plays once and holds its last screen: `work` is the product doing its normal job
   (home page), `fail` is what it does when something goes wrong (its own page). The poster is that last screen. */
export const size = { width: 524, height: 340, compact: { below: 440, width: 350, height: 300 }, fill: true, play: 'once' } as const;

export function useScript<S extends object>(jobs: Record<'work' | 'fail', readonly [Script<S>, NoInfer<S>]>, { playing, onPhase, job = 'fail' }: SceneProps) {
  const [run, poster] = jobs[job];
  const say = useRef(onPhase);
  say.current = onPhase;
  const script = useMemo(() => (a: Act<S>) => run(a, (p) => say.current?.(p)), [run]);
  return playing ? { script, poster } : {};
}
