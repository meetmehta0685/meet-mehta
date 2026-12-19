import type { Metadata } from 'next';
import { notFound } from 'next/navigation';
import { Footer, Header } from '@/components/Chrome';
import { Stage } from '@/components/Stage';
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
  return { title, description: p.lead, openGraph: { type: 'website', title, description: p.lead, images: [p.shot ? `/share/${p.slug}.jpg` : '/share.jpg'] } };
}

export default async function Work({ params }: Props) {
  const { slug } = await params;
  const i = projects.findIndex((x) => x.slug === slug);
  const p = projects[i];
  if (!p) notFound();
  const next = projects[(i + 1) % projects.length]!;

  return (
    <>
      <Header base="/" />
      <main id="main">
        <section className="wrap work" aria-labelledby="work-h">
          <div className="work__text">
            <h1 id="work-h">{p.name}</h1>
            <p className="work__lead">{p.lead}</p>
            <p className="actions">
              {p.live && <a className="btn" href={p.live}>Open live site</a>}
              <a className={p.live ? 'btn btn--line' : 'btn'} href={p.code}>Read the code</a>
            </p>
            <dl className="facts">{p.facts.map((f) => <div key={f.label}><dt>{f.label}</dt><dd>{f.value}</dd></div>)}</dl>
          </div>
          <Stage project={p} />
        </section>

        <section className="wrap built" aria-labelledby="built-h">
          <h2 id="built-h">What it does</h2>
          <dl>{p.built.map((b) => <div key={b.title}><dt>{b.title}</dt><dd>{b.text}</dd></div>)}</dl>
          <p className="built__stack"><b>Built with</b> {p.stack.join(', ')}</p>
        </section>

        <section className="wrap limits" data-shot={p.shot ? '' : undefined} aria-labelledby="limits-h">
          <div>
            <h2 id="limits-h">Known limits</h2>
            <ul>{p.limits.map((l) => <li key={l}>{l}</li>)}</ul>
          </div>
          {p.shot && <img src={p.shot.src} alt={p.shot.alt} width={1256} height={785} loading="lazy" decoding="async" />}
        </section>

        <div className="wrap"><a className="next" data-tint={next.slug} href={`/work/${next.slug}/`}><span>Next project</span><b>{next.name}</b><span>{next.card}</span></a></div>
      </main>
      <Footer />
    </>
  );
}
