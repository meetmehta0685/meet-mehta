'use client';

import { useShortcut } from '@ui-sdk/react/shortcuts';
import { useState } from 'react';

/* Shows the columns the page is built on, over the page itself. G switches them, Escape hides them. */
export function Grid() {
  const [on, setOn] = useState(false);
  useShortcut('g', () => setOn((v) => !v), { description: 'Show the columns' });
  useShortcut('escape', () => setOn(false), { when: () => on, description: 'Hide the columns' });
  return (
    <div className="lines" data-on={on || undefined} aria-hidden="true">
      <div className="wrap grid">{Array.from({ length: 12 }, (_, i) => <i key={i} />)}</div>
      <p>Everything starts on a column</p>
    </div>
  );
}
