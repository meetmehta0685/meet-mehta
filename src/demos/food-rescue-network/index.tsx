import type { CSSProperties } from 'react';
import { Button, Popover, Swap, Window, type Act, type Point } from '@/stageshow';
import { Demo } from '../Demo';
import { Icon, KolamMark, Marker } from './icons';
import './food-rescue-network.css';

type S = {
  page: 'inbox' | 'console';
  pending: boolean;
  /* the accepted food: still a row in the inbox, lifted off it, or set down on the console */
  record: 'row' | 'lifted' | 'set';
  volunteer: 'offered' | 'coming';
  near: boolean;
  popup: boolean;
};

const initial: S = { page: 'inbox', pending: false, record: 'row', volunteer: 'offered', near: false, popup: false };
const poster: S = { page: 'console', pending: false, record: 'set', volunteer: 'coming', near: true, popup: true };

async function script(a: Act<S>) {
  await a.wait(450);
  await a.move({ at: 'accept', x: 0.9, y: 0.68 }, { duration: 800 });
  await a.wait(250);
  await a.click();
  await a.set({ pending: true });
  await a.wait(750);
  a.mark('accepted');
  await a.set({ record: 'lifted' });
  await a.wait(550);
  await a.set({ record: 'set', page: 'console' });
  await a.wait(500);
  await a.move('rest', { duration: 800 });
  await a.wait(1000);
  a.mark('volunteer');
  await a.set({ volunteer: 'coming', pending: false });
  await a.wait(1000);
  await a.set({ near: true });
  await a.wait(1500);
  if (a.layout === 'wide') {
    await a.move({ at: 'courier', x: 0.62, y: 0.6 }, { duration: 700 });
    await a.wait(150);
    await a.click();
    a.mark('popup');
    await a.set({ popup: true });
  }
  await a.wait(1600);
}

const OFFERS = [
  { id: 'accept', thumb: 'a', tag: 'Urgent · 1.8 km', urgent: true, by: '08:30 pm', food: 'Paneer, rice and dal', amount: '5 thermal containers · 60 meals', address: 'Kalina, Santacruz East, Mumbai', donor: 'Lotus Banquets' },
  { id: 'accept-2', thumb: 'b', tag: 'High priority · 2.6 km', urgent: false, by: '09:00 pm', food: 'Vegetable biryani', amount: '8 trays · 45 meals', address: 'Sion West, Mumbai', donor: 'Station Canteen' },
];

function Inbox({ s, compact }: { s: S; compact: boolean }) {
  return (
    <section className="fd-page" data-show={s.page === 'inbox' || undefined}>
      {!compact && <div className="fd-h1">Rescue inbox</div>}
      <div className="fd-offers">
        {OFFERS.map((o, i) => {
          const busy = i === 0 && s.pending;
          return (
            <div className="fd-offer" key={o.id} data-taken={(i === 0 && s.record !== 'row') || undefined}>
              {!compact && <img className="fd-thumb" src={`/demos/food-rescue-network/thumb-${o.thumb}.webp`} width={52} height={52} alt="" />}
              <div className="fd-offer__main">
                <div className="fd-line"><span className="fd-badge" data-tone={o.urgent ? 'urgent' : 'plain'}><Icon name="clock" size={12} />{o.tag}</span><span className={o.urgent ? 'fd-strong' : 'fd-muted'}>Pickup by {o.by}</span></div>
                <div className="fd-food">{o.food}</div>
                <div className="fd-muted">{o.amount}</div>
                <div className="fd-meta"><Icon name="pin" />{o.address}</div>
                <div className="fd-meta"><Icon name="user" />Donor: <b>{o.donor}</b></div>
              </div>
              <div className="fd-actions" data-busy={busy || undefined}>
                <Button variant="primary" className="fd-accept" data-target={o.id} icon={<Icon name={busy ? 'spinner' : 'check'} />}>Accept rescue</Button>
                <Button variant="ghost" icon={<Icon name="x" />}>Decline</Button>
              </div>
            </div>
          );
        })}
      </div>
    </section>
  );
}

