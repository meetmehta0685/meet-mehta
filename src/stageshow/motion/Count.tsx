import { useState } from 'react'
import './Count.css'

// Three decades of figures, so a digit can roll on past 9 into 0 (or back
// past 0 into 9) without running off the end of the strip
const STRIP = [...'012345678901234567890123456789']
const MIDDLE = 10
const DURATION = 700

const digitsFromRight = (text: string) => [...text].filter((c) => c >= '0' && c <= '9').map(Number).reverse()

/**
 * A number whose digits roll to a new value, the last digit first. A rise
 * rolls the figures up, a fall rolls them down, and a digit passing 9 carries
 * on into 0. Unchanged digits and the punctuation hold still.
 *
 * Going back to the first value undoes the roll exactly, so a replay starts
 * from the middle decade again. Several changes one way could run off the strip.
 */
export function Count({ value, format = (n) => n.toLocaleString('en-US'), stagger = 45, className }: {
  value: number
  format?: (n: number) => string
  /** ms between one digit starting and the next. */
  stagger?: number
  className?: string
}) {
  const text = format(value)
  const digits = digitsFromRight(text)
  // Where each column's strip sits, by column from the right
  const [shown, setShown] = useState(() => ({ value, digits, at: digits.map((d) => MIDDLE + d) }))
  if (shown.value !== value) {
    const at = digits.map((d, c) => {
      const was = shown.digits[c]
      const from = shown.at[c]
      if (was === undefined || from === undefined) return MIDDLE + d
      return value > shown.value ? from + ((d - was + 10) % 10) : from - ((was - d + 10) % 10)
    })
    setShown({ value, digits, at })
  }

  // Columns are keyed from the right, so a total that gains a digit keeps the
  // digits it already had rolling in place
  let column = digits.length
  return (
    <span className={`ss-count${className ? ` ${className}` : ''}`}>
      {[...text].map((c, i) => {
        if (c < '0' || c > '9') return <span key={`s${i}`} className="ss-count__char">{c}</span>
        column--
        return (
          <span key={`d${column}`} className="ss-count__digit">
            <span className="ss-count__strip" style={{ transform: `translateY(${-(shown.at[column] ?? MIDDLE + Number(c))}em)`, transitionDuration: `${DURATION}ms`, transitionDelay: `${column * stagger}ms` }}>
              {STRIP.map((n, k) => <span key={k}>{n}</span>)}
            </span>
          </span>
        )
      })}
    </span>
  )
}
