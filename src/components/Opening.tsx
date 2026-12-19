import { mailto } from '@/components/Chrome';
import { person } from '@/data/site';

/* The page is static, so the greeting and clock are set in the browser. This runs as soon as the markup
   above it is parsed, before first paint, then keeps the minutes current. Times are always India's.
   React must not own the text it changes, hence dangerouslySetInnerHTML on both spans. */
const clock = `(function(){var f=new Intl.DateTimeFormat('en-GB',{timeZone:'Asia/Kolkata',hour:'2-digit',minute:'2-digit',hourCycle:'h23'});
function tick(){var t=f.format(new Date()),h=+t.slice(0,2);
document.getElementById('now').textContent=' \\u00b7 '+t+' IST';
document.getElementById('place').dataset.sky=h>=6&&h<18?'day':'night';
document.getElementById('hello').textContent=h>=5&&h<12?'Morning!':h>=12&&h<17?'Afternoon!':'Evening!'}
tick();setInterval(tick,5000)})()`;

export function Opening() {
  return (
    <section className="wrap opening" aria-labelledby="name">
      <div className="opening__text">
        <p className="place" id="place" suppressHydrationWarning>
          <svg className="place__moon" width="22" height="22" viewBox="0 0 24 24" aria-hidden="true"><path fill="currentColor" d="M10.500 3.200A9.500 9.500 0 1 0 21.600 14.400 8 8 0 0 1 10.500 3.200ZM18.500 1.500l1 3 3 1-3 1-1 3-1-3-3-1 3-1z" /></svg>
          <svg className="place__sun" width="22" height="22" viewBox="0 0 24 24" aria-hidden="true"><circle cx="12" cy="12" r="5" fill="currentColor" /><path stroke="currentColor" strokeWidth="2" strokeLinecap="round" d="M12 1.500v2M12 20.500v2M1.500 12h2M20.500 12h2M4.600 4.600 6 6M18 18l1.400 1.400M4.600 19.400 6 18M18 6l1.400-1.400" /></svg>
          <span>Ahmedabad, India<span id="now" suppressHydrationWarning dangerouslySetInnerHTML={{ __html: '' }} /></span>
        </p>
        <h1 id="name">
          <span id="hello" suppressHydrationWarning dangerouslySetInnerHTML={{ __html: 'Hello!' }} />{' '}
          <span className="nb">I’m <em>Meet<svg viewBox="0 0 280 28" preserveAspectRatio="none" aria-hidden="true"><path fill="currentColor" d="M2 26C70 8 170-3 252 4c2 1 3 2 2 3l23 2c3 1 3 4 0 4C190 5 90 9 3 28c-3 0-3-1-1-2Z" /></svg></em>.</span>
        </h1>
        <script dangerouslySetInnerHTML={{ __html: clock }} />
        <p className="opening__role">Meet Mehta, full-stack developer.</p>
        <p className="opening__more">I build systems that recover when something breaks.</p>
        <div className="actions">
          <a className="btn btn--work" href="#projects">View my work
            <svg width="18" height="18" viewBox="0 0 18 18" aria-hidden="true"><path d="M9 2.500v13M3.500 10 9 15.500l5.500-5.500" fill="none" stroke="currentColor" strokeWidth="1.800" strokeLinecap="round" strokeLinejoin="round" /></svg>
          </a>
          <a className="btn btn--line btn--cv" href={person.resumes[0]!.href} download>Résumé</a>
          <ul className="social">
            <li><a href={person.github} aria-label="GitHub"><svg width="23" height="23" viewBox="0 0 24 24" aria-hidden="true"><path d="M15 22v-4a4.800 4.800 0 0 0-1-3.500c3 0 6-2 6-5.500.08-1.250-.27-2.480-1-3.500.28-1.150.28-2.350 0-3.500 0 0-1 0-3 1.500-2.640-.5-5.360-.5-8 0C6 2 5 2 5 2c-.3 1.150-.3 2.350 0 3.500A5.400 5.400 0 0 0 4 9c0 3.500 3 5.500 6 5.500-.39.49-.68 1.050-.85 1.650S8.930 17.380 9 18v4M9 18c-4.510 2-5-2-7-2" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" /></svg></a></li>
            <li><a href={person.linkedin} aria-label="LinkedIn"><svg width="23" height="23" viewBox="0 0 24 24" aria-hidden="true"><path fill="currentColor" d="M3 9h4v12H3zM5 3a2.200 2.200 0 1 1 0 4.400A2.200 2.200 0 0 1 5 3ZM9.500 9h3.800v1.700c.6-1.100 2-2 3.900-2 3.600 0 4.300 2.300 4.300 5.400V21h-4v-6.100c0-1.500 0-3-1.900-3s-2.100 1.500-2.100 2.900V21h-4z" /></svg></a></li>
            <li><a href={mailto} aria-label="Email me"><svg width="23" height="23" viewBox="0 0 24 24" aria-hidden="true"><path d="M4 4h16a2 2 0 0 1 2 2v12a2 2 0 0 1-2 2H4a2 2 0 0 1-2-2V6a2 2 0 0 1 2-2ZM2.500 7.500 12 13.500l9.500-6" fill="none" stroke="currentColor" strokeWidth="2" strokeLinejoin="round" /></svg></a></li>
          </ul>
        </div>
      </div>
      <img className="portrait" src={person.photo.src} width={person.photo.width} height={person.photo.height} alt={person.name} fetchPriority="high" />
    </section>
  );
}
