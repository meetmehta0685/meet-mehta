import { flushSync } from 'react-dom'
import type { Dispatch, RefObject, SetStateAction } from 'react'
import type { Keys } from './keys'
import { EMPTY, findTarget, rectOf, type Layout, type Point, type Rect, type Target } from './measure'

// The script API: the act a demo's script is handed each run. It drives the
// scene state and the cursor, measures targets, and stops the moment its
// signal aborts (the stage left the screen, or the layout changed).

export interface Act<S> {
  /** Merge a patch into scene state. Resolves once it has painted, so rects are fresh. */
  set(patch: Partial<S>): Promise<void>
  /** Like set, without waiting. For per-frame updates inside drag. */
  put(patch: Partial<S>): void
  wait(ms: number): Promise<void>
  /** Where a target is now, in stage pixels. */
  rect(name: string): Rect
  center(name: string): Point
  /** How many characters of a target's one line of text are left of x, as a text selection counts them. */
  caret(name: string, x: number): number
  /** Move the cursor in a hand-like arc. Hovering a target marks it data-hover. */
  move(to: Target, opts?: { duration?: number }): Promise<void>
  /** Move (if given a target) and press. */
  click(to?: Target): Promise<void>
  /** Press, hold and move in a straight line, reporting each frame. The cursor keeps its kind until release. */
  drag(to: Point, onMove: (at: Point) => void, opts: { duration: number }): Promise<void>
  /** Show a keystroke as keycaps. Resolves as the key comes back up, the moment an app would react. */
  key(...caps: string[]): Promise<void>
  /** Type text into a string key of state, `interval` ms a character on average. */
  type(key: keyof S, text: string, opts: { interval: number }): Promise<void>
  /** Which design is showing, so a script can aim or pace per layout. */
  readonly layout: Layout
}

export type Script<S> = (act: Act<S>) => Promise<void>

export class Stopped extends Error {}

/** What an act works with: the stage's elements, refs and setters. */
export interface ActEnv<S> {
  rootRef: RefObject<HTMLDivElement | null>
  cursorRef: RefObject<HTMLDivElement | null>
  pos: RefObject<Point>
  hovered: RefObject<Element | null>
  dragging: RefObject<boolean>
  layout: Layout
  touch?: boolean
  resolve: (t: Target) => Point
  place: (p: Point) => void
  /** Set the cursor's kind from what it is over. */
  readKind: () => void
  setState: Dispatch<SetStateAction<S>>
  setKeys: Dispatch<SetStateAction<Keys>>
}

export const clamp = (v: number, lo: number, hi: number) => Math.min(hi, Math.max(lo, v))
const easeInOutCubic = (t: number) => (t < 0.5 ? 4 * t * t * t : 1 - Math.pow(-2 * t + 2, 3) / 2)
// Uneven but repeatable, so every run types with the same rhythm
const hash = (i: number) => {
  const x = Math.sin(i * 12.9898) * 43758.5453
  return x - Math.floor(x)
}

