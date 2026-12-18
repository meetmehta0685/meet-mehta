import { Footer, Header, mailto } from '@/components/Chrome';
import { Stage } from '@/components/Stage';
import { person, projects, skills } from '@/data/site';

export default function Home() {
  return (
    <>
      <Header />
      <main id="main">
        <Stage projects={projects} portrait={{ ...person.photo, alt: person.name }}>
          <h1 id="name">Meet<br />Mehta</h1>
          <div className="opening__foot">
            <p className="opening__role">Full-stack developer in Ahmedabad. I build web apps in Next.js and backend systems in Go that recover when something breaks.</p>
            <p className="opening__proof">Interned at Appendo in 2026. Graduating in 2027.</p>
            <p className="actions"><a className="btn" href={mailto}>Email me</a><a className="btn btn--line" href={person.resume} download>Download résumé</a><a className="opening__cue" href="#projects">Break my projects</a></p>
          </div>
        </Stage>

        <section className="dark experience" id="experience" aria-labelledby="exp-h">
          <h2 id="exp-h">Experience</h2>
          <article className="job">
            <header><h3>Appendo</h3><p>Full-stack developer intern<br />May to July 2026, Vadodara</p></header>
            <div className="job__text">
              <p>I built a placement portal for the college SVIT with Hono, Supabase and Prisma. It has student dashboards, a calendar of placement drives and analytics.</p>
              <p>I turned product prototypes into phone and desktop screens for placement management and mock interviews, and refined shared, accessible interface patterns with product and engineering.</p>
            </div>
          </article>
          <dl className="record">
            <div><dt>Adani University, Ahmedabad</dt><dd>B.Tech in Computer Science and Engineering (AI and ML), 2023 to 2027. CGPA 7.48 out of 10.</dd></div>
            <div><dt>AWS Academy</dt><dd>Cloud Architecting, Cloud Foundations and Machine Learning Foundations, 2025 to 2026.</dd></div>
          </dl>
          <h3 className="skills__h">Tools I work with</h3>
          <dl className="skills">{skills.map((s) => <div key={s.label}><dt>{s.label}</dt><dd>{s.items}</dd></div>)}</dl>
        </section>
      </main>
      <Footer />
    </>
  );
}
