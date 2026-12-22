import type { ReactNode } from 'react';
import { Collapse, Phone, Window, type Act, type Layout } from '@/stageshow';
import { Demo } from '../Demo';
import { SettingsIcon } from './icons';
import './clipsync.css';

const CLIP = 'Meeting moved to 4:30 pm';

type State = { selected: number; arrived: boolean; touch: boolean; stamped: boolean };

const initial: State = { selected: 0, arrived: false, touch: false, stamped: false };
const poster: State = { selected: CLIP.length, arrived: true, touch: false, stamped: true };

async function script(a: Act<State>) {
  await a.wait(300);
  const from = a.rect('clip-start');
  const to = a.rect('clip-end');
  await a.move({ x: from.x + 1, y: from.y + from.height / 2 }, { duration: 650 });
  await a.wait(150);

  a.mark('select');
  await a.drag({ x: to.x + 1, y: to.y + to.height / 2 }, (at) => a.put({ selected: a.caret('clip', at) }), { duration: 1000 });
  a.put({ selected: CLIP.length });
  await a.wait(450);

  a.mark('copy');
  await a.key('cmd+c');
  await a.wait(750);

  a.mark('arrive');
  await a.set({ arrived: true });
  await a.wait(1500);

  a.mark('tap');
  await a.set({ touch: true });
  await a.wait(260);
  await a.set({ touch: false, stamped: true });
  await a.wait(2600);
}

function Leaf({ no, from, age, link, touch, stamped, children }: { no: string; from: string; age: string; link?: boolean; touch?: boolean; stamped?: boolean; children: ReactNode }) {
  return (
    <div className="leaf" data-touch={touch || undefined}>
      <div className="leaf-body">
        <div className="leaf-meta">
          <span className="leaf-no">No. {no}</span>
          <span>{from}</span>
          <span className="leaf-age">{stamped ? null : age}</span>
        </div>
        <div className="leaf-text" data-link={link || undefined}>{children}</div>
      </div>
      {stamped && <span className="stamp" data-snap>COPIED</span>}
      {touch !== undefined && <span className="finger" />}
    </div>
  );
}

function Note({ selected, layout }: { selected: number; layout: Layout }) {
  return (
    <div className="doc">
      <div className="doc-head">Thursday, Room 12</div>
      <div>
        <span data-target="clip" data-cursor="ibeam">
          <span data-target="clip-start" className="edge" />
          <span className="selected">{CLIP.slice(0, selected)}</span>
          {CLIP.slice(selected)}
          <span data-target="clip-end" className="edge" />
        </span>
      </div>
      {layout === 'compact' ? (
        <>
          <div className="doc-head">Agenda</div>
          <div>Testing</div>
          <div>Dates</div>
          <div>Budget</div>
          <div className="doc-head">Bring</div>
          <div>Adapter</div>
        </>
      ) : (
        <>
          <div className="doc-head">Agenda</div>
          <div>Checkout screens</div>
          <div>Empty states</div>
          <div>Dates for testing</div>
          <div className="doc-head">Bring</div>
          <div>Projector adapter</div>
          <div>Printed wireframes</div>
          <div className="doc-head">After</div>
          <div>Share notes by Friday</div>
          <div>Book the next review</div>
        </>
      )}
    </div>
  );
}

export default function ClipSyncDemo() {
  return (
    <Demo<State>
      slug="clipsync"
      initial={initial}
      poster={poster}
      script={script}
      greys="cool"
      keys="bottom-left"
      cursor={{ at: { wide: { x: 236, y: 226 }, compact: { x: 236, y: 82 } }, idle: 1200 }}
    >
      {(s, _rect, layout) => (
        <>
          <Window title="Design review" className="mac">
            <Note selected={s.selected} layout={layout} />
          </Window>
          <Phone className="phone" width={layout === 'compact' ? 244 : 320} time="2:18" wallpaper="#f2f4f5">
            <div className="book">
              <div className="masthead">
                <span className="wordmark">ClipSync</span>
                <span className="status"><i />Connected{layout === 'wide' && <span>· 2 other devices</span>}</span>
                <SettingsIcon />
              </div>
              <Collapse open={s.arrived} reveal="drop" className="fresh">
                <Leaf no="0042" from="MacBook-Pro" age="just now" touch={s.touch} stamped={s.stamped}>{CLIP}</Leaf>
              </Collapse>
              <Leaf no="0041" from="This phone" age="6 min">Bring the projector adapter</Leaf>
              <Leaf no="0040" from="Mac-mini" age="24 min" link>https://example.com/agenda</Leaf>
              <Leaf no="0039" from="MacBook-Pro" age="1 h">Print four copies of the wireframes</Leaf>
              <Leaf no="0038" from="Mac-mini" age="2 h">Room 12, second floor</Leaf>
              <Leaf no="0037" from="This phone" age="3 h">Order lunch for six</Leaf>
            </div>
          </Phone>
        </>
      )}
    </Demo>
  );
}
