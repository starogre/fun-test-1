import { motion } from 'framer-motion'
import { useEffect, useId, useRef } from 'react'
import { useCalm } from '../design/prefs'

/** Smooth closed path through points around (cx, cy) — Catmull-Rom → cubic Bézier. */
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

// Each tentacle: root x and curl direction.
const tentacles = [
  { x: 30, dir: -1 }, { x: 40, dir: -0.6 }, { x: 50, dir: 0.2 }, { x: 60, dir: 0.6 }, { x: 70, dir: 1 },
]
function tentaclePath(x: number, dir: number, phase: number) {
  const s = Math.sin(phase)
  const c = Math.cos(phase)
  const y0 = 56
  return `M${x} ${y0}C${(x + dir * 4 + s * 4).toFixed(2)} ${(y0 + 14).toFixed(2)} ${(x + dir * 14 - c * 5).toFixed(2)} ${(y0 + 22 + s * 3).toFixed(2)} ${(x + dir * 18 + s * 3).toFixed(2)} ${(y0 + 34 + c * 2).toFixed(2)}`
}
const headAt = (t: number) => blobPath(50, 36, 27, 27, Array.from({ length: 8 }, (_, i) => 1 + 0.028 * Math.sin(t * 0.9 + i * 1.7) + 0.014 * Math.sin(t * 1.7 + i * 2.9)), 0.18)
const tentAt = (t: number, i: number) => tentaclePath(tentacles[i].x, tentacles[i].dir, t * (1.25 + i * 0.09) + i * 1.3)

type Props = { size?: number; animate?: boolean; className?: string; title?: string; mono?: boolean }

/** Ink, the octopus. The only magenta/lavender thing in the product. */
export function Octopus({ size = 40, animate = true, className, title, mono = false }: Props) {
  const calm = useCalm()
  const live = animate && !calm
  const id = useId().replace(/:/g, '')
  const fill = mono ? 'currentColor' : `url(#g${id})`
  const head = useRef<SVGPathElement>(null)
  const arms = useRef<(SVGPathElement | null)[]>([])

  // Continuous, gentle morph. Plain rAF (no keyframes) so it never snaps.
  useEffect(() => {
    if (!live) return
    let raf = 0
    const t0 = performance.now() - Math.random() * 4000
    const tick = (now: number) => {
      const t = (now - t0) / 1000
      head.current?.setAttribute('d', headAt(t))
      arms.current.forEach((el, i) => el?.setAttribute('d', tentAt(t, i)))
      raf = requestAnimationFrame(tick)
    }
    raf = requestAnimationFrame(tick)
    return () => cancelAnimationFrame(raf)
  }, [live])

  return (
    <svg
      width={size}
      height={size}
      viewBox="0 0 100 100"
      className={className}
      style={{ flexShrink: 0 }}
      role={title ? 'img' : undefined}
      aria-label={title}
      aria-hidden={title ? undefined : true}
    >
      {!mono && (
        <defs>
          <linearGradient id={`g${id}`} x1="0.15" y1="0" x2="0.85" y2="1">
            <stop offset="0" stopColor="var(--c-lavender)" />
            <stop offset="0.95" stopColor="var(--c-magenta)" />
          </linearGradient>
        </defs>
      )}
      <g stroke={fill} strokeWidth={8.5} strokeLinecap="round" fill="none">
        {tentacles.map((_, i) => (
          <path key={i} ref={(el) => (arms.current[i] = el)} d={tentAt(0, i)} />
        ))}
      </g>
      <path ref={head} d={headAt(0)} fill={fill} />
      <g fill={mono ? 'var(--c-bg)' : '#fff'}>
        <ellipse cx="40" cy="38" rx="5.2" ry="6.2" />
        <ellipse cx="60" cy="38" rx="5.2" ry="6.2" />
      </g>
      <motion.g
        fill="#111"
        animate={live ? { x: [0, 1.4, 1.4, -1.2, 0], scaleY: [1, 1, 0.1, 1, 1] } : undefined}
        transition={live ? { duration: 6, repeat: Infinity, times: [0, 0.3, 0.33, 0.7, 1] } : undefined}
        style={{ originY: '39px' }}
      >
        <circle cx="41" cy="39" r="2.6" />
        <circle cx="61" cy="39" r="2.6" />
      </motion.g>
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
