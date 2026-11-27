import type { ReactNode } from 'react'
import { Icon } from '../components/Icon'
import {
  Avatar, Blobs, Btn, Cursor, DARK, Glyph, LIGHT, Octo, Tx, btnW, bloomBlobs, camAt, camT, cl, eBack, eIn, eIO, eOut, inkEdge, kf, lerp, pr, type Cam, type Pal,
} from './kit'
import { capTop, mid, SP, textW } from './measure'
import { BRIEF, FloodRow, PHONE_BTN, PHONE_DONE, KPI1, Overview, Phone, PhoneDetail, WIN, Window, flood, survivorY, survivors } from './parts'

/*
 * Story: a day → night → dawn loop on the real product.
 *   Day (light)    Pre-empt  · desktop assembles around Ink, coverage widget lifts out, is fixed, flies back
 *   Nightfall      black ink blooms from Ink's avatar → dark theme, 03:12
 *   Night (dark)   Detect    · alerts flood the desktop, Ink sweeps 43 → 2, a row lifts out → Ink's read → map
 *                  Respond   · the map becomes "Revoke", which flies into the phone and lands as its button
 *   Dawn           white ink blooms from the phone → light theme, 07:40
 *   Morning        Ask Ink unfolds out of the search box as a chat · end card
 */

type R = { x: number; y: number; w: number; h: number }
const toS = (c: Cam, r: R): R => ({ x: (r.x - c.x) * c.s + 960, y: (r.y - c.y) * c.s + 540, w: r.w * c.s, h: r.h * c.s })
const ptS = (c: Cam, x: number, y: number) => [(x - c.x) * c.s + 960, (y - c.y) * c.s + 540] as const
const BLACK = '#0e0e0e'
const spring = (x: number) => (x <= 0 ? 0 : x >= 1 ? 1 : 1 - Math.exp(-6.5 * x) * Math.cos(9 * x))
const MORPH = 0.55
const hex = (h: string) => [1, 3, 5].map((i) => parseInt(h.slice(i, i + 2), 16))
const mix = (a: string, b: string, k: number) => {
  const A = hex(a), B = hex(b)
  return `rgb(${A.map((v, i) => Math.round(lerp(v, B[i], cl(k)))).join(' ')})`
}
const typed = (s: string, p: number) => s.slice(0, Math.round(s.length * cl(p)))

/* --------------------------------------------------------------- 3D Ink */
// Pre-rendered from the 3D model (experiments/octopus) as 448px frames, 8 per row.
// 'finale' is one continuous move (spin → fierce → relax → jet) so the ending has no seams.
const SHEETS = { spin: { n: 32, fps: 24 }, puff: { n: 27, fps: 24 }, finale: { n: 89, fps: 24 } } as const
type Seq = keyof typeof SHEETS
export const SHEET_URLS = (Object.keys(SHEETS) as Seq[]).map((k) => `reel/ink-${k}.webp`)
const FR = 448
/** The 3D octopus at a given size: large for hero moments, medium inside the story. */
function Ink3D({ seq, t, x, y, size, loop = false, o = 1 }: { seq: Seq; t: number; x: number; y: number; size: number; loop?: boolean; o?: number }) {
  const { n, fps } = SHEETS[seq]
  let f = Math.floor(t * fps)
  f = loop ? ((f % n) + n) % n : Math.min(n - 1, Math.max(0, f))
  const cols = 8, rows = Math.ceil(n / 8)
  if (size < 2 || o <= 0) return null
  return (
    <svg x={x - size / 2} y={y - size / 2} width={size} height={size} viewBox={`${(f % cols) * FR} ${Math.floor(f / cols) * FR} ${FR} ${FR}`} opacity={o} overflow="hidden">
      <image href={`reel/ink-${seq}.webp`} width={cols * FR} height={rows * FR} />
    </svg>
  )
}

/* ------------------------------------------------------------ hero box */
type Layer = (lt: number) => ReactNode
/** `glide`: a long ease-in-out move on an arc instead of the snappy spring (for flights across the frame). */
type Key = { at: number; cx?: number; cy?: number; w?: number; h?: number; r?: number; fill?: string; L?: Layer; dw?: number; jump?: boolean; hide?: boolean; glide?: { dur: number; arc: number } }

/** One morphing object: spring-interpolated rect, content scaled to its width, instant content swaps. */
function Hero({ t, keys, presses = [], shadow = 0.25 }: { t: number; keys: Key[]; presses?: number[]; shadow?: number }) {
  let i = -1
  keys.forEach((k, j) => { if (t >= k.at) i = j })
  if (i < 0 || keys[i].hide) return null
  const cur = keys[i]
  const prevK = i > 0 && !keys[i - 1].hide && !cur.jump ? keys[i - 1] : null
  const lt = t - cur.at
  const g = prevK ? cur.glide : undefined
  const q = g ? eIO(cl(lt / g.dur)) : prevK ? spring(lt / MORPH) : cur.jump ? 1 : spring(lt / MORPH)
  const from = prevK ?? { ...cur, w: 0, h: 0, r: 0 }
  const cx = lerp(from.cx!, cur.cx!, q), cy = lerp(from.cy!, cur.cy!, q) - (g ? g.arc * Math.sin(Math.PI * q) : 0)
  const w = Math.max(0, lerp(from.w!, cur.w!, q)), h = Math.max(0, lerp(from.h!, cur.h!, q))
  const r = Math.min(w / 2, h / 2, lerp(from.r ?? 30, cur.r ?? 30, q))
  const fill = prevK ? mix(prevK.fill ?? BLACK, cur.fill ?? BLACK, eOut(pr(lt, 0, 0.15))) : cur.fill ?? BLACK
  const startOf = (j: number) => {
    let s = j
    while (s > 0 && keys[s - 1].L === keys[j].L && !keys[s - 1].hide) s--
    return keys[s].at
  }
  const swap = prevK && prevK.L !== cur.L
  const inO = swap ? pr(lt, 0.1, 0.28) : 1
  const outO = swap ? 1 - pr(lt, 0, 0.12) : 0
  const pz = presses.find((p) => t >= p && t <= p + 0.28)
  const sq = pz !== undefined ? 1 - 0.07 * Math.sin(Math.PI * pr(t, pz, pz + 0.28)) : 1
  if (w < 1) return null
  const id = `hero${Math.round(cur.at * 100)}`
  return (
    <g transform={`translate(${cx} ${cy}) scale(${sq}) translate(${-cx} ${-cy})`}>
      {shadow > 0 && <rect x={cx - w / 2} y={cy - h / 2 + 22} width={w} height={h} rx={r} fill="#000" opacity={shadow} filter="url(#soft)" />}
      <rect x={cx - w / 2} y={cy - h / 2} width={w} height={h} rx={r} fill={fill} />
      <clipPath id={id}><rect x={cx - w / 2} y={cy - h / 2} width={w} height={h} rx={r} /></clipPath>
      <g clipPath={`url(#${id})`}>
        {swap && outO > 0 && prevK!.L && (
          <g opacity={outO} transform={`translate(${cx} ${cy}) scale(${w / prevK!.dw!})`}>{prevK!.L(t - startOf(i - 1))}</g>
        )}
        {cur.L && inO > 0 && (
          <g opacity={inO} transform={`translate(${cx} ${cy}) scale(${(w / cur.dw!) * (0.96 + 0.04 * inO)})`}>{cur.L(t - startOf(i))}</g>
        )}
      </g>
    </g>
  )
}

