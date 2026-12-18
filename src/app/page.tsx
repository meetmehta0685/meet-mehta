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

        <section className="wrap about" id="about" aria-labelledby="about-h">
          <h2 id="about-h">About me</h2>
          <div className="about__text">
            <p>I’m Meet Mehta. I like finding out what happens when software breaks, then building the part that gets it going again.</p>
            <p>Copying something on one laptop and needing it on another is a small problem. <a href="/work/clipsync/">ClipSync</a> solves it in about a second, and the relay in between can’t read a word.</p>
            <p>Some problems belong to other people. <a href="/work/harvest-relay/">Harvest Relay</a> gets surplus food to nearby NGOs, and finds another volunteer when the first one doesn’t answer.</p>
            <p>In summer 2026 I interned at Appendo Consulting and Services in Vadodara, building placement tools for college students. I’m studying computer science at Adani University and graduate in 2027.</p>
          </div>
        </section>

        <section className="wrap experience" id="experience" aria-labelledby="exp-h">
          <h2 id="exp-h">Experience</h2>
          <div className="record">
            <article className="job">
              <h3>Full-stack developer intern</h3>
              <p className="job__where">Appendo Consulting and Services, Vadodara<br />May to July 2026</p>
              <p>I built a placement portal for the college SVIT with Hono, Supabase and Prisma. It has student dashboards, a calendar of placement drives and analytics.</p>
              <p>I turned product prototypes into phone and desktop screens for placement management and mock interviews, and refined shared, accessible interface patterns with product and engineering.</p>
            </article>
            <div className="study">
              <article>
                <h3>Adani University</h3>
                <p>B.Tech in Computer Science and Engineering (AI and ML). CGPA 7.48 out of 10.</p>
                <p className="study__when">2023 to 2027, Ahmedabad</p>
              </article>
              <article>
                <h3>AWS Academy</h3>
                <p>Cloud Architecting, Cloud Foundations and Machine Learning Foundations.</p>
                <p className="study__when">2025 to 2026</p>
              </article>
            </div>
          </div>
          <div className="tools">
            <h3>Tools I work with</h3>
            <dl>{skills.map((s) => <div key={s.label}><dt>{s.label}</dt><dd>{s.items}</dd></div>)}</dl>
          </div>
        </section>
      </main>
      <Footer />
    </>
  );
}
