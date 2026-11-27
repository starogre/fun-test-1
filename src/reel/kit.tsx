import { useId, type ReactNode } from 'react'
import { Octopus } from '../components/Octopus'
import { mid, textW } from './measure'
import type { Severity } from '../data/mock'

/* ------------------------------------------------------------------ stage */
export const W = 1920
export const H = 1080
export const FONT = '"Bricolage Grotesque", ui-sans-serif, system-ui, sans-serif'
export const MONO = 'ui-monospace, "SF Mono", Menlo, Consolas, monospace'

export type Pal = {
  stage: string; bg: string; surface: string; raised: string; sunken: string; line: string; lineS: string
  fg: string; fg2: string; fg3: string; inv: string; onInv: string
  pri: string; onPri: string; sec: string; secSoft: string
}
export const DARK: Pal = {
  stage: '#070707', bg: '#0b0b0b', surface: '#151515', raised: '#1d1d1d', sunken: '#1f1f1f', line: '#262626', lineS: '#3a3a3a',
  fg: '#f2f2f1', fg2: '#b8b8b6', fg3: '#8f8f8d', inv: '#f2f2f1', onInv: '#111111',
  pri: '#d9418f', onPri: '#16000c', sec: '#c7b8ff', secSoft: '#1f1a33',
}
export const LIGHT: Pal = {
  stage: '#e9e9e7', bg: '#f4f4f3', surface: '#ffffff', raised: '#ffffff', sunken: '#ebebea', line: '#e1e1df', lineS: '#c4c4c1',
  fg: '#111111', fg2: '#4a4a48', fg3: '#666664', inv: '#141414', onInv: '#f6f6f5',
  pri: '#9b0f5f', onPri: '#ffffff', sec: '#6b4fd8', secSoft: '#f0ecfd',
}
export const MAG = '#d9418f'
export const LAV = '#c7b8ff'

/* ----------------------------------------------------------------- timing */
export const cl = (x: number, a = 0, b = 1) => Math.min(b, Math.max(a, x))
export const pr = (t: number, a: number, b: number) => cl((t - a) / (b - a))
export const lerp = (a: number, b: number, x: number) => a + (b - a) * x
export const eOut = (x: number) => 1 - (1 - x) ** 3
export const eIn = (x: number) => x ** 3
export const eIO = (x: number) => (x < 0.5 ? 4 * x ** 3 : 1 - (-2 * x + 2) ** 3 / 2)
export const eBack = (x: number) => { const c1 = 1.5, c3 = c1 + 1; return 1 + c3 * (x - 1) ** 3 + c1 * (x - 1) ** 2 }
/** Fade in over [a, a+d], out over [b-d, b]. */
export const win = (t: number, a: number, b: number, d = 0.35) => Math.min(pr(t, a, a + d), 1 - pr(t, b - d, b))

/** Piecewise keyframes [time, value], eased in-out between neighbours. */
export function kf(t: number, frames: [number, number][]) {
  if (t <= frames[0][0]) return frames[0][1]
  for (let i = 1; i < frames.length; i++) {
    const [t1, v1] = frames[i]
    const [t0, v0] = frames[i - 1]
    if (t <= t1) return lerp(v0, v1, eIO(pr(t, t0, t1)))
  }
  return frames[frames.length - 1][1]
}

/* ----------------------------------------------------------------- camera */
export type Cam = { x: number; y: number; s: number }
export const camAt = (t: number, keys: [number, number, number, number][]): Cam => ({
  x: kf(t, keys.map((k) => [k[0], k[1]])),
  y: kf(t, keys.map((k) => [k[0], k[2]])),
  s: kf(t, keys.map((k) => [k[0], k[3]])),
})
export const camT = (c: Cam) => `translate(${W / 2} ${H / 2}) scale(${c.s}) translate(${-c.x} ${-c.y})`
export const toScreen = (c: Cam, x: number, y: number) => [(x - c.x) * c.s + W / 2, (y - c.y) * c.s + H / 2] as const