const Snap = ({ t, at, x = 0, y = 0, children }: { t: number; at: number; x?: number; y?: number; children: ReactNode }) => {
  const e = eBack(pr(t, at, at + 0.28))
  if (e <= 0) return null
  return <g opacity={cl(e * 3)} transform={`translate(${x} ${y}) scale(${0.6 + 0.4 * e}) translate(${-x} ${-y})`}>{children}</g>
}
/* ------------------------------------------------------- box model */
// Every component below is laid out on one scale: hero cards inset 48, chat 32,
// gaps 24 / 16 / 12, pills and bubbles sized from measured text with even padding,
// and text placed by cap height so it is optically centered in its box.
const PAD = 48

function Pill({ x, y, label, fill, color, stroke, size = 24, h, padX, anchor = 'start' }: { x: number; y: number; label: string; fill: string; color: string; stroke?: string; size?: number; h?: number; padX?: number; anchor?: 'start' | 'middle' | 'end' }) {
  const H = h ?? Math.round(size * 2.2)
  const px = padX ?? Math.round(size * 0.95)
  const W = textW(label, size, 620) + px * 2
  const x0 = anchor === 'start' ? x : anchor === 'end' ? x - W : x - W / 2
  return (
    <g>
      <rect x={x0} y={y} width={W} height={H} rx={H / 2} fill={fill} stroke={stroke} strokeWidth={stroke ? 2 : 0} />
      <Tx x={x0 + W / 2} y={y + H / 2 + mid(size)} size={size} w={620} anchor="middle" fill={color}>{label}</Tx>
    </g>
  )
}
const pillW = (label: string, size = 24, padX?: number) => textW(label, size, 620) + (padX ?? Math.round(size * 0.95)) * 2

/** A text box with the same padding on all four sides; sized from the full text so typing never reflows it. */
const bubbleSize = (full: string[], size: number, lineH: number, pad: number) => ({
  w: Math.max(...full.map((l) => textW(l, size))) + pad * 2,
  h: pad * 2 + capTop(size) + (full.length - 1) * lineH + size * 0.22,
})
function Bubble({ x, y, shown, full, size, lineH, pad, fill, color, align = 'left', tail }: { x: number; y: number; shown: string[]; full: string[]; size: number; lineH: number; pad: number; fill: string; color: string; align?: 'left' | 'right'; tail?: 'tl' | 'tr' | 'br' | 'bl' }) {
  const { w, h } = bubbleSize(full, size, lineH, pad)
  const x0 = align === 'left' ? x : x - w
  const r = Math.min(22, h / 2), t = 6
  const R = { tl: tail === 'tl' ? t : r, tr: tail === 'tr' ? t : r, br: tail === 'br' ? t : r, bl: tail === 'bl' ? t : r }
  const d = `M${x0 + R.tl} ${y}H${x0 + w - R.tr}Q${x0 + w} ${y} ${x0 + w} ${y + R.tr}V${y + h - R.br}Q${x0 + w} ${y + h} ${x0 + w - R.br} ${y + h}H${x0 + R.bl}Q${x0} ${y + h} ${x0} ${y + h - R.bl}V${y + R.tl}Q${x0} ${y} ${x0 + R.tl} ${y}Z`
  return (
    <g>
      <path d={d} fill={fill} />
      {shown.map((l, i) => <Tx key={i} x={x0 + pad} y={y + pad + capTop(size) + i * lineH} size={size} fill={color}>{l}</Tx>)}
    </g>
  )
}
/** Split a typed-out character count across lines. */
const typeLines = (full: string[], p: number) => {
  let n = Math.round(full.join('').length * cl(p))
  return full.map((l) => { const s = l.slice(0, Math.max(0, n)); n -= l.length; return s })
}


/** Caption that belongs to a place on screen: a bold word and a plain line, quick rise in and out. */
function Cap({ t, a, b, x, y, title, line, P, size = 72, inline }: { t: number; a: number; b: number; x: number; y: number; title: string; line?: string; P: Pal; size?: number; inline?: boolean }) {
  if (t < a || t > b) return null
  const i = eOut(pr(t, a, a + 0.35))
  const o = eIO(pr(t, b - 0.25, b))
  const op = i * (1 - o)
  const dy = (1 - i) * 18 - o * 12
  return (
    <g opacity={op} transform={`translate(0 ${dy})`}>
      <Tx x={x} y={y} size={size} w={700} fill={P.fg} ls={-size * 0.02}>{title}</Tx>
      {line && (inline
        ? <Tx x={x + textW(title, size, 700) - size * 0.02 * title.length + SP.lg} y={y} size={size * 0.62} fill={P.fg2}>{line}</Tx>
        : <Tx x={x + 3} y={y + SP.md + size * 0.42} size={30} fill={P.fg2}>{line}</Tx>)}
    </g>
  )
}

/* ---------------------------------------------------------- hero layers */
const D = DARK, Lt = LIGHT

// Scan for gaps: icon + label, even 40 padding.
const SCAN = { size: 40, icon: 64, gap: 18, pad: 40 }
const scanSize = () => ({ w: SCAN.pad * 2 + SCAN.icon + SCAN.gap + textW('Scan for gaps', SCAN.size, 620), h: 128 })
const lyScan: Layer = (t) => {
  const { w } = scanSize()
  const L = -w / 2 + SCAN.pad
  return (<g>{t < 0.72 && <Octo x={L + SCAN.icon / 2} y={0} size={SCAN.icon} animate={false} />}<Tx x={L + SCAN.icon + SCAN.gap} y={mid(SCAN.size)} size={SCAN.size} w={620} fill={D.fg}>Scan for gaps</Tx></g>)
}
// Mirrors the dashboard Kpi card (302×200, inset 28) so the lift-out is seamless.
const kpiMini = (v: string): Layer => () => (
  <g>
    <Tx x={-123} y={-100 + 28 + capTop(58)} size={58} w={660} fill={Lt.fg} ls={-1}>{v}</Tx>
    <Tx x={-123} y={100 - 28 - 4} size={21} fill={Lt.fg2}>Coverage</Tx>
  </g>
)
const lyKpi78 = kpiMini('78%')
// Flies back to its slot counting up: the fix is what moves the number.
const lyKpiUp: Layer = (t) => kpiMini(`${Math.round(lerp(78, 95, eOut(pr(t, 0.1, 0.7))))}%`)(t)

// Coverage: header row (label + chip) / big number + goal / bar, inset 48.
const COV = { w: 880, h: 322 }
const lyCoverage: Layer = (t) => {
  const v = 78
  const L = -COV.w / 2 + PAD, R = COV.w / 2 - PAD, T = -COV.h / 2 + PAD, B = COV.h / 2 - PAD
  const headH = 48, hc = T + headH / 2
  const num = T + headH + 28 + capTop(130)
  const barW = R - L
  return (
    <g>
      <Tx x={L} y={hc + mid(30)} size={30} fill={Lt.fg2}>Endpoint coverage</Tx>
      <Tx x={L - 6} y={num} size={130} w={700} fill={Lt.fg} ls={-4}>{Math.round(v)}%</Tx>
      <Tx x={R} y={num} size={26} anchor="end" fill={Lt.fg3}>goal 95%</Tx>
      <rect x={L} y={B - 20} width={barW} height={20} rx={10} fill={Lt.sunken} />
      <rect x={L} y={B - 20} width={barW * (v / 100)} height={20} rx={10} fill={Lt.pri} />
      <rect x={L + barW * 0.95 - 2} y={B - 30} width={4} height={40} rx={2} fill={Lt.fg} />
      <Snap t={t} at={0.9} x={R - pillW('107 unprotected', 22) / 2} y={hc}>
        <Pill x={R} y={T} h={headH} anchor="end" size={22} label="107 unprotected" fill={Lt.secSoft} color={Lt.sec} />
      </Snap>
    </g>
  )
}

