import { Count, Stage, Window, type Act } from '@/stageshow';
import { size, useScript, type Phase, type SceneProps } from './scene';

/* Traffic is turned up and a calmer road wins. Lower is better. work: both routes are compared at once. fail: it stops
   on the fastest road scoring badly first. */
type S = { traffic: number; slow: boolean; jam: boolean; found: boolean };
const turnUp = async (a: Act<S>) => {
  await a.wait(150);
  await a.move('knob', { duration: 550 });
  const from = a.center('knob');
  const rail = a.rect('rail');
  const end = { x: rail.x + rail.width, y: from.y };
  const span = rail.width;
  await a.drag(end, (at) => a.put({ traffic: Math.round(Math.min(100, Math.max(20, ((at.x - rail.x) / span) * 100))) }), { duration: 900, path: (t, f, to) => ({ x: f.x + (to.x - f.x) * t, y: f.y }) });
};
const work = async (a: Act<S>) => {
  await turnUp(a);
  a.put({ traffic: 100, slow: true, found: true });
};
const fail = async (a: Act<S>, phase: (p: Phase) => void) => {
  await turnUp(a);
  a.put({ traffic: 100, slow: true, jam: true }); phase('broken');
  await a.wait(1400);
  a.put({ found: true }); phase('recovered');
};

const end = { traffic: 100, slow: true, found: true };
const jobs = { work: [work, { ...end, jam: false }], fail: [fail, { ...end, jam: true }] } as const;

const FAST = 'M300 62 C286 104 262 116 268 150 S306 196 300 258';
const CALM = 'M300 62 C350 66 392 78 398 122 S420 206 372 232 S318 246 300 258';

export function ResQRoute(p: SceneProps) {
  return (
    <Stage<S> {...size} {...useScript<S>(jobs, p)} initial={{ traffic: 20, slow: false, jam: false, found: false }} accent="#f0593e" cursor={{ at: { wide: { x: 250, y: 300 }, compact: { x: 170, y: 270 } } }} className="sc resq">
      {(s, _rect, layout) => (
        <Window url="resqroute-flame.vercel.app" className="sc-win">
          <div className="resq-map">
            <svg width="444" height="310" viewBox={layout === 'compact' ? '104 30 336 336' : '0 18 444 310'} style={layout === 'compact' ? { width: 310 } : undefined}>
              <rect width="444" height="400" fill="#e9edf1" />
              <path d="M210-10C196 60 236 110 214 180S190 260 206 320" fill="none" stroke="#bcdcf0" strokeWidth="26" />
              <path d="M0 84H444M0 160 444 128M0 262 444 224M268-10 254 320M340-10 352 320M412-10 404 320M160-10 166 320M88-10 96 320" fill="none" stroke="#fff" strokeWidth="9" />
              <path d="M0 40H444M0 206 444 180M0 300 444 286M300-10 306 320M376-10 380 320M126-10V320" fill="none" stroke="#fff" strokeWidth="4" />
              <path d={FAST} className="resq-fast" data-jam={s.jam || undefined} fill="none" strokeLinecap="round" />
              <path d={CALM} className="resq-calm" data-on={s.found || undefined} pathLength="1" fill="none" strokeLinecap="round" />
              <circle cx="300" cy="62" r="8" fill="#17335c" stroke="#fff" strokeWidth="3" /><circle cx="300" cy="258" r="8" fill="#f0593e" stroke="#fff" strokeWidth="3" />
            </svg>
            <div className="resq-panel">
              <div className="resq-line"><span>Traffic</span><b className="sc-num">{s.traffic}%</b></div>
              <div className="resq-rail" data-target="rail"><i style={{ width: `${s.traffic}%` }} /><b data-target="knob" data-cursor="open" style={{ left: `${s.traffic}%` }} /></div>
              <div className="resq-cost">Route cost</div>
              <div className="resq-route" data-pick={!s.found || undefined}><i className="dash" /><span>Fastest</span><b><Count value={s.slow ? 16 : 9} /></b></div>
              <div className="resq-route" data-pick={s.found || undefined}><i /><span>Emergency</span><b>11</b></div>
            </div>
          </div>
        </Window>
      )}
    </Stage>
  );
}
