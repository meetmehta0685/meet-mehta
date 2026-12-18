import { Footer, Header } from '@/components/Chrome';
import { Opening } from '@/components/Opening';
import { Projects } from '@/components/Projects';
import { projects, skills } from '@/data/site';

export default function Home() {
  return (
    <>
      <Header />
      <main id="main">
        <Opening />
        <Projects projects={projects} />

        <section className="wrap experience" id="experience" aria-labelledby="exp-h">
          <h2 id="exp-h">Experience</h2>
          <div className="record">
            <article>
              <header><h3>Appendo</h3><p>Full-stack developer intern<br />May to July 2026, Vadodara</p></header>
              <div>
                <p>I built a placement portal for the college SVIT with Hono, Supabase and Prisma. It has student dashboards, a calendar of placement drives and analytics.</p>
                <p>I turned product prototypes into phone and desktop screens for placement management and mock interviews, and refined shared, accessible interface patterns with product and engineering.</p>
              </div>
            </article>
            <article>
              <header><h3>Adani University</h3><p>2023 to 2027, Ahmedabad</p></header>
              <p>B.Tech in Computer Science and Engineering (AI and ML). CGPA 7.48 out of 10.</p>
            </article>
            <article>
              <header><h3>AWS Academy</h3><p>2025 to 2026</p></header>
              <p>Cloud Architecting, Cloud Foundations and Machine Learning Foundations.</p>
            </article>
            <article>
              <header><h3>Tools I work with</h3></header>
              <dl className="skills">{skills.map((s) => <div key={s.label}><dt>{s.label}</dt><dd>{s.items}</dd></div>)}</dl>
            </article>
          </div>
        </section>
      </main>
      <Footer />
    </>
  );
}
