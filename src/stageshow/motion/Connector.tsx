import type { Point } from '../measure'
import './Connector.css'

/**
 * A line that ties one thing to another, with a dot at its end. Points are in
 * stage pixels. Put it last in the scene so it draws over both ends. It draws
 * on when `show` turns true.
 */
export function Connector({ from, to, route, show, className }: {
  from: Point
  to: Point
  /** v: down or up, then across. step: across, down or up halfway, then across again. */
  route: 'v' | 'step'
  show: boolean
  className?: string
}) {
  const across = route === 'step' ? `H${(from.x + to.x) / 2}` : ''
  return (
    <svg className={`ss-connector${className ? ` ${className}` : ''}`} data-show={show || undefined} aria-hidden>
      <path className="ss-connector__line" d={`M${from.x} ${from.y}${across}V${to.y}H${to.x}`} pathLength={1} />
      <circle className="ss-connector__dot" cx={to.x} cy={to.y} r={3} />
    </svg>
  )
}
