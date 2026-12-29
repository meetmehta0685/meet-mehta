import { IconBrandGithub, IconBrandLinkedin, IconFileText } from '@tabler/icons-react';
import { CopyEmail } from '@/components/CopyEmail';
import { Flush } from '@/components/Flush';
import { Grid } from '@/components/Grid';
import { Nav } from '@/components/Nav';
import { Theme } from '@/components/Theme';
import { internship, person } from '@/data/site';

/* Plain <a> links on purpose: each page is static, and the browser moves between them itself
   (@view-transition in globals.css). */
export const mailto = `mailto:${person.email}?subject=${encodeURIComponent(`Internship from ${internship.from}`)}`;

export function Header({ home = false, resume = false }: { home?: boolean; resume?: boolean }) {
  return (
    <header className="bar" data-home={home || undefined}>
      <a className="skip" href="#main">Skip to content</a>
      <div className="bar__in wrap"><Nav home={home} resume={resume} /><Theme /></div>
    </header>
  );
}

export function Footer() {
  return (
    <footer className="foot" id="contact" aria-labelledby="close-h">
      <div className="foot__sky" aria-hidden="true" />
      <div className="close wrap">
        <h2 id="close-h"><Flush>{`I’m looking for an internship from ${internship.from}.`}</Flush></h2>
        <CopyEmail href={mailto}>
          <ul className="close__links">
            <li><a className="link" href={person.github}><IconBrandGithub className="icon" stroke={1.75} aria-hidden="true" />GitHub</a></li>
            <li><a className="link" href={person.linkedin}><IconBrandLinkedin className="icon" stroke={1.75} aria-hidden="true" />LinkedIn</a></li>
            <li><a className="link" href={person.resumes[0]!.href}><IconFileText className="icon" stroke={1.75} aria-hidden="true" />Résumé</a></li>
          </ul>
        </CopyEmail>
        <span className="close__end" aria-hidden="true" />
        <Grid />
      </div>
    </footer>
  );
}