/* ------------------------------------------------------------- primitives */
export function Tx({ x, y, size = 24, w = 500, fill, children, anchor = 'start', family = FONT, o = 1, ls = 0 }: {
  x: number; y: number; size?: number; w?: number; fill: string; children: ReactNode; anchor?: 'start' | 'middle' | 'end'; family?: string; o?: number; ls?: number
}) {
  return (
    <text x={x} y={y} fontSize={size} fontWeight={w} fill={fill} textAnchor={anchor} fontFamily={family} opacity={o} letterSpacing={ls} style={{ fontVariantNumeric: 'tabular-nums' }}>
      {children}
    </text>
  )
}

export function Glyph({ sev, x, y, s = 14, fill }: { sev: Severity; x: number; y: number; s?: number; fill: string }) {
  const r = s / 2
  if (sev === 'critical') return <path d={`M${x} ${y - r}L${x + r} ${y}L${x} ${y + r}L${x - r} ${y}Z`} fill={fill} />
  if (sev === 'high') return <circle cx={x} cy={y} r={r * 0.85} fill={fill} />
  if (sev === 'medium') return <circle cx={x} cy={y} r={r * 0.72} fill="none" stroke={fill} strokeWidth={s * 0.15} />
  return <circle cx={x} cy={y} r={r * 0.72} fill="none" stroke={fill} strokeWidth={s * 0.12} strokeDasharray={`${s * 0.14} ${s * 0.16}`} />
}

export function Octo({ x, y, size, animate = true, mono }: { x: number; y: number; size: number; animate?: boolean; mono?: boolean }) {
  return (
    <g transform={`translate(${x - size / 2} ${y - size / 2})`}>
      <Octopus size={size} animate={animate} mono={mono} />
    </g>
  )
}

export function Avatar({ x, y, r = 16, label, P, ink }: { x: number; y: number; r?: number; label?: string; P: Pal; ink?: boolean }) {
  if (ink) return (<g><circle cx={x} cy={y} r={r} fill={P.secSoft} /><Octo x={x} y={y} size={r * 1.7} animate={false} /></g>)
  return (
    <g>
      <circle cx={x} cy={y} r={r} fill={P.sunken} stroke={P.line} />
      {label && <Tx x={x} y={y + r * 0.36} size={r * 0.78} w={620} anchor="middle" fill={P.fg2}>{label}</Tx>}
    </g>
  )
}

export function Card({ x, y, w, h, r = 28, P, fill, o = 1, shadow }: { x: number; y: number; w: number; h: number; r?: number; P: Pal; fill?: string; o?: number; shadow?: number }) {
  return (
    <g opacity={o}>
      {shadow ? <rect x={x} y={y + 18 * shadow} width={w} height={h} rx={r} fill="#000" opacity={0.45 * shadow} filter="url(#soft)" /> : null}
      <rect x={x} y={y} width={w} height={h} rx={r} fill={fill ?? P.surface} stroke={P.line} strokeWidth={1.5} />
    </g>
  )
}

export function Spark({ x, y, w, h, data, draw = 1, stroke, fill = true }: { x: number; y: number; w: number; h: number; data: number[]; draw?: number; stroke: string; fill?: boolean }) {
  const min = Math.min(...data), max = Math.max(...data)
  const pts = data.map((v, i) => [x + (i / (data.length - 1)) * w, y + h - ((v - min) / (max - min || 1)) * h] as const)
  const d = pts.map(([px, py], i) => `${i ? 'L' : 'M'}${px.toFixed(1)} ${py.toFixed(1)}`).join('')
  const len = w * 1.6
  const last = pts[pts.length - 1]
  return (
    <g>
      {fill && <path d={`${d}L${x + w} ${y + h}L${x} ${y + h}Z`} fill={stroke} opacity={0.1 * draw} />}
      <path d={d} fill="none" stroke={stroke} strokeWidth={3} strokeLinecap="round" strokeLinejoin="round" strokeDasharray={len} strokeDashoffset={len * (1 - draw)} />
      {draw > 0.98 && <circle cx={last[0]} cy={last[1]} r={5} fill={stroke} />}
    </g>
  )
}

