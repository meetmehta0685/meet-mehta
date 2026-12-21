import { CopyEmail } from '@/components/CopyEmail';
import { person } from '@/data/site';

/* Plain <a> links on purpose: each page is static, and the browser moves between them itself
   (@view-transition in globals.css). */
export const mailto = `mailto:${person.email}?subject=${encodeURIComponent('Full-stack or SDE role')}`;

export function Header({ home = false }: { home?: boolean }) {
  const base = home ? '' : '/';
  return (
    <header className="bar wrap">
      <a className="skip" href="#main">Skip to content</a>
      {!home && <a className="bar__name" href="/">Meet Mehta</a>}
      <nav aria-label="Main">
        <a href={`${base}#projects`}>Projects</a>
        <a href={`${base}#about`}>About</a>
        <a href="#contact">Contact</a>
        <button type="button" popoverTarget="resumes">Résumé</button>
      </nav>
      <ul className="menu" id="resumes" popover="auto">
        {person.resumes.map((r) => <li key={r.href}><a href={r.href} download>{r.name}<span>PDF</span></a></li>)}
      </ul>
    </header>
  );
}

export function Footer() {
  return (
    <footer className="close wrap" id="contact" aria-labelledby="close-h">
      <h2 id="close-h">I’m looking for a <span className="nb">full-stack</span> or SDE role.</h2>
      <p className="close__mail"><a href={mailto}>{person.email}</a><CopyEmail /></p>
      <ul className="close__links">
        <li><a href={person.github}>GitHub</a></li>
        <li><a href={person.linkedin}>LinkedIn</a></li>
        {person.resumes.map((r) => <li key={r.href}><a href={r.href} download>{r.name}</a></li>)}
      </ul>
    </footer>
  );
}
