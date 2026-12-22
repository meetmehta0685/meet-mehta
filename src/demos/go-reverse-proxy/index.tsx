import type { CSSProperties, ReactNode } from 'react';
import { Caret, Prompt, Window, type Script } from '@/stageshow';
import { Demo } from '../Demo';
import './go-reverse-proxy.css';

const CURL = 'curl -i localhost:4704/hello';
const PROXY = './proxy -listen localhost:4704 | jq';

type State = { typed: string; sent: boolean; served: boolean; answered: boolean; logged: boolean; marked: number };

const initial: State = { typed: '', sent: false, served: false, answered: false, logged: false, marked: 0 };
const poster: State = { typed: CURL, sent: true, served: true, answered: true, logged: true, marked: 3 };

const script: Script<State> = async (a) => {
  await a.wait(450);
  await a.type('typed', CURL, { interval: 48 });
  await a.wait(320);
  await a.set({ sent: true });
  await a.wait(380);
  await a.set({ served: true });
  await a.wait(900);
  await a.set({ answered: true });
  await a.wait(700);
  await a.set({ logged: true });
  await a.wait(1300);
  for (const marked of [1, 2, 3]) {
    await a.set({ marked });
    await a.wait(260);
  }
  await a.wait(2200);
};

/* Lines of output are always in the page and only shown when printed, so nothing moves around them. */
function Out({ on, at = 0, children }: { on: boolean; at?: number; children?: ReactNode }) {
  return <div className="rp-line" data-on={on || undefined} style={{ '--at': at } as CSSProperties}>{children}</div>;
}

const Id = ({ on }: { on: boolean }) => <span className="rp-id" data-on={on || undefined}>req-1</span>;

const Head = ({ name, children }: { name: string; children: ReactNode }) => (
  <><span className="rp-key">{name}:</span> {children}</>
);

type Entry = [name: string, value: ReactNode][];

const listening: Entry = [
  ['time', '"2026-12-22T22:36:10.795947+05:30"'],
  ['level', '"INFO"'],
  ['msg', '"proxy listening"'],
  ['address', '"localhost:4704"'],
  ['backend', '"http://localhost:9000"'],
];

const completed = (marked: boolean): Entry => [
  ['time', '"2026-12-22T22:36:11.918705+05:30"'],
  ['level', '"INFO"'],
  ['msg', '"request completed"'],
  ['request_id', <>&quot;<Id on={marked} />&quot;</>],
  ['method', '"GET"'],
  ['path', '"/hello"'],
  ['status', '200'],
  ['duration_ms', '1'],
];

function Json({ entry, on }: { entry: Entry; on: boolean }) {
  return (
    <>
      <Out on={on}><span className="rp-key">{'{'}</span></Out>
      {entry.map(([name, value], i) => (
        <Out key={name} on={on} at={i + 1}>
          {'  '}<span className="rp-key">&quot;{name}&quot;:</span> {value}{i < entry.length - 1 && <span className="rp-key">,</span>}
        </Out>
      ))}
      <Out on={on} at={entry.length + 1}><span className="rp-key">{'}'}</span></Out>
    </>
  );
}

export default function GoReverseProxy() {
  return (
    <Demo slug="go-reverse-proxy" initial={initial} poster={poster} script={script} theme="dark">
      {(s, _rect, layout) => (
        <div className="rp" data-layout={layout}>
          <Window chrome="terminal" title="client" lights="grey" className="rp-client">
            <Prompt>{s.typed}{!s.sent && <Caret still={s.typed !== '' && s.typed !== CURL} />}</Prompt>
            {s.sent && !s.answered && <div className="rp-wait"><Caret /></div>}
            <Out on={s.answered}><b>HTTP/1.1 200 OK</b></Out>
            <Out on={s.answered} at={1}><Head name="Content-Length">6</Head></Out>
            <Out on={s.answered} at={2}><Head name="Content-Type">text/plain</Head></Out>
            <Out on={s.answered} at={3}><Head name="Date">Tue, 22 Dec 2026 17:06:11 GMT</Head></Out>
            <Out on={s.answered} at={4}><Head name="X-Request-Id"><Id on={s.marked > 1} /></Head></Out>
            <Out on={s.answered} />
            <Out on={s.answered} at={5}>hello</Out>
            {layout === 'compact' && <Out on={s.answered} at={6}><Prompt /></Out>}
          </Window>

          {layout === 'wide' && (
            <Window chrome="terminal" title="server" lights="grey" className="rp-server">
              <Prompt>./backend</Prompt>
              <Out on={s.served}><b>GET /hello HTTP/1.1</b></Out>
              <Out on={s.served} at={1}><Head name="Host">localhost:4704</Head></Out>
              <Out on={s.served} at={2}><Head name="Accept">*/*</Head></Out>
              <Out on={s.served} at={3}><Head name="Accept-Encoding">gzip</Head></Out>
              <Out on={s.served} at={4}><Head name="User-Agent">curl/8.14.1</Head></Out>
              <Out on={s.served} at={5}><Head name="X-Forwarded-For">127.0.0.1</Head></Out>
              <Out on={s.served} at={6}><Head name="X-Request-Id"><Id on={s.marked > 0} /></Head></Out>
            </Window>
          )}

          <Window chrome="terminal" title={PROXY} lights="grey" className="rp-proxy">
            <div className="rp-scroll" data-logged={s.logged || undefined}>
              <Prompt>{PROXY}</Prompt>
              <Json entry={listening} on />
              <Json entry={completed(s.marked > 2)} on={s.logged} />
              <div className="rp-line" data-on><Caret still /></div>
            </div>
          </Window>
        </div>
      )}
    </Demo>
  );
}
