/* The middle line is real: the text sealed with XChaCha20-Poly1305 under a key that was thrown away. */
export function ClipSync() {
  return (
    <span className="cs">
      <span className="cs__band"><small>Laptop 1</small><b>Meeting moved to 4:30 pm</b></span>
      <span className="cs__band cs__band--relay"><small>Relay</small><code>lH/DaI3kt1+0r7Y4aUGafaouXvHgIxUrCoAxYhc6BTu87eikBWHMZw==</code></span>
      <span className="cs__band cs__band--there"><small>Laptop 2</small><b>Meeting moved to 4:30 pm</b></span>
    </span>
  );
}
