'use client';

import { useEffect, useRef, useState } from 'react';

/* A toy network for the opening. Requests cross from left to right; a visitor breaks a server, requests
   route around it, and it comes back by itself. If a whole column is down they wait, so none are lost. */
const COLUMNS = [2, 3, 3, 2];
const REPAIR_MS = 4500, SPAWN_S = 0.34, MAX = 44;

type Node = { id: number; col: number; x: number; y: number };
const nodes: Node[] = COLUMNS.flatMap((n, col) => Array.from({ length: n }, (_, row) => ({
  id: COLUMNS.slice(0, col).reduce((a, b) => a + b, 0) + row,
  col,
  x: 0.14 + (col * 0.72) / (COLUMNS.length - 1),
  y: n === 3 ? 0.18 + row * 0.32 : 0.32 + row * 0.36,
})));
const inColumn = (col: number) => nodes.filter((n) => n.col === col);

/* `to` is null while a request waits for a server, and 'out' on its last stretch. */
type Packet = { x: number; y: number; col: number; to: Node | 'out' | null };

export function Network() {
  const field = useRef<HTMLDivElement>(null);
  const canvas = useRef<HTMLCanvasElement>(null);
  const count = useRef<HTMLSpanElement>(null);
  const down = useRef(new Set<number>());
  const redraw = useRef<() => void>(() => {});
  const timers = useRef(new Set<ReturnType<typeof setTimeout>>());
  const [broken, setBroken] = useState<number[]>([]);
  const [last, setLast] = useState<number | null>(null);

  const sync = () => { setBroken([...down.current]); redraw.current(); };
  const breakNode = (id: number) => {
    if (down.current.has(id)) return;
    down.current.add(id);
    setLast(id);
    sync();
    const t = setTimeout(() => { timers.current.delete(t); down.current.delete(id); setLast(id); sync(); }, REPAIR_MS);
    timers.current.add(t);
  };

  useEffect(() => {
    const cv = canvas.current, box = field.current, c = cv?.getContext('2d');
    if (!cv || !box || !c) return;
    const still = matchMedia('(prefers-reduced-motion: reduce)');
    const pending = timers.current;
    let w = 1, h = 1, raf = 0, then = 0, wait = 0, done = 0, seen = false;
    let packets: Packet[] = [];

    const pick = (col: number, y: number) => {
      const up = inColumn(col).filter((n) => !down.current.has(n.id));
      /* mostly the nearest server, sometimes another, so the traffic spreads */
      up.sort((a, b) => Math.abs(a.y - y) - Math.abs(b.y - y));
      return up[Math.random() < 0.62 ? 0 : Math.floor(Math.random() * up.length)] ?? null;
    };

    const step = (dt: number) => {
      wait -= dt;
      if (wait <= 0 && packets.length < MAX) {
        wait = SPAWN_S;
        packets.push({ x: -0.01, y: 0.5, col: -1, to: pick(0, Math.random()) });
      }
      const travel = Math.max(90, w * 0.17) * dt;
      for (const p of packets) {
        if (p.to === null || (p.to !== 'out' && down.current.has(p.to.id))) p.to = pick(p.col + 1, p.y);
        if (p.to === null) continue;
        const tx = p.to === 'out' ? 1.02 : p.to.x, ty = p.to === 'out' ? 0.5 : p.to.y;
        const dx = (tx - p.x) * w, dy = (ty - p.y) * h, far = Math.hypot(dx, dy);
        if (far > travel) { p.x += (dx / far) * travel / w; p.y += (dy / far) * travel / h; continue; }
        p.x = tx; p.y = ty;
        if (p.to === 'out') { p.col = 99; done++; continue; }
        p.col = p.to.col;
        p.to = p.col === COLUMNS.length - 1 ? 'out' : pick(p.col + 1, p.y);
      }
      if (packets.some((p) => p.col === 99)) {
        packets = packets.filter((p) => p.col !== 99);
        if (count.current) count.current.textContent = `${done} answered`;
      }
    };

    const draw = () => {
      const ink = getComputedStyle(cv).color;
      c.clearRect(0, 0, w, h);
      c.strokeStyle = c.fillStyle = ink;
      c.lineWidth = 1.5;
      const line = (x1: number, y1: number, x2: number, y2: number, cut: boolean) => {
        c.globalAlpha = cut ? 0.07 : 0.2;
        c.beginPath(); c.moveTo(x1 * w, y1 * h); c.lineTo(x2 * w, y2 * h); c.stroke();
      };
      const off = (n: Node) => down.current.has(n.id);
      for (const n of nodes) {
        if (n.col === 0) line(0, 0.5, n.x, n.y, off(n));
        if (n.col === COLUMNS.length - 1) line(n.x, n.y, 1, 0.5, off(n));
        for (const m of inColumn(n.col + 1)) line(n.x, n.y, m.x, m.y, off(n) || off(m));
      }
      c.globalAlpha = 1;
      for (const p of packets) { c.beginPath(); c.arc(p.x * w, p.y * h, 3.5, 0, 7); c.fill(); }
    };

    const frame = (t: number) => {
      const dt = then ? Math.min((t - then) / 1000, 0.05) : 0.016;
      then = t;
      step(dt); draw();
      raf = requestAnimationFrame(frame);
    };
    const run = () => {
      cancelAnimationFrame(raf); then = 0;
      if (still.matches) { packets = []; draw(); } else if (seen) raf = requestAnimationFrame(frame);
    };
    redraw.current = () => { if (still.matches) draw(); };

    const size = new ResizeObserver(() => {
      w = box.clientWidth; h = box.clientHeight;
      const r = Math.min(devicePixelRatio, 2);
      cv.width = w * r; cv.height = h * r;
      c.setTransform(r, 0, 0, r, 0, 0);
      draw();
    });
    const sight = new IntersectionObserver(([e]) => { seen = !!e?.isIntersecting; run(); });
    const theme = new MutationObserver(draw);
    size.observe(box); sight.observe(box);
    theme.observe(document.documentElement, { attributeFilter: ['data-theme'] });
    still.addEventListener('change', run);
    return () => {
      cancelAnimationFrame(raf); size.disconnect(); sight.disconnect(); theme.disconnect();
      still.removeEventListener('change', run);
      pending.forEach(clearTimeout);
    };
  }, []);

  const stuck = COLUMNS.some((_, col) => inColumn(col).every((n) => broken.includes(n.id)));
  const status = stuck ? 'No route left. Requests wait until a server is back.'
    : broken.length > 1 ? `${broken.length} servers are down. Requests take another route.`
    : broken.length ? `Server ${broken[0]! + 1} is down. Requests take another route.`
    : last !== null ? `Server ${last + 1} is back, and no request was lost.`
    : 'Pick a server to break it.';

  return (
    <figure className="net">
      <div className="net__field" ref={field} role="group" aria-label="A simulated network of ten servers">
        <canvas ref={canvas} aria-hidden="true" />
        {nodes.map((n) => {
          const off = broken.includes(n.id);
          return (
            <button key={n.id} type="button" className="node" data-off={off || undefined} aria-disabled={off}
              aria-label={off ? `Server ${n.id + 1}, down` : `Break server ${n.id + 1}`}
              style={{ left: `${n.x * 100}%`, top: `${n.y * 100}%` }} onClick={() => breakNode(n.id)}><i /></button>
          );
        })}
      </div>
      <figcaption>
        <span role="status">{status}</span>
        <span className="net__note">A simulation<span className="net__count" ref={count} aria-hidden="true" /></span>
      </figcaption>
    </figure>
  );
}
