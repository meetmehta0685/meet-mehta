import { ThemeToggle } from '@/components/ThemeToggle';
import { person } from '@/data/site';

/* Plain <a> links on purpose: each page is static, and the browser cross-fades between them
   (@view-transition in globals.css). */
export const mailto = `mailto:${person.email}?subject=${encodeURIComponent('Full-stack or SDE role')}`;

export function Header({ base = '' }: { base?: string }) {
  return (
    <header className="bar wrap">
      <a className="skip" href="#main">Skip to content</a>
      <a className="bar__name" href={base || '#main'}><img src="/favicon.svg" width={26} height={26} alt="" />Meet Mehta</a>
      <nav aria-label="Main">
        <a href={`${base}#projects`}>Projects</a>
        <a href={`${base}#experience`}>Experience</a>
        <a href={person.resume} download>Résumé</a>
      </nav>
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
          <li><a href={person.resume} download>Résumé</a></li>
          <li><a href={person.github}>GitHub</a></li>
          <li><a href={person.linkedin}>LinkedIn</a></li>
        </ul>
      </div>
    </footer>
  );
}
