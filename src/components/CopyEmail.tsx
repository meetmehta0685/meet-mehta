'use client';

import { IconCheck, IconCopy } from '@tabler/icons-react';
import { Button } from '@ui-sdk/react/button';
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
    <>
      <Button className="copy" data-variant="outline" data-done={done ? '' : undefined} onClick={copy}>
        <span aria-hidden={done}><IconCopy className="icon" stroke={1.75} aria-hidden="true" />Copy email</span>
        <span aria-hidden={!done}><IconCheck className="icon" stroke={1.75} aria-hidden="true" />Copied</span>
      </Button>
      <span className="sr" role="status">{done ? 'Email copied' : ''}</span>
    </>
  );
}