// Ink suggestion: avatar | text column (2 lines, caption, buttons), inset 48.
const SUG = { avatar: 88, size: 34, lineH: 46, btn: 26, btnH: 64, lines: ['107 laptops have no endpoint agent.', 'All are in Intune, so I can push it.'], act: 'Deploy agent', done: 'Deploying', alt: 'See the 107' }
const sugSize = () => {
  const btnRow = btnW(SUG.act, SUG.btn, 30, SUG.done) + SP.sm + pillW(SUG.alt, SUG.btn, 30)
  const col = Math.max(...SUG.lines.map((l) => textW(l, SUG.size)), btnRow)
  const content = capTop(SUG.size) + SUG.lineH + 40 + SP.lg + SUG.btnH
  return { w: PAD * 2 + SUG.avatar + SP.lg + col, h: Math.round(PAD * 2 + content) }
}
const lySuggest: Layer = (t) => {
  const { w, h } = sugSize()
  const done = t > 1.0
  const pz = pr(t, 0.85, 1.1)
  const L = -w / 2 + PAD, T = -h / 2 + PAD
  const X = L + SUG.avatar + SP.lg
  const b1 = T + capTop(SUG.size), b2 = b1 + SUG.lineH, b3 = b2 + 40, bt = b3 + SP.lg
  const w1 = btnW(SUG.act, SUG.btn, 30, SUG.done)
  return (
    <g>
      <rect x={-w / 2} y={-h / 2} width={w} height={h} fill={Lt.secSoft} />
      <Octo x={L + SUG.avatar / 2} y={T + SUG.avatar / 2} size={SUG.avatar} />
      <Tx x={X} y={b1} size={SUG.size} fill={Lt.fg}>{SUG.lines[0]}</Tx>
      <Tx x={X} y={b2} size={SUG.size} fill={Lt.fg}>{SUG.lines[1]}</Tx>
      <Tx x={X} y={b3} size={24} w={600} fill={Lt.sec}>Ink suggests · undo anytime</Tx>
      <Btn x={X} y={bt} w={w1} h={SUG.btnH} size={SUG.btn} label={SUG.act} doneLabel={SUG.done} P={Lt} primary press={pz} done={done} />
      <Pill x={X + w1 + SP.sm} y={bt} h={SUG.btnH} size={SUG.btn} padX={30} label={SUG.alt} fill="none" stroke={Lt.lineS} color={Lt.fg} />
    </g>
  )
}
export const SUG_BTN = () => { const { w, h } = sugSize(); return { x: -w / 2 + PAD + SUG.avatar + SP.lg + btnW(SUG.act, SUG.btn, 30, SUG.done) / 2, y: -h / 2 + PAD + capTop(SUG.size) + SUG.lineH + 40 + SP.lg + SUG.btnH / 2 } }

const lyRow: Layer = () => (
  <g>
    <Glyph sev="critical" x={-370} y={0} s={18} fill={D.fg} />
    <Tx x={-338} y={mid(26)} size={26} w={640} fill={D.fg}>Impossible travel for m.chen</Tx>
  </g>
)

// Ink's read: avatar | 3 lines | confidence ring, then an evidence chip row; inset 48.
const READ = { avatar: 96, size: 31, lineH: 46, ring: 140, chip: 21, chipH: 44, lines: ['Sign-ins from Rotterdam and Lagos,', '4 minutes apart. The Lagos session', 'used a token from before the reset.'], chips: ['Okta sign-in logs', 'Token 7f3a', 'HR: not travelling'] }
const readSize = () => {
  const col = Math.max(...READ.lines.map((l) => textW(l, READ.size)))
  const top = Math.max(capTop(READ.size) + READ.lineH * 2 + 8, READ.ring)
  return { w: Math.round(PAD * 2 + READ.avatar + SP.lg + col + 40 + READ.ring), h: Math.round(PAD * 2 + top + SP.lg + READ.chipH) }
}
const lyRead: Layer = (t) => {
  const { w, h } = readSize()
  const L = -w / 2 + PAD, R = w / 2 - PAD, T = -h / 2 + PAD, B = h / 2 - PAD
  const X = L + READ.avatar + SP.lg
  const shown = typeLines(READ.lines, pr(t, 0.25, 1.15))
  const ring = eOut(pr(t, 1.05, 1.65))
  const r = (READ.ring - 12) / 2, C = 2 * Math.PI * r
  const cx = R - READ.ring / 2, cy = T + READ.ring / 2
  let chipX = X
  return (
    <g>
      <Octo x={L + READ.avatar / 2} y={T + READ.avatar / 2} size={READ.avatar} />
      {shown.map((l, i) => <Tx key={i} x={X} y={T + capTop(READ.size) + i * READ.lineH} size={READ.size} fill={D.fg}>{l}</Tx>)}
      <circle cx={cx} cy={cy} r={r} fill="none" stroke={D.line} strokeWidth={12} />
      <circle cx={cx} cy={cy} r={r} fill="none" stroke={D.sec} strokeWidth={12} strokeLinecap="round" strokeDasharray={C} strokeDashoffset={C * (1 - 0.97 * ring)} transform={`rotate(-90 ${cx} ${cy})`} />
      <Tx x={cx} y={cy + mid(32)} size={32} w={700} anchor="middle" fill={D.fg}>{Math.round(97 * ring)}%</Tx>
      {READ.chips.map((c, i) => {
        const cw = pillW(c, READ.chip, 18)
        const x = chipX
        chipX += cw + SP.sm
        return (
          <Snap key={c} t={t} at={1.55 + i * 0.1} x={x + cw / 2} y={B - READ.chipH / 2}>
            <Pill x={x} y={B - READ.chipH} h={READ.chipH} size={READ.chip} padX={18} label={c} fill="none" stroke={D.lineS} color={D.fg2} />
          </Snap>
        )
      })}
    </g>
  )
}