/* Pixels on map.webp, which is 12.8 metres to the pixel: the real places, 1.8 km apart, with the volunteer 2.0 km out. */
const DONOR: Point = { x: 270, y: 170 };
const NGO: Point = { x: 401.5, y: 222.2 };
const FAR: Point = { x: 114, y: 162.4 };
const NEAR: Point = { x: 178, y: 165.5 };
/* How much of the volunteer's line is left at NEAR. */
const LEFT = (NEAR.x - DONOR.x) / (FAR.x - DONOR.x);

function RescueMap({ s, compact }: { s: S; compact: boolean }) {
  const coming = s.volunteer === 'coming';
  /* Zoomed out a little when compact, so both pins fit whole in the shallow map. */
  const { w, h, drop, zoom } = compact ? { w: 300, h: 84, drop: 15, zoom: 0.86 } : { w: 240, h: 158, drop: 8, zoom: 1 };
  const center = coming ? NEAR : { x: compact ? 306 : 334, y: (DONOR.y + NGO.y) / 2 };
  const place = (p: Point): CSSProperties => ({ transform: `translate(${w / 2 + (p.x - center.x) * zoom}px, ${h / 2 + drop + (p.y - center.y) * zoom}px)` });
  const courier = s.near ? NEAR : FAR;
  return (
    <div className="fd-map" style={{ width: w, height: h }}>
      <div className="fd-map__pan" style={place({ x: 0, y: 0 })}>
        <div className="fd-map__world" style={{ transform: `scale(${zoom})` }}>
          <img src="/demos/food-rescue-network/map.webp" width={484} height={370} alt="" />
          <svg viewBox="0 0 484 370" width={484} height={370}>
            <path d={`M${NGO.x} ${NGO.y}L${DONOR.x} ${DONOR.y}`} />
            <path className="fd-map__trip" data-show={coming || undefined} pathLength={1} strokeDasharray="1 2" strokeDashoffset={s.near ? 1 - LEFT : 0} d={`M${DONOR.x} ${DONOR.y}L${FAR.x} ${FAR.y}`} />
          </svg>
        </div>
        <span className="fd-pin" style={{ left: DONOR.x * zoom, top: DONOR.y * zoom }}><Marker /></span>
        <span className="fd-pin" style={{ left: NGO.x * zoom, top: NGO.y * zoom }}><Marker /></span>
        <span className="fd-courier" data-show={coming || undefined} style={{ transform: `translate(${courier.x * zoom}px, ${courier.y * zoom}px)` }}><span className="fd-pin" data-target="courier"><Marker /></span></span>
      </div>
      {!compact && (
          <Popover show={s.popup} origin="bottom" className="fd-popup" style={{ left: w / 2, top: h / 2 - 28 }}>Volunteer: Asha Rao<span className="fd-popup__x">×</span></Popover>
      )}
      <span className="fd-credit">© OpenStreetMap contributors</span>
    </div>
  );
}

/* components/kolam/kolam-route.tsx: seven stages, a loop between each two. */
const GAP = 22, STEP = 100, STAGES = 7, NOW = 3;
const arch = (i: number) => {
  const dir = i % 2 ? 1 : -1, x = i * STEP, mid = x + STEP / 2, cy = dir * GAP, r = GAP * 0.95, o = r * Math.SQRT1_2, y = cy - dir * o;
  return `C${x + 30} 0 ${mid - o + r * 0.6} ${y - dir * r * 0.6} ${mid - o} ${y}A${r} ${r} 0 1 ${dir < 0 ? 1 : 0} ${mid + o} ${y}C${mid + o - r * 0.6} ${y - dir * r * 0.6} ${x + 70} 0 ${x + STEP} 0`;
};
const route = (from: number, to: number) => `M${from * STEP} 0` + Array.from({ length: to - from }, (_, i) => arch(from + i)).join('');
const LATTICE = Array.from({ length: 15 }, (_, i) => [-2.6, -1, 1, 2.6].map((ring) => [(i - 1) * 50, ring * GAP])).flat();

