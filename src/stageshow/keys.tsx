import './keys.css'

/** A keystroke shown as keycaps (act.key). */
export type Keys = { caps: string[]; show: boolean; down: boolean }

export function Keycaps({ caps, show, down }: Keys) {
  return (
    <div className="ss-keys" data-show={show || undefined} aria-hidden>
      {caps.map((c) => <kbd key={c} className="ss-key" data-down={down || undefined}>{c}</kbd>)}
    </div>
  )
}