// Sign-in map: title / dot-grid map / footer, inset 40.
const MAP = { w: 760, h: 460, pad: 40 }
const lyMap: Layer = (t) => {
  const L = -MAP.w / 2 + MAP.pad, T = -MAP.h / 2 + MAP.pad, B = MAP.h / 2 - MAP.pad
  const arc = eIO(pr(t, 0.25, 0.95))
  const a = { x: -200, y: 0 }, b = { x: 190, y: 70 }
  const d = `M${a.x} ${a.y}Q${(a.x + b.x) / 2 + 60} ${a.y - 160} ${b.x} ${b.y}`
  return (
    <g>
      <Tx x={L} y={T + capTop(28)} size={28} w={620} fill={D.fg}>Sign-ins · m.chen</Tx>
      {Array.from({ length: 13 * 5 }).map((_, i) => <circle key={i} cx={-318 + (i % 13) * 53} cy={-120 + Math.floor(i / 13) * 52} r={2.6} fill={D.lineS} />)}
      <path d={d} fill="none" stroke={D.fg} strokeWidth={5} strokeLinecap="round" pathLength={1000} strokeDasharray={`${1000 * arc} 1000`} />
      <circle cx={a.x} cy={a.y} r={11} fill={D.fg} />
      <Tx x={a.x} y={a.y + 24 + capTop(22)} size={22} anchor="middle" fill={D.fg2}>Rotterdam 03:06</Tx>
      <Snap t={t} at={0.9} x={b.x} y={b.y}>
        <circle cx={b.x} cy={b.y} r={11} fill={D.pri} />
        <Tx x={b.x} y={b.y + 24 + capTop(22)} size={22} anchor="middle" fill={D.fg2}>Lagos 03:10</Tx>
      </Snap>
      <Snap t={t} at={1.05} x={-180} y={B - 14}><Tx x={L} y={B - 4} size={38} w={700} fill={D.fg}>4 min · 4,750 km</Tx></Snap>
    </g>
  )
}

// Respond: Ink presses its own button (a pre-approved containment playbook), the SOC co-signs,
// and the done state flies to Maya's phone as a silent record, not a 3am approval.
const REV = { size: 42, padX: 56, h: 120 }
const revSize = () => ({ w: textW('Revoke all sessions', REV.size, 650) + REV.padX * 2, h: REV.h })
const lyRevoke: Layer = () => <Tx x={0} y={mid(REV.size)} size={REV.size} w={650} anchor="middle" fill={D.onPri}>Revoke all sessions</Tx>
/** Done state, drawn like the phone's done Btn (check + label centred as one group). */
const lyRevoked: Layer = () => {
  const ck = REV.size * 0.85, gap = REV.size * 0.45
  const x0 = -(ck + gap + textW(PHONE_DONE, REV.size, 600)) / 2
  return (
    <g>
      <path d={`M${x0} 0l${ck * 0.36} ${ck * 0.36} ${ck * 0.64} ${-ck * 0.7}`} fill="none" stroke={D.fg2} strokeWidth={REV.size * 0.13} strokeLinecap="round" strokeLinejoin="round" />
      <Tx x={x0 + ck + gap} y={mid(REV.size)} size={REV.size} w={600} fill={D.fg2}>{PHONE_DONE}</Tx>
    </g>
  )
}
const doneSize = () => ({ w: textW(PHONE_DONE, REV.size, 600) + REV.size * 1.3 + REV.padX * 2, h: REV.h })
/** dw at the phone slot so the label lands at exactly the phone button's 20px type. */
const DONE_DW = () => BTN_SLOT.w * (REV.size / (20 * PH_S))
const SOC_CHIP = 'Checked by Priya · Inkwell SOC'
const lySearch: Layer = () => (
  <g style={{ color: Lt.fg3 }}>
    <g transform={`translate(${-113 + 16} -10)`}><Icon name="search" size={20} /></g>
    <Tx x={-113 + 16 + 20 + 10} y={mid(19)} size={19} fill={Lt.fg3}>Search or ask Ink</Tx>
  </g>
)

// Ask Ink chat: header / divider / user bubble (right) / Ink row (avatar + bubble) / actions / input. Inset 32.
const CHAT = { w: 900, pad: SP.xl }
const chatAnswer = ['43 alerts overnight: 41 closed, 2 contained.', 'I revoked m.chen’s sessions at 03:12 and', 're-locked the invoices bucket at 03:20.', 'Priya on our SOC checked both. Nothing', 'needs you, and either can be undone.']
/** Chat height from its parts: header, divider, user bubble, Ink bubble, actions, input. */
const chatSize = () => {
  const user = bubbleSize(['what happened overnight?'], 22, 0, 16), ink = bubbleSize(chatAnswer, 24, 34, 20)
  const h = CHAT.pad + 40 + SP.md + SP.lg + user.h + SP.md + ink.h + SP.md + 48 + SP.xl + 60 + CHAT.pad
  return { w: CHAT.w, h: Math.round(h) }
}
/** Where Ink's answer avatar sits inside the chat (chat-local). The finale launches from here. */
const chatAvatar = () => {
  const { h: CH } = chatSize()
  const L = -CHAT.w / 2 + CHAT.pad, T = -CH / 2 + CHAT.pad
  const uTop = T + 40 + SP.md + SP.lg
  const iTop = uTop + bubbleSize(['what happened overnight?'], 22, 0, 16).h + SP.md
  return { x: L + 18, y: iTop + 18 }
}
const CHAT_AT = { cx: 1150, cy: 520 }
const lyChat: Layer = (t) => {
  const q = 'what happened overnight?'
  const sent = t > 1.6
  const { h: CH } = chatSize()
  const L = -CHAT.w / 2 + CHAT.pad, R = CHAT.w / 2 - CHAT.pad, T = -CH / 2 + CHAT.pad, B = CH / 2 - CHAT.pad
  const headH = 40
  const divY = T + headH + SP.md
  const uTop = divY + SP.lg
  const user = bubbleSize([q], 22, 0, 16)
  const iTop = uTop + user.h + SP.md
  const av = 36
  const ix = L + av + SP.sm
  const ink = bubbleSize(chatAnswer, 24, 34, 20)
  const aTop = iTop + ink.h + SP.md
  const inH = 60
  return (
    <g>
      <Octo x={L + headH / 2} y={T + headH / 2} size={headH} />
      <Tx x={L + headH + SP.sm} y={T + headH / 2 + mid(26)} size={26} w={640} fill={Lt.fg}>Ask Ink</Tx>
      <line x1={-CHAT.w / 2} x2={CHAT.w / 2} y1={divY} y2={divY} stroke={Lt.line} strokeWidth={2} />
      {sent && (
        <Snap t={t} at={1.6} x={R - user.w / 2} y={uTop + user.h / 2}>
          <Bubble x={R} y={uTop} align="right" tail="br" shown={[q]} full={[q]} size={22} lineH={0} pad={16} fill={Lt.inv} color={Lt.onInv} />
        </Snap>
      )}
      {t > 1.9 && (
        <Snap t={t} at={1.9} x={ix + ink.w / 2} y={iTop + ink.h / 2}>
          {t < 6.0 && <Octo x={L + av / 2} y={iTop + av / 2} size={av} animate={false} />}
          <Bubble x={ix} y={iTop} tail="tl" shown={typeLines(chatAnswer, pr(t, 2.0, 3.6))} full={chatAnswer} size={24} lineH={34} pad={20} fill={Lt.secSoft} color={Lt.fg} />
        </Snap>
      )}
      <Snap t={t} at={3.7} x={ix + 120} y={aTop + 24}>
        <Pill x={ix} y={aTop} h={48} size={21} padX={22} label="Open report" fill={Lt.pri} color={Lt.onPri} />
        <Pill x={ix + pillW('Open report', 21, 22) + SP.sm} y={aTop} h={48} size={21} padX={22} label="Undo…" fill="none" stroke={Lt.lineS} color={Lt.fg} />
      </Snap>
      <rect x={L} y={B - inH} width={R - L} height={inH} rx={inH / 2} fill={Lt.sunken} />
      <Tx x={L + SP.lg} y={B - inH / 2 + mid(24)} size={24} fill={sent ? Lt.fg3 : Lt.fg}>{sent ? 'Ask a follow-up' : typed(q, pr(t, 0.3, 1.3))}</Tx>
      <circle cx={R - inH / 2} cy={B - inH / 2} r={inH / 2 - 8} fill={sent ? Lt.lineS : Lt.pri} />
      <g transform={`translate(${R - inH / 2 - 10} ${B - inH / 2 - 10})`} style={{ color: '#fff' }}><Icon name="send" size={20} /></g>
    </g>
  )
}

