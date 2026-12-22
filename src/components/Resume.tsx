import { IconDownload } from '@tabler/icons-react';
import { Button } from '@ui-sdk/react/button';
import { NavigationMenu, NavigationMenuItem, NavigationMenuLink, NavigationMenuList } from '@ui-sdk/react/navigation-menu';
import { Footer, Header } from '@/components/Chrome';
import { Letters } from '@/components/Loose';
import { resumes, type Bit } from '@/data/resume';
import { person } from '@/data/site';

/* a link's underline stops at its last letter */
function Text({ bits }: { bits: Bit[] }) {
  return bits.map((b, i) => (b.href ? <span key={i}><a className="link" href={b.href}>{b.text.trim()}</a>{/\s$/.test(b.text) && ' '}</span> : b.text));
}

/* `a | b | c` on paper is a list */
function split(bits: Bit[]) {
  const parts: Bit[][] = [[]];
  for (const b of bits) b.text.split('|').forEach((text, i) => { if (i) parts.push([]); if (text.trim()) parts.at(-1)!.push({ ...b, text }); });
  return parts.map((p) => p.map((b, i) => (i ? b : { ...b, text: b.text.trimStart() })));
}

/* The résumé as a page: the words come from the PDF itself (src/data/resume.ts), set in the site's own type. */
export async function Resume({ version }: { version: 0 | 1 }) {
  const mine = person.resumes[version]!;
  const r = (await resumes(person.resumes.map((x) => x.pdf))).get(mine.pdf)!;
  return (
    <>
      <Header resume />
      <main id="main" className="wrap resume">
        <h1><Letters text="Résumé" /></h1>
        <div className="resume__bar">
          <NavigationMenu className="switch" aria-label="Résumé version">
            <NavigationMenuList>
              {person.resumes.map((x) => <NavigationMenuItem key={x.href}><NavigationMenuLink href={x.href} aria-label={x.name} current={x === mine}>{x.short}</NavigationMenuLink></NavigationMenuItem>)}
            </NavigationMenuList>
          </NavigationMenu>
          <Button data-variant="outline" render={<a href={`/${mine.pdf}`} download />}><IconDownload className="icon" stroke={1.75} aria-hidden="true" />Download PDF</Button>
        </div>

        <section className="row grid">
          <h2>{r.name}</h2>
          <div>
            <ul className="resume__list">{r.headline.map((h) => <li key={h}>{h}</li>)}</ul>
            <ul className="resume__list resume__contact">{r.contact.map((c) => <li key={c.text}><Text bits={[c]} /></li>)}</ul>
          </div>
        </section>

        {r.sections.map((s) => (
          <section key={s.title} className="row grid">
            <h2>{s.title}</h2>
            {s.pairs.length > 0 && <dl className="tools">{s.pairs.map((p) => <div key={p.label}><dt>{p.label}</dt><dd><Text bits={p.text} /></dd></div>)}</dl>}
            {s.text.length + s.entries.length > 0 && <div className="entries">
              {s.text.length > 0 && (split(s.text).length > 1
                ? <ul className="resume__list">{split(s.text).map((p, i) => <li key={i}><Text bits={p} /></li>)}</ul>
                : <p className="resume__text"><Text bits={s.text} /></p>)}
              {s.entries.map((e) => (
                <div key={e.title[0]!.text} className="entry">
                  <div className="when"><h3><Text bits={e.title} /></h3>{e.aside.length > 0 && <span><Text bits={e.aside} /></span>}</div>
                  <div className="when resume__sub"><span><Text bits={e.sub} /></span>{e.subAside.length > 0 && <span><Text bits={e.subAside} /></span>}</div>
                  {e.points.length > 0 && <ul className="resume__points">{e.points.map((p, i) => <li key={i}><Text bits={p} /></li>)}</ul>}
                </div>
              ))}
            </div>}
          </section>
        ))}
      </main>
      <Footer />
    </>
  );
}

export function resumeMeta(version: 0 | 1) {
  const title = `${person.resumes[version]!.name}: Meet Mehta`;
  const description = `Read Meet Mehta’s ${person.resumes[version]!.name} here, or download it as a PDF.`;
  return { title, description, openGraph: { type: 'website' as const, title, description, images: ['/share.jpg'] } };
}
