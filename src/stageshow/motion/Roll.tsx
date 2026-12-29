import { useEffect, useLayoutEffect, useRef, useState } from 'react'
import { useReducedMotion } from '../reduced-motion'
import './Roll.css'

const STAGGER = 45
const settled = (text: string) => ({ text, head: 0, tail: 0, old: '', key: 0 })

/** Text that moves when it changes, easing to its new width so what follows moves with it. */
export function Roll({ children, variant = 'roll' }: {
  children: string
  /** roll: the characters that differ slide up through the line, for numbers.
   * fade: the whole text crossfades in place, for labels on controls. */
  variant?: 'roll' | 'fade'
}) {
  const reduced = useReducedMotion()
  const [view, setView] = useState(() => settled(children))
  const root = useRef<HTMLSpanElement>(null)
  const mid = useRef<HTMLSpanElement>(null)
  const fromWidth = useRef<number | null>(null)
  // Inline text has no computed width. Use the line box's scale to convert
  // its painted width back to local CSS pixels, including inside a Phone.
  // offsetWidth rounds away the fractions that keep a suffix still.
  const rootWidth = () => {
    if (!root.current || !mid.current) return 0
    const height = parseFloat(getComputedStyle(mid.current).height)
    const scale = height > 0 ? mid.current.getBoundingClientRect().height / height : 1
    return root.current.getBoundingClientRect().width / (scale || 1)
  }
  useEffect(() => {
    if (reduced) return setView(settled(children))
    if (view.text === children) return
    const a = view.text
    const b = children
    let head = 0
    let tail = 0
    if (variant === 'roll') {
      while (head < a.length && head < b.length && a[head] === b[head]) head++
      while (tail < a.length - head && tail < b.length - head && a[a.length - 1 - tail] === b[b.length - 1 - tail]) tail++
    }
    const key = view.key + 1
    // Captured before repartitioning head/middle/tail: during an
    // interruption this is between endpoints, not the old target
    fromWidth.current = rootWidth()
    setView({ text: b, head, tail, old: a.slice(head, a.length - tail), key })
    const id = setTimeout(() => setView((v) => (v.key === key ? { ...v, old: '' } : v)), 700)
    return () => clearTimeout(id)
  }, [children, reduced]) // eslint-disable-line react-hooks/exhaustive-deps
  // While the old and new text swap, the box starts at the old text's width,
  // opens to the wider of the two so neither runs into what follows, then
  // settles to the new width. Set on the element directly so the starting
  // width never animates from a stale value.
  useLayoutEffect(() => {
    const el = mid.current!
    const width = (node: Element | null) => (node ? parseFloat(getComputedStyle(node).width) || 0 : 0)
    const next = width(el.querySelector('[data-live]'))
    const old = width(el.querySelector('[data-out]'))
    const previous = fromWidth.current
    fromWidth.current = null
    el.style.transition = 'none'
    if (reduced || view.key === 0) {
      el.style.width = `${next}px`
      return
    }
    // Repartitioning moves unchanged text out of the grid. Subtract its new
    // width from the old rendered total so that move itself changes no room.
    const start = previous === null ? old : Math.max(0, previous - (rootWidth() - width(el)))
    el.style.width = `${start}px`
    void el.offsetWidth
    el.style.transition = ''
    // A control's label: the box and the crossfade are one move, straight to
    // the new width, and the box clips the old label as it goes
    const widest = variant === 'fade' ? next : Math.max(next, start, old)
    el.style.width = `${widest}px`
    if (widest === next) return
    const id = setTimeout(() => (el.style.width = `${next}px`), 360)
    return () => clearTimeout(id)
  }, [view.key, reduced, reduced ? children : undefined]) // eslint-disable-line react-hooks/exhaustive-deps
  // The settled render must not wait for an effect: a Stage poster can
  // arrive in the same commit that disables its CSS animations.
  const { text, head, tail, old, key } = reduced ? settled(children) : view
  const now = text.slice(head, text.length - tail)
  return (
    <span ref={root} className="ss-roll" data-variant={variant}>
      {text.slice(0, head)}
      <span ref={mid} className="ss-roll__mid">
        {old && <span key={`o${key}`} className="ss-roll__item" data-out>{old}</span>}
        <span key={`n${key}`} className="ss-roll__item" data-live>
          {key === 0
            ? now
            : (variant === 'fade' ? [now] : [...now]).map((c, i) => (
                <span key={i} className="ss-roll__char" style={variant === 'roll' ? { animationDelay: `${i * STAGGER}ms` } : undefined}>{c}</span>
              ))}
        </span>
      </span>
      {text.slice(text.length - tail)}
    </span>
  )
}
