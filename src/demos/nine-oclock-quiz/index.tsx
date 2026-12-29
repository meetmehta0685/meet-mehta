import { Collapse, Count, Phone, Text, Window, type Script } from '@/stageshow';
import { Demo } from '../Demo';
import './nine-oclock-quiz.css';

type State = {
  /* seconds on the clock, as the product rounds them: up */
  secs: number;
  running: boolean;
  answered: number;
  locked: boolean;
  revealed: boolean;
};

const LETTERS = ['A', 'B', 'C', 'D'];
const OPTIONS = ['Mars', 'Venus', 'Jupiter', 'Saturn'];
const COUNTS = [4, 1, 1, 0];
const PLAYERS = 6;
const BEFORE = 870;
/* 500 for the right answer, and up to 500 for speed: this one had 4.6 of its 10 seconds left. */
const POINTS = 730;

const initial: State = { secs: 6, running: false, answered: 3, locked: false, revealed: false };
const poster: State = { secs: 0, running: true, answered: PLAYERS, locked: true, revealed: true };

const script: Script<State> = async (a) => {
  await a.set({ running: true });
  const clock = async () => {
    for (let secs = 5; secs >= 0; secs--) { await a.wait(1000); a.put({ secs }); }
  };
  const answers = async () => {
    await a.wait(600);
    await a.click('mars');
    await a.set({ locked: true, answered: 4 });
    await a.wait(1100);
    a.put({ answered: 5 });
    await a.wait(1500);
    a.put({ answered: 6 });
  };
  await Promise.all([clock(), answers()]);
  await a.wait(300);
  await a.set({ revealed: true });
  await a.wait(2600);
};

const Check = <svg className="nq-check" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth={2} strokeLinecap="round" strokeLinejoin="round"><path d="M5 12.5l4.5 4.5L19 7.5" /></svg>;

function Timer({ secs, running, open }: Pick<State, 'secs' | 'running'> & { open: boolean }) {
  return (
    <Collapse open={open} solid>
      <div className="nq-timer" data-urgent={secs <= 3 || undefined}>
        <span className="nq-track"><span style={{ width: `${running ? Math.max(0, secs - 1) * 10 : 60}%` }} /></span>
        <span className="nq-secs">{secs}</span>
      </div>
    </Collapse>
  );
}

export default function NineOClockQuiz() {
  return (
    <Demo slug="nine-oclock-quiz" initial={initial} poster={poster} script={script} cursor={{ touch: true, at: { wide: { x: 520, y: 420 }, compact: { x: 250, y: 240 } } }}>
      {(s, _rect, layout) => {
        const compact = layout === 'compact';
        return (
          <>
            {!compact && (
              <Window url="live-quiz-orcin.vercel.app/host" className="nq-window">
                <div className="nq-host">
                  <Text className="nq-title">Friday Night Quiz</Text>
                  <div className="nq-stats">
                    <span className="nq-code"><span>Game code</span><b>TDZZ44</b></span>
                    <span className="nq-stat"><b>{PLAYERS}</b><span>Players</span></span>
                    <span className="nq-stat"><b>{PLAYERS}</b><span>Online</span></span>
                  </div>
                  <section className="nq-card">
                    <div className="nq-meta"><span>Question 2 / 5 · 10 s</span><span>{s.answered} / {PLAYERS} answered</span></div>
                    <Text className="nq-q">Which planet is known as the Red Planet?</Text>
                    <Timer secs={s.secs} running={s.running} open={!s.revealed} />
                    <div className="nq-options">
                      {OPTIONS.map((o, i) => (
                        <div key={o} className="nq-option" data-revealed={s.revealed || undefined} data-correct={i === 0 || undefined}>
                          <span className="nq-bar" style={{ width: s.revealed ? `${(COUNTS[i]! / COUNTS[0]!) * 100}%` : 0 }} />
                          <span className="nq-letter" data-opt={LETTERS[i]}>{LETTERS[i]}</span>
                          <Text className="nq-name">{o}</Text>
                          <span className="nq-end">
                            {i === 0 && <span className="nq-answer">{Check}<span>answer</span></span>}
                            <span className="nq-count">{i === 0 && Check}{COUNTS[i]}</span>
                          </span>
                        </div>
                      ))}
                    </div>
                  </section>
                </div>
              </Window>
            )}

            <div className="nq-phone" data-revealed={s.revealed || undefined}>
              <Phone width={compact ? 316 : 280} time="9:02" dark wallpaper="#0e0d0b">
                <div className="nq-play">
                  <header className="nq-me">
                    <span><Text className="nq-muted">Friday Night Quiz</Text><Text className="nq-player">Asha</Text></span>
                    <span><Count className="nq-score" value={s.revealed ? BEFORE + POINTS : BEFORE} /><span className="nq-muted">Rank #{s.revealed ? 1 : 3}</span></span>
                  </header>
                  {!compact && <Text className="nq-muted nq-number">Question 2 of 5</Text>}
                  <Text className="nq-q">Which planet is known as the Red Planet?</Text>
                  <Timer secs={s.secs} running={s.running} open={!s.revealed} />
                  <div className="nq-picks" data-locked={s.locked || undefined}>
                    {OPTIONS.map((o, i) => (
                      <div key={o} className="nq-pick" data-opt={LETTERS[i]} data-chosen={(s.locked && i === 0) || undefined} data-target={i === 0 ? 'mars' : undefined}>
                        <span className="nq-letter">{LETTERS[i]}</span>
                        <Text className="nq-name">{o}</Text>
                        <span className="nq-tally" data-on={s.revealed || undefined}>{i === 0 && Check}<span>{COUNTS[i]}</span></span>
                      </div>
                    ))}
                  </div>
                  <div className="nq-after">
                    <span className="nq-wait" data-on={(s.locked && !s.revealed) || undefined}>Answer locked in. Waiting for the buzzer…</span>
                    <div className="nq-result" data-on={s.revealed || undefined}>
                      <b>Correct!</b>
                      <span>+{POINTS} points</span>
                    </div>
                  </div>
                </div>
              </Phone>
            </div>
          </>
        );
      }}
    </Demo>
  );
}
