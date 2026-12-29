import { useCallback, useEffect, useLayoutEffect, useRef, useState, type ReactNode } from 'react'
import './stage.css'
import { createAct, Stopped, type Script } from './act'
import { Cursor, type CursorKind } from './cursor'
import { Keycaps, type Keys } from './keys'
import { EMPTY, findTarget, measureTargets, rectOf, sameRects, type Layout, type Point, type Rect, type Target } from './measure'
import { StillContext, useReducedMotion } from './reduced-motion'

// The stage: fits a design-size scene into its container, plays the script
// once while it is on screen, then holds the end, and draws the cursor and
// keycaps over the scene. The script API is act.ts, measuring measure.ts.

export interface StageProps<S> {
  /** Design size. The stage scales to fill its container's width, up to 2x. */
  width: number
  height: number
  /** A second, smaller design for containers narrower than `below` px. */
  compact: { below: number; width: number; height: number }
  /** Scene state at the start of the script. */
  initial: S
  script: Script<S>
  /** The still frame shown under reduced motion. */
  poster: S
  /**
   * Where the cursor rests at the start. Leave out for no cursor. `idle` is
   * how long (ms) it may rest after it has acted before it fades out. With
   * `touch` it is a finger, shown only where it presses.
   */
  cursor?: { at: Record<Layout, Point>; touch?: boolean; idle?: number }
  className?: string
  children: (s: S, rect: (name: string) => Rect, layout: Layout) => ReactNode
}

// A cursor waiting to make its first move reads as a stuck one, so it steps out of the shot this soon
const LEAD = 1200

