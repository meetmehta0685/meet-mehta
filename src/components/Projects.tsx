'use client';

import { useEffect, useState } from 'react';
import { flushSync } from 'react-dom';
import type { Project } from '@/data/site';

type View = 'gallery' | 'list';
const views: { id: View; label: string }[] = [{ id: 'gallery', label: 'Gallery' }, { id: 'list', label: 'List' }];

/* The same markup serves both views; globals.css lays it out from data-view on <html>, which layout.tsx
   restores before first paint. */
export function Projects({ projects }: { projects: Project[] }) {
  const [view, setView] = useState<View>('gallery');
  useEffect(() => { if (document.documentElement.dataset.view === 'list') setView('list'); }, []);

  const choose = (next: View) => {
    const apply = () => { document.documentElement.dataset.view = next; flushSync(() => setView(next)); };
    if (document.startViewTransition && !matchMedia('(prefers-reduced-motion: reduce)').matches) document.startViewTransition(apply);
    else apply();
    try { localStorage.setItem('view', next); } catch { /* storage blocked: the choice lasts for this page */ }
  };

  return (
    <section className="wrap projects" id="projects" aria-labelledby="projects-h">
      <header className="projects__head">
        <h2 id="projects-h">Projects</h2>
        <fieldset className="switch">
          <legend className="sr">Project layout</legend>
          {views.map((v) => (
            <label key={v.id}><input type="radio" name="view" value={v.id} checked={view === v.id} onChange={() => choose(v.id)} /><span>{v.label}</span></label>
          ))}
        </fieldset>
      </header>
      <ul className="cards">
        {projects.map((p) => (
          <li key={p.slug} className="card" data-tint={p.slug}>
            <div className="card__view" aria-hidden="true">
              {p.shot
                ? <img src={p.shot.src} alt="" width={1256} height={785} loading="lazy" decoding="async" />
                : <div className="card__face">{p.face?.map((l, i) => (i ? <code key={l}>{l}</code> : <b key={l}>{l}</b>))}</div>}
            </div>
            <div className="card__name">
              <h3><a href={`/work/${p.slug}/`}>{p.name}</a></h3>
              <p>{p.kind}</p>
            </div>
            <p className="card__text">{p.card}</p>
            <p className="card__foot">
              <span>{p.stack.slice(0, 3).join(', ')}</span>
              <a href={p.live ?? p.code} aria-label={`${p.live ? 'Live site' : 'Code'} for ${p.name}`}>{p.live ? 'Live site' : 'Code'}</a>
            </p>
          </li>
        ))}
      </ul>
    </section>
  );
}
