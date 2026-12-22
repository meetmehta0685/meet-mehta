import type { Metadata } from 'next';
import { notFound } from 'next/navigation';
import { IconArrowUpRight, IconBrandGithub } from '@tabler/icons-react';
import { Button } from '@ui-sdk/react/button';
import { Footer, Header } from '@/components/Chrome';
import { Chunks } from '@/components/Chunks';
import { Flush, Items, Letters } from '@/components/Loose';
import { Stage, StillTile } from '@/components/Play';
import { Shot } from '@/components/Shot';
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
        <section className="wrap grid work" data-tile={p.slug} aria-labelledby="work-h">
          <div className="work__text">
            <h1 id="work-h"><Letters block text={p.name} /></h1>
            <p className="kind">{p.kind}</p>
            <p className="work__lead">{p.lead}</p>
            <p className="actions">
              {p.live && <Button render={<a href={p.live} />}>Open live site<IconArrowUpRight className="icon" stroke={1.75} aria-hidden="true" /></Button>}
              <Button data-variant={p.live ? 'outline' : undefined} render={<a href={p.code} />}><IconBrandGithub className="icon" stroke={1.75} aria-hidden="true" />Read the code</Button>
            </p>
          </div>
          <Stage p={p} />
        </section>

        {p.slug === 'clipsync' && (
          <section className="wrap grid split chunks" data-tile={p.slug} aria-labelledby="chunks-h">
            <h2 id="chunks-h"><Flush>Try losing some</Flush></h2>
            <Chunks />
          </section>
        )}

        <section className="wrap grid split" aria-labelledby="built-h">
          <h2 id="built-h"><Flush>What it does</Flush></h2>
          <dl className="built">{p.built.map((b) => <div key={b.title}><dt>{b.title}</dt><dd>{b.text}</dd></div>)}</dl>
        </section>

        {p.shot && <Shot shot={p.shot} />}

        <section className="wrap grid split" aria-labelledby="facts-h">
          <h2 id="facts-h"><Flush>Details</Flush></h2>
          <dl className="tools">
            {p.facts.map((f) => <div key={f.label}><dt>{f.label}</dt><dd>{f.value}</dd></div>)}
            <div><dt>Built with</dt><dd><Items text={p.stack.join(', ')} /></dd></div>
          </dl>
        </section>

        <section className="wrap grid split" aria-labelledby="limits-h">
          <h2 id="limits-h"><Flush>Known limits</Flush></h2>
          <ul className="prose">{p.limits.map((l) => <li key={l}>{l}</li>)}</ul>
        </section>

        <a className="wrap grid next" data-tilt="" data-tile={next.slug} href={`/work/${next.slug}/`}>
          <StillTile slug={next.slug} />
          <span className="next__text"><span>Next project</span><b><Flush>{next.name}</Flush></b></span>
        </a>
      </main>
      <Footer />
    </>
  );
}
