import { Footer, Header } from '@/components/Chrome';
import { Flush } from '@/components/Flush';
import { Versions } from '@/components/Versions';
import { resumes, type Bit, type Resume as Words } from '@/data/resume';
import { person } from '@/data/site';

/* people read a name or a domain, not an address */
const short = (s: string) => s.replace(/^https?:\/\/(www\.)?linkedin\.com\/.*/, 'LinkedIn').replace(/^https?:\/\/(www\.)?github\.com\/[^/]+\/?$/, 'GitHub').replace(/^https?:\/\//, '').replace(/\/$/, '');

/* a link's underline stops at its last letter */
function Text({ bits }: { bits: Bit[] }) {
  return bits.map((b, i) => (b.href ? <span key={i}><a className="link" href={b.href}>{short(b.text.trim())}</a>{/\s$/.test(b.text) && ' '}</span> : b.text));
}

/* `a | b | c` on paper is a list */
function split(bits: Bit[]) {
  const parts: Bit[][] = [[]];
  for (const b of bits) b.text.split('|').forEach((text, i) => { if (i) parts.push([]); if (text.trim()) parts.at(-1)!.push({ ...b, text }); });
  return parts.map((p) => p.map((b, i) => (i ? b : { ...b, text: b.text.trimStart() })));
}

function Sheet({ r }: { r: Words }) {
  return (
    <>
      <section className="row grid">
        <h2>Contact</h2>
        <div>
          <ul className="resume__list">{r.contact.filter((c) => !c.href?.includes('meet-mehta.vercel.app')).map((c) => <li key={c.text}><Text bits={[c]} /></li>)}</ul>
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
    </>
  );
}

/* The résumé as a page: the words come from the PDFs themselves (src/data/resume.ts), set in the site's own type. */
export async function Resume({ version }: { version: 0 | 1 }) {
  const all = await resumes();
  return (
    <>
      <Header resume />
      <main id="main" className="wrap resume">
        <h1><Flush>Résumé</Flush></h1>
        <Versions start={version} titles={person.resumes.map((x) => titleOf(x.name))}>
          {person.resumes.map((x) => <Sheet key={x.pdf} r={all.get(x.pdf)!} />)}
        </Versions>
      </main>
      <Footer />
    </>
  );
}

const titleOf = (name: string) => `${name}: Meet Mehta`;

export function resumeMeta(version: 0 | 1) {
  const title = titleOf(person.resumes[version]!.name);
  const description = `Read Meet Mehta’s ${person.resumes[version]!.name} here, or download it as a PDF.`;
  return { title, description, openGraph: { type: 'website' as const, title, description, images: ['/share.jpg'] } };
}
