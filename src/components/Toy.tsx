import type { ReactNode } from 'react';

export type Phase = 'idle' | 'broken' | 'recovered';

/* Six small cartoons, one for each project, drawn in a 320 by 220 box. Each acts out what the real project does
   when something fails. toys.css moves the parts according to data-phase on the svg. */

const INK = '#16181d', PAPER = '#fff';

function Scooter({ body }: { body: string }) {
  return (
    <>
      <path d="M40 0 33-37" stroke={INK} strokeWidth="5" strokeLinecap="round" />
      <path className="toy__paint" fill={body} d="M-13-7Q-12-25 4-25H20Q23-9 31-9H37L34-27Q44-22 44-7H-13Z" />
      <path d="M12-27 14-46 31-37" fill="none" stroke={INK} strokeWidth="8" strokeLinecap="round" strokeLinejoin="round" />
      <circle cx="15" cy="-61" r="10" className="toy__paint" fill={body} /><path d="M16-62h9" stroke={INK} strokeWidth="5" strokeLinecap="round" />
      <g className="toy__wheel"><circle r="9" fill={INK} /><circle r="3" fill={PAPER} /></g>
      <g transform="translate(41 0)"><circle r="9" fill={INK} /><circle r="3" fill={PAPER} /></g>
    </>
  );
}

function Laptop({ x }: { x: number }) {
  return (
    <g transform={`translate(${x} 0)`}>
      <rect x="-42" y="104" width="84" height="56" rx="7" fill={INK} /><rect x="-35" y="111" width="70" height="42" rx="2" fill={PAPER} />
      <rect x="-52" y="160" width="104" height="9" rx="4.500" fill={INK} />
    </g>
  );
}

function Face({ r = 21, fill, mood = 'smile' }: { r?: number; fill: string; mood?: 'smile' | 'flat' }) {
  return (
    <>
      <circle r={r} fill={fill} /><circle cx="-7" cy="-4" r="2.800" fill={INK} /><circle cx="7" cy="-4" r="2.800" fill={INK} />
      <path d={mood === 'smile' ? 'M-7 6Q0 12 7 6' : 'M-6 8H6'} fill="none" stroke={INK} strokeWidth="3" strokeLinecap="round" />
    </>
  );
}

const cards = [[-34, -9], [0, 0], [34, 9]] as const;