export function Btn({ x, y, w, h = 56, label, doneLabel = 'Approved', P, primary, press = 0, done, size = 22 }: { x: number; y: number; w: number; h?: number; label: string; doneLabel?: string; P: Pal; primary?: boolean; press?: number; done?: boolean; size?: number }) {
  const s = 1 - 0.06 * Math.sin(Math.PI * cl(press))
  const cx = x + w / 2, cy = y + h / 2
  const text = done ? doneLabel : label
  // The check and the label are centered together as one group.
  const ck = done ? size * 0.85 : 0, gap = done ? size * 0.45 : 0
  const total = ck + gap + textW(text, size, 600)
  const x0 = cx - total / 2
  return (
    <g transform={`translate(${cx} ${cy}) scale(${s}) translate(${-cx} ${-cy})`}>
      <rect x={x} y={y} width={w} height={h} rx={h / 2} fill={done ? P.sunken : primary ? P.pri : 'none'} stroke={primary && !done ? 'none' : P.lineS} strokeWidth={1.5} />
      {done && <path d={`M${x0} ${cy}l${ck * 0.36} ${ck * 0.36} ${ck * 0.64} ${-ck * 0.7}`} fill="none" stroke={P.fg2} strokeWidth={size * 0.13} strokeLinecap="round" strokeLinejoin="round" />}
      <Tx x={x0 + ck + gap} y={cy + mid(size)} size={size} w={600} fill={done ? P.fg2 : primary ? P.onPri : P.fg}>{text}</Tx>
    </g>
  )
}
/** Width a Btn needs for its label with even horizontal padding. */
export const btnW = (label: string, size = 22, padX = 28, alt?: string) => Math.max(textW(label, size, 600), alt ? textW(alt, size, 600) + size * 1.3 : 0) + padX * 2

/** Pointer with a press ripple. `press` 0..1 animates one click. */
export function Cursor({ x, y, press = 0, o = 1, finger, agent }: { x: number; y: number; press?: number; o?: number; finger?: boolean; agent?: boolean }) {
  const ring = press > 0 && press < 1
  if (agent) {
    // Ink's own pointer: lavender arrow + "Ink" name tag, so it never reads as a person at 3am.
    const s = 1 - 0.12 * Math.sin(Math.PI * press)
    return (
      <g opacity={o} style={{ pointerEvents: 'none' }}>
        {ring && <circle cx={x} cy={y} r={14 + 40 * eOut(press)} fill="none" stroke={LAV} strokeWidth={3} opacity={1 - press} />}
        <g transform={`translate(${x} ${y}) scale(${s})`}>
          <path d="M0 0L0 34L9 26L16 41L23 38L16 23L28 23Z" fill={LAV} stroke="#14102a" strokeWidth={2.5} strokeLinejoin="round" />
          <rect x={22} y={36} width={78} height={40} rx={20} fill={LAV} />
          <Octo x={44} y={56} size={26} animate={false} />
          <Tx x={62} y={56 + 7} size={20} w={650} fill="#14102a">Ink</Tx>
        </g>
      </g>
    )
  }
  return (
    <g opacity={o} style={{ pointerEvents: 'none' }}>
      {ring && <circle cx={x} cy={y} r={14 + 40 * eOut(press)} fill="none" stroke="#fff" strokeWidth={3} opacity={1 - press} />}
      {finger ? (
        <circle cx={x} cy={y} r={26 * (1 - 0.18 * Math.sin(Math.PI * press))} fill="#fff" opacity={0.42} stroke="#fff" strokeOpacity={0.8} strokeWidth={2} />
      ) : (
        <path transform={`translate(${x} ${y}) scale(${1 - 0.12 * Math.sin(Math.PI * press)})`} d="M0 0L0 34L9 26L16 41L23 38L16 23L28 23Z" fill="#fff" stroke="#111" strokeWidth={2.5} strokeLinejoin="round" />
      )}
    </g>
  )
}

