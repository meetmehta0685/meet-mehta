// Where things are, in stage pixels: the space every target, rect and cursor position shares.

/** wide: the design size. compact: the smaller design for narrow containers. */
export type Layout = 'wide' | 'compact'
export type Point = { x: number; y: number }
export type Rect = Point & { width: number; height: number }
/** The name in an element's data-target (its center), the same with x and y as fractions of its box, or a point. */
export type Target = string | Point | { at: string; x: number; y: number }

export const EMPTY: Rect = { x: 0, y: 0, width: 0, height: 0 }

export function findTarget(root: HTMLElement | null, name: string) {
  const el = root?.querySelector<HTMLElement>(`[data-target="${name}"]`) ?? null
  if (!el && process.env.NODE_ENV !== 'production') console.warn(`[stageshow] no element with data-target="${name}"`)
  return el
}

export function rectOf(root: HTMLElement, el: HTMLElement): Rect {
  const stage = root.getBoundingClientRect()
  const b = el.getBoundingClientRect()
  // The scale as drawn now, so a stage inside anything else that scales it still aims true
  const scale = stage.width / root.offsetWidth || 1
  return { x: (b.left - stage.left) / scale, y: (b.top - stage.top) / scale, width: b.width / scale, height: b.height / scale }
}

// A target's box without a scale of its own (a button's press). Anything placed
// from it would otherwise shift by a fraction of a pixel for every press
function restingRectOf(root: HTMLElement, el: HTMLElement): Rect {
  const r = rectOf(root, el)
  const style = getComputedStyle(el)
  if (!style.transform || style.transform === 'none') return r
  const m = new DOMMatrixReadOnly(style.transform)
  if (!m.is2D || m.b || m.c || m.e || m.f || !m.a || !m.d) return r
  const [ox = 0, oy = 0] = style.transformOrigin.split(' ').map(parseFloat)
  return { x: r.x - ox * (1 - m.a), y: r.y - oy * (1 - m.d), width: r.width / m.a, height: r.height / m.d }
}

export function measureTargets(root: HTMLElement) {
  const out: Record<string, Rect> = {}
  root.querySelectorAll<HTMLElement>('[data-target]').forEach((el) => {
    out[el.dataset.target!] = restingRectOf(root, el)
  })
  return out
}

export function sameRects(a: Record<string, Rect>, b: Record<string, Rect>) {
  const names = Object.keys(a)
  const near = (p: number, q: number) => Math.abs(p - q) < 0.5
  return names.length === Object.keys(b).length && names.every((k) => {
    const p = a[k]!
    const q = b[k]
    return q && near(p.x, q.x) && near(p.y, q.y) && near(p.width, q.width) && near(p.height, q.height)
  })
}
