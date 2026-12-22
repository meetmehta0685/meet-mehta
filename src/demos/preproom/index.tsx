import type { ReactNode } from 'react';
import { Button, Collapse, Connector, Roll, Window, type Layout, type Rect, type Script } from '@/stageshow';
import { Demo } from '../Demo';
import { arrowRight, bot, check, mic, volume } from './icons';
import './preproom.css';

type S = {
  typed: string;
  typing: boolean;
  submitting: boolean;
  /* the follow-up is in, and the answer box is empty again */
  next: boolean;
  linked: boolean;
};

const FIRST = 'I read the query plan and added an index.';
const START = 'I ';
const REST = 'cached the results in Redis, so repeat visits skip the database.';
const QUOTE = 'cached the results in Redis';

const initial: S = { typed: START, typing: true, submitting: false, next: false, linked: false };
const poster: S = { typed: START + REST, typing: false, submitting: false, next: true, linked: true };

const script: Script<S> = async (a) => {
  await a.wait(350);
  a.mark('type');
  for (let i = 1; i <= REST.length; i++) {
    a.put({ typed: START + REST.slice(0, i) });
    await a.wait(24 + ((i * 7) % 5) * 5);
  }
  await a.wait(250);
  a.mark('submit');
  await a.click({ at: 'submit', x: 0.9, y: 0.78 });
  a.set({ submitting: true, typing: false });
  void a.move(a.layout === 'wide' ? { x: 560, y: 300 } : { x: 312, y: 176 }, { duration: 800 });
  await a.wait(1350);
  a.mark('next');
  a.set({ submitting: false, next: true });
  await a.wait(1100);
  a.mark('link');
  a.set({ linked: true });
  await a.wait(3200);
};

/* The heights are the ones the product's own bars get from their index. */
const WAVE = Array.from({ length: 22 }, (_, i) => ({ height: (8 + ((i * 11) % 24)) * 0.7, opacity: 0.35 + ((i * 5) % 6) / 10 }));

/* On the phone the leader runs down past the right of the note, in stage px. */
const LANE = 339;

function Room({ s, rect, layout }: { s: S; rect: (name: string) => Rect; layout: Layout }) {
  const wide = layout === 'wide';
  const phrase = rect('phrase');
  const label = rect('label');
  const words = s.next ? 0 : (wide ? `${FIRST} ${s.typed}` : s.typed).trim().split(/\s+/).length;

  const page = (
    <div className="pp-page">
      <div className="pp-head">
        <div>
          <div className="pp-role">Backend Engineer</div>
          {wide && <div className="pp-mono pp-track">Backend · Mid level</div>}
        </div>
        <div className="pp-mono pp-count"><span>Question</span><Roll>{s.next ? '3' : '2'}</Roll><span>of 5</span></div>
      </div>
      <div className="pp-room">
        <div className="pp-ask">
          {wide && <>
            <div className="pp-bot">{bot}</div>
            <div className="pp-wave">{WAVE.map((style, i) => <i key={i} style={style} />)}</div>
          </>}
          <div className="pp-questions" data-next={s.next || undefined}>
            <div className="pp-q pp-q--old">How would you investigate a PostgreSQL query that became slow as the table grew?</div>
            <div className="pp-q pp-q--new">
              You <span className="pp-mark" data-on={s.linked || undefined}><span data-target="phrase">cached the results</span> in Redis</span>. What happens when the data changes?
            </div>
          </div>
          {wide && <Button className="pp-aloud" variant="tertiary" size="large" icon={volume}>Read question aloud</Button>}
        </div>
        <div className="pp-answer">
          <div className="pp-title"><div className="pp-think">Think out loud.</div><div className="pp-words">{words} words</div></div>
          {wide && (
            <Collapse open={s.next}>
              <div className="pp-alert">{check}<div><b>Previous answer saved</b><div>Answer saved. The next question is ready.</div></div></div>
            </Collapse>
          )}
          <div className="pp-box" data-focus={s.typing || undefined} data-off={s.submitting || undefined} data-empty={s.next || undefined} data-cursor="ibeam">
            <div className="pp-typed">
              {wide && <div className="pp-first">{FIRST}</div>}
              <div className="pp-line">{s.typed}{s.typing && <i className="pp-caret" key={s.typed.length} />}</div>
            </div>
            <div className="pp-placeholder">Type your answer. Structure it the way you would say it out loud.</div>
          </div>
        </div>
        <div className="pp-foot">
          <Button className="pp-voice" size="large" icon={mic} data-off={s.submitting || undefined}>Answer by voice</Button>
          <Button className="pp-submit" variant="primary" size="large" data-target="submit" data-off={s.submitting || s.next || undefined} data-busy={s.submitting || undefined} trailingIcon={arrowRight}>
            {s.submitting ? 'Preparing next question' : 'Submit answer'}
          </Button>
        </div>
      </div>
    </div>
  );

  let frame: ReactNode = <div className="pp-window" data-up={s.next || undefined}>{page}</div>;
  if (wide) frame = <Window className="pp-window" data-up={s.next || undefined} url="prepwithpeers.vercel.app">{page}</Window>;

  return (
    <>
      <div className="pp-note" data-on={s.next || undefined}>
        <div className="pp-note-label"><span data-target="label">Previous answer</span></div>
        <div>I <span className="pp-mark" data-on={s.linked || undefined}>{QUOTE}</span>{REST.slice(QUOTE.length)}</div>
      </div>
      {frame}
      <Connector
        className="pp-link"
        show={s.linked}
        route={wide ? 'step' : 'v'}
        radius={0}
        from={{ x: wide ? label.x - 6 : LANE, y: label.y + (wide ? label.height / 2 : 50) }}
        to={{ x: phrase.x + phrase.width + 5, y: phrase.y + phrase.height / 2 }}
      />
    </>
  );
}

export default function PrepRoomDemo() {
  return (
    <Demo slug="preproom" initial={initial} poster={poster} script={script} cursor={{ at: { wide: { x: 540, y: 310 }, compact: { x: 296, y: 176 } }, idle: 900 }}>
      {(s, rect, layout) => <Room s={s} rect={rect} layout={layout} />}
    </Demo>
  );
}