/** Design-canvas background for component close-ups. */
export function DotGrid({ P, o = 1 }: { P: Pal; o?: number }) {
  const id = useId().replace(/:/g, '')
  return (
    <g opacity={o}>
      <pattern id={`dg${id}`} width={40} height={40} patternUnits="userSpaceOnUse">
        <circle cx={20} cy={20} r={1.6} fill={P.lineS} />
      </pattern>
      <rect width={W} height={H} fill={`url(#dg${id})`} />
    </g>
  )
}

/** Kinetic headline: the line rises out of a clip, holds, then lifts away. Screen space. */
export function Headline({ t, a, b, x, y, size = 84, text, anchor = 'start', fill = '#f2f2f1', w = 680 }: { t: number; a: number; b: number; x: number; y: number; size?: number; text: string; anchor?: 'start' | 'middle' | 'end'; fill?: string; w?: number }) {
  const id = useId().replace(/:/g, '')
  if (t < a || t > b) return null
  const inP = eOut(pr(t, a, a + 0.55))
  const outP = eIn(pr(t, b - 0.4, b))
  const dy = (1 - inP) * size * 1.05 - outP * size * 1.05
  return (
    <g>
      <clipPath id={`hl${id}`}>
        <rect x={0} y={y - size * 1.0} width={W} height={size * 1.32} />
      </clipPath>
      <g clipPath={`url(#hl${id})`}>
        <g transform={`translate(0 ${dy})`}>
          <Tx x={x} y={y} size={size} w={w} anchor={anchor} fill={fill} ls={-size * 0.02}>{text}</Tx>
        </g>
      </g>
    </g>
  )
}

/* ---------------------------------------------------------- ink geometry */
// Deterministic "random" so every frame of every play is identical.
const rnd = (i: number) => { const s = Math.sin(i * 127.1 + 311.7) * 43758.5453; return s - Math.floor(s) }

/** Blobs for an ink bloom at (cx, cy). p 0..1; r scales the whole thing. */
export function bloomBlobs(cx: number, cy: number, p: number, maxR: number, seed = 1, grow = 1) {
  const out: { x: number; y: number; r: number }[] = []
  const core = maxR * eIO(p) * grow
  out.push({ x: cx, y: cy, r: core })
  for (let i = 0; i < 14; i++) {
    const a = rnd(seed * 31 + i) * Math.PI * 2
    const delay = rnd(seed * 17 + i) * 0.35
    const q = eOut(pr(p, delay, 1))
    const dist = core * (0.75 + rnd(seed * 7 + i) * 0.55) + q * maxR * 0.08
    const r = (maxR * (0.07 + rnd(seed * 13 + i) * 0.16)) * q * grow
    out.push({ x: cx + Math.cos(a) * dist, y: cy + Math.sin(a) * dist, r })
  }
  return out
}

export function Blobs({ blobs, fill }: { blobs: { x: number; y: number; r: number; rect?: [number, number, number, number] }[]; fill: string }) {
  return (
    <>
      {blobs.map((b, i) =>
        b.rect ? <rect key={'r' + i} x={b.rect[0]} y={b.rect[1]} width={b.rect[2]} height={b.rect[3]} fill={fill} /> : b.r > 0.5 ? <circle key={i} cx={b.x} cy={b.y} r={b.r} fill={fill} /> : null,
      )}
    </>
  )
}

