import { CopyEmail } from '@/components/CopyEmail';
import { Grid } from '@/components/Grid';
import { Letters } from '@/components/Loose';
import { Nav } from '@/components/Nav';
import { person } from '@/data/site';

/* Plain <a> links on purpose: each page is static, and the browser moves between them itself
   (@view-transition in globals.css). */
export const mailto = `mailto:${person.email}?subject=${encodeURIComponent('Full-stack or SDE role')}`;

export function Header({ home = false }: { home?: boolean }) {
  return (
    <header className="bar" id="top" data-home={home || undefined}>
      <a className="skip" href="#main">Skip to content</a>
      <div className="bar__in wrap"><Nav home={home} /></div>
      <ul className="menu" id="resumes" popover="auto">
        {person.resumes.map((r) => <li key={r.href}><a href={r.href} download>{r.name}<span>PDF</span></a></li>)}
      </ul>
    </header>
  );
}

export function Footer() {
  return (
    <footer className="close wrap" id="contact" aria-labelledby="close-h">
      <h2 id="close-h"><Letters text="I’m looking for a full-stack or SDE role." /></h2>
      <p className="close__mail"><a className="link" href={mailto}>{person.email}</a><CopyEmail /></p>
      <ul className="close__links">
        <li><a className="link" href={person.github}>GitHub</a></li>
        <li><a className="link" href={person.linkedin}>LinkedIn</a></li>
        {person.resumes.map((r) => <li key={r.href}><a className="link" href={r.href} download>{r.name}</a></li>)}
        <li><Grid /></li>
      </ul>
    </footer>
  );
}
