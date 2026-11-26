import { useEffect, useId, useRef } from 'react'
import { useCalm } from '../design/prefs'

/** Smooth closed path through points around (cx, cy), Catmull-Rom → cubic Bézier. */
export function blobPath(cx: number, cy: number, rx: number, ry: number, wobble: number[], squashBottom = 0) {
  const n = wobble.length
  const pts = wobble.map((w, i) => {
    const a = (i / n) * Math.PI * 2 - Math.PI / 2
    const bottom = Math.max(0, Math.sin(a)) * squashBottom
    return [cx + Math.cos(a) * rx * w, cy + Math.sin(a) * ry * (w - bottom)] as const
  })
  const f = (v: number) => v.toFixed(2)
  let d = `M${f(pts[0][0])} ${f(pts[0][1])}`
  for (let i = 0; i < n; i++) {
    const p0 = pts[(i - 1 + n) % n], p1 = pts[i], p2 = pts[(i + 1) % n], p3 = pts[(i + 2) % n]
    const c1 = [p1[0] + (p2[0] - p0[0]) / 6, p1[1] + (p2[1] - p0[1]) / 6]
    const c2 = [p2[0] - (p3[0] - p1[0]) / 6, p2[1] - (p3[1] - p1[1]) / 6]
    d += `C${f(c1[0])} ${f(c1[1])} ${f(c2[0])} ${f(c2[1])} ${f(p2[0])} ${f(p2[1])}`
  }
  return d + 'Z'
}

/*
 * The 2D Ink matches the 3D chibi: a round glossy head, big shiny eyes set low,
 * a small smile, and curled two-tone tentacles (magenta on top, lavender underneath).
 * Each tentacle is a short spiral: it leaves the body, sweeps out, and curls at the tip.
 */
type Arm = { x: number; dir: number; reach: number; drop: number; curl: number }
const ARMS: Arm[] = [
  { x: 33, dir: -1, reach: 20, drop: 14, curl: 1 },
  { x: 40, dir: -1, reach: 11, drop: 20, curl: 0.8 },
  { x: 47, dir: -0.3, reach: 4, drop: 24, curl: 0.7 },
  { x: 53, dir: 0.3, reach: 4, drop: 24, curl: 0.7 },
  { x: 60, dir: 1, reach: 11, drop: 20, curl: 0.8 },
  { x: 67, dir: 1, reach: 20, drop: 14, curl: 1 },
]
function armPath(a: Arm, ph: number) {
  const y0 = 58
  const w = Math.sin(ph) * 1.6
  const ex = a.x + a.dir * a.reach + w
  const ey = y0 + a.drop
  // curl: a small hook back up and inward at the tip
  const cx1 = a.x + a.dir * a.reach * 0.25
  const cy1 = y0 + a.drop * 0.9
  const tipX = ex + a.dir * 3.2 * a.curl
  const tipY = ey - 5.5 * a.curl + Math.cos(ph) * 0.8
  const backX = ex + a.dir * 0.2
  return `M${a.x} ${y0}C${cx1.toFixed(2)} ${cy1.toFixed(2)} ${(ex - a.dir * 4).toFixed(2)} ${(ey + 2).toFixed(2)} ${ex.toFixed(2)} ${(ey + 1).toFixed(2)}S${tipX.toFixed(2)} ${(tipY + 4).toFixed(2)} ${backX.toFixed(2)} ${tipY.toFixed(2)}`
}

type Props = { size?: number; animate?: boolean; className?: string; title?: string; mono?: boolean }