/** Sine-edged wave front sweeping left → right; returns the covered region's path. */
export function wavePath(p: number, offset = 0, amp = 70, dir: 'x' | 'y' = 'x') {
  const span = dir === 'x' ? W : H
  const front = eIO(p) * (span + 2 * amp + 400) - amp - 200 + offset
  const pts: string[] = []
  const other = dir === 'x' ? H : W
  for (let s = -40; s <= other + 40; s += 24) {
    const f = front + Math.sin(s / 120 + p * 9) * amp + Math.sin(s / 47 + p * 5) * amp * 0.25
    pts.push(dir === 'x' ? `${f.toFixed(1)} ${s}` : `${s} ${f.toFixed(1)}`)
  }
  return dir === 'x' ? `M-400 -40L${pts.join('L')}L-400 ${other + 40}Z` : `M-40 -400L${pts.join('L')}L${other + 40} -400Z`
}
export const waveFrontAt = (p: number, s: number, amp = 70) => eIO(p) * (W + 2 * amp + 400) - amp - 200 + Math.sin(s / 120 + p * 9) * amp + Math.sin(s / 47 + p * 5) * amp * 0.25

/** Organic ink edge (vertical-ish front moving left → right). */
export function inkEdge(front: number, p: number, seed = 1, amp = 60) {
  const pts: string[] = []
  for (let y = -60; y <= H + 60; y += 18) {
    const x = front + Math.sin(y / 140 + p * 6 + seed) * amp + Math.sin(y / 53 + p * 11 + seed * 2) * amp * 0.35 + Math.sin(y / 19 + seed * 3) * amp * 0.08
    pts.push(`${x.toFixed(1)} ${y}`)
  }
  return `M-600 -60L${pts.join('L')}L-600 ${H + 60}Z`
}
/** Positions of the leading and trailing edges of an ink band at progress p. */
export const inkFronts = (p: number) => {
  const span = W + 900
  return { lead: eIO(cl(p * 1.25)) * span - 300, trail: eIO(cl((p - 0.2) * 1.25)) * span - 600 }
}

/** Shared filters: goo + turbulence for ink edges, a soft blur for shadows. */
export function Defs() {
  return (
    <defs>
      <filter id="goo" x="-10%" y="-10%" width="120%" height="120%" colorInterpolationFilters="sRGB">
        <feGaussianBlur in="SourceGraphic" stdDeviation="16" result="b" />
        <feColorMatrix in="b" mode="matrix" values="1 0 0 0 0  0 1 0 0 0  0 0 1 0 0  0 0 0 26 -11" result="g" />
        <feTurbulence type="fractalNoise" baseFrequency="0.011" numOctaves="2" seed="4" result="n" />
        <feDisplacementMap in="g" in2="n" scale="46" xChannelSelector="R" yChannelSelector="G" />
      </filter>
      <filter id="wobble" x="0" y="0" width={W} height={H} filterUnits="userSpaceOnUse">
        <feTurbulence type="fractalNoise" baseFrequency="0.009 0.02" numOctaves="2" seed="7" result="n" />
        <feDisplacementMap in="SourceGraphic" in2="n" scale="38" xChannelSelector="R" yChannelSelector="G" />
      </filter>
      <filter id="soft" x="-20%" y="-20%" width="140%" height="160%">
        <feGaussianBlur stdDeviation="22" />
      </filter>
      <linearGradient id="fadeV" x1="0" y1="0" x2="0" y2="1">
        <stop offset="0" stopColor="#fff" stopOpacity="0" />
        <stop offset="0.16" stopColor="#fff" stopOpacity="1" />
        <stop offset="0.84" stopColor="#fff" stopOpacity="1" />
        <stop offset="1" stopColor="#fff" stopOpacity="0" />
      </linearGradient>
      <mask id="fadeMask" maskUnits="userSpaceOnUse" x="0" y="0" width={W} height={H}>
        <rect x="0" y="0" width={W} height={H} fill="url(#fadeV)" />
      </mask>
      <linearGradient id="scrimB" x1="0" y1="0" x2="0" y2="1">
        <stop offset="0" stopColor="#000" stopOpacity="0" />
        <stop offset="1" stopColor="#000" stopOpacity="0.85" />
      </linearGradient>
    </defs>
  )
}
