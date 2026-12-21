import { Avatar, Badge, Bar, Row, Stage, Swap, Window, type Act } from '@/stageshow';
import { size, useScript, type Phase, type SceneProps } from './scene';

/* work: the nearest volunteer accepts in time. fail: the offer runs out, and the next one is asked. The donation's own status never changes. */
type S = { left: number; expired: boolean; taken?: boolean; next: 'waiting' | 'asked' | 'accepted' };
const initial: S = { left: 20, expired: false, next: 'waiting' };

async function work(a: Act<S>) {
  await a.wait(250);
  for (const left of [15, 10]) { a.put({ left }); await a.wait(420); }
  a.put({ taken: true });
}
async function fail(a: Act<S>, phase: (p: Phase) => void) {
  await a.wait(250);
  for (const left of [15, 10, 5, 0]) { a.put({ left }); await a.wait(280); }
  a.put({ expired: true }); phase('broken');
  await a.wait(1300);
  a.put({ next: 'asked' }); phase('recovered');
  await a.wait(1100);
  a.put({ next: 'accepted' });
}

const jobs = { work: [work, { ...initial, taken: true }], fail: [fail, { left: 0, expired: true, next: 'accepted' }] } as const;

export function FoodRescue(p: SceneProps) {
  return (
    <Stage<S> {...size} {...useScript<S>(jobs, p)} initial={initial} accent="#c3262c" className="sc food">
      {(s) => (
        <Window url="food-ngo-beta.vercel.app" className="sc-win">
          <div className="sc-page">
            <div className="sc-head">
              <div><div className="sc-title">Lunch for 40 people</div><div className="sc-sub">Collect before 3:00 PM</div></div>
              <Badge tone="success" dot>Active</Badge>
            </div>
            <div className="sc-label">Volunteers nearby</div>
            <Row className="food-row" data-off={s.expired || undefined} lead={<Avatar name="Asha" size={32} />} title="Asha" subtitle="1.2 km away">
              <Badge tone={s.taken ? 'success' : s.expired ? 'danger' : 'warning'}><Swap id={s.taken ? 't' : s.expired ? 'x' : 'o'}>{s.taken ? 'Accepted' : s.expired ? 'Offer expired' : <>Offer sent, <span className="sc-num">0:{String(s.left).padStart(2, '0')}</span></>}</Swap></Badge>
            </Row>
            <Row className="food-row" data-on={s.next !== 'waiting' || undefined} lead={<Avatar name="Rahul" size={32} />} title="Rahul" subtitle="1.8 km away">
              <Badge tone={s.next === 'accepted' ? 'success' : s.next === 'asked' ? 'warning' : 'neutral'}><Swap id={s.next}>{{ waiting: 'Next in line', asked: 'Offer sent', accepted: 'Accepted' }[s.next]}</Swap></Badge>
            </Row>
            <Row className="food-row" lead={<Avatar plain size={32} />} title={<Bar w={64} h={7} tone={3} />} subtitle={<Bar w={88} h={6} tone={2} />} />
          </div>
        </Window>
      )}
    </Stage>
  );
}
