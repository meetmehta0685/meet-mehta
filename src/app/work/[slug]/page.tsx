import type { Metadata } from 'next';
import { notFound } from 'next/navigation';
import { Footer, Header } from '@/components/Chrome';
import { Items, Letters } from '@/components/Loose';
import { Stage, StillTile } from '@/components/Play';
import { projects } from '@/data/site';

type Props = { params: Promise<{ slug: string }> };

export const dynamicParams = false;
export const generateStaticParams = () => projects.map(({ slug }) => ({ slug }));

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const { slug } = await params;
  const p = projects.find((x) => x.slug === slug);
  if (!p) return {};
  /* lower the first letter only, and leave AI alone */
  const kind = p.kind.replace(/^[A-Z](?=[a-z])/, (c) => c.toLowerCase());
  const title = `${p.name}: ${kind} by Meet Mehta`;
  return { title, description: p.lead, openGraph: { type: 'website', title, description: p.lead, images: [`/share/${p.slug}.jpg`] } };
}

export default async function Work({ params }: Props) {
  const { slug } = await params;
  const i = projects.findIndex((x) => x.slug === slug);
  const p = projects[i];
  if (!p) notFound();
  const next = projects[(i + 1) % projects.length]!;

  return (
    <>
      <Header />
      <main id="main">
        <section className="wrap work" data-tile={p.slug} aria-labelledby="work-h">
          <div className="work__text">
            <h1 id="work-h"><Letters text={p.name} /></h1>
            <p className="kind">{p.kind}</p>
            <p className="work__lead">{p.lead}</p>
            <p className="actions">
              {p.live && <a className="btn" href={p.live}>Open live site</a>}
              <a className={p.live ? 'btn btn--line' : 'btn'} href={p.code}>Read the code</a>
            </p>
          </div>
          <Stage p={p} />
        </section>

        <section className="wrap split" aria-labelledby="built-h">
          <h2 id="built-h">What it does</h2>
          <dl className="built">{p.built.map((b) => <div key={b.title}><dt>{b.title}</dt><dd>{b.text}</dd></div>)}</dl>
        </section>

        {p.shot && <div className="wrap"><img className="shot" src={p.shot.src} alt={p.shot.alt} width={1256} height={785} loading="lazy" decoding="async" /></div>}

        <section className="wrap split" aria-labelledby="facts-h">
          <h2 id="facts-h">Details</h2>
          <dl className="tools">
            {p.facts.map((f) => <div key={f.label}><dt>{f.label}</dt><dd>{f.value}</dd></div>)}
            <div><dt>Built with</dt><dd><Items text={p.stack.join(', ')} /></dd></div>
          </dl>
        </section>

        <section className="wrap split" aria-labelledby="limits-h">
          <h2 id="limits-h">Known limits</h2>
          <ul className="prose">{p.limits.map((l) => <li key={l}>{l}</li>)}</ul>
        </section>

        <a className="wrap next" data-tilt="" data-tile={next.slug} href={`/work/${next.slug}/`}>
          <StillTile slug={next.slug} />
          <span className="next__text"><span>Next project</span><b className="hop"><Letters text={next.name} /></b></span>
        </a>
      </main>
      <Footer />
    </>
  );
}
