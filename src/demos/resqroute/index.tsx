import type { Script } from '@/stageshow';
import { Demo } from '../Demo';
import { Arrow, Logo, MapButtons, Pin } from './icons';
import { EMERGENCY, NORMAL } from './routes';
import './resqroute.css';

type State = { traffic: number; comparing: boolean; compared: boolean; normal: boolean; emergency: boolean };

const initial: State = { traffic: 65, comparing: false, compared: false, normal: false, emergency: false };
const poster: State = { traffic: 100, comparing: false, compared: true, normal: true, emergency: true };
const cursor = { at: { wide: { x: 330, y: 400 }, compact: { x: 250, y: 190 } } };
const THUMB = 16;

const script: Script<State> = async (a) => {
  await a.wait(250);
  await a.move('thumb', { duration: 650 });
  await a.wait(120);

  const rail = a.rect('rail');
  const from = a.center('thumb');
  const end = { x: rail.x + rail.width - THUMB / 2, y: from.y };
  await a.drag(end, (at) => {
    const value = (at.x - rail.x - THUMB / 2) / (rail.width - THUMB);
    // The real slider moves in steps of 5%.
    a.put({ traffic: Math.max(65, Math.min(100, Math.round(value * 20) * 5)) });
  }, { duration: 1100, cursor: 'preserve', path: (t, p, q) => ({ x: p.x + (q.x - p.x) * t, y: p.y }) });
  await a.wait(500);

  await a.click({ at: 'compare', x: 0.72, y: 0.62 });
  await a.set({ comparing: true });
  await a.wait(750);

  a.mark('result');
  await a.set({ compared: true });
  await Promise.all([
    a.move(a.layout === 'compact' ? { x: 150, y: 310 } : { x: 210, y: 530 }, { duration: 800 }),
    (async () => {
      await a.wait(450);
      await a.set({ normal: true });
      await a.wait(800);
      await a.set({ comparing: false, emergency: true });
    })(),
  ]);
  await a.wait(2600);
};

function Place({ label, value }: { label: string; value: string }) {
  return (
    <div className="rq-place">
      <div className="rq-label">{label}</div>
      <div className="rq-search"><div className="rq-input">{value}</div><div className="rq-find">Find</div></div>
    </div>
  );
}

function Slider({ label, value, low, high, live }: { label: string; value: number; low: string; high: string; live?: boolean }) {
  return (
    <div className="rq-slider">
      <div className="rq-line"><span className="rq-label">{label}</span><b>{value}%</b></div>
      <div className="rq-rail" data-target={live ? 'rail' : undefined} style={{ '--at': value / 100 } as React.CSSProperties}>
        <i className="rq-fill" />
        <i className="rq-thumb" data-target={live ? 'thumb' : undefined} data-cursor={live ? 'hand' : undefined} />
      </div>
      <div className="rq-ends"><span>{low}</span><span>{high}</span></div>
    </div>
  );
}

function Route({ kind, on, name, method, time, distance, cost }: { kind: string; on: boolean; name: string; method: string; time: string; distance: string; cost: string }) {
  return (
    <div className={`rq-route rq-route--${kind}`} data-on={on || undefined}>
      <div className="rq-name"><i /><div><b>{name}</b><span>{method}</span></div></div>
      <div className="rq-metrics">
        <div className="rq-minor"><span>Drive time</span><b>{time}</b></div>
        <div className="rq-minor"><span>Distance</span><b>{distance}</b></div>
        <div><span>Model cost</span><b>{cost}</b></div>
      </div>
    </div>
  );
}

function Map({ normal, emergency }: { normal: boolean; emergency: boolean }) {
  return (
    <div className="rq-map">
      <div className="rq-ground">
        <img src="/shots/ahmedabad-1424.webp" width={1424} height={1068} alt="" />
        <svg viewBox="0 0 400 300">
          <mask id="rq-drawn" maskUnits="userSpaceOnUse" x="0" y="0" width="400" height="300">
            <path className="rq-draw" data-on={normal || undefined} d={NORMAL} pathLength={1} stroke="#fff" strokeWidth="9" />
          </mask>
          <path className="rq-normal" d={NORMAL} mask="url(#rq-drawn)" />
          <path className="rq-emergency rq-draw" data-on={emergency || undefined} d={EMERGENCY} pathLength={1} />
        </svg>
        <Pin className="rq-pin--from" />
        <Pin className="rq-pin--to" />
      </div>
      <MapButtons />
      <div className="rq-credit">©&nbsp;OpenStreetMap contributors</div>
    </div>
  );
}

export default function ResQRoute() {
  return (
    <Demo slug="resqroute" initial={initial} poster={poster} script={script} cursor={cursor}>
      {(s, _rect, layout) => {
        const wide = layout === 'wide';
        return (
          <div className="rq-page" data-compared={s.compared || undefined}>
            {wide && (
              <div className="rq-top">
                <Logo />
                <div className="rq-brand"><b>ResQRoute</b><span>Emergency route intelligence</span></div>
                <div className="rq-status"><i className="rq-dot" />Route comparison<i className="rq-bar" />Real coordinates</div>
              </div>
            )}
            <div className="rq-work">
              <div className="rq-setup">
                {wide && <Place label="Starting point" value="Civil Hospital" />}
                {wide && <Place label="Incident location" value="Maninagar" />}
                <div className="rq-conditions">
                  <div className="rq-line"><span className="rq-caps">Operating conditions</span>{wide && <span className="rq-ready"><i className="rq-dot" />Ready</span>}</div>
                  <Slider live label="How heavy is traffic?" value={s.traffic} low="Clear" high="Heavy" />
                  <Slider label="How urgent is the emergency?" value={85} low="Routine" high="Critical" />
                </div>
                <div className="rq-compare" data-target="compare" data-cursor="hand" data-busy={s.comparing || undefined}>
                  <span className="rq-words"><span>Compare two routes</span><span>Comparing routes...</span></span>
                  <Arrow />
                </div>
              </div>
              <div className="rq-mapcol"><Map normal={s.normal} emergency={s.emergency} /></div>
              <div className="rq-results">
                <div className="rq-compared"><i className="rq-dot" />2 routes compared{wide && <span>OSRM</span>}</div>
                <div className="rq-facts">
                  <div><span>Traffic</span><b>{s.traffic}%</b></div>
                  <div><span>Emergency</span><b>85%</b></div>
                </div>
                <Route kind="normal" on={s.normal} name="Normal route" method="Dijkstra · shortest drive time" time="9 min" distance="7.6 km" cost="16 min" />
                <Route kind="emergency" on={s.emergency} name="Emergency route" method="Fuzzy + ACO · conditions-aware" time="9 min" distance="7.4 km" cost="10 min" />
              </div>
            </div>
          </div>
        );
      }}
    </Demo>
  );
}
