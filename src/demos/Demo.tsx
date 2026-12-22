'use client';

import { useCallback, useContext, useMemo, type ReactNode } from 'react';
import { Stage, type Layout, type Rect, type Script, type StageProps } from '@/stageshow';
import { Ended } from './ended';
import './demo.css';

type Props<S extends object> = Pick<StageProps<S>, 'cursor' | 'tokens' | 'theme' | 'greys' | 'palette' | 'keys'> & {
  slug: string;
  initial: S;
  /* the last thing the script leaves on screen, and the still on the home page. It must be the same picture. */
  poster: S;
  script: Script<S>;
  children: (state: S, rect: (name: string) => Rect, layout: Layout) => ReactNode;
};

/* One project's screen, 4 by 3 like every picture on the site: 640 by 480, or 360 by 270 where it is shown small. */
export function Demo<S extends object>({ slug, script, ...props }: Props<S>) {
  const ended = useContext(Ended);
  const run = useCallback<Script<S>>(async (act) => { await script(act); ended(); }, [script, ended]);
  const compact = useMemo(() => ({ below: 480, width: 360, height: 270 }), []);
  return <Stage className={`demo demo--${slug}`} width={640} height={480} compact={compact} play="once" fill fidelity="realistic" script={run} {...props} />;
}
