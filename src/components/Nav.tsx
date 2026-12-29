'use client';

import { NavigationMenu, NavigationMenuItem, NavigationMenuLink, NavigationMenuList } from '@ui-sdk/react/navigation-menu';
import { useEffect, useRef, useState } from 'react';
import { person } from '@/data/site';

const LINKS = [['projects', 'Projects'], ['experience', 'Experience'], ['contact', 'Contact']] as const;

/* The menu lists the page's parts and marks the one being read with a line that slides. The browser says when a part
   crosses the middle of the screen, so nothing is measured while scrolling. */
export function Nav({ home, resume }: { home: boolean; resume: boolean }) {
  const [now, setNow] = useState('');
  const [past, setPast] = useState(!home);
  const going = useRef(false);
  const mark = useRef<HTMLSpanElement>(null);

  useEffect(() => {
    if (!home) return;
    const inView = new Set<string>();
    let timer: ReturnType<typeof setTimeout> | undefined, soon: ReturnType<typeof setTimeout> | undefined;
    /* one move of the page is reported in several calls, so wait for all of them */
    const read = () => { clearTimeout(soon); soon = setTimeout(tell, 60); };
    /* at the top everything is still ahead, so nothing is marked */
    const tell = () => { if (!going.current) setNow(inView.has('end') ? 'contact' : inView.has('name') ? '' : LINKS.find(([id]) => inView.has(id))?.[0] ?? ''); };
    const watch = (rootMargin: string, each: (e: IntersectionObserverEntry) => void, els: (Element | null)[]) => {
      const io = new IntersectionObserver((all) => all.forEach(each), { rootMargin });
      for (const el of els) if (el) io.observe(el);
      return io;
    };
    const keep = (id: string, on: boolean) => { if (on) inView.add(id); else inView.delete(id); read(); };
    const watching = [
      watch('-40% 0px -60% 0px', (e) => keep(e.target.id, e.isIntersecting), LINKS.map(([id]) => document.getElementById(id))),
      watch('0px', (e) => keep('end', e.isIntersecting), [document.querySelector('.close__end')]),
      watch('-64px 0px 0px 0px', (e) => { keep('name', e.isIntersecting); setPast(!e.isIntersecting && e.boundingClientRect.top < innerHeight / 2); }, [document.querySelector('.name')]),
    ];
    /* a press sends the line straight to that part. The parts passed on the way there do not count, until the page
       rests or the visitor scrolls. The waits are long because a busy computer scrolls in fits and starts */
    const arrived = () => { going.current = false; read(); };
    const pressed = (e: MouseEvent) => {
      const id = (e.target as Element).closest('a')?.getAttribute('href')?.slice(1);
      if (!LINKS.some(([x]) => x === id)) return;
      going.current = true;
      setNow(id!);
      clearTimeout(timer);
      timer = setTimeout(arrived, 900);
    };
    const taken = () => { if (going.current) { clearTimeout(timer); arrived(); } };
    const moving = () => { if (going.current) { clearTimeout(timer); timer = setTimeout(arrived, 450); } };
    document.addEventListener('click', pressed);
    addEventListener('scroll', moving, { passive: true });
    addEventListener('wheel', taken, { passive: true });
    addEventListener('touchmove', taken, { passive: true });
    return () => { clearTimeout(timer); clearTimeout(soon); watching.forEach((io) => io.disconnect()); document.removeEventListener('click', pressed); removeEventListener('scroll', moving); removeEventListener('wheel', taken); removeEventListener('touchmove', taken); };
  }, [home]);

  const at = resume ? 'resume' : now;
  useEffect(() => {
    const line = mark.current!, box = line.parentElement!;
    const place = () => {
      const item = box.querySelector<HTMLElement>('[data-current]');
      line.toggleAttribute('data-on', !!item);
      if (!item) return;
      const a = item.getBoundingClientRect(), b = box.getBoundingClientRect();
      line.style.setProperty('--x', `${a.left - b.left}px`);
      line.style.setProperty('--y', `${a.bottom - b.top - 8}px`);
      line.style.setProperty('--w', `${a.width}`);
    };
    place();
    const ro = new ResizeObserver(place);
    for (const e of [box, ...box.querySelectorAll('a')]) ro.observe(e);
    return () => ro.disconnect();
  }, [at]);

  return (
    <>
      <a className="bar__name" href={home ? '#top' : '/'} data-hidden={past ? undefined : ''} inert={!past}>{person.name}</a>
      <NavigationMenu aria-label="Main">
        <NavigationMenuList>
          {LINKS.map(([id, label]) => {
            const href = home || id === 'contact' ? `#${id}` : `/#${id}`, here = now === id;
            /* `current` alone would say "page", but these are places on one page */
            return <NavigationMenuItem key={id}><NavigationMenuLink current={here} render={here ? <a href={href} aria-current="location" /> : <a href={href} />}>{label}</NavigationMenuLink></NavigationMenuItem>;
          })}
          <NavigationMenuItem><NavigationMenuLink current={resume} href={person.resumes[0]!.href}>Résumé</NavigationMenuLink></NavigationMenuItem>
        </NavigationMenuList>
        <span className="marker" ref={mark} aria-hidden="true" />
      </NavigationMenu>
    </>
  );
}