const drawings: Record<string, ReactNode> = {
  'food-rescue-network': (
    <>
      <path d="M0 184H320" stroke={INK} strokeWidth="5" />
      <g transform="translate(256 184)"><path d="M-30 0V-52L0-80 30-52V0Z" fill={PAPER} stroke={INK} strokeWidth="5" strokeLinejoin="round" /><path className="food__door" d="M-11 0V-32H11V0Z" fill={INK} /></g>
      <g className="food__a" transform="translate(46 173)"><g><Scooter body="#fff" /></g></g>
      <g transform="translate(46 173)"><g className="food__b"><Scooter body="#e8452c" /></g></g>
      <g transform="translate(46 173)"><g className="food__box"><rect x="-24" y="-49" width="25" height="23" rx="4" fill="#e8452c" stroke={INK} strokeWidth="4" /><path d="M-24-38H1M-17-49Q-12-58-6-49" fill="none" stroke={INK} strokeWidth="4" /></g></g>
      <g transform="translate(146 72)"><g className="food__wait"><circle r="20" fill={PAPER} stroke={INK} strokeWidth="5" /><path className="food__hand" d="M0 0V-11" stroke={INK} strokeWidth="4" strokeLinecap="round" /><path d="M0 0H7" stroke={INK} strokeWidth="4" strokeLinecap="round" /></g></g>
    </>
  ),
  clipsync: (
    <>
      <path className="clip__up" d="M66 100V64Q66 44 86 44H134" pathLength="1" fill="none" stroke={INK} strokeWidth="5" strokeLinecap="round" />
      <path className="clip__down" d="M186 44H234Q254 44 254 64V100" pathLength="1" fill="none" stroke={INK} strokeWidth="5" strokeLinecap="round" />
      <path className="clip__left" d="M118 164H160" stroke={INK} strokeWidth="5" strokeLinecap="round" />
      <path className="clip__right" d="M160 164H202" stroke={INK} strokeWidth="5" strokeLinecap="round" />
      <Laptop x={66} /><Laptop x={254} />
      <g transform="translate(66 132)"><g className="clip__page"><rect x="-13" y="-16" width="26" height="32" rx="4" fill="#e8452c" /><path d="M-6-7H6M-6 0H6M-6 7H1" stroke={PAPER} strokeWidth="3" strokeLinecap="round" /></g></g>
      <g transform="translate(160 44)"><g className="clip__relay"><rect x="-28" y="-20" width="56" height="42" rx="10" fill={PAPER} stroke={INK} strokeWidth="5" /><path d="M-6 0V-5a6 6 0 0 1 12 0V0" fill="none" stroke={INK} strokeWidth="4" /><rect x="-10" y="-1" width="20" height="14" rx="3" fill={INK} /></g></g>
    </>
  ),
  preproom: (
    <>
      <g transform="translate(160 131)"><g className="prep__bot">
        <path d="M0-44V-60" stroke={INK} strokeWidth="5" /><circle className="prep__bulb" cy="-64" r="8" fill="#ffcf33" stroke={INK} strokeWidth="5" />
        <rect x="-58" y="-44" width="116" height="88" rx="20" fill={PAPER} stroke={INK} strokeWidth="5" />
        <g className="prep__on"><circle cx="-24" cy="-8" r="8" fill={INK} /><circle cx="24" cy="-8" r="8" fill={INK} /><path d="M-14 16Q0 27 14 16" fill="none" stroke={INK} strokeWidth="5" strokeLinecap="round" /></g>
        <path className="prep__off" d="M-31-15 -17-1M-17-15-31-1M17-15 31-1M31-15 17-1M-12 20H12" fill="none" stroke={INK} strokeWidth="5" strokeLinecap="round" />
      </g></g>
      {cards.map(([x, r], i) => (
        <g key={x} transform={`translate(${160 + x * 1.9} ${116 + Math.abs(r)}) rotate(${r})`}><g className="prep__card" style={{ transitionDelay: `${[90, 0, 150][i]}ms` }}>
          <rect x="-29" y="-42" width="58" height="84" rx="9" fill={i === 1 ? '#ffcf33' : PAPER} stroke={INK} strokeWidth="5" />
          <path d="M-9-10Q-9-20 0-20 10-20 10-10 10-3 0 0V6" fill="none" stroke={INK} strokeWidth="6" strokeLinecap="round" strokeLinejoin="round" /><circle cy="18" r="4" fill={INK} />
        </g></g>
      ))}
      <path d="M0 176H320V220H0Z" fill={INK} />
    </>
  ),
  resqroute: (
    <>
      {[14, 126, 238].map((x) => [-28, 58, 144].map((y) => <rect key={`${x}${y}`} x={x} y={y} width="84" height="58" rx="9" fill="#f0f4f8" />))}
      <path className="resq__direct" d="M20 130H282" stroke="#16181d" strokeWidth="5" strokeDasharray="2 11" strokeLinecap="round" />
      <path className="resq__detour" d="M20 130H112V44H224V130H282" pathLength="1" fill="none" stroke="#e8452c" strokeWidth="7" strokeLinejoin="round" strokeLinecap="round" />
      <g transform="translate(290 130)"><circle r="17" fill="#e8452c" /><path d="M0-8V8M-8 0H8" stroke={PAPER} strokeWidth="6" /></g>
      {['#ffcf33', '#4c8dff', '#ffcf33'].map((c, i) => <g key={i} transform={`translate(${146 + i * 34} 130)`}><g className="resq__car" style={{ animationDelay: `${i * 70}ms` }}><rect x="-14" y="-9" width="28" height="18" rx="5" fill={c} stroke={INK} strokeWidth="4" /><path d="M5-7V7" stroke={INK} strokeWidth="4" /></g></g>)}
      <g transform="translate(24 130)"><g className="resq__van"><rect x="-19" y="-12" width="38" height="24" rx="6" fill={PAPER} stroke={INK} strokeWidth="4" /><path d="M10-10V10" stroke={INK} strokeWidth="4" /><path d="M-5-5V5M-10 0H0" stroke="#e8452c" strokeWidth="4" /></g></g>
    </>
  ),
  'ieltsprep-ai': (
    <>
      <g transform="rotate(-4 150 110)">
        <rect x="84" y="22" width="136" height="176" rx="8" fill={PAPER} stroke={INK} strokeWidth="5" />
        {[58, 92, 126, 160].map((y, i) => <path key={y} d={`M104 ${y}H${i === 3 ? 160 : 200}`} stroke={INK} strokeWidth="5" strokeLinecap="round" />)}
        <path className="ielts__l1" d="M104 70H200" pathLength="1" stroke="#2458d3" strokeWidth="5" strokeLinecap="round" />
        <path className="ielts__l2a" d="M104 104H150" pathLength="1" stroke="#2458d3" strokeWidth="5" strokeLinecap="round" />
        <path className="ielts__l2b" d="M150 104H200" pathLength="1" stroke="#17794b" strokeWidth="5" strokeLinecap="round" />
        <path className="ielts__l3" d="M104 138H200" pathLength="1" stroke="#17794b" strokeWidth="5" strokeLinecap="round" />
        <path className="ielts__tick" d="M176 166 186 176 206 150" pathLength="1" fill="none" stroke="#17794b" strokeWidth="8" strokeLinecap="round" strokeLinejoin="round" />
      </g>
      <g transform="translate(200 63)"><g className="ielts__p1"><Pen ink="#2458d3" /></g></g>
      <g transform="translate(276 84)"><g className="ielts__p2"><Pen ink="#17794b" /></g></g>
    </>
  ),
  'aurum-qms': (
    <>
      {['10:00', '10:15', '10:30'].map((t, i) => (
        <g key={t} transform={`translate(${64 + i * 96} 0)`}>
          <rect x="-41" y="30" width="82" height="96" rx="12" fill={PAPER} stroke={INK} strokeWidth="5" />
          <text y="56" textAnchor="middle" fontSize="17" fontWeight="700" fill={INK}>{t}</text>
        </g>
      ))}
      <g transform="translate(64 92)"><g className="aurum__a"><Face fill="#ffcf33" /></g></g>
      <g transform="translate(64 178)"><g className="aurum__b"><g className="aurum__ok"><Face fill="#ff9d86" /></g><g className="aurum__no"><Face fill="#ff9d86" mood="flat" /></g></g></g>
    </>
  ),
};

/* the nib is at 0,0 */
function Pen({ ink }: { ink: string }) {
  return (
    <g transform="rotate(38)">
      <path d="M0 0-8-18H8Z" fill={PAPER} stroke={INK} strokeWidth="4" strokeLinejoin="round" /><path d="M0 0-3-7H3Z" fill={INK} />
      <rect className="ielts__ink" x="-8" y="-72" width="16" height="54" fill={ink} stroke={INK} strokeWidth="4" /><rect x="-8" y="-84" width="16" height="14" rx="4" fill={INK} />
    </g>
  );
}

export function Toy({ slug, phase }: { slug: string; phase: Phase }) {
  return <svg className="toy" data-phase={phase} viewBox="0 0 320 220" aria-hidden="true">{drawings[slug]}</svg>;
}
