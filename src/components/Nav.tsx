'use client';

import { NavigationMenu, NavigationMenuItem, NavigationMenuLink, NavigationMenuList } from '@ui-sdk/react/navigation-menu';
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
      <NavigationMenu aria-label="Main">
        <NavigationMenuList>
          {LINKS.map(([id, label]) => {
            const href = home || id === 'contact' ? `#${id}` : `/#${id}`, here = now === id;
            /* `current` alone would say "page", but these are places on one page */
            return <NavigationMenuItem key={id}><NavigationMenuLink current={here} render={here ? <a href={href} aria-current="location" /> : <a href={href} />}>{label}</NavigationMenuLink></NavigationMenuItem>;
          })}
          <NavigationMenuItem><NavigationMenuLink current={resume} href={person.resumes[0]!.href}>Résumé</NavigationMenuLink></NavigationMenuItem>
        </NavigationMenuList>
      </NavigationMenu>
    </>
  );
}
