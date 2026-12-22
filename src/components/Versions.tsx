'use client';

import { IconDownload } from '@tabler/icons-react';
import { Button } from '@ui-sdk/react/button';
import { NavigationMenu, NavigationMenuItem, NavigationMenuLink, NavigationMenuList } from '@ui-sdk/react/navigation-menu';
import { useState, type MouseEvent, type ReactNode } from 'react';
import { person } from '@/data/site';

/* Both résumés are on the page, so changing between them is instant and keeps the place. Each still has its own address,
   and the links work as plain links before scripts run or when opened in a new tab. */
export function Versions({ start, titles, children }: { start: number; titles: string[]; children: ReactNode[] }) {
  const [at, setAt] = useState(start);
  const choose = (e: MouseEvent, i: number) => {
    if (e.button || e.metaKey || e.ctrlKey || e.shiftKey || e.altKey) return;
    e.preventDefault();
    if (i === at) return;
    setAt(i);
    /* replaced, not added: Back leaves the résumé instead of going through every press */
    history.replaceState(null, '', person.resumes[i]!.href);
    document.title = titles[i]!;
  };
  return (
    <>
      <div className="resume__bar">
        <NavigationMenu className="switch" data-at={at} aria-label="Résumé version">
          <NavigationMenuList>
            {person.resumes.map((x, i) => <NavigationMenuItem key={x.href}><NavigationMenuLink href={x.href} aria-label={x.name} current={i === at} onClick={(e: MouseEvent) => choose(e, i)}>{x.short}</NavigationMenuLink></NavigationMenuItem>)}
          </NavigationMenuList>
        </NavigationMenu>
        <Button data-variant="outline" render={<a href={`/${person.resumes[at]!.pdf}`} download />}><IconDownload className="icon" stroke={1.75} aria-hidden="true" />Download PDF</Button>
      </div>
      {children.map((c, i) => <div key={person.resumes[i]!.href} hidden={i !== at}>{c}</div>)}
    </>
  );
}
