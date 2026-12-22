import { IconBrandGithub, IconBrandLinkedin } from '@tabler/icons-react';
import { CopyEmail } from '@/components/CopyEmail';
import { Grid } from '@/components/Grid';
import { Letters } from '@/components/Loose';
import { Nav } from '@/components/Nav';
import { person } from '@/data/site';

/* Plain <a> links on purpose: each page is static, and the browser moves between them itself
   (@view-transition in globals.css). */
export const mailto = `mailto:${person.email}?subject=${encodeURIComponent('Full-stack or SDE role')}`;

export function Header({ home = false, resume = false }: { home?: boolean; resume?: boolean }) {
  return (
    <header className="bar" id="top" data-home={home || undefined}>
      <a className="skip" href="#main">Skip to content</a>
      <div className="bar__in wrap"><Nav home={home} resume={resume} /></div>
    </header>
  );
}

export function Footer() {
  return (
    <footer className="close wrap" id="contact" aria-labelledby="close-h">
      <h2 id="close-h"><Letters text="I’m looking for a full-stack or SDE role." /></h2>
      <p className="close__mail"><a className="link" href={mailto}>{person.email}</a><CopyEmail /></p>
      <ul className="close__links">
        <li><a className="link" href={person.github}><IconBrandGithub className="icon" stroke={1.75} aria-hidden="true" />GitHub</a></li>
        <li><a className="link" href={person.linkedin}><IconBrandLinkedin className="icon" stroke={1.75} aria-hidden="true" />LinkedIn</a></li>
        {person.resumes.map((r) => <li key={r.href}><a className="link" href={r.href}>{r.name}</a></li>)}
      </ul>
      <Grid />
    </footer>
  );
}
