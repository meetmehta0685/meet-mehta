import { Check, Stage, Swap, Window, type Act } from '@/stageshow';
import { size, useScript, type Phase, type SceneProps } from './scene';

/* work: one model marks the essay on all four criteria. fail: that model hits its limit halfway through an essay. The next model finishes the marking. */
type S = { marked: number; model: 'one' | 'limit' | 'two' | 'done' | 'all' };
const work = async (a: Act<S>) => {
  await a.wait(500);
  for (const marked of [2, 3, 4]) { a.put({ marked }); await a.wait(550); }
  a.put({ model: 'all' });
};
const fail = async (a: Act<S>, phase: (p: Phase) => void) => {
  await a.wait(500);
  a.put({ marked: 2 });
  await a.wait(600);
  a.put({ model: 'limit' }); phase('broken');
  await a.wait(1500);
  a.put({ model: 'two' }); phase('recovered');
  await a.wait(700);
  a.put({ marked: 3 });
  await a.wait(500);
  a.put({ marked: 4 });
  await a.wait(300);
  a.put({ model: 'done' });
};

const jobs = { work: [work, { marked: 4, model: 'all' }], fail: [fail, { marked: 4, model: 'done' }] } as const;

const criteria = [['Task response', '6.5'], ['Coherence and cohesion', '6.0'], ['Vocabulary', '7.0'], ['Grammar', '6.5']] as const;
const status = { one: 'Model 1 is marking', limit: 'Model 1 is at its limit', two: 'Model 2 is marking', done: 'Marked by models 1 and 2', all: 'Marked on four criteria' };

export function IeltsPrep(p: SceneProps) {
  return (
    <Stage<S> {...size} {...useScript<S>(jobs, p)} initial={{ marked: 1, model: 'one' }} accent="#3355ff" className="sc ielts">
      {(s) => (
        <Window url="ieltsprep-ai.vercel.app" className="sc-win">
          <div className="sc-page">
            <div className="sc-head">
              <div><div className="sc-title">Writing Task 2</div><div className="ielts-status" data-tone={s.model}><Swap id={s.model}>{status[s.model]}</Swap></div></div>
              <div className="ielts-band" data-on={s.model === 'done' || s.model === 'all' || undefined}><span>Estimated band</span><b>6.5</b></div>
            </div>
            <div className="ielts-list">
              {criteria.map(([name, band], i) => (
                <div key={name} className="ielts-row">
                  <Check on={i < s.marked} pending={i === s.marked && s.model !== 'limit'} size={18} />
                  <span>{name}</span><b data-on={i < s.marked || undefined}>{band}</b>
                </div>
              ))}
            </div>
          </div>
        </Window>
      )}
    </Stage>
  );
}