// Each run gets its own act, bound to its own signal, so a canceled run can
// never pick up the next run's signal and keep going.
export function createAct<S>(signal: AbortSignal, env: ActEnv<S>): Act<S> {
  const { rootRef, cursorRef, pos, hovered, dragging, layout, touch, resolve, place, readKind, setState, setKeys } = env
  const check = () => {
    if (signal.aborted) throw new Stopped()
  }
  // A settled wait releases its listener; abort cancels the pending work
  // before another run can take over.
  const pause = <T,>(schedule: (done: () => void) => T, cancel: (id: T) => void) =>
    new Promise<void>((res, rej) => {
      check()
      const abort = () => {
        cancel(id)
        rej(new Stopped())
      }
      const id = schedule(() => {
        signal.removeEventListener('abort', abort)
        res()
      })
      signal.addEventListener('abort', abort, { once: true })
    })
  const frame = () => pause((done) => requestAnimationFrame(done), cancelAnimationFrame)
  const wait = (ms: number) => pause((done) => window.setTimeout(done, ms), clearTimeout)
  // Release transient DOM/ref state synchronously on abort. The guarded
  // finally call cannot then clear a new run's press or drag ownership.
  const own = (release: () => void) => {
    let live = true
    const done = () => {
      if (!live) return
      live = false
      signal.removeEventListener('abort', done)
      release()
    }
    signal.addEventListener('abort', done, { once: true })
    return done
  }
  const tween = async (ms: number, step: (eased: number) => void) => {
    const start = performance.now()
    for (;;) {
      check()
      const t = Math.min(1, (performance.now() - start) / ms)
      step(easeInOutCubic(t))
      if (t === 1) return
      await frame()
    }
  }
  // Hover is the target and every data-target around it, as in a browser:
  // a row stays hovered while the cursor is on a button inside it.
  const chain = (el: Element | null) => {
    const out: Element[] = []
    for (let n = el; n && n !== rootRef.current; n = n.parentElement) if (n.hasAttribute('data-target')) out.push(n)
    return out
  }
  const hover = (el: Element | null) => {
    if (hovered.current === el) return
    const next = chain(el)
    chain(hovered.current).forEach((n) => next.includes(n) || n.removeAttribute('data-hover'))
    next.forEach((n) => n.setAttribute('data-hover', ''))
    hovered.current = el
  }
  const targetEl = (t: Target) => {
    const name = typeof t === 'string' ? t : 'at' in t ? t.at : null
    return name === null ? null : findTarget(rootRef.current, name)
  }

  const act: Act<S> = {
    layout,
    put(patch) {
      if (!signal.aborted) setState((s) => ({ ...s, ...patch }))
    },
    async set(patch) {
      check()
      act.put(patch)
      await frame()
      await frame()
      // The scene changed under a still pointer: a button that left, a menu that opened
      readKind()
    },
    wait,
    rect(name) {
      const el = findTarget(rootRef.current, name)
      return el ? rectOf(rootRef.current!, el) : EMPTY
    },
    center: resolve,
    caret(name, x) {
      const root = rootRef.current
      const el = targetEl(name)
      if (!root || !el) return 0
      // Measures the characters rather than hit-testing, so overlays never get in the way
      const range = document.createRange()
      const box = root.getBoundingClientRect()
      const at = box.left + (x * box.width) / root.offsetWidth
      const walk = document.createTreeWalker(el, NodeFilter.SHOW_TEXT)
      let count = 0
      for (let n = walk.nextNode(); n; n = walk.nextNode()) {
        for (let c = 0; c < n.textContent!.length; c++) {
          range.setStart(n, c)
          range.setEnd(n, c + 1)
          const b = range.getBoundingClientRect()
          if ((b.left + b.right) / 2 > at) return count
          count++
        }
      }
      return count
    },
    async move(to, opts) {
      check()
      const from = pos.current
      const end = resolve(to)
      const dist = Math.hypot(end.x - from.x, end.y - from.y)
      if (dist < 0.5) return hover(targetEl(to))
      // Leave hover only on what the cursor actually leaves: moving from a
      // row onto a button inside it keeps the row hovered all the way
      const dest = chain(targetEl(to))
      hover(chain(hovered.current).find((n) => dest.includes(n)) ?? null)
      // A hand travels in a shallow arc, quicker over short hops
      const bow = Math.min(dist * 0.08, 24) / dist
      await tween(opts?.duration ?? clamp(260 + dist * 0.9, 300, 650), (e) => {
        const lift = Math.sin(Math.PI * e) * bow
        place({
          x: from.x + (end.x - from.x) * e - (end.y - from.y) * lift,
          y: from.y + (end.y - from.y) * e + (end.x - from.x) * lift,
        })
        readKind()
      })
      hover(targetEl(to))
    },
    async click(to) {
      check()
      if (to !== undefined) {
        await act.move(to)
        await wait(120)
      }
      const el = to !== undefined ? targetEl(to) : hovered.current
      const cursorEl = cursorRef.current
      const release = own(() => {
        cursorEl?.removeAttribute('data-pressed')
        el?.removeAttribute('data-pressed')
        // The finger lingers a beat after it lifts, then goes
        if (touch) window.setTimeout(() => cursorEl?.removeAttribute('data-touching'), 240)
      })
      try {
        // A finger is only there when it touches: it shows just before
        if (touch) {
          cursorEl?.setAttribute('data-touching', '')
          await wait(140)
        }
        cursorEl?.setAttribute('data-pressed', '')
        el?.setAttribute('data-pressed', '')
        await wait(100)
      } finally {
        release()
      }
    },
    async drag(to, onMove, { duration }) {
      check()
      const from = pos.current
      const cursorEl = cursorRef.current
      hover(null)
      dragging.current = true
      const release = own(() => {
        dragging.current = false
        cursorEl?.removeAttribute('data-pressed')
      })
      try {
        cursorEl?.setAttribute('data-pressed', '')
        await wait(130)
        cursorEl?.removeAttribute('data-pressed')
        await tween(duration, (e) => {
          const at = { x: from.x + (to.x - from.x) * e, y: from.y + (to.y - from.y) * e }
          // The cursor and whatever follows it paint in the same frame:
          // render the scene now, not a frame behind
          flushSync(() => onMove(at))
          place(at)
        })
      } finally {
        release()
      }
      readKind()
    },
    async key(...caps) {
      check()
      setKeys({ caps, show: false, down: false })
      await frame()
      await frame()
      setKeys({ caps, show: true, down: false })
      await wait(180)
      setKeys({ caps, show: true, down: true })
      await wait(140)
      setKeys({ caps, show: true, down: false })
      // The caps linger and fade without holding up the script
      wait(600).then(() => setKeys({ caps, show: false, down: false }), () => {})
    },
    async type(key, text, { interval }) {
      for (let i = 0; i <= text.length; i++) {
        check()
        setState((s) => ({ ...s, [key]: text.slice(0, i) }))
        await wait(interval * (0.7 + 0.6 * hash(i)))
      }
    },
  }
  // A beat started without await (a move alongside other beats) rejects with
  // Stopped when the stage stops. That is expected, so it must not surface as
  // an unhandled rejection. Awaited calls still see it.
  for (const [name, fn] of Object.entries(act)) {
    if (typeof fn !== 'function') continue
    Object.assign(act, {
      [name]: (...args: unknown[]) => {
        const out: unknown = fn(...args)
        if (out instanceof Promise) out.catch((e) => e instanceof Stopped || console.error('[stageshow] script error', e))
        return out
      },
    })
  }
  return act
}