function Timeline({ on }: { on: boolean }) {
  return (
    <div className="fd-timeline">
      <div className="fd-between"><span className="fd-strong">Now: Accepted</span><span className="fd-badge" data-tone="outline">4 of 7</span></div>
      <svg className="fd-kolam" viewBox="-50 -70 700 140" data-on={on || undefined}>
        <g opacity=".25">{LATTICE.map(([x, y]) => <circle key={`${x}:${y}`} cx={x} cy={y} r="2.6" />)}</g>
        <path className="fd-kolam__ahead" d={route(NOW, STAGES - 1)} />
        <path d={route(0, NOW - 1)} />
        <path className="fd-kolam__last" pathLength={1} d={route(NOW - 1, NOW)} />
        {[0, 1, 2].map((i) => <circle key={i} cx={i * STEP} r="9.5" />)}
        <g className="fd-kolam__now"><circle cx={NOW * STEP} r="15" /><circle cx={NOW * STEP} r="7" /></g>
        {[4, 5, 6].map((i) => <circle key={i} className="fd-kolam__next" cx={i * STEP} r="7.5" />)}
      </svg>
    </div>
  );
}

function Volunteer({ s, compact }: { s: S; compact: boolean }) {
  const coming = s.volunteer === 'coming';
  return (
    <div className="fd-volunteer">
      <Swap id={s.volunteer} className="fd-who">
        <span className="fd-who__in"><Icon name={coming ? 'userCheck' : 'clock'} size={16} /><span><span className="fd-strong">{coming ? 'Asha Rao' : 'Waiting for volunteer acceptance'}</span>{!compact && <span className="fd-muted">2.0 km from pickup</span>}</span></span>
      </Swap>
      {(!compact || coming) && <Swap id={s.volunteer} className="fd-badge" data-tone={coming ? 'plain' : 'outline'}>{coming ? 'En Route To Pickup' : 'Offered'}</Swap>}
    </div>
  );
}

function Console({ s, compact }: { s: S; compact: boolean }) {
  const on = s.page === 'console';
  const map = <RescueMap s={s} compact={compact} />;
  if (compact) return <section className="fd-page" data-show={on || undefined}>{map}<Volunteer s={s} compact /></section>;
  return (
    <section className="fd-page" data-show={on || undefined}>
      <div className="fd-h1">Delivery console</div>
      <div className="fd-grid">
        <div className="fd-card"><div className="fd-title">Live delivery radar</div>{map}</div>
        <div className="fd-side">
          <div className="fd-card"><div className="fd-between"><span className="fd-title">Logistics action</span></div><div className="fd-meta"><Icon name="pin" />{OFFERS[0]!.address}</div><Volunteer s={s} compact={false} /></div>
          <div className="fd-card"><div className="fd-title">Rescue audit timeline</div><Timeline on={on} /></div>
        </div>
      </div>
    </section>
  );
}

/* The food's row in Active deliveries (app/ngo/deliveries/page.tsx), which is where an accepted offer goes. */
function Delivery({ s }: { s: S }) {
  const o = OFFERS[0]!;
  return (
    <div className="fd-delivery" data-at={s.record}>
      <div className="fd-between"><span className="fd-food">{o.food}</span><span className="fd-badge" data-tone="outline">Accepted</span></div>
      <div className="fd-meta"><Icon name="user" /><span>{o.donor}</span><Icon name="package" /><span>5 thermal containers</span></div>
    </div>
  );
}

function App({ s, compact }: { s: S; compact: boolean }) {
  return (
    <div className="fd-app">
      <div className="fd-nav">
        <KolamMark /><span className="fd-name">Food Rescue Network</span>
        {!compact && <span className="fd-links"><span data-on={s.page === 'inbox' || undefined}>Rescue inbox</span><span data-on={s.page === 'console' || undefined}>Logistics</span></span>}
        <Icon name="bell" size={16} />
      </div>
      <div className="fd-pages"><Inbox s={s} compact={compact} /><Console s={s} compact={compact} /></div>
    </div>
  );
}

const cursor = { at: { wide: { x: 400, y: 300 }, compact: { x: 262, y: 176 } } };

export default function FoodRescueDemo() {
  return (
    <Demo slug="food-rescue-network" initial={initial} poster={poster} script={script} cursor={cursor}>
      {(s, _rect, layout) => (
        <>
          {layout === 'compact'
            ? <div className="fd-phone"><App s={s} compact /></div>
            : <Window url="food-ngo-beta.vercel.app" className="fd-window"><App s={s} compact={false} /></Window>}
          <Delivery s={s} />
          <span className="fd-rest" data-target="rest" />
        </>
      )}
    </Demo>
  );
}
