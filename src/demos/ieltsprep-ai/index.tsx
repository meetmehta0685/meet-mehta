import { Fragment } from 'react';
import { Button, Segmented, Window, type Act, type Layout } from '@/stageshow';
import { Demo } from '../Demo';
import { MenuIcon } from './icons';
import './ieltsprep-ai.css';

type S = {
  phase: 'write' | 'marking' | 'result';
  left: number;
  status: number;
  band: boolean;
  rows: number;
  marks: number;
  tip: boolean;
};

const CRITERIA = [
  { label: 'Task response', band: 6.5 },
  { label: 'Coherence and cohesion', band: 7 },
  { label: 'Lexical resource', band: 6.5 },
  { label: 'Grammatical range and accuracy', band: 6 },
];
/* The overall band is the mean of the four, 6.5. */
const OVERALL = CRITERIA.reduce((sum, c) => sum + c.band, 0) / CRITERIA.length;

type Fix = { was: string; now: string };
type Line = (string | Fix)[];
const PREFER: Fix = { was: 'prefers', now: 'prefer' };
const SAVE: Fix = { was: 'save', now: 'saves' };
const REASON = '“People” is plural, so the verb takes no -s.';

/* Broken by hand where the marked essay breaks, so a correction opens its room without moving a word to the next line. */
const ESSAY: Record<Layout, Line[]> = {
  wide: [
    ['Nowadays, many people ', PREFER, ' to work'],
    ['from home. It ', SAVE, ' them the cost and the'],
    ['stress of a long journey, and it leaves more'],
    ['time for family life.'],
    [],
    ['On the other hand, an office gives people'],
    ['a place to meet and learn from each other.'],
  ],
  compact: [
    ['Nowadays, many people ', PREFER, ' to'],
    ['work from home. It ', SAVE, ' them the'],
    ['cost and the stress of a long journey, and'],
    ['it leaves more time for family life.'],
  ],
};

const STATUS = ['Reading your essay', 'Scoring task response', 'Checking grammar sentence by sentence', 'Marking sentences to fix'];

const clock = (s: number) => `${Math.floor(s / 60)}:${String(s % 60).padStart(2, '0')}`;

const initial: S = { phase: 'write', left: 252, status: 0, band: false, rows: 0, marks: 0, tip: false };
const poster: S = { phase: 'result', left: 251, status: 3, band: true, rows: 4, marks: 2, tip: false };

async function script(a: Act<S>) {
  const wide = a.layout === 'wide';
  await a.wait(350);
  /* The hand stays where it pressed: that spot is empty in every state that follows. */
  const rest = a.rect('submit');
  const spot = { x: rest.x + rest.width * (wide ? 0.8 : 0.93), y: rest.y + rest.height * 0.68 };
  await a.move(spot, { duration: 850 });
  a.put({ left: 251 });
  await a.wait(180);
  a.mark('submit');
  await a.click();
  a.put({ phase: 'marking' });
  await a.wait(900);
  for (let status = 1; status < STATUS.length; status++) {
    a.put({ status });
    await a.wait(800);
  }
  a.mark('result');
  a.put({ phase: 'result', band: true });
  await a.wait(450);
  for (let rows = 1; rows <= 4; rows++) {
    a.put({ rows });
    await a.wait(110);
  }
  await a.wait(650);
  a.mark('marks');
  a.put({ marks: 1 });
  await a.wait(420);
  a.put({ marks: 2 });
  await a.wait(750);
  if (wide) {
    a.mark('reason');
    await a.move({ at: 'fix', x: 0.515, y: 0.85 });
    a.put({ tip: true });
    await a.wait(1900);
    a.put({ tip: false });
    await a.move(spot, { duration: 700 });
  }
  await a.wait(900);
}

function Turns({ items, value, className = '' }: { items: string[]; value: number; className?: string }) {
  return (
    <span className={`ip-turns ${className}`}>
      {items.map((item, i) => <span key={item} data-on={i === value || undefined}>{item}</span>)}
    </span>
  );
}

function Mark({ fix, on, target }: { fix: Fix; on: boolean; target?: string }) {
  return (
    <span className="ip-fix" data-on={on || undefined} data-target={target} data-cursor="ibeam">
      <span className="ip-was">{fix.was}</span>
      <span className="ip-now"><span><span className="ip-ins">{fix.now}</span></span></span>
    </span>
  );
}

function Essay({ layout, marks }: { layout: Layout; marks: number }) {
  let n = 0;
  return (
    <div className="ip-essay" data-cursor="ibeam">
      {ESSAY[layout].map((line, i) => (
        <div key={i} className="ip-line">
          {line.map((part, j) => {
            if (typeof part === 'string') return <Fragment key={j}>{part}</Fragment>;
            n += 1;
            return <Mark key={j} fix={part} on={marks >= n} target={n === 1 ? 'fix' : undefined} />;
          })}
        </div>
      ))}
    </div>
  );
}