export function Stage<S extends object>({ width, height, compact, initial, script, poster, cursor, className, children }: StageProps<S>) {
  const [layout, setLayout] = useState<Layout>('wide')
  const [scale, setScale] = useState(1)
  const [state, setState] = useState(initial)
  const [kind, setKind] = useState<CursorKind>('pointer')
  const [keys, setKeys] = useState<Keys>({ caps: [], show: false, down: false })
  const still = useReducedMotion()
  const design = layout === 'compact' ? compact : { width, height }

  const fitRef = useRef<HTMLDivElement>(null)
  const rootRef = useRef<HTMLDivElement>(null)
  const cursorRef = useRef<HTMLDivElement>(null)
  const pos = useRef<Point>({ x: 0, y: 0 })
  const dragging = useRef(false)
  const hovered = useRef<Element | null>(null)
  // While a script runs, whether the cursor has moved yet; null when none does
  const moved = useRef<boolean | null>(null)
  // When the cursor last did something
  const active = useRef(0)

  // Pick the layout from the container width, then scale its design size into it
  useLayoutEffect(() => {
    const fit = fitRef.current!
    const measure = () => {
      const next: Layout = fit.clientWidth < compact.below ? 'compact' : 'wide'
      setLayout(next)
      setScale(Math.min(2, fit.clientWidth / (next === 'compact' ? compact.width : width)))
    }
    measure()
    const ro = new ResizeObserver(measure)
    ro.observe(fit)
    return () => ro.disconnect()
  }, [width, compact])

  // Rects of every data-target, in stage pixels, refreshed after each commit.
  // Something placed from rect() can itself be a target, and the two can
  // chase each other. Allow a few passes per frame, then wait for the next.
  const [rects, setRects] = useState<Record<string, Rect>>({})
  const passes = useRef({ n: 0, frame: 0, owed: false })
  const remeasure = useCallback(() => {
    const p = passes.current
    const read = () => {
      const next = measureTargets(rootRef.current!)
      setRects((prev) => (sameRects(prev, next) ? prev : next))
    }
    if (!p.frame)
      p.frame = requestAnimationFrame(() => {
        const { owed } = p
        passes.current = { n: 0, frame: 0, owed: false }
        if (owed) read()
      })
    if (p.n >= 4) {
      p.owed = true
      return
    }
    p.n++
    read()
  }, [])
  useLayoutEffect(remeasure)
  useLayoutEffect(() => () => {
    cancelAnimationFrame(passes.current.frame)
    passes.current = { n: 0, frame: 0, owed: false }
  }, [])
  // Things that slide or scale into place move after the commit that started
  // them, so measure again once they settle.
  useEffect(() => {
    const root = rootRef.current!
    root.addEventListener('transitionend', remeasure)
    root.addEventListener('animationend', remeasure)
    return () => {
      root.removeEventListener('transitionend', remeasure)
      root.removeEventListener('animationend', remeasure)
    }
  }, [remeasure])
  const rectFor = useCallback((name: string) => rects[name] ?? EMPTY, [rects])

  // Until the first measurements (after fonts load) have painted, and again
  // after a layout switch, nothing transitions. Otherwise anything placed
  // from rect() would visibly travel from 0,0 into place.
  const [settling, setSettling] = useState(true)
  useLayoutEffect(() => {
    setSettling(true)
    let live = true
    let frame = 0
    const release = () => {
      frame = requestAnimationFrame(() => {
        frame = requestAnimationFrame(() => setSettling(false))
      })
    }
    // Waiting on a promise that has settled would still cost a frame
    if (document.fonts.status === 'loaded') release()
    else document.fonts.ready.then(() => live && release())
    return () => {
      live = false
      cancelAnimationFrame(frame)
    }
  }, [layout])

  const place = useCallback((p: Point) => {
    if (moved.current === false && Math.hypot(p.x - pos.current.x, p.y - pos.current.y) > 0.5) moved.current = true
    pos.current = p
    active.current = performance.now()
    const el = cursorRef.current
    if (!el) return
    el.style.transform = `translate(${p.x}px, ${p.y}px)`
    el.removeAttribute('data-idle')
  }, [])

  const resolve = useCallback((t: Target): Point => {
    if (typeof t === 'object' && !('at' in t)) return t
    const { at, x, y } = typeof t === 'string' ? { at: t, x: 0.5, y: 0.5 } : t
    const el = findTarget(rootRef.current, at)
    if (!el) return pos.current
    const r = rectOf(rootRef.current!, el)
    return { x: r.x + r.width * x, y: r.y + r.height * y }
  }, [])

  // The kind follows what is under the cursor, as a real one does: any element
  // marked data-cursor sets it. Judged by boxes, because the page makes the
  // stage inert and the browser hit-tests nothing inside. Inner matches win.
  const readKind = useCallback(() => {
    const root = rootRef.current
    if (!root || dragging.current) return
    let next: CursorKind = 'pointer'
    root.querySelectorAll<HTMLElement>('[data-cursor]').forEach((el) => {
      const r = rectOf(root, el)
      const { x, y } = pos.current
      if (x >= r.x && x <= r.x + r.width && y >= r.y && y <= r.y + r.height) next = el.dataset.cursor as CursorKind
    })
    setKind(next)
  }, [])

  // Rest the cursor at its start point, unless a script is running: then the
  // cursor is mid-story, and a resize must not send it back to rest
  useLayoutEffect(() => {
    if (cursor && moved.current === null) place(cursor.at[layout])
  }, [scale, layout]) // eslint-disable-line react-hooks/exhaustive-deps

  // Play the script only while the stage is on screen and the tab is visible
  useEffect(() => {
    const root = rootRef.current!
    let resetFrame = 0
    const reset = () => {
      setState(initial)
      setKind('pointer')
      setKeys((k) => ({ ...k, show: false, down: false }))
      root.querySelectorAll('[data-hover]').forEach((el) => el.removeAttribute('data-hover'))
      hovered.current = null
      if (!cursor) return
      cancelAnimationFrame(resetFrame)
      resetFrame = requestAnimationFrame(() => {
        place(cursor.at[layout])
        readKind()
      })
    }
    reset()
    if (still) {
      root.removeAttribute('data-offscreen')
      setState(poster)
      return () => cancelAnimationFrame(resetFrame)
    }

    let ctrl: AbortController | null = null
    let onScreen = false
    let done = false

    // Resting to watch the result is part of the story: only a long
    // stillness fades the cursor, and never while it presses or hovers
    let idleTimer = 0
    const watchIdle = () => {
      const el = cursorRef.current
      if (!cursor || !el) return
      idleTimer = window.setInterval(() => {
        const now = performance.now()
        if (el.hasAttribute('data-pressed') || root.querySelector('[data-hover]')) active.current = now
        else if (now - active.current > (moved.current ? cursor.idle ?? 4000 : LEAD)) {
          el.setAttribute('data-idle', '')
          if (done) window.clearInterval(idleTimer)
        }
      }, 150)
    }

    const start = async () => {
      if (ctrl || done || !onScreen || document.hidden) return
      cancelAnimationFrame(resetFrame)
      if (cursor) place(cursor.at[layout])
      moved.current = false
      watchIdle()
      ctrl = new AbortController()
      const { signal } = ctrl
      const act = createAct<S>(signal, { rootRef, cursorRef, pos, hovered, dragging, layout, touch: cursor?.touch, resolve, place, readKind, setState, setKeys })
      readKind()
      try {
        await script(act)
        done = !signal.aborted
      } catch (e) {
        if (e instanceof Stopped) return
        console.error('[stageshow] script error', e)
        stop()
      }
    }
    const stop = () => {
      if (!ctrl || done) return
      ctrl.abort()
      ctrl = null
      window.clearInterval(idleTimer)
      moved.current = null
      reset()
    }

    const update = () => {
      const playing = onScreen && !document.hidden
      // Off screen its CSS animations pause too, so nothing runs out of view
      root.toggleAttribute('data-offscreen', !playing)
      if (playing) void start()
      else stop()
    }
    update()
    const io = new IntersectionObserver(([entry]) => {
      onScreen = entry!.isIntersecting
      update()
    })
    io.observe(fitRef.current!)
    document.addEventListener('visibilitychange', update)
    return () => {
      io.disconnect()
      document.removeEventListener('visibilitychange', update)
      ctrl?.abort()
      window.clearInterval(idleTimer)
      cancelAnimationFrame(resetFrame)
      moved.current = null
    }
  }, [still, script, layout]) // eslint-disable-line react-hooks/exhaustive-deps

  // What is under the cursor can leave with any commit
  useLayoutEffect(() => {
    if (cursor && !still) readKind()
  }, [state]) // eslint-disable-line react-hooks/exhaustive-deps

  return (
    <div ref={fitRef} className={`ss-fit ${className ?? ''}`} style={{ height: design.height * scale }}>
      <div
        ref={rootRef}
        className="ss-stage"
        data-still={still || undefined}
        data-placing={settling || undefined}
        data-layout={layout}
        style={{ width: design.width, height: design.height, transform: `scale(${scale})` }}
      >
        <StillContext.Provider value={still}>{children(state, rectFor, layout)}</StillContext.Provider>
        <Keycaps {...keys} />
        {cursor && !still && <Cursor cursorRef={cursorRef} touch={cursor.touch} kind={kind} />}
      </div>
    </div>
  )
}
