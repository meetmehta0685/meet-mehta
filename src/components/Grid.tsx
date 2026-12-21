'use client';

import { useEffect, useState } from 'react';

/* Shows the columns the page is built on, over the page itself. G switches them, Escape hides them. */
export function Grid() {
  const [on, setOn] = useState(false);
  useEffect(() => {
    const key = (e: KeyboardEvent) => {
      if (e.metaKey || e.ctrlKey || e.altKey || e.repeat || (e.target instanceof Element && e.target.closest('input, textarea, select, [contenteditable]'))) return;
      if (e.key === 'g' || e.key === 'G') setOn((v) => !v);
      if (e.key === 'Escape') setOn(false);
    };
    addEventListener('keydown', key);
    return () => removeEventListener('keydown', key);
  }, []);
  return (
    <>
      <button type="button" className="link" aria-pressed={on} onClick={() => setOn((v) => !v)}>Show the grid</button><kbd aria-hidden="true">G</kbd>
      <div className="lines" data-on={on || undefined} aria-hidden="true">
        <div className="wrap grid">{Array.from({ length: 12 }, (_, i) => <i key={i} />)}</div>
        <p>Everything starts on a column</p>
      </div>
    </>
  );
}