/* ================================================================== DAY */
const CAM_DAY: [number, number, number, number][] = [[0, 960, 540, 1.15], [3.0, 960, 540, 1.15], [4.6, 960, 540, 0.86], [6.0, 960, 540, 0.86], [7.0, 1150, 560, 0.8], [9.9, 1150, 560, 0.8], [10.5, 960, 540, 0.86], [20, 960, 540, 0.86]]
const camDay = (t: number) => camAt(t, CAM_DAY)
const KPI_SLOT = toS(camAt(10.6, CAM_DAY), KPI1)
const SCAN_ICON = [960 - scanSize().w / 2 + SCAN.pad + SCAN.icon / 2, 520] as const
/** Scan → thinking → briefing: small 3D Ink pops out of the Scan pill's icon, thinks (jellyfish
 *  pulses) over the assembling desktop, then swims into the briefing card's avatar slot, tracking
 *  the camera, and hands off to the 2D avatar there. Replaces the old spinner. */
function ScanInk({ t }: { t: number }) {
  const cam = camDay(t)
  const slot = ptS(cam, BRIEF.x + 56, BRIEF.y + 56)
  const k1 = eOut(pr(t, 2.92, 3.3))
  const k2 = eIO(pr(t, 3.6, 4.22))
  const x = lerp(lerp(SCAN_ICON[0], 960, k1), slot[0], k2)
  const y = lerp(lerp(SCAN_ICON[1], 500, k1), slot[1], k2) - 40 * Math.sin(Math.PI * k2)
  const size = lerp(lerp(120, 300, k1), 56 * cam.s * 2.1, k2)
  return <Ink3D seq="puff" t={t - 2.92} loop x={x} y={y} size={size} o={1 - pr(t, 4.2, 4.36)} />
}
const HERO_R = { cx: 1300, cy: 500 }

function Day({ t }: { t: number }) {
  const cam = camDay(t)
  const lifted = t >= 6.0 && t < 10.75
  const veil = 0.9 * Math.min(pr(t, 6.1, 6.6), 1 - pr(t, 9.9, 10.4))
  return (
    <g>
      <rect width={1920} height={1080} fill={Lt.stage} />
      {t > 3.0 && (
        <g transform={camT(cam)}>
          <Overview P={Lt} appear={pr(t, 3.1, 4.4)} coverage={t < 10.75 ? '78%' : '95%'} hideKpi1={lifted} inkO={pr(t, 4.18, 4.34)} />
        </g>
      )}
      {veil > 0 && <rect width={1920} height={1080} fill={Lt.stage} opacity={veil} />}
      <Hero
        t={t}
        presses={[2.9, 10.55]}
        keys={[
          { at: 2.25, cx: 960, cy: 520, ...scanSize(), r: 64, L: lyScan, dw: scanSize().w },
          // On press the pill folds away into its own octo icon, where 3D Ink takes over (ScanInk).
          { at: 3.0, cx: SCAN_ICON[0], cy: 520, w: 0, h: 0, r: 0, L: lyScan, dw: scanSize().w },
          { at: 3.12, hide: true },
          { at: 6.0, jump: true, cx: KPI_SLOT.x + KPI_SLOT.w / 2, cy: KPI_SLOT.y + KPI_SLOT.h / 2, w: KPI_SLOT.w, h: KPI_SLOT.h, r: 24, fill: Lt.surface, L: lyKpi78, dw: 302 },
          { at: 6.25, ...HERO_R, ...COV, r: 44, fill: Lt.surface, L: lyCoverage, dw: COV.w },
          { at: 8.5, ...HERO_R, ...sugSize(), r: 44, fill: Lt.secSoft, L: lySuggest, dw: sugSize().w },
          { at: 10.0, cx: KPI_SLOT.x + KPI_SLOT.w / 2, cy: KPI_SLOT.y + KPI_SLOT.h / 2, w: KPI_SLOT.w, h: KPI_SLOT.h, r: 24, fill: Lt.surface, L: lyKpiUp, dw: 302 },
          { at: 10.75, hide: true },
        ]}
      />
      {t < 2.5 && <DropIntro t={t} />}
      {t > 2.92 && t < 4.4 && <ScanInk t={t} />}
      <Cap t={t} a={4.2} b={5.9} x={ptS(cam, WIN.x, 0)[0]} y={1012} size={44} inline title="Pre-empt" line="Ink keeps watch all day." P={Lt} />
      <Cap t={t} a={6.5} b={8.45} x={150} y={470} title="Pre-empt" line="Ink finds the gaps first." P={Lt} />
      <Cap t={t} a={8.55} b={9.95} x={150} y={470} title="Pre-empt" line="…and fixes them with one tap." P={Lt} />
    </g>
  )
}
function DropIntro({ t }: { t: number }) {
  const fall = pr(t, 0.2, 0.75)
  const bloom = pr(t, 0.75, 1.3)
  return (
    <g>
      {fall < 1 && <ellipse cx={960} cy={lerp(-60, 520, fall * fall)} rx={12} ry={12 + 14 * fall} fill="#060606" />}
      {bloom > 0 && (
        <g filter="url(#goo)" opacity={1 - pr(t, 1.2, 1.5)}>
          <Blobs blobs={bloomBlobs(960, 520, bloom, 110, 3)} fill="#060606" />
        </g>
      )}
      {[0, 1].map((i) => {
        const q = pr(t, 0.75 + i * 0.15, 1.6 + i * 0.15)
        return q > 0 && q < 1 ? <circle key={i} cx={960} cy={520} r={110 + 260 * eOut(q)} fill="none" stroke={i ? Lt.sec : Lt.pri} strokeWidth={3} opacity={1 - q} /> : null
      })}
      {/* Large 3D Ink springs out of the splash, spins, then shrinks into the Scan button's icon. */}
      {t > 0.95 && t < 2.45 && (() => {
        const pop = eBack(pr(t, 0.95, 1.3))
        const k = eIO(pr(t, 2.1, 2.38))
        return <Ink3D seq="spin" t={t - 0.95} x={lerp(960, 760, k)} y={lerp(470, 520, k)} size={lerp(560 * pop, 110, k)} o={1 - pr(t, 2.3, 2.42)} />
      })()}
    </g>
  )
}

