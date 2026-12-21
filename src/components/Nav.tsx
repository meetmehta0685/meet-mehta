'use client';

import { useEffect, useState } from 'react';
import { person } from '@/data/site';

const LINKS = [['projects', 'Projects'], ['about', 'About'], ['contact', 'Contact']] as const;

/* The menu lists the page's three parts and marks the one being read. On the home page the small name joins it
   once the large name has scrolled away. */
export function Nav({ home, resume }: { home: boolean; resume: boolean }) {
  const [now, setNow] = useState('');
  const [past, setPast] = useState(!home);

  useEffect(() => {
    if (!home) return;
    let frame = 0;
    const read = () => {
      frame = 0;
      const line = innerHeight * 0.4;
      const end = scrollY + innerHeight >= document.documentElement.scrollHeight - 4;
      let at = '';
      for (const [id] of LINKS) if ((document.getElementById(id)?.getBoundingClientRect().top ?? Infinity) < line) at = id;
      setNow(end && scrollY > 0 ? 'contact' : at);
      setPast((document.querySelector('.name')?.getBoundingClientRect().bottom ?? 0) < 72);
    };
    const on = () => { frame ||= requestAnimationFrame(read); };
    read();
    addEventListener('scroll', on, { passive: true });
    addEventListener('resize', on);
    return () => { removeEventListener('scroll', on); removeEventListener('resize', on); cancelAnimationFrame(frame); };
  }, [home]);

  return (
    <>
      <a className="bar__name" href={home ? '#top' : '/'} data-hidden={past ? undefined : ''} inert={!past}>Meet Mehta</a>
      <nav aria-label="Main">
        {LINKS.map(([id, label]) => (
          <a key={id} href={home || id === 'contact' ? `#${id}` : `/#${id}`} aria-current={now === id ? 'location' : undefined}>{label}</a>
        ))}
        <a href={person.resumes[0]!.href} aria-current={resume ? 'page' : undefined}>Résumé</a>
      </nav>
    </>
  );
}
