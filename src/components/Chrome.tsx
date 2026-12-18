import { ThemeToggle } from '@/components/ThemeToggle';
import { person } from '@/data/site';

/* Plain <a> links on purpose: each page is static, and the browser cross-fades between them
   (@view-transition in globals.css). */
export const mailto = `mailto:${person.email}?subject=${encodeURIComponent('Full-stack or SDE role')}`;

export function Header({ base = '' }: { base?: string }) {
  return (
    <header className="bar wrap">
      <a className="skip" href="#main">Skip to content</a>
      <a className="bar__name" aria-label="Meet Mehta, home" href={base || '#main'}><span aria-hidden="true">MM<i /></span></a>
      <nav aria-label="Main">
        <a href={`${base}#projects`}>Projects</a>
        <a href={`${base}#about`}>About</a>
        <a href={`${base}#experience`}>Experience</a>
        <button type="button" popoverTarget="resumes">Résumé</button>
      </nav>
      <ul className="menu" id="resumes" popover="auto">
        {person.resumes.map((r) => <li key={r.href}><a href={r.href} download>{r.name}<span>PDF</span></a></li>)}
      </ul>
      <ThemeToggle />
    </header>
  );
}

export function Footer() {
  return (
    <footer className="close wrap" id="contact" aria-labelledby="close-h">
      <h2 id="close-h">I’m looking for a <span className="nb">full-stack</span> or SDE role.</h2>
      <a className="close__mail" href={mailto}>{person.email}</a>
      <div className="close__end">
        <p>© 2026 {person.name}, Ahmedabad</p>
        <ul>
          {person.resumes.map((r) => <li key={r.href}><a href={r.href} download>{r.name}</a></li>)}
          <li><a href={person.github}>GitHub</a></li>
          <li><a href={person.linkedin}>LinkedIn</a></li>
        </ul>
      </div>
    </footer>
  );
}
