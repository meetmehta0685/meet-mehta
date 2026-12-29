import { useEffect, useLayoutEffect, useRef, useState, type HTMLAttributes, type ReactNode } from 'react'
import { useReducedMotion } from '../reduced-motion'
import './Swap.css'

const DURATION = 450
const EASE = 'cubic-bezier(0.25, 0.8, 0.25, 1)'

/** Text (or anything) replaced in place when `id` changes: the old fades out, the new
 * fades in, and the box eases between their sizes so the lines around it move with it. */
export function Swap({ id, children, className, ...rest }: Omit<HTMLAttributes<HTMLSpanElement>, 'id' | 'style'> & { id: string | number }) {
  const reduced = useReducedMotion()
  const box = useRef<HTMLSpanElement>(null)
  const inner = useRef<HTMLSpanElement>(null)
  const [prev, setPrev] = useState<{ id: string | number; node: ReactNode; w?: number } | null>(null)
  // The id on screen, kept in state so a render React runs twice (Strict
  // Mode) still hands the old content to the fading copy
  const [shownId, setShownId] = useState(id)
  const last = useRef<ReactNode>(children)
  const [size, setSize] = useState<{ w: number; h: number } | null>(null)
  const fading = reduced ? null : prev
  // Measuring while the size transition runs would cancel it
  const swapping = useRef(false)
  swapping.current = fading !== null
  if (shownId !== id) {
    // The old words keep the width they had, so they never rewrap as the box
    // narrows under them
    setPrev(reduced ? null : { id: shownId, node: last.current, w: size?.w })
    setShownId(id)
  }
  useLayoutEffect(() => {
    last.current = children
  })
  // Measured on every change of id, and kept current after: a font or the
  // demo's own CSS arriving late changes the size without a swap
  useLayoutEffect(() => {
    const el = inner.current!
    // The box still holds the old size, and longer text measured inside it
    // would be squeezed to the old width. Measure at the natural size for one
    // synchronous read, restored before the browser paints.
    const measure = () => {
      const b = box.current!
      const { width, height, transition } = b.style
      const own = { width: el.style.width, maxWidth: el.style.maxWidth }
      Object.assign(b.style, { transition: 'none', width: '', height: '' })
      Object.assign(el.style, { width: '', maxWidth: '' })
      // Not offsetWidth: that rounds down, and a label a fraction of a pixel
      // wider than its box wraps. Computed style also ignores the stage's scale
      const cs = getComputedStyle(el)
      const w = parseFloat(cs.width) || 0
      const h = parseFloat(cs.height) || 0
      Object.assign(el.style, own)
      Object.assign(b.style, { width, height })
      void b.offsetWidth
      b.style.transition = transition
      setSize((s) => (s && s.w === w && s.h === h ? s : { w, h }))
    }
    measure()
    const ro = new ResizeObserver(() => swapping.current || measure())
    ro.observe(el)
    return () => ro.disconnect()
  }, [id, reduced])
  useEffect(() => {
    if (!prev) return
    const t = setTimeout(() => setPrev(null), DURATION)
    return () => clearTimeout(t)
  }, [prev])
  const from = fading?.w
  const to = size?.w
  const resizing = from !== undefined && to !== undefined && from !== to
  // Narrowing, the box waits while the old words fade, so they are never cut
  // by its edge mid-word; widening, it opens at once for the new ones
  const delay = resizing && to < from ? DURATION / 2 : 0
  return (
    <span
      {...rest}
      ref={box}
      className={`ss-swap${className ? ` ${className}` : ''}`}
      data-swapping={resizing || undefined}
      style={{ width: to, height: size?.h, transition: fading ? `width ${DURATION}ms ${EASE} ${delay}ms, height ${DURATION}ms ${EASE}` : 'none' }}
    >
      {fading && (
        <span key={`p${fading.id}`} className="ss-swap__out" style={{ animationDuration: `${DURATION / 2}ms`, width: from, maxWidth: from === undefined ? undefined : 'none' }}>
          {fading.node}
        </span>
      )}
      {/* While the box eases, the new words are already at their final width:
          capped by the old box they would wrap until it caught up */}
      <span key={`c${id}`} ref={inner} className="ss-swap__in" style={{ animationName: reduced ? 'none' : undefined, animationDuration: `${DURATION}ms`, ...(fading && size ? { width: size.w, maxWidth: 'none' } : null) }}>
        {children}
      </span>
    </span>
  )
}
