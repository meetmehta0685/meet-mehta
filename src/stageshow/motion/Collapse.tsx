import { useLayoutEffect, useRef, useState, type ReactNode } from 'react'
import './Collapse.css'

/**
 * Opens and closes its content's height, so what comes after moves with it.
 *
 * Closing, it holds its children as they were open until the height has
 * settled, so a state reset in the same beat never shows mid-fold. A change
 * made in the same set as `open: false` won't show either.
 */
export function Collapse({ open, reveal = 'clip', solid, className, children }: {
  open: boolean
  /** clip: the opening space uncovers the content, for rows and text.
   * drop: the space opens and the content glides in whole, for cards and messages. */
  reveal?: 'clip' | 'drop'
  /** Opaque throughout, for a surface unlike the ground, which would otherwise pass through gray. */
  solid?: boolean
  className?: string
  children: ReactNode
}) {
  // Marked moving from the frame open changes until the height settles
  const [moving, setMoving] = useState(false)
  // Taller than a row: unfolding from the middle would cut its first line
  // while it's already visible, so it reveals from the top and fades in late
  const [tall, setTall] = useState(false)
  const inner = useRef<HTMLDivElement>(null)
  const first = useRef(true)
  // Kept while rendering, so the first closing frame already shows it
  const held = useRef(children)
  const [released, setReleased] = useState(true)
  if (open) held.current = children
  const settle = () => {
    setMoving(false)
    setReleased(true)
  }
  useLayoutEffect(() => {
    const h = inner.current!.scrollHeight
    if (h) setTall(h > 44)
    if (first.current) return void (first.current = false)
    setMoving(true)
    if (!open) setReleased(false)
    // No transitionend without a transition (reduced motion): never leave it moving
    const t = setTimeout(settle, 900)
    return () => clearTimeout(t)
  }, [open])
  const shown = open || released ? children : held.current
  return (
    <div
      className={`ss-collapse${className ? ` ${className}` : ''}`}
      data-open={open || undefined}
      data-reveal={reveal}
      data-solid={solid || undefined}
      data-moving={moving || undefined}
      data-tall={tall || undefined}
      onTransitionEnd={(e) => {
        if (e.target === e.currentTarget && e.propertyName === 'grid-template-rows') settle()
      }}
    >
      <div ref={inner} className="ss-collapse__inner">
        {reveal === 'drop' ? <div className="ss-collapse__glide">{shown}</div> : shown}
      </div>
    </div>
  )
}
