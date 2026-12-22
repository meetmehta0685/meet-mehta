import { IconBrandGithub } from '@tabler/icons-react';
import { Button } from '@ui-sdk/react/button';
import { Footer, Header } from '@/components/Chrome';
import { Flush } from '@/components/Flush';
import { Index } from '@/components/Index';
import { internship, person, projects, skills } from '@/data/site';
import { Picture } from '@/demos/Picture';

export default function Home() {
  return (
    <>
      <Header home />
      <main id="main">
        <section className="wrap grid opening">
          <h1 className="name">{person.name}</h1>
          <div className="opening__text">
            <p><strong>Final-year computer science student and full-stack developer.</strong> <span className="nb">I build</span> web apps in Next.js and backend systems in Go.</p>
            <p><strong>Looking for a 6-month internship from <span className="nb">{internship.from}</span>,</strong> and a <span className="nb">full-time</span> role after I graduate in {internship.graduates}.</p>
            <div className="actions">
              <Button render={<a href="#projects" />}>See my projects</Button>
              {person.resumes.map((r) => <Button key={r.href} data-variant="outline" render={<a href={r.href} />}>{r.name}</Button>)}
            </div>
          </div>
          <img className="portrait" src={person.photo.src} srcSet={person.photo.srcSet} sizes="(max-width: 760px) calc(50vw - 24px), (max-width: 1128px) calc(33vw - 32px), 344px" width={person.photo.width} height={person.photo.height} alt="Meet, smiling, in a denim jacket" fetchPriority="high" />
        </section>

        <section className="wrap part" id="projects" aria-labelledby="projects-h">
          <div className="part__top">
            <h2 id="projects-h"><Flush>Projects</Flush></h2>
            <p>Eight projects, all built by me. The code for each is on GitHub.</p>
          </div>
          <Index>
            {projects.map((p, i) => (
              <li key={p.slug} data-tile={p.slug} data-on={i ? undefined : ''} suppressHydrationWarning>
                <a href={`/work/${p.slug}/`}>
                  <Picture slug={p.slug} at="home" named lazy />
                  <h3>{p.name}</h3>
                  <span className="index__line">{p.line}</span>
                </a>
              </li>
            ))}
          </Index>
          <p className="more"><a className="link" href={person.github}><IconBrandGithub className="icon" stroke={1.75} aria-hidden="true" />More on GitHub</a></p>
        </section>

        <div className="part" id="experience">
          <section className="wrap grid split" aria-labelledby="experience-h">
            <h2 id="experience-h"><Flush>Experience</Flush></h2>
            <div className="entry">
              <h3>Full-stack developer intern</h3>
              <p className="when">Appendo Consulting and Services, Vadodara<span>May to July 2026</span></p>
              <p>I built a placement portal for the college SVIT with Hono, Supabase and Prisma. It has student dashboards, a calendar of placement drives and analytics.</p>
              <p>I also turned prototypes into phone and desktop screens for placement management and mock interviews.</p>
            </div>
          </section>

          <section className="wrap grid split" aria-labelledby="education-h">
            <h2 id="education-h"><Flush>Education</Flush></h2>
            <div className="entries">
              <div className="entry">
                <h3>B.Tech in Computer Science and Engineering (AI and ML)</h3>
                <p className="when">Adani University, Ahmedabad<span>2023 to 2027</span></p>
                <p>CGPA 7.48 out of 10.</p>
              </div>
              <div className="entry">
                <h3>AWS Academy</h3>
                <p className="when">Three courses<span>2025 to 2026</span></p>
                <p>Cloud Architecting, Cloud Foundations and Machine Learning Foundations.</p>
              </div>
            </div>
          </section>

          <section className="wrap grid split" aria-labelledby="skills-h">
            <h2 id="skills-h"><Flush>Skills</Flush></h2>
            <dl className="tools">{skills.map((s) => <div key={s.label}><dt>{s.label}</dt><dd>{s.items}</dd></div>)}</dl>
          </section>
        </div>
      </main>
      <Footer />
    </>
  );
}
