'use client';

import { useEffect, useRef, useState } from 'react';
import { person } from '@/data/site';

export function CopyEmail() {
  const [done, setDone] = useState(false);
  const timer = useRef<ReturnType<typeof setTimeout>>(undefined);
  useEffect(() => () => clearTimeout(timer.current), []);
  const copy = async () => {
    try { await navigator.clipboard.writeText(person.email); } catch { return; }
    setDone(true);
    clearTimeout(timer.current);
    timer.current = setTimeout(() => setDone(false), 1800);
  };
  return (
    <button type="button" className="btn btn--line copy" data-done={done ? '' : undefined} onClick={copy}>
      <span aria-hidden={done}>Copy email</span><span aria-hidden={!done}>Copied</span>
      <span className="sr" role="status">{done ? 'Email copied' : ''}</span>
    </button>
  );
}