/** Ink, the octopus. The 2D companion to the 3D model; used for icons, avatars and UI. */
export function Octopus({ size = 40, animate = true, className, title, mono = false }: Props) {
  const calm = useCalm()
  const live = animate && !calm
  const id = useId().replace(/:/g, '')
  const arms = useRef<(SVGPathElement | null)[]>([])
  const unders = useRef<(SVGPathElement | null)[]>([])
  const bodyRef = useRef<SVGGElement>(null)

  useEffect(() => {
    if (!live) return
    let raf = 0
    const t0 = performance.now() - Math.random() * 4000
    const tick = (now: number) => {
      const t = (now - t0) / 1000
      ARMS.forEach((a, i) => {
        const d = armPath(a, t * 2.2 + i * 1.1)
        arms.current[i]?.setAttribute('d', d)
        unders.current[i]?.setAttribute('d', d)
      })
      bodyRef.current?.setAttribute('transform', `translate(0 ${(Math.sin(t * 1.8) * 1.2).toFixed(2)})`)
      raf = requestAnimationFrame(tick)
    }
    raf = requestAnimationFrame(tick)
    return () => cancelAnimationFrame(raf)
  }, [live])

  const skin = mono ? 'currentColor' : `url(#s${id})`
  const under = mono ? 'currentColor' : '#cdbdff'
  return (
    <svg
      width={size}
      height={size}
      viewBox="0 0 100 100"
      className={className}
      style={{ flexShrink: 0, overflow: 'visible' }}
      role={title ? 'img' : undefined}
      aria-label={title}
      aria-hidden={title ? undefined : true}
    >
      {!mono && (
        <defs>
          <linearGradient id={`s${id}`} x1="0.2" y1="0" x2="0.6" y2="1">
            <stop offset="0" stopColor="#d2408f" />
            <stop offset="0.55" stopColor="#ad1470" />
            <stop offset="1" stopColor="#820a52" />
          </linearGradient>
          <radialGradient id={`g${id}`} cx="0.36" cy="0.26" r="0.5">
            <stop offset="0" stopColor="#fff" stopOpacity="0.35" />
            <stop offset="1" stopColor="#fff" stopOpacity="0" />
          </radialGradient>
        </defs>
      )}
      {/* Tentacles: lavender underside drawn first and offset down, magenta on top. */}
      <g fill="none" strokeLinecap="round" strokeLinejoin="round">
        {ARMS.map((a, i) => (
          <path key={'u' + i} ref={(el) => (unders.current[i] = el)} d={armPath(a, i * 1.1)} stroke={under} strokeWidth={9} transform="translate(0 1.6)" />
        ))}
        {ARMS.map((a, i) => (
          <path key={'a' + i} ref={(el) => (arms.current[i] = el)} d={armPath(a, i * 1.1)} stroke={skin} strokeWidth={8} />
        ))}
      </g>
      <g ref={bodyRef}>
        {/* Head: round, slightly wider than tall, sitting on the arms. */}
        <ellipse cx="50" cy="39" rx="29" ry="27.5" fill={skin} />
        {!mono && <ellipse cx="50" cy="39" rx="29" ry="27.5" fill={`url(#g${id})`} />}
        {/* Eyes: low and glossy, with lids angled down toward the middle: focused, a little fierce. */}
        <g>
          <ellipse cx="39" cy="45.5" rx="6.8" ry="7.2" fill={mono ? 'var(--c-bg, #fff)' : '#fff'} />
          <ellipse cx="61" cy="45.5" rx="6.8" ry="7.2" fill={mono ? 'var(--c-bg, #fff)' : '#fff'} />
          <circle cx="40" cy="47" r="4.7" fill="#2f73ff" />
          <circle cx="60" cy="47" r="4.7" fill="#2f73ff" />
          <circle cx="40.2" cy="47.3" r="2.5" fill="#0c1f5c" />
          <circle cx="59.8" cy="47.3" r="2.5" fill="#0c1f5c" />
          <circle cx="38.4" cy="45.4" r="1.4" fill="#fff" />
          <circle cx="58.4" cy="45.4" r="1.4" fill="#fff" />
          <path d="M30.5 36H47.5V45Q40 41.2 31.2 40.2Z" fill={skin} />
          <path d="M69.5 36H52.5V45Q60 41.2 68.8 40.2Z" fill={skin} />
          <path d="M31.4 40.3Q40 41.3 47.2 45" fill="none" stroke={mono ? 'currentColor' : '#6e0846'} strokeWidth="1.1" strokeLinecap="round" opacity="0.6" />
          <path d="M68.6 40.3Q60 41.3 52.8 45" fill="none" stroke={mono ? 'currentColor' : '#6e0846'} strokeWidth="1.1" strokeLinecap="round" opacity="0.6" />
        </g>
        <path d="M47 55.6Q50 57.6 53 55.6" fill="none" stroke="#f6b3d6" strokeWidth="1.6" strokeLinecap="round" />
      </g>
    </svg>
  )
}

/** Wordmark: octopus + name. */
export function Logo({ size = 30, label = true }: { size?: number; label?: boolean }) {
  return (
    <span className="inline-flex items-center gap-2">
      <Octopus size={size} title={label ? undefined : 'Inkwell'} />
      {label && <span className="font-display text-[1.06rem] font-[680] tracking-[-0.02em]">inkwell</span>}
    </span>
  )
}
