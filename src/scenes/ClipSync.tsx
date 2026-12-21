import { Bar, Collapse, Stage, Window, type Act } from '@/stageshow';
import { size, useScript, type Phase, type SceneProps } from './scene';

/* The daemon on one laptop, the clipboard on the other. work: a clip goes straight across. fail: the direct link drops, so
   it goes through the relay. */
type S = { step: number; direct?: boolean };
const work = async (a: Act<S>) => {
  await a.wait(400);
  a.put({ step: 1, direct: true });
  await a.wait(1000);
  a.put({ step: 4 });
};
const fail = async (a: Act<S>, phase: (p: Phase) => void) => {
  await a.wait(300);
  a.put({ step: 1 });
  await a.wait(700);
  a.put({ step: 2 }); phase('broken');
  await a.wait(1300);
  a.put({ step: 3 }); phase('recovered');
  await a.wait(900);
  a.put({ step: 4 });
};

const jobs = { work: [work, { step: 4, direct: true }], fail: [fail, { step: 4 }] } as const;

const lines = [
  ['dim', 'copied 1 text clip'],
  ['err', 'direct link lost'],
  ['', 'using relay, encrypted'],
  ['ok', 'delivered to laptop 2'],
] as const;

export function ClipSync(p: SceneProps) {
  return (
    <Stage<S> {...size} {...useScript<S>(jobs, p)} initial={{ step: 0 }} className="sc clip">
      {(s) => (
        <>
          <Window chrome="terminal" title="laptop 1" className="clip-term">
            <div className="clip-lines">
              <div className="clip-line"><span className="dim">$</span> clipsync</div>
              <div className="clip-line ok">direct link to laptop 2</div>
              {lines.map(([tone, text], i) => <Collapse key={text} open={s.step > i && !(s.direct && (i === 1 || i === 2))}><div className={`clip-line ${tone}`}>{text}</div></Collapse>)}
            </div>
          </Window>
          <Window title="Laptop 2" className="clip-board">
            <div className="clip-list">
              <Collapse open={s.step === 4} reveal="drop"><div className="clip-item"><b>Standup moved to 10:30</b><span>Just now</span></div></Collapse>
              <div className="clip-item"><Bar w={120} h={7} tone={3} /><Bar w={52} h={6} tone={2} /></div>
              <div className="clip-item"><Bar w={92} h={7} tone={3} /><Bar w={60} h={6} tone={2} /></div>
              <div className="clip-item"><Bar w={134} h={7} tone={3} /><Bar w={48} h={6} tone={2} /></div>
            </div>
          </Window>
        </>
      )}
    </Stage>
  );
}
