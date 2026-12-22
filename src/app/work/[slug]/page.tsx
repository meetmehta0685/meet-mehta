import type { Metadata } from 'next';
import { notFound } from 'next/navigation';
import { IconArrowUpRight, IconBrandGithub } from '@tabler/icons-react';
import { Button } from '@ui-sdk/react/button';
import { Footer, Header } from '@/components/Chrome';
import { Flush } from '@/components/Flush';
import { Outage } from '@/components/Outage';
import { SendLine } from '@/components/SendLine';
import { Shot } from '@/components/Shot';
import { NextPicture, Stage } from '@/components/Stage';
import { projects } from '@/data/site';
import { Picture } from '@/demos/Picture';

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
  return { title, description: p.purpose, openGraph: { type: 'website', title, description: p.purpose, images: [`/share/${p.slug}.jpg`] } };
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
            <h1 id="work-h"><Flush block>{p.name}</Flush></h1>
            <p className="work__purpose">{p.purpose}</p>
            <p>I built it on my own with {new Intl.ListFormat('en-GB').format(p.stack)}.</p>
            <div className="actions">
              {p.live && <Button render={<a href={p.live} />}>Open live site<IconArrowUpRight className="icon" stroke={1.75} aria-hidden="true" /></Button>}
              <Button data-variant={p.live ? 'outline' : undefined} render={<a href={p.code} />}><IconBrandGithub className="icon" stroke={1.75} aria-hidden="true" />Read the code</Button>
            </div>
            {p.signIn && <p className="note">{p.signIn}</p>}
          </div>
          <Stage key={p.slug} slug={p.slug} label={`${p.name}, as an illustration`} text={p.picture} />
        </section>

        <section className="wrap grid split" aria-labelledby="steps-h">
          <h2 id="steps-h"><Flush>How it works</Flush></h2>
          <ol className="steps">{p.steps.map((x) => <li key={x}>{x}</li>)}</ol>
        </section>

        {p.slug === 'clipsync' && (
          <section className="wrap grid split" aria-labelledby="send-h">
            <h2 id="send-h"><Flush>Send a line</Flush></h2>
            <SendLine />
          </section>
        )}

        {p.slug === 'go-reverse-proxy' && (
          <section className="wrap grid split" aria-labelledby="outage-h">
            <h2 id="outage-h"><Flush>When the server is down</Flush></h2>
            <Outage />
          </section>
        )}

        {p.shot && <Shot shot={p.shot} />}

        <section className="wrap grid split" aria-labelledby="read-h">
          <h2 id="read-h"><Flush>Code to read first</Flush></h2>
          <ul className="files">{p.read.map((f) => <li key={f.path}><a className="link" href={`${p.code}/blob/main/${f.path}`}>{f.what}</a><code>{f.path}</code></li>)}</ul>
        </section>

        <section className="wrap grid split" aria-labelledby="limits-h">
          <h2 id="limits-h"><Flush>Known limits</Flush></h2>
          <ul className="limits">{p.limits.map((l) => <li key={l}>{l}</li>)}</ul>
        </section>

        <a className="wrap grid next" data-tile={next.slug} href={`/work/${next.slug}/`}>
          <span className="next__text"><span>Next project</span><b><Flush>{next.name}</Flush></b><span>{next.line}</span></span>
          <NextPicture slug={next.slug}><Picture slug={next.slug} at="small" lazy /></NextPicture>
        </a>
      </main>
      <Footer />
    </>
  );
}