/* ================================================================ NIGHT */
const N0 = 11.0
const CAM_N: [number, number, number, number][] = [[0, 960, 540, 0.86], [2.2, 960, 540, 0.86], [3.0, 1080, 520, 1.0], [6.4, 1080, 520, 1.0], [7.3, 1250, 560, 0.8], [10.8, 1250, 560, 0.8], [11.8, 1500, 540, 0.62], [30, 1500, 540, 0.62]]
const camN = (n: number) => camAt(n, CAM_N)
const ROW_SLOT = toS(camN(6.6), { x: 880, y: survivorY[0], w: 820, h: 64 })
const PH_X = 1220, PH_Y = 110, PH_S = 0.98
const BTN_SLOT = { x: PH_X + PHONE_BTN.x * PH_S, y: PH_Y + PHONE_BTN.y * PH_S, w: PHONE_BTN.w * PH_S, h: PHONE_BTN.h * PH_S }
const HERO_L = { cx: 700, cy: 500 }

function AlertsView({ n }: { n: number }) {
  const P = D
  const scroll = lerp(-900, 30 * 74, eIO(pr(n, 2.2, 4.0)))
  const sweep = pr(n, 4.2, 5.0)
  const count = n < 5.0 ? Math.round(43 * eOut(pr(n, 2.3, 4.0))) : Math.round(lerp(43, 2, eOut(pr(n, 5.0, 5.6))))
  const collapse = eIO(pr(n, 5.6, 6.2))
  const lead = lerp(820, 1800, eIO(sweep))
  const rows = (tri: boolean) => flood.map((r, i) => {
    const base = 160 + i * 74 - scroll
    const keep = survivors.indexOf(i)
    if (!tri) return <FloodRow key={i} r={r} y={base} P={P} />
    if (keep === 0 && n >= 6.6) return null
    if (keep >= 0) return <FloodRow key={i} r={r} y={lerp(base, survivorY[keep], collapse)} P={P} emph={pr(n, 5.8, 6.2)} />
    return <FloodRow key={i} r={r} y={base} P={P} closed={1} collapse={collapse} />
  })
  const tri = sweep > 0
  return (
    <g>
      <Tx x={480} y={620} size={230} w={700} fill={P.fg} ls={-8}>{count}</Tx>
      <Tx x={488} y={690} size={36} fill={n > 5.3 ? P.fg : P.fg2}>{n > 5.3 ? 'to contain' : 'alerts tonight'}</Tx>
      <clipPath id="rowsClip"><rect x={860} y={120} width={880} height={860} /></clipPath>
      <g clipPath="url(#rowsClip)">
        {(!tri || sweep < 1) && rows(false)}
        {tri && (
          <>
            <clipPath id="sweepClip"><path d={inkEdge(lead, sweep, 2, 26)} /></clipPath>
            <g clipPath={sweep < 1 ? 'url(#sweepClip)' : undefined}>
              <rect x={860} y={120} width={880} height={860} fill={P.bg} />
              {rows(true)}
            </g>
            {sweep < 1 && <path d={inkEdge(lead, sweep, 2, 26)} fill="none" stroke={P.sec} strokeWidth={5} transform="translate(8 0)" />}
          </>
        )}
      </g>
      {tri && sweep < 1 && <Ink3D seq="puff" t={n - 4.2} loop x={lead - 30} y={500} size={340} />}
    </g>
  )
}

function Night({ n }: { n: number }) {
  const cam = camN(n)
  // Ink clicks Alerts at 1.8: the nav highlight springs down, then the pages slide across.
  const navA = spring(pr(n, 1.85, 2.3))
  const swap = eIO(pr(n, 1.9, 2.3))
  const alerts = n >= 2.3
  const veil = 0.88 * pr(n, 6.8, 7.3)
  const phoneIn = spring(pr(n, 11.2, 11.9) / 1)
  const landed = n >= 13.15
  return (
    <g>
      <rect width={1920} height={1080} fill={D.stage} />
      <g transform={camT(cam)}>
        {alerts ? (
          <Window P={D} active={1}><AlertsView n={n} /></Window>
        ) : (
          <>
            <Overview P={D} coverage="95%" lines={['On watch: 2,442 assets,', 'one octopus on the night shift.']} cta="Open alerts" link="What did you close?" nav={navA} out={swap} />
            {swap > 0 && <Window P={D} active={navA} chromeO={0}><g opacity={pr(swap, 0.45, 1)} transform={`translate(${70 * (1 - swap)} 0)`}><AlertsView n={n} /></g></Window>}
          </>
        )}
      </g>
      {veil > 0 && <rect width={1920} height={1080} fill={D.stage} opacity={veil} />}
      {n > 11.1 && (
        <g transform={`translate(${(1 - phoneIn) * 760} 0)`}>
          <Phone P={D} x={PH_X} y={PH_Y} s={PH_S}>
            <PhoneDetail P={D} o={1} toast={pr(n, 13.4, 13.75)} hideBtn={!landed} />
          </Phone>
        </g>
      )}
      <Hero
        t={n}
        keys={[
          { at: 6.6, jump: true, cx: ROW_SLOT.x + ROW_SLOT.w / 2, cy: ROW_SLOT.y + ROW_SLOT.h / 2, w: ROW_SLOT.w, h: ROW_SLOT.h, r: 22, fill: D.surface, L: lyRow, dw: 820 },
          { at: 6.85, ...HERO_L, ...readSize(), r: 44, fill: D.secSoft, L: lyRead, dw: readSize().w },
          { at: 9.4, ...HERO_L, w: MAP.w, h: MAP.h, r: 44, fill: D.surface, L: lyMap, dw: MAP.w },
          { at: 11.0, cx: 860, cy: 600, ...revSize(), r: 60, fill: D.pri, L: lyRevoke, dw: revSize().w },
          { at: 11.5, cx: 860, cy: 600, ...doneSize(), r: 60, fill: D.sunken, L: lyRevoked, dw: doneSize().w },
          { at: 12.2, cx: BTN_SLOT.x + BTN_SLOT.w / 2, cy: BTN_SLOT.y + BTN_SLOT.h / 2, w: BTN_SLOT.w, h: BTN_SLOT.h, r: BTN_SLOT.h / 2, fill: D.sunken, L: lyRevoked, dw: DONE_DW(), glide: { dur: 0.95, arc: 14 } },
          { at: 13.15, hide: true },
        ]}
        presses={[11.38]}
        shadow={0.4}
      />
      {/* The managed part of MDR: a human analyst co-signs Ink's containment. */}
      {n > 11.6 && n < 12.4 && (() => {
        const cw = 48 + SP.sm + textW(SOC_CHIP, 24, 500) + 2 * SP.md, ch = 64
        const x = 860 - cw / 2, y = 600 + REV.h / 2 + SP.lg
        return (
          <g opacity={1 - pr(n, 12.15, 12.35)}>
            <Snap t={n} at={11.65} x={860} y={y + ch / 2}>
              <rect x={x} y={y} width={cw} height={ch} rx={ch / 2} fill={D.surface} stroke={D.lineS} strokeWidth={1.5} />
              <Avatar x={x + SP.md + 24} y={y + ch / 2} r={24} P={D} label="PR" />
              <Tx x={x + SP.md + 48 + SP.sm} y={y + ch / 2 + mid(24)} size={24} fill={D.fg}>{SOC_CHIP}</Tx>
            </Snap>
          </g>
        )
      })()}
      <Cap t={n} a={0.5} b={2.2} x={ptS(cam, WIN.x, 0)[0]} y={1012} size={44} inline title="Detect" line="03:10 · Ink is on the night shift." P={D} />
      <Cap t={n} a={7.3} b={9.35} x={1300} y={470} title="Detect" line="AI that shows its work." P={D} />
      <Cap t={n} a={9.45} b={10.95} x={1300} y={470} title="Detect" line="Impossible travel, in one look." P={D} />
      <Cap t={n} a={11.9} b={15.6} x={130} y={900} title="Respond" line="Contained in 2 minutes. You slept." P={D} />
    </g>
  )
}

