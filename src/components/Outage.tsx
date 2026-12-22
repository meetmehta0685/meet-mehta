'use client';

import { Button } from '@ui-sdk/react/button';
import { useEffect, useRef, useState } from 'react';

type Status = 200 | 502 | 503;
type Line = { id: number; status: Status };
const SAYS: Record<Status, string> = { 200: 'answered', 502: 'no answer from the server', 503: 'refused at once' };
const DOWN: Status[] = [502, 502, 502, 502, 502, 503, 503], BACK: Status[] = [200, 200, 200];
const EVERY_MS = 240, KEEP = 7;
const start: Line[] = [37, 38, 39, 40, 41, 42, 43].map((id) => ({ id, status: 200 }));

/* The log while the server is away and when it returns, with the proxy's default numbers. */
export function Outage() {
  const [log, setLog] = useState(start);
  const [down, setDown] = useState(false);
  const [say, setSay] = useState('');
  const timer = useRef<ReturnType<typeof setTimeout>>(undefined);
  useEffect(() => () => clearTimeout(timer.current), []);

  const press = () => {
    const next = !down, rest = next ? [...DOWN] : [...BACK];
    const text = next
      ? 'After five errors in a row, the proxy stopped asking. New requests get a 503 at once.'
      : 'Ten seconds later, one request went through to check. It was answered, so the rest follow.';
    const add = (some: Status[]) => setLog((l) => some.reduce((a, status) => [...a, { id: a.at(-1)!.id + 1, status }], l).slice(-KEEP));
    clearTimeout(timer.current);
    setDown(next);
    setSay('');
    if (matchMedia('(prefers-reduced-motion: reduce)').matches) { add(rest); setSay(text); return; }
    const step = () => {
      const status = rest.shift();
      if (!status) { setSay(text); return; }
      add([status]);
      timer.current = setTimeout(step, EVERY_MS);
    };
    step();
  };

  return (
    <div className="outage" data-tile="go-reverse-proxy">
      <ol aria-label="Request log">{log.map((l) => <li key={l.id} data-status={l.status}><span>req-{l.id}</span><b>{l.status}</b><span>{SAYS[l.status]}</span></li>)}</ol>
      <div className="outage__row">
        <Button data-variant="outline" onClick={press}>{down ? 'Bring it back' : 'Take the server down'}</Button>
        <p role="status">{say}</p>
      </div>
    </div>
  );
}
