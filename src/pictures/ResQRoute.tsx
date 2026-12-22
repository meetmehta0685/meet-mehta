/* Civil Hospital to Maninagar as ResQRoute returned it, with traffic at 100% and urgency at 85%. The map is drawn from
   OpenStreetMap data and the lines are the routes themselves, in the same 400 by 300 space. */
const NORMAL = 'M183.9 36.5L188.5 37.5L170.0 35.0L169.3 46.0L149.8 44.7L149.4 45.8L149.5 57.6L148.8 62.9L148.6 76.4L149.3 79.5L148.7 80.0L148.7 81.9L152.5 102.9L155.7 116.2L158.0 121.3L163.6 120.4L164.5 120.9L164.4 136.8L164.9 144.2L164.4 150.6L158.6 159.9L158.6 162.5L160.6 174.1L159.6 177.6L156.0 181.9L158.5 184.9L159.7 188.2L163.2 190.2L163.5 191.0L166.2 202.4L167.4 218.0L170.2 218.6L181.7 223.6L183.8 225.5L187.2 231.1L191.7 241.8L191.7 244.7L190.2 247.5L197.4 253.5L201.6 256.3L204.8 257.8L206.5 260.9L211.7 275.3';
const EMERGENCY = 'M183.9 36.5L199.6 37.8L205.2 39.8L206.1 40.8L206.3 44.8L205.5 53.5L213.0 76.9L217.2 99.0L223.5 108.9L224.5 112.1L228.0 119.0L236.7 128.9L242.4 138.8L246.7 152.8L249.6 157.8L249.6 164.4L251.4 173.6L250.4 179.4L250.6 186.6L249.5 191.2L247.4 198.1L241.7 210.8L239.7 215.3L238.3 216.9L235.4 218.6L232.4 225.7L230.8 227.9L225.6 232.6L222.4 238.4L222.7 239.9L225.3 242.7L230.3 246.3L228.9 248.3L225.6 256.7L219.9 264.4L209.8 268.8L198.4 268.7L209.2 268.4L211.7 275.3';

export function ResQRoute({ lazy }: { lazy?: boolean }) {
  return (
    <span className="rr">
      <img src="/shots/ahmedabad-720.webp" srcSet="/shots/ahmedabad-720.webp 720w, /shots/ahmedabad-1424.webp 1424w" sizes="(max-width: 760px) 100vw, 620px" width={1424} height={1068} alt="" decoding="sync" loading={lazy ? 'lazy' : undefined} />
      <svg viewBox="0 0 400 300">
        <path className="rr__normal" d={NORMAL} />
        <path className="rr__emergency" d={EMERGENCY} pathLength={1} />
        <circle className="rr__from" cx="183.9" cy="36.5" r="6" />
        <circle className="rr__to" cx="211.7" cy="275.3" r="6" />
      </svg>
      <span className="rr__cost rr__cost--normal"><b>16<i> min</i></b><small>Normal route</small></span>
      <span className="rr__cost rr__cost--emergency"><b>10<i> min</i></b><small>Emergency route</small></span>
      <small className="rr__note">Cost in heavy traffic</small>
      <small className="rr__credit">© OpenStreetMap contributors</small>
    </span>
  );
}