/* ============================================================== MORNING */
const M0 = 26.4
const CAM_M: [number, number, number, number][] = [[0, 960, 540, 0.86], [2.1, 960, 540, 0.86], [2.8, 980, 540, 0.9], [7.6, 980, 540, 0.9], [8.3, 960, 540, 0.86], [20, 960, 540, 0.86]]
const camM = (m: number) => camAt(m, CAM_M)
const SEARCH_SLOT = toS(camM(1.9), { x: WIN.x + 24, y: WIN.y + 112, w: 226, h: 52 })

function Morning({ m }: { m: number }) {
  const av = chatAvatar()
  const AV = [CHAT_AT.cx + av.x, CHAT_AT.cy + av.y] as const
  const cam = camM(m)
  const veil = Math.min(1, 0.9 * pr(m, 2.2, 2.7) + pr(m, 7.6, 8.1))
  return (
    <g>
      <rect width={1920} height={1080} fill={Lt.stage} />
      <g transform={camT(cam)}>
        <Overview P={Lt} coverage="95%" lines={['Morning, Maya. Nothing needs you.', '2 contained overnight, both undoable.']} cta="Open report" link="What did you close?" />
      </g>
      {veil > 0 && <rect width={1920} height={1080} fill={Lt.stage} opacity={veil} />}
      {/* Exit: the chat is eaten by a goo mask that closes into Ink's avatar, with a lavender rim
          on the closing edge (clipped to the card so it never spills onto the stage). */}
      {m > 7.75 && m < 8.45 && (() => {
        // One wobbly blob centred on the avatar: lobes ride on the rim (all scaled to r, so nothing
        // detaches). It starts past the card's far corner and is sucked in, accelerating into Ink.
        const r = 880 * (1 - eIn(pr(m, 7.75, 8.25)))
        const spin = m * 2.2
        const blob = (k: number, add: number) => {
          const R = r * k + add
          if (R <= 0.5) return []
          return [{ x: AV[0], y: AV[1], r: R }, ...Array.from({ length: 7 }, (_, i) => {
            const a = spin + (i / 7) * Math.PI * 2 + Math.sin(i * 2.3) * 0.4
            return { x: AV[0] + Math.cos(a) * R * 0.62, y: AV[1] + Math.sin(a) * R * 0.62, r: R * (0.42 + 0.06 * Math.sin(i * 1.7 + m * 6)) }
          })]
        }
        const { w, h } = chatSize()
        return (
          <g>
            <clipPath id="chatCard"><rect x={CHAT_AT.cx - w / 2} y={CHAT_AT.cy - h / 2} width={w} height={h} rx={36} /></clipPath>
            <g clipPath="url(#chatCard)"><g filter="url(#goo)"><Blobs blobs={blob(1, 14)} fill={Lt.sec} /></g></g>
            <mask id="chatOut" maskUnits="userSpaceOnUse" x={0} y={0} width={1920} height={1080}>
              <rect width={1920} height={1080} fill="#000" />
              <g filter="url(#goo)"><Blobs blobs={blob(1, 0)} fill="#fff" /></g>
            </mask>
          </g>
        )
      })()}
    <g mask={m > 7.75 ? 'url(#chatOut)' : undefined}>
      <Hero
        t={m}
        presses={[1.85]}
        keys={[
          { at: 1.95, jump: true, cx: SEARCH_SLOT.x + SEARCH_SLOT.w / 2, cy: SEARCH_SLOT.y + SEARCH_SLOT.h / 2, w: SEARCH_SLOT.w, h: SEARCH_SLOT.h, r: SEARCH_SLOT.h / 2, fill: Lt.surface, L: lySearch, dw: 226 },
          { at: 2.2, ...CHAT_AT, ...chatSize(), r: 36, fill: Lt.surface, L: lyChat, dw: CHAT.w },
          { at: 8.45, hide: true },
        ]}
      />
    </g>
      <Cap t={m} a={0.7} b={2.1} x={ptS(cam, WIN.x, 0)[0]} y={1012} size={44} inline title="Morning" line="07:40 · everything handled." P={Lt} />
      <Cap t={m} a={2.6} b={7.7} x={150} y={470} title="Ask Ink" line="Your night, in plain words." P={Lt} />
      {/* End card: large 3D Ink pops out of the collapsing chat and plays the finale in one take:
          spin → fierce → relax → jellyfish jet. On the jet squeeze it launches up and out of frame
          while a black ink plume blooms from the launch point and floods the screen. */}
      {m > 11.5 && (() => {
        const p = pr(m, 11.55, 12.5)
        return (
          <g>
            <g filter="url(#goo)"><Blobs blobs={bloomBlobs(960, 600, p, 2300, 11, 1.06)} fill={Lt.sec} /></g>
            <g filter="url(#goo)"><Blobs blobs={bloomBlobs(960, 600, p, 2300, 11)} fill="#050505" /></g>
            {p >= 1 && <rect width={1920} height={1080} fill="#050505" />}
          </g>
        )
      })()}
      {m > 8.2 && m < 12.3 && (() => {
        // Emerges from the avatar's spot in the chat (same size as the 2D avatar), then springs
        // out to centre stage at full size while the finale's spin starts.
        const k = spring(pr(m, 8.2, 8.9))
        const lift = 1150 * eIn(pr(m, 11.5, 12.15))
        return <Ink3D seq="finale" t={m - 8.25} x={lerp(AV[0], 960, k)} y={lerp(AV[1], 420, k) - lift} size={lerp(72, 680, k)} />
      })()}
      {m > 9.0 && m < 11.4 && (
        <g opacity={Math.min(pr(m, 9.0, 9.25), 1 - pr(m, 11.05, 11.35))} transform={`translate(0 ${(1 - eOut(pr(m, 9.0, 9.35))) * 14})`}>
          <Tx x={960} y={800} size={112} w={720} anchor="middle" fill={Lt.fg} ls={-3}>inkwell</Tx>
        </g>
      )}
    </g>
  )
}

/* ================================================================= INK */
/** Theme change: ink blooms from a point; a thin rim leads, the new theme is revealed behind it. */
function InkTurn({ p, at, ink, rim, children }: { p: number; at: readonly [number, number]; ink: string; rim: string; children: ReactNode }) {
  const blobs = bloomBlobs(at[0], at[1], p, 2400, 7)
  const band = bloomBlobs(at[0], at[1], p, 2400, 7, 1.045)
  const edge = bloomBlobs(at[0], at[1], p, 2400, 7, 1.065)
  return (
    <g>
      <g filter="url(#goo)"><Blobs blobs={edge} fill={rim} /></g>
      <g filter="url(#goo)"><Blobs blobs={band} fill={ink} /></g>
      <mask id="inkTurn" maskUnits="userSpaceOnUse" x={0} y={0} width={1920} height={1080}>
        <rect width={1920} height={1080} fill="#000" />
        <g filter="url(#goo)"><Blobs blobs={blobs} fill="#fff" /></g>
      </mask>
      <g mask="url(#inkTurn)">{children}</g>
    </g>
  )
}

