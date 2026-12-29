import { useEffect, useRef, useState, type CSSProperties, type ReactNode } from 'react'
import './Popover.css'

/** A floating surface: a menu, a dialog, a map's popup. It fades and scales a touch from `origin`. */
export function Popover({ show, origin, className, style, children }: { show: boolean; origin: 'center' | 'bottom'; className?: string; style?: CSSProperties; children: ReactNode }) {
  // Closing, it keeps the contents it had open, so a scene that resets them in
  // the same beat doesn't change them under the eye. Once it has faded it
  // takes the live contents instantly, out of sight.
  const held = useRef(children)
  const [released, setReleased] = useState(true)
  useEffect(() => {
    if (show) return setReleased(false)
    const t = setTimeout(() => setReleased(true), 320)
    return () => clearTimeout(t)
  }, [show])
  if (show) held.current = children
  return (
    <div
      className={`ss-popover${className ? ` ${className}` : ''}`}
      data-show={show || undefined}
      data-instant={(!show && released) || undefined}
      style={{ '--ss-popover-origin': origin, ...style } as CSSProperties}
    >
      {show || released ? children : held.current}
    </div>
  )
}
