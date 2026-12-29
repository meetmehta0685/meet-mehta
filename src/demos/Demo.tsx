'use client';

import { useCallback, useContext, useMemo } from 'react';
import { Stage, type Script, type StageProps } from '@/stageshow';
import { Ended } from './ended';
import './demo.css';

/* `poster` is the last thing the script leaves on screen, and the still on the home page. It must be the same picture. */
type Props<S extends object> = Pick<StageProps<S>, 'cursor' | 'initial' | 'poster' | 'script' | 'children'> & { slug: string };

/* One project's screen, 4 by 3 like every picture on the site: 640 by 480, or 360 by 270 where it is shown small. */
export function Demo<S extends object>({ slug, script, ...props }: Props<S>) {
  const ended = useContext(Ended);
  const run = useCallback<Script<S>>(async (act) => { await script(act); ended(); }, [script, ended]);
  const compact = useMemo(() => ({ below: 480, width: 360, height: 270 }), []);
  return <Stage className={`demo demo--${slug}`} width={640} height={480} compact={compact} script={run} {...props} />;
}
