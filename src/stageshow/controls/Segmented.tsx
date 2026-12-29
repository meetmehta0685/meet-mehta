import type { CSSProperties } from 'react'
import './Segmented.css'

/** A segmented control: equal segments and one raised thumb, on the chosen one. */
export function Segmented({ items, value, className }: { items: string[]; value: number; className?: string }) {
  return (
    <div className={`ss-seg${className ? ` ${className}` : ''}`} style={{ '--n': items.length } as CSSProperties}>
      <span className="ss-seg__thumb" style={{ transform: `translateX(${value * 100}%)` }} />
      {items.map((o, i) => <span key={o} className="ss-seg__option" data-on={i === value || undefined}>{o}</span>)}
    </div>
  )
}
