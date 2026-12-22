import { Button } from '@ui-sdk/react/button';
import { Footer, Header } from '@/components/Chrome';
import { Items, Letters } from '@/components/Loose';
import { BreakName, Name } from '@/components/Name';
import { Projects } from '@/components/Play';
import { person, projects, skills } from '@/data/site';

export default function Home() {
  return (
    <>
      <Header home />
      <main id="main">
        <section className="wrap grid opening">
          <Name />
          <div className="opening__text">
            <p className="opening__role"><strong>Full-stack developer in Ahmedabad.</strong></p>
            <BreakName />
            <p className="opening__role opening__what">I build web apps in Next.js and backend systems in Go.</p>
            <p className="opening__open">Looking for a full-stack or SDE role. Graduating in 2027.</p>
            <p className="actions">
              <Button render={<a href="#projects" />}>See my projects</Button>
              <Button data-variant="outline" render={<a href={person.resumes[0]!.href} />}>View my résumé</Button>
            </p>
          </div>
          <img className="portrait" src={person.photo.src} width={person.photo.width} height={person.photo.height} alt="Meet, smiling, in a denim jacket" fetchPriority="high" />
        </section>

        <section className="wrap part projects" id="projects" aria-labelledby="projects-h">
          <div className="top">
            <h2 id="projects-h"><Letters text="Projects" /></h2>
            <p>Six projects, with the code for each on GitHub. <span className="on-hover">Point at a picture to see it work.</span></p>
          </div>
          <Projects projects={projects} />
        </section>

        <section className="wrap part about" id="about" aria-labelledby="about-h">
          <div className="top">
            <h2 id="about-h"><Letters text="About me" /></h2>
            <p>I study computer science at Adani University, interned at Appendo as a <span className="nb">full-stack</span> developer, and write Go, TypeScript, JavaScript, Python and C.</p>
          </div>

          <div className="row grid">
            <h3>Experience</h3>
            <div className="entry">
              <h4>Full-stack developer intern</h4>
              <p className="when">Appendo Consulting and Services, Vadodara<span>May to July 2026</span></p>
              <p>I built a placement portal for the college SVIT with Hono, Supabase and Prisma. It has student dashboards, a calendar of placement drives and analytics.</p>
              <p>I also turned prototypes into phone and desktop screens for placement management and mock interviews.</p>
            </div>
          </div>

          <div className="row grid">
            <h3>Education</h3>
            <div className="entries">
              <div className="entry">
                <h4>B.Tech in Computer Science and Engineering (AI and ML)</h4>
                <p className="when">Adani University, Ahmedabad<span>2023 to 2027</span></p>
                <p>CGPA 7.48 out of 10.</p>
              </div>
              <div className="entry">
                <h4>AWS Academy</h4>
                <p className="when">Three courses<span>2025 to 2026</span></p>
                <p>Cloud Architecting, Cloud Foundations and Machine Learning Foundations.</p>
              </div>
            </div>
          </div>

          <div className="row grid">
            <h3>Skills</h3>
            <dl className="tools">{skills.map((s) => <div key={s.label}><dt>{s.label}</dt><dd><Items text={s.items} /></dd></div>)}</dl>
          </div>
        </section>
      </main>
      <Footer />
    </>
  );
}
