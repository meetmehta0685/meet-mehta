'use client';

import { useEffect, useState } from 'react';
import { person, projects } from '@/data/site';

const pages = [
  ...projects.map((p) => ({ name: p.name, href: `/work/${p.slug}/`, keys: [p.slug, ...p.slug.split('-')] })),
  { name: person.resumes[0]!.name, href: person.resumes[0]!.href, keys: ['resume', 'cv'] },
  { name: 'Projects', href: '/#projects', keys: ['projects', 'work'] },
  { name: 'Experience', href: '/#experience', keys: ['about', 'skills', 'experience', 'education'] },
  { name: 'Contact', href: '/#contact', keys: ['contact', 'email', 'hire'] },
];

/* how many letters have to change to turn one word into the other */
function distance(a: string, b: string) {
  let row = Array.from({ length: b.length + 1 }, (_, i) => i);
  for (let i = 1; i <= a.length; i++) {
    const next = [i];
    for (let j = 1; j <= b.length; j++) next[j] = Math.min(row[j]! + 1, next[j - 1]! + 1, row[j - 1]! + (a[i - 1] === b[j - 1] ? 0 : 1));
    row = next;
  }
  return row[b.length]!;
}

function closest(path: string) {
  const asked = path.toLowerCase().replace(/\.\w+$/, '').split('/').filter(Boolean).at(-1) ?? '';
  let best = { off: 0.4, page: undefined as (typeof pages)[number] | undefined };
  /* the whole name first, then its parts: food-resque still says food */
  for (const word of [asked, ...asked.split(/[-_ ]/)]) for (const page of pages) for (const key of page.keys) {
    const off = distance(word, key) / Math.max(word.length, key.length);
    if (off < best.off) best = { off, page };
  }
  return best.page;
}

/* The page the visitor most likely wanted, going by the address. */
export function Lost() {
  const [path, setPath] = useState('');
  useEffect(() => {
    let p = location.pathname;
    try { p = decodeURIComponent(p); } catch { /* not valid, show it as it came */ }
    if (p !== '/404.html') setPath(p.replace(/(.)\/$/, '$1'));
  }, []);
  const page = path && closest(path);
  return (
    <p className="lost__say" key={path} data-found={page ? '' : undefined}>
      {page ? <>Were you looking for <a className="link" href={page.href}>{page.name}</a>?</> : 'The projects are all on the home page.'}
    </p>
  );
}