function Screen({ s, layout }: { s: S; layout: Layout }) {
  const wide = layout === 'wide';
  const result = s.phase === 'result';
  return (
    <div className="ip-page" data-phase={s.phase}>
      {wide && (
        <>
          <div className="ip-head ip-before">
            <div>
              <div className="ip-title">Write your Task 2 essay.</div>
              <div className="ip-lead">At least 250 words in 40 minutes.</div>
            </div>
            <Segmented className="ip-seg" items={['Task 1', 'Task 2']} value={1} />
          </div>
          <div className="ip-head ip-after">
            <div>
              <div className="ip-title">Your Task 2 essay, marked.</div>
              <div className="ip-lead">2 sentences to fix and 3 words to upgrade, 268 words written.</div>
            </div>
            <Button className="ip-again">Write another essay</Button>
          </div>
          <div className="ip-panel ip-paper ip-before">
            <div className="ip-h">Writing Task 2</div>
            <div className="ip-soft">You should spend about 40 minutes on this task. Write about the following topic:</div>
            <div className="ip-question">More and more people are choosing to work from home. Do the advantages of this outweigh the disadvantages?</div>
            <div className="ip-soft">Write at least 250 words.</div>
          </div>
        </>
      )}

      <div className="ip-timer ip-before">
        <span className="ip-clock">{clock(s.left)}</span>
        <span className="ip-left">
          <Turns items={['left', 'Paused for marking']} value={s.phase === 'write' ? 0 : 1} />
          {wide && <span className="ip-hide">Hide time</span>}
        </span>
        <span className="ip-count">
          <span><b>268</b> of 250 words</span>
          <span className="ip-track"><i /></span>
        </span>
      </div>

      <div className="ip-foot" data-on={s.phase === 'write' || undefined}>
        {wide && <span className="ip-soft">Over the 250-word minimum.</span>}
        <Button variant="primary" className="ip-submit" data-target="submit">Mark my essay</Button>
      </div>

      <div className="ip-panel ip-band ip-after">
        <div className="ip-h">Overall band</div>
        <div className="ip-overall">{OVERALL.toFixed(1)}</div>
        {wide && <div className="ip-soft">The four criteria count equally.</div>}
      </div>
      {wide && (
        <div className="ip-panel ip-next ip-after">
          <div className="ip-h">What to fix next</div>
          <div className="ip-step">Check that every verb agrees with its subject.</div>
          <div className="ip-step">Give one clear example for each main idea.</div>
        </div>
      )}
      <div className="ip-panel ip-criteria ip-after">
        {wide && (
          <div className="ip-row-head">
            <span className="ip-h">Band by criterion</span>
            <span className="ip-soft">Out of 9</span>
          </div>
        )}
        {CRITERIA.map((c, i) => (
          <div key={c.label} className="ip-criterion" data-on={s.rows > i || undefined}>
            <span>{c.label}</span>
            {wide && <span className="ip-track"><i style={{ width: `${(c.band / 9) * 100}%` }} /></span>}
            <span className="ip-score">{c.band.toFixed(1)}</span>
          </div>
        ))}
      </div>

      <div className="ip-sheet">
        {wide && (
          <div className="ip-bar ip-bar--write">
            <span className="ip-soft"><b>Candidate</b> · ielts-candidate</span>
            <span className="ip-sizes"><i>A</i><i data-on="">A</i><i>A</i></span>
          </div>
        )}
        <div className="ip-bar ip-bar--marking">
          <span className="ip-pulse" />
          <Turns items={STATUS} value={s.status} className="ip-status" />
        </div>
        {wide && (
          <div className="ip-bar ip-bar--result">
            <span className="ip-h">Your essay</span>
            <Segmented className="ip-seg" items={['Marked', 'Original']} value={0} />
          </div>
        )}
        <Essay layout={layout} marks={result ? s.marks : 0} />
        {wide && <div className="ip-note">Marking usually takes under a minute. Keep this page open.</div>}
      </div>
    </div>
  );
}

export default function IeltsPrepAi() {
  return (
    <Demo<S> slug="ieltsprep-ai" initial={initial} poster={poster} script={script} cursor={{ at: { wide: { x: 548, y: 350 }, compact: { x: 306, y: 168 } }, idle: 2200 }}>
      {(s, rect, layout) => {
        if (layout === 'compact') {
          return (
            <div className="ip-phone">
              <div className="ip-phone-bar"><span className="ip-mark">9</span><span>Writing</span><MenuIcon /></div>
              <Screen s={s} layout={layout} />
            </div>
          );
        }
        const at = rect('fix');
        return (
          <>
            <Window url="ieltsprep-ai.vercel.app/writing" className="ip-window"><Screen s={s} layout={layout} /></Window>
            <div className="ip-tip" data-on={s.tip || undefined} style={{ left: at.x, top: at.y - 8 }}>{REASON}</div>
          </>
        );
      }}
    </Demo>
  );
}
