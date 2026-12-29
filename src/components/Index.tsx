'use client';

import { useEffect, useRef, useState, type CSSProperties, type ReactNode } from 'react';
import { Live, PlayButton } from '@/components/Live';
import { useDemo } from '@/components/useDemo';

const STAGE = '(min-width: 960px) and (hover: hover) and (pointer: fine) and (not (any-pointer: coarse))';
const INTENT_MS = 120, DWELL_MS = 600, AIM_MS = 160, TRAIL_MS = 100;

/* Coming back from a project, its picture is the one on show, so the browser can carry it home. Runs before the first
   paint. The referrer alone is not enough: after Back it is still the page before this one. */
const RETURN = `(()=>{const n=window.navigation?.activation,s=((n?.from?.url||document.referrer).match(/\\/work\\/([\\w-]+)/)||[])[1],l=document.querySelector('.index'),i=[...l.children].findIndex(e=>e.dataset.tile===s);if(i<1)return;l.firstElementChild.removeAttribute('data-on');l.children[i].setAttribute('data-on','');l.dataset.tile=s;l.style.setProperty('--at',i)})()`;

type Shown = { slug: string; picture: string };

/* The projects. Every picture sits in its own link and arrives with the page. With a mouse they share one place beside the
   list: the one pointed at or focused fades in over the last (globals.css), and if the visitor stays, its demo plays there
   once. Anywhere else each picture is shown in its own row. */
export function Index({ projects, more, children }: { projects: Shown[]; more: ReactNode; children: ReactNode }) {
  const ref = useRef<HTMLUListElement>(null);
  const played = useRef(new Set<string>());
  const [at, setAt] = useState(0);
  const { slug, picture } = projects[at]!;
  const { run, playing, play, stop, ended } = useDemo(slug);

  useEffect(() => {
    const list = ref.current!, rows = [...list.children] as HTMLElement[], stage = matchMedia(STAGE);
    let now = Math.max(0, rows.findIndex((r) => r.hasAttribute('data-on')));
    let timer: ReturnType<typeof setTimeout> | undefined, warm = false;
    setAt(now);

    const show = (next: number, instant = false) => {
      clearTimeout(timer);
      if (next === now) return;
      rows[now]!.removeAttribute('data-on');
      rows[next]!.setAttribute('data-on', '');
      list.toggleAttribute('data-instant', instant);
      list.dataset.tile = rows[next]!.dataset.tile;
      list.style.setProperty('--at', `${next}`);
      now = next;
      setAt(next);
    };

    const rowOf = (e: Event) => rows.findIndex((r) => r.contains(e.target as Node));
    /* On the way to the picture the mouse crosses other rows. While it is heading for the picture, those rows wait. */
    let trail: { x: number; y: number; t: number }[] = [], waiting = -1;
    const aiming = (e: PointerEvent) => {
      const from = trail[0];
      if (!from || !stage.matches) return false;
      const box = list.getBoundingClientRect(), dx = e.clientX - from.x, far = box.right - from.x;
      if (dx < 3 || far <= 0) return false;
      const y = from.y + ((e.clientY - from.y) * far) / dx;
      return y > box.top && y < box.bottom;
    };
    const wait = (next: number) => { waiting = next; clearTimeout(timer); timer = setTimeout(() => { waiting = -1; show(next); }, AIM_MS); };
    const move = (e: PointerEvent) => {
      if (waiting >= 0 && aiming(e)) wait(waiting);
      trail = [...trail.filter((p) => e.timeStamp - p.t < TRAIL_MS), { x: e.clientX, y: e.clientY, t: e.timeStamp }];
    };
    const over = (e: PointerEvent) => {
      if (e.pointerType !== 'mouse') return;
      const next = rowOf(e);
      clearTimeout(timer);
      waiting = -1;
      if (next < 0) return;
      if (warm && next !== now && aiming(e)) wait(next); else if (warm) show(next); else timer = setTimeout(() => { warm = true; show(next); }, INTENT_MS);
    };
    const leave = () => { clearTimeout(timer); warm = false; waiting = -1; trail = []; };
    const focus = (e: FocusEvent) => { if ((e.target as HTMLElement).matches(':focus-visible')) show(rowOf(e), true); };
    const key = (e: KeyboardEvent) => {
      const by = e.key === 'ArrowDown' ? 1 : e.key === 'ArrowUp' ? -1 : 0, to = by && rows[rowOf(e) + by];
      if (!to || e.altKey || e.ctrlKey || e.metaKey || e.shiftKey) return;
      e.preventDefault();
      to.querySelector('a')!.focus();
    };
    const off = new AbortController(), on = { signal: off.signal };
    list.addEventListener('pointerover', over, on);
    list.addEventListener('pointermove', move, on);
    list.addEventListener('pointerleave', leave, on);
    list.addEventListener('focusin', focus, on);
    list.addEventListener('keydown', key, on);
    return () => { leave(); off.abort(); };
  }, []);

  /* each demo starts by itself once. After that, Play is there for anyone who wants it again */
  useEffect(() => {
    if (played.current.has(slug) || !matchMedia(STAGE).matches || matchMedia('(prefers-reduced-motion: reduce)').matches) return;
    let timer: ReturnType<typeof setTimeout> | undefined;
    const seen = new IntersectionObserver(([e]) => {
      clearTimeout(timer);
      if (e!.isIntersecting) timer = setTimeout(() => { seen.disconnect(); played.current.add(slug); void play(); }, DWELL_MS);
    }, { threshold: .6 });
    seen.observe(ref.current!);
    return () => { clearTimeout(timer); seen.disconnect(); };
  }, [slug, play]);

  return (
    <div className="show">
      <ul className="index" ref={ref} data-tile={projects[0]!.slug} style={{ '--rows': projects.length } as CSSProperties} suppressHydrationWarning>{children}</ul>
      <script dangerouslySetInnerHTML={{ __html: RETURN }} />
      <div className="show__live" data-tile={slug}><Live run={run} ended={ended} /></div>
      <div className="show__foot">
        {more}
        <p className="show__say">{picture}</p>
        <PlayButton playing={playing} play={play} stop={stop} />
      </div>
    </div>
  );
}
