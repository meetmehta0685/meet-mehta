import type { HTMLAttributes, ReactNode } from 'react'
import './window.css'

type WindowProps = Omit<HTMLAttributes<HTMLDivElement>, 'title'> & {
  /** A browser window, with this address. */
  url?: string
  /** An app window, with this title centered in its bar. */
  title?: string
  /** One dark surface with gray lights and a dim title. Fill it with `Prompt` lines, plain output and a `Caret`. */
  terminal?: boolean
}

export function Window({ url, title, terminal, className, children, ...rest }: WindowProps) {
  return (
    <div {...rest} className={`ss-window${className ? ` ${className}` : ''}`} data-terminal={terminal || undefined}>
      <div className="ss-window__bar">
        <span className="ss-window__lights">
          <span className="ss-window__dot" />
          <span className="ss-window__dot" />
          <span className="ss-window__dot" />
        </span>
        {url && <span className="ss-window__url">{url}</span>}
        {title && <span className="ss-window__title">{title}</span>}
      </div>
      <div className={`ss-window__body${terminal ? ' ss-term' : ''}`}>{children}</div>
    </div>
  )
}

/** One line of text, so a label never breaks by accident. */
export function Text({ className, children }: { className?: string; children: string }) {
  return <span className={`ss-text${className ? ` ${className}` : ''}`}>{children}</span>
}

/** A terminal command line. Recolor the path and mark with `--ss-term-path` and `--ss-term-sigil`. */
export function Prompt({ children }: { children?: ReactNode }) {
  return (
    <div className="ss-term__line ss-term__prompt">
      <span className="ss-term__path">~</span>
      <span className="ss-term__sigil">❯</span>
      <span className="ss-term__cmd">{children}</span>
    </div>
  )
}

/** A terminal's block cursor. Blinks unless `still` (while typing, a real one holds solid). */
export function Caret({ still }: { still?: boolean }) {
  return <span className="ss-term__caret" data-still={still || undefined} />
}
