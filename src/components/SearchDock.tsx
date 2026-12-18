'use client';

import { useEffect, useRef, useState, type KeyboardEvent } from 'react';
import { person, projects } from '@/data/site';

type Item = { name: string; note: string; href: string; words: string; download?: boolean };

const items: Item[] = [
  ...projects.map((p) => ({ name: p.name, note: p.kind, href: `/work/${p.slug}/`, words: [p.card, ...p.stack].join(' ') })),
  { name: 'About me', note: 'Who I am', href: '/#about', words: 'bio story' },
  { name: 'Experience', note: 'Appendo, Adani University', href: '/#experience', words: 'consulting services internship education work skills tools aws college degree' },
  ...person.resumes.map((r) => ({ name: r.name, note: 'Download the PDF', href: r.href, words: 'cv', download: true })),
  { name: 'Email me', note: person.email, href: `mailto:${person.email}`, words: 'contact hire mail' },
  { name: 'GitHub', note: 'All my code', href: person.github, words: 'source repositories' },
  { name: 'LinkedIn', note: 'Profile', href: person.linkedin, words: 'contact social' },
];

const plain = (s: string) => s.normalize('NFD').replace(/\p{M}/gu, '').toLowerCase();
/* Every typed word must start a word of the item. Matches in the name come first. */
function find(query: string) {
  const typed = plain(query).split(/\s+/).filter(Boolean);
  if (!typed.length) return items;
  const starts = (text: string, q: string) => ` ${plain(text).replace(/[^\p{L}\p{N}.]+/gu, ' ')}`.includes(` ${q}`);
  return items
    .filter((i) => typed.every((q) => starts(`${i.name} ${i.note} ${i.words}`, q)))
    .sort((a, b) => Number(typed.every((q) => starts(b.name, q))) - Number(typed.every((q) => starts(a.name, q))));
}

export function SearchDock() {
  const root = useRef<HTMLDivElement>(null);
  const input = useRef<HTMLInputElement>(null);
  const [open, setOpen] = useState(false);
  const [query, setQuery] = useState('');
  const [at, setAt] = useState(0);
  const found = find(query);

  useEffect(() => {
    const onKey = (e: globalThis.KeyboardEvent) => {
      if (e.key !== '/' || e.metaKey || e.ctrlKey || e.altKey) return;
      if ((e.target as HTMLElement).closest('input:not([type="radio"]), textarea, [contenteditable]')) return;
      e.preventDefault();
      input.current?.focus();
    };
    const onDown = (e: PointerEvent) => { if (!root.current?.contains(e.target as globalThis.Node)) setOpen(false); };
    /* keep the bar above a phone's on-screen keyboard */
    const vv = visualViewport;
    const lift = () => root.current?.style.setProperty('--keys', `${vv ? Math.max(0, innerHeight - vv.height - vv.offsetTop) : 0}px`);
    addEventListener('keydown', onKey);
    addEventListener('pointerdown', onDown);
    vv?.addEventListener('resize', lift);
    vv?.addEventListener('scroll', lift);
    return () => {
      removeEventListener('keydown', onKey); removeEventListener('pointerdown', onDown);
      vv?.removeEventListener('resize', lift); vv?.removeEventListener('scroll', lift);
    };
  }, []);

  const close = () => { setOpen(false); setQuery(''); setAt(0); input.current?.blur(); };
  const point = (i: number) => {
    setAt(i);
    document.getElementById(`hit-${i}`)?.scrollIntoView({ block: 'nearest' });
  };
  const onKeyDown = (e: KeyboardEvent) => {
    if (e.key === 'Escape') close();
    else if (e.key === 'Enter') document.getElementById(`hit-${at}`)?.click();
    else if ((e.key === 'ArrowDown' || e.key === 'ArrowUp') && found.length) {
      e.preventDefault();
      if (open) point((at + (e.key === 'ArrowDown' ? 1 : found.length - 1)) % found.length);
      else setOpen(true);
    }
  };

  return (
    <div className="dock" role="search" ref={root} data-open={open || undefined}
      onBlur={(e) => { if (e.relatedTarget && !e.currentTarget.contains(e.relatedTarget)) setOpen(false); }}>
      {open && (
        <div className="dock__panel">
          <div id="hits" role="listbox" aria-label="Results">
            {found.map((i, k) => (
              <a key={i.name} id={`hit-${k}`} role="option" aria-selected={k === at} tabIndex={-1} href={i.href} download={i.download}
                onPointerMove={() => setAt(k)} onClick={close}><b>{i.name}</b><span>{i.note}</span></a>
            ))}
          </div>
          {!found.length && <p>Nothing matches “{query}”. Try a project or a tool, such as Go.</p>}
        </div>
      )}
      <label className="dock__bar">
        <svg width="18" height="18" viewBox="0 0 18 18" aria-hidden="true"><path d="M12.2 12.2 16 16M13.500 7.750a5.750 5.750 0 1 1-11.500 0 5.750 5.750 0 0 1 11.500 0Z" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" /></svg>
        <span className="sr">Search projects and links</span>
        <input ref={input} type="text" role="combobox" aria-expanded={open} aria-controls="hits" aria-autocomplete="list" aria-keyshortcuts="/"
          aria-activedescendant={open && found.length ? `hit-${at}` : undefined} autoComplete="off" autoCapitalize="off" spellCheck={false} enterKeyHint="go"
          placeholder="Search" value={query} onFocus={() => setOpen(true)} onClick={() => setOpen(true)} onKeyDown={onKeyDown}
          onChange={(e) => { setQuery(e.target.value); setAt(0); setOpen(true); }} />
        <kbd aria-hidden="true">{open ? 'esc' : '/'}</kbd>
      </label>
      <span className="sr" role="status">{open && query ? `${found.length} ${found.length === 1 ? 'result' : 'results'}` : ''}</span>
    </div>
  );
}
