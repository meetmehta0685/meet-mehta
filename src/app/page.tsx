import { Footer, Header } from '@/components/Chrome';
import { BreakName, Name } from '@/components/Name';
import { Projects } from '@/components/Play';
import { person, projects, skills } from '@/data/site';

export default function Home() {
  return (
    <>
      <Header home />
      <main id="main">
        <section className="wrap opening">
          <Name />
          <div className="opening__text">
            <p className="opening__role">Full-stack developer in Ahmedabad. I build things that recover when they break. <BreakName /></p>
            <p className="actions">
              <a className="btn" href="#projects">See my projects</a>
              <a className="btn btn--line" href={person.resumes[0]!.href} download>Get my résumé</a>
            </p>
          </div>
          <img className="portrait" src={person.photo.src} width={person.photo.width} height={person.photo.height} alt="Meet, smiling, in a denim jacket" fetchPriority="high" />
        </section>

        <section className="wrap projects" id="projects" aria-labelledby="projects-h">
          <h2 id="projects-h">Projects</h2>
          <Projects projects={projects} />
        </section>

        <section className="wrap split" id="about" aria-labelledby="about-h">
          <h2 id="about-h">About me</h2>
          <div className="prose">
            <p>I like finding out what happens when software breaks, then building the part that gets it going again.</p>
            <p>I’m studying computer science at Adani University and graduate in 2027.</p>
          </div>
        </section>

        <section className="wrap split" id="experience" aria-labelledby="exp-h">
          <h2 id="exp-h">Experience</h2>
          <div className="record">
            <article>
              <h3>Full-stack developer intern</h3>
              <p className="when">Appendo Consulting and Services, Vadodara. May to July 2026.</p>
              <p>I built a placement portal for the college SVIT with Hono, Supabase and Prisma. It has student dashboards, a calendar of placement drives and analytics.</p>
              <p>I also turned prototypes into phone and desktop screens for placement management and mock interviews.</p>
            </article>
            <article>
              <h3>Adani University</h3>
              <p className="when">Ahmedabad. 2023 to 2027.</p>
              <p>B.Tech in Computer Science and Engineering (AI and ML). CGPA 7.48 out of 10.</p>
            </article>
            <article>
              <h3>AWS Academy</h3>
              <p className="when">2025 to 2026.</p>
              <p>Cloud Architecting, Cloud Foundations and Machine Learning Foundations.</p>
            </article>
          </div>
        </section>

        <section className="wrap split" aria-labelledby="tools-h">
          <h2 id="tools-h">Tools</h2>
          <dl className="tools">{skills.map((s) => <div key={s.label}><dt>{s.label}</dt><dd>{s.items}</dd></div>)}</dl>
        </section>
      </main>
      <Footer />
    </>
  );
}
