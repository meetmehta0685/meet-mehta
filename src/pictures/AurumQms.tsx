/* The doctor is the one in the project's demo data. */
export function AurumQms() {
  return (
    <span className="aq">
      <span className="aq__you"><small>Your token</small><b>#7</b><span>Dr. Arjun Sharma</span><small>Cardiology, 1 patient ahead</small></span>
      <span className="aq__line"><span>{[4, 5, 6, 7, 8].map((n) => <b key={n} data-n={n < 6 ? 'seen' : n === 7 ? 'you' : undefined}>{n}</b>)}</span></span>
    </span>
  );
}
