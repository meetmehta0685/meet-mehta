'use client';

import { IconPlayerPlay, IconPlayerStop } from '@tabler/icons-react';
import { Button } from '@ui-sdk/react/button';
import type { Run } from '@/components/useDemo';
import { Ended } from '@/demos/ended';

/* A demo, over the still it ends on. */
export function Live({ run, ended }: { run: Run | null; ended: () => void }) {
  return run && <div className="stage__live" key={run.n} aria-hidden="true" inert><Ended.Provider value={ended}><run.Demo /></Ended.Provider></div>;
}

export function PlayButton({ playing, play, stop }: { playing: boolean; play: () => void; stop: () => void }) {
  return (
    <Button className="play" data-variant="outline" onClick={() => (playing ? stop() : play())}>
      <span className="swap" data-on={playing || undefined}><IconPlayerPlay className="icon" stroke={1.75} aria-hidden="true" /><IconPlayerStop className="icon" stroke={1.75} aria-hidden="true" /></span>
      {playing ? 'Stop' : 'Play'}
    </Button>
  );
}
