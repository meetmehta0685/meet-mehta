import { Stage, States, Window, type Act } from '@/stageshow';
import { size, useScript, type Phase, type SceneProps } from './scene';

/* work: a patient books a free time. fail: two patients want 10:15. The database lets one in, and the other picks 10:30. */
type S = { taken: boolean; booked: boolean };
const work = async (a: Act<S>) => {
  await a.wait(250);
  await a.click({ at: '10:30', x: 0.78, y: 0.74 });
  await a.wait(180);
  a.put({ booked: true });
  await a.move({ at: '10:30', x: 0.9, y: 2.5 });
};
const fail = async (a: Act<S>, phase: (p: Phase) => void) => {
  await a.wait(150);
  await a.click({ at: '10:15', x: 0.78, y: 0.74 });
  await a.wait(180);
  a.put({ taken: true }); phase('broken');
  await a.wait(1400);
  await a.click({ at: '10:30', x: 0.78, y: 0.74 });
  await a.wait(180);
  a.put({ booked: true }); phase('recovered');
  await a.move({ at: '10:30', x: 0.9, y: 2.5 });
};

const jobs = { work: [work, { taken: false, booked: true }], fail: [fail, { taken: true, booked: true }] } as const;

const slots = ['10:00', '10:15', '10:30', '10:45', '11:00', '11:15'];

export function AurumQms(p: SceneProps) {
  return (
    <Stage<S> {...size} {...useScript<S>(jobs, p)} initial={{ taken: false, booked: false }} theme="dark" accent="#6ea0ff" cursor={{ at: { wide: { x: 440, y: 300 }, compact: { x: 290, y: 270 } } }} className="sc aurum">
      {(s) => {
        const say = s.booked ? 'ok' : s.taken ? 'no' : 'hint';
        return (
          <Window url="aurum-qms.vercel.app" className="sc-win">
            <div className="sc-page">
              <div className="sc-title">Book an appointment</div>
              <div className="aurum-say" data-tone={say}><States value={say} align="start" states={{ hint: 'Cardiology, tomorrow morning', no: '10:15 was just taken. Pick another time.', ok: 'You’re booked for 10:30.' }} /></div>
              <div className="aurum-slots">
                {slots.map((t) => {
                  const off = t === '10:00' || t === '11:00' || (t === '10:15' && s.taken), on = t === '10:30' && s.booked;
                  return <span key={t} className="aurum-slot" data-target={t} data-cursor="pointer" data-off={off || undefined} data-on={on || undefined}>{t}</span>;
                })}
              </div>
            </div>
          </Window>
        );
      }}
    </Stage>
  );
}