const STORY_END = M0 + 13.0

/* ---------------------------------------------------------------- music
 * Soundtrack: "Inky Octopus", liquid drum & bass at 174 BPM (one bar = 240/174 s ≈ 1.379 s).
 * The song is three phrases at full energy, a lift at bar 15, then the drums drop out on bar 24
 * and it rings out to silence by ~37.5 s. Rather than re-time every key by hand, the player clock
 * is song time and a piecewise-linear map turns it into story time, pinning the story's beats to
 * downbeats:
 *   nightfall ink        → bar 8   (11.03 s)  phrase two
 *   Respond (Revoke pill) → bar 15  (20.69 s)  the lift   (falls out of the night segment's rate)
 *   dawn ink             → bar 18  (24.83 s)
 *   3D Ink pops out       → bar 24  (33.10 s)  the last hit, before the drums drop out
 * After the pop the story runs at 1:1, so the jet + black plume land as the tail fades out. */
/* TIMING LOCK: the SYNC pins, N0, M0, STORY_END, the morning pop (m 8.2) and everything after it
 * are fitted to the music. Visual fixes must work within existing beats; never move these. */
export const BAR = 240 / 174
const SYNC: [number, number][] = [ // [song s, story s]
  [0, 0],
  [8 * BAR, N0],
  [18 * BAR, M0],
  [24 * BAR, M0 + 8.2],
  [24 * BAR + (STORY_END - M0 - 8.2), STORY_END],
]
const mapT = (v: number, from: 0 | 1) => {
  const to = (1 - from) as 0 | 1
  for (let i = 1; i < SYNC.length; i++) {
    const a = SYNC[i - 1], b = SYNC[i]
    if (v <= b[from] || i === SYNC.length - 1) return a[to] + ((v - a[from]) / (b[from] - a[from])) * (b[to] - a[to])
  }
  return v
}
export const storyT = (song: number) => mapT(song, 0)
export const songT = (story: number) => mapT(story, 1)
export const SONG_URL = 'reel/inky-octopus.mp3'
/** Player length in song seconds: the plume has covered the frame and the tail is silent. */
export const DURATION = songT(STORY_END)

const STORY_CHAPTERS = [
  { id: 'preempt', label: 'Pre-empt', start: 0, desc: 'Day. Ink scans for gaps and finds 107 laptops without the endpoint agent. You approve the deploy; coverage climbs to 95%.' },
  { id: 'detect', label: 'Detect', start: N0, desc: 'Nightfall, 03:10. 43 alerts flood in; Ink closes 41. The account takeover on m.chen lifts out into Ink’s evidence and the sign-in map.' },
  { id: 'respond', label: 'Respond', start: N0 + 10.8, desc: 'Ink revokes the sessions itself at 03:12, a SOC analyst confirms, and the record lands silently on Maya’s phone with Undo.' },
  { id: 'morning', label: 'Ask Ink', start: M0, desc: 'Dawn. Ask Ink unfolds from the search box: 41 closed, 2 contained, nothing needs you.' },
  { id: 'end', label: 'End card', start: M0 + 7.9, desc: 'Ink spins, strikes a fierce pose and jets out under the inkwell wordmark; black ink ends the reel.' },
]
/** Chapter starts in song (player) seconds. */
export const CHAPTERS = STORY_CHAPTERS.map((c) => ({ ...c, start: songT(c.start) }))

/** The Alerts nav item on screen at the moment Ink clicks it. */
const NAV_ALERTS = () => ptS(camN(N0 + 1.8 - N0), WIN.x + 110, WIN.y + 200 + 58)
const cursorKeys = (): [number, number, number][] => { const sb = SUG_BTN(); return [
  [2.25, 1320, 820], [2.8, 1000, 526], [3.1, 1010, 540], [3.6, 1320, 820],
  [8.8, 1500, 920], [9.25, HERO_R.cx + sb.x, HERO_R.cy + sb.y], [9.6, HERO_R.cx + sb.x + 8, HERO_R.cy + sb.y + 8], [10.0, 1450, 880],
  [N0 + 1.0, 900, 820], [N0 + 1.7, NAV_ALERTS()[0], NAV_ALERTS()[1]], [N0 + 2.0, NAV_ALERTS()[0] + 8, NAV_ALERTS()[1] + 6], [N0 + 2.4, 760, 640],
  [M0 + 1.0, 900, 820], [M0 + 1.75, 390, 273], [M0 + 2.0, 400, 285], [M0 + 2.4, 800, 700],
] }
// At night the only pointer is Ink's own (lavender, name-tagged): nobody is awake, and nobody needs to be.
const CURSOR_ON: [number, number, boolean, boolean?][] = [[2.25, 3.6, false], [8.8, 10.0, false], [N0 + 1.0, N0 + 2.4, false, true], [M0 + 1.0, M0 + 2.4, false]]
const PRESSES = [2.9, 9.35, N0 + 1.8, M0 + 1.85]

/** `t` is song time; everything below runs on story time. */
export function StoryStage({ t: song, calm }: { t: number; calm: boolean }) {
  const t = storyT(song)
  const nightAt = ptS(camDay(N0), BRIEF.x + 62, BRIEF.y + 66)
  const dawnAt = [BTN_SLOT.x + BTN_SLOT.w / 2, BTN_SLOT.y + BTN_SLOT.h / 2] as const
  let body: ReactNode
  if (t < 0.7 && !calm) {
    body = (<g><rect width={1920} height={1080} fill="#050505" /><InkTurn p={pr(t, 0, 0.7)} at={[960, 470]} ink="#fbfbfa" rim={Lt.sec}><Day t={t} /></InkTurn></g>)
  } else if (t < N0) body = <Day t={t} />
  else if (t < N0 + 1.4) {
    const p = pr(t, N0, N0 + 1.4)
    body = calm ? <Night n={t - N0} /> : (<g><Day t={t} /><InkTurn p={p} at={nightAt} ink="#050505" rim={Lt.sec}><Night n={t - N0} /></InkTurn></g>)
  } else if (t < M0) body = <Night n={t - N0} />
  else if (t < M0 + 1.4) {
    const p = pr(t, M0, M0 + 1.4)
    body = calm ? <Morning m={t - M0} /> : (<g><Night n={t - N0} /><InkTurn p={p} at={dawnAt} ink="#fbfbfa" rim={Lt.sec}><Morning m={t - M0} /></InkTurn></g>)
  } else body = <Morning m={t - M0} />

  const on = CURSOR_ON.find(([a, b]) => t >= a && t <= b)
  const CURSOR = cursorKeys()
  const cx = kf(t, CURSOR.map(([a, x]) => [a, x])), cy = kf(t, CURSOR.map(([a, , y]) => [a, y]))
  const pz = PRESSES.find((p) => t >= p && t <= p + 0.3)
  return (
    <g>
      {body}
      {on && <Cursor finger={on[2]} agent={on[3]} x={cx} y={cy} press={pz !== undefined ? pr(t, pz, pz + 0.3) : 0} o={Math.min(pr(t, on[0], on[0] + 0.2), 1 - pr(t, on[1] - 0.2, on[1]))} />}
    </g>
  )
}
