'use client';

import { IconCheck, IconCopy } from '@tabler/icons-react';
import { Button } from '@ui-sdk/react/button';
import { useEffect, useRef, useState, type ReactNode } from 'react';
import { person } from '@/data/site';

/* The address, as wide as the page. Pointing at Copy selects it, the way a cursor would, to show what will be copied, and
   copying fills the selection in. If the browser refuses, the address is selected for real, ready for the visitor's own
   copy command. */
export function CopyEmail({ href, children }: { href: string; children?: ReactNode }) {
  const [state, setState] = useState<'idle' | 'copied' | 'blocked'>('idle');
  const address = useRef<HTMLSpanElement>(null);
  const timer = useRef<ReturnType<typeof setTimeout>>(undefined);
  useEffect(() => () => clearTimeout(timer.current), []);
  const copy = async () => {
    clearTimeout(timer.current);
    try { await navigator.clipboard.writeText(person.email); } catch {
      getSelection()?.selectAllChildren(address.current!);
      setState('blocked');
      return;
    }
    setState('copied');
    timer.current = setTimeout(() => setState('idle'), 1800);
  };
  const done = state === 'copied';
  return (
    <div className="mail" data-state={state}>
      <a className="mail__link" href={href}><span className="mail__text" ref={address} data-text={person.email}>{person.email}</span></a>
      <div className="mail__row grid">
        <div>
          <Button className="copy" data-variant="outline" onClick={copy}>
            <span className="swap" data-on={done || undefined}><IconCopy className="icon" stroke={1.75} aria-hidden="true" /><IconCheck className="icon" stroke={1.75} aria-hidden="true" /></span>
            <span className="words" data-done={done || undefined}><span aria-hidden={done}>Copy email</span><span aria-hidden={!done}>Copied</span></span>
          </Button>
          <p className="mail__note" role="status">
            {done && <span className="sr">Email copied</span>}
            {state === 'blocked' && 'Your browser blocked the copy. The address is selected, so you can copy it yourself.'}
          </p>
        </div>
        {children}
      </div>
    </div>
  );
}
