import type { ReactNode } from 'react'
import { Icon } from '../components/Icon'
import {
  Blobs, Cursor, DARK, Glyph, LIGHT, Octo, Tx, bloomBlobs, camAt, camT, cl, eBack, eIn, eIO, eOut, inkEdge, kf, lerp, pr, type Cam, type Pal,
} from './kit'
import { BRIEF, FloodRow, KPI1, Overview, Phone, PhoneDetail, WIN, Window, flood, survivorY, survivors } from './parts'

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
type Key = { at: number; cx?: number; cy?: number; w?: number; h?: number; r?: number; fill?: string; L?: Layer; dw?: number; jump?: boolean; hide?: boolean }

/** One morphing object: spring-interpolated rect, content scaled to its width, instant content swaps. */
function Hero({ t, keys, presses = [], shadow = 0.25 }: { t: number; keys: Key[]; presses?: number[]; shadow?: number }) {
  let i = -1
  keys.forEach((k, j) => { if (t >= k.at) i = j })
  if (i < 0 || keys[i].hide) return null
  const cur = keys[i]
  const prevK = i > 0 && !keys[i - 1].hide && !cur.jump ? keys[i - 1] : null
  const lt = t - cur.at
  const q = prevK ? spring(lt / MORPH) : cur.jump ? 1 : spring(lt / MORPH)
  const from = prevK ?? { ...cur, w: 0, h: 0, r: 0 }
  const cx = lerp(from.cx!, cur.cx!, q), cy = lerp(from.cy!, cur.cy!, q)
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
function Pill({ x, y, w, h = 64, label, fill, color, stroke, size = 26, done }: { x: number; y: number; w: number; h?: number; label: string; fill: string; color: string; stroke?: string; size?: number; done?: boolean }) {
  return (
    <g>
      <rect x={x} y={y} width={w} height={h} rx={h / 2} fill={fill} stroke={stroke} strokeWidth={stroke ? 2 : 0} />
      {done && <path transform={`translate(${x + 34} ${y + h / 2}) scale(0.55)`} d="M-22 0l14 14 30-32" fill="none" stroke={color} strokeWidth={9} strokeLinecap="round" strokeLinejoin="round" />}
      <Tx x={x + w / 2 + (done ? 14 : 0)} y={y + h / 2 + size * 0.36} size={size} w={620} anchor="middle" fill={color}>{label}</Tx>
    </g>
  )
}
function Spinner({ t, P }: { t: number; P: Pal }) {
  return (
    <g transform={`rotate(${(t * 420) % 360})`}>
      <circle r={34} fill="none" stroke={P.line} strokeWidth={8} />
      <circle r={34} fill="none" stroke={P.pri} strokeWidth={8} strokeLinecap="round" strokeDasharray="70 300" />
    </g>
  )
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
        ? <Tx x={x + title.length * size * 0.56 + 22} y={y} size={size * 0.62} fill={P.fg2}>{line}</Tx>
        : <Tx x={x + 3} y={y + size * 0.62 + 8} size={30} fill={P.fg2}>{line}</Tx>)}
    </g>
  )
}

/* ---------------------------------------------------------- hero layers */
const D = DARK, Lt = LIGHT
const lyScan: Layer = () => (<g><Octo x={-200} y={0} size={64} animate={false} /><Tx x={-150} y={14} size={40} w={620} fill={D.fg}>Scan for gaps</Tx></g>)
const lySpin: Layer = (t) => <Spinner t={t} P={D} />
const kpiMini = (v: string): Layer => () => (
  <g>
    <Tx x={-123} y={-8} size={58} w={660} fill={Lt.fg} ls={-1}>{v}</Tx>
    <Tx x={-123} y={52} size={21} fill={Lt.fg2}>Coverage</Tx>
  </g>
)
const lyKpi78 = kpiMini('78%')
const lyKpi95 = kpiMini('95%')
const lyCoverage: Layer = (t) => {
  const v = lerp(78, 95, eOut(pr(t, 0.45, 1.5)))
  return (
    <g>
      <Tx x={-390} y={-100} size={30} fill={Lt.fg2}>Endpoint coverage</Tx>
      <Tx x={-390} y={52} size={130} w={700} fill={Lt.fg} ls={-4}>{Math.round(v)}%</Tx>
      <Tx x={390} y={52} size={26} anchor="end" fill={Lt.fg3}>goal 95%</Tx>
      <rect x={-390} y={96} width={780} height={20} rx={10} fill={Lt.sunken} />
      <rect x={-390} y={96} width={780 * (v / 100)} height={20} rx={10} fill={Lt.pri} />
      <rect x={-390 + 780 * 0.95 - 2} y={86} width={4} height={40} rx={2} fill={Lt.fg} />
      <Snap t={t} at={1.5} x={300} y={-112}>
        <rect x={200} y={-138} width={200} height={52} rx={26} fill={Lt.secSoft} />
        <Tx x={300} y={-103} size={24} w={620} anchor="middle" fill={Lt.sec}>+107 laptops</Tx>
      </Snap>
    </g>
  )
}
const lySuggest: Layer = (t) => {
  const done = t > 1.0
  const pz = pr(t, 0.85, 1.1)
  return (
    <g>
      <rect x={-500} y={-150} width={1000} height={300} fill={Lt.secSoft} />
      <Octo x={-405} y={-48} size={92} />
      <Tx x={-340} y={-50} size={34} fill={Lt.fg}>svc-backup-old was switched back on</Tx>
      <Tx x={-340} y={-6} size={34} fill={Lt.fg}>from an unmanaged laptop.</Tx>
      <Tx x={-340} y={36} size={24} w={600} fill={Lt.sec}>Ink suggests</Tx>
      <g transform={`translate(-220 102) scale(${1 - 0.07 * Math.sin(Math.PI * pz)}) translate(220 -102)`}>
        <Pill x={-340} y={70} w={240} label={done ? 'Disabled' : 'Disable account'} fill={done ? Lt.sunken : Lt.pri} color={done ? Lt.fg2 : Lt.onPri} done={done} />
      </g>
      <Pill x={-84} y={70} w={200} label="Ask Jonah" fill="none" stroke={Lt.lineS} color={Lt.fg} />
    </g>
  )
}
const lyRow: Layer = () => (
  <g>
    <Glyph sev="critical" x={-370} y={0} s={18} fill={D.fg} />
    <Tx x={-338} y={9} size={26} w={640} fill={D.fg}>Impossible travel for m.chen</Tx>
  </g>
)
const readLines = ['Sign-ins from Rotterdam and Lagos,', '4 minutes apart. The Lagos session', 'used a token from before the reset.']
const lyRead: Layer = (t) => {
  let n = Math.round(readLines.join('').length * pr(t, 0.25, 1.15))
  const ring = eOut(pr(t, 1.05, 1.65))
  const R = 62, C = 2 * Math.PI * R
  return (
    <g>
      <Octo x={-440} y={-104} size={96} />
      {readLines.map((l, i) => {
        const s = l.slice(0, Math.max(0, n))
        n -= l.length
        return <Tx key={i} x={-372} y={-104 + i * 46} size={31} fill={D.fg}>{s}</Tx>
      })}
      <circle cx={400} cy={-76} r={R} fill="none" stroke={D.line} strokeWidth={12} />
      <circle cx={400} cy={-76} r={R} fill="none" stroke={D.sec} strokeWidth={12} strokeLinecap="round" strokeDasharray={C} strokeDashoffset={C * (1 - 0.97 * ring)} transform="rotate(-90 400 -76)" />
      <Tx x={400} y={-64} size={32} w={700} anchor="middle" fill={D.fg}>{Math.round(97 * ring)}%</Tx>
      {['Okta sign-in logs', 'Token 7f3a', 'HR: not travelling'].map((c, i) => {
        const x = -372 + [0, 250, 432][i]
        const cw = c.length * 12 + 40
        return (
          <Snap key={c} t={t} at={1.55 + i * 0.1} x={x + cw / 2} y={102}>
            <rect x={x} y={78} width={cw} height={48} rx={24} fill="none" stroke={D.lineS} strokeWidth={2} />
            <Tx x={x + cw / 2} y={110} size={21} anchor="middle" fill={D.fg2}>{c}</Tx>
          </Snap>
        )
      })}
    </g>
  )
}
const lyMap: Layer = (t) => {
  const arc = eIO(pr(t, 0.25, 0.95))
  const a = { x: -220, y: -10 }, b = { x: 190, y: 90 }
  const d = `M${a.x} ${a.y}Q${(a.x + b.x) / 2 + 60} ${a.y - 170} ${b.x} ${b.y}`
  return (
    <g>
      <Tx x={-330} y={-170} size={28} w={620} fill={D.fg}>Sign-ins · m.chen</Tx>
      {Array.from({ length: 13 * 5 }).map((_, i) => <circle key={i} cx={-320 + (i % 13) * 53} cy={-110 + Math.floor(i / 13) * 52} r={2.6} fill={D.lineS} />)}
      <path d={d} fill="none" stroke={D.fg} strokeWidth={5} strokeLinecap="round" pathLength={1000} strokeDasharray={`${1000 * arc} 1000`} />
      <circle cx={a.x} cy={a.y} r={11} fill={D.fg} />
      <Tx x={a.x - 24} y={a.y + 46} size={22} fill={D.fg2}>Rotterdam 13:05</Tx>
      <Snap t={t} at={0.9} x={b.x} y={b.y}>
        <circle cx={b.x} cy={b.y} r={11} fill={D.pri} />
        <Tx x={b.x - 70} y={b.y + 46} size={22} fill={D.fg2}>Lagos 13:09</Tx>
      </Snap>
      <Snap t={t} at={1.05} x={-180} y={180}><Tx x={-330} y={192} size={38} w={700} fill={D.fg}>4 min · 4,750 km</Tx></Snap>
    </g>
  )
}
const lyRevoke: Layer = () => <Tx x={0} y={15} size={42} w={650} anchor="middle" fill={D.onPri}>Revoke all sessions</Tx>
const lySearch: Layer = () => (
  <g style={{ color: Lt.fg3 }}>
    <g transform="translate(-100 -10)"><Icon name="search" size={20} /></g>
    <Tx x={-74} y={7} size={19} fill={Lt.fg3}>Search or ask Ink</Tx>
  </g>
)
const chatAnswer = ['43 alerts overnight. I closed 41.', 'Two needed you: m.chen’s sessions were', 'revoked at 03:14, and you approved it.', 'The invoices bucket is private again.']
const lyChat: Layer = (t) => {
  const q = 'what happened overnight?'
  const sent = t > 1.6
  let n = Math.round(chatAnswer.join('').length * pr(t, 2.0, 3.6))
  return (
    <g>
      <Octo x={-392} y={-268} size={44} />
      <Tx x={-360} y={-258} size={26} w={640} fill={Lt.fg}>Ask Ink</Tx>
      <line x1={-450} x2={450} y1={-226} y2={-226} stroke={Lt.line} strokeWidth={2} />
      {sent && (
        <Snap t={t} at={1.6} x={300} y={-176}>
          <rect x={140} y={-204} width={290} height={56} rx={28} fill={Lt.inv} />
          <Tx x={285} y={-168} size={22} anchor="middle" fill={Lt.onInv}>{q}</Tx>
        </Snap>
      )}
      {t > 1.9 && (
        <Snap t={t} at={1.9} x={-80} y={-20}>
          <Octo x={-400} y={-96} size={40} animate={false} />
          <rect x={-366} y={-130} width={760} height={200} rx={26} fill={Lt.secSoft} />
          {chatAnswer.map((l, i) => {
            const s = l.slice(0, Math.max(0, n))
            n -= l.length
            return <Tx key={i} x={-336} y={-86 + i * 40} size={25} fill={Lt.fg}>{s}</Tx>
          })}
        </Snap>
      )}
      <Snap t={t} at={3.7} x={-260} y={118}>
        <Pill x={-366} y={92} w={220} h={52} size={22} label="Open report" fill={Lt.pri} color={Lt.onPri} />
        <Pill x={-132} y={92} w={200} h={52} size={22} label="Undo revoke" fill="none" stroke={Lt.lineS} color={Lt.fg} />
      </Snap>
      <rect x={-430} y={210} width={860} height={70} rx={35} fill={Lt.sunken} />
      <Tx x={-396} y={254} size={24} fill={sent ? Lt.fg3 : Lt.fg}>{sent ? 'Ask a follow-up' : typed(q, pr(t, 0.3, 1.3))}</Tx>
    </g>
  )
}

/* ================================================================== DAY */
const CAM_DAY: [number, number, number, number][] = [[0, 960, 540, 1.15], [3.0, 960, 540, 1.15], [4.6, 960, 540, 0.86], [6.0, 960, 540, 0.86], [7.0, 1150, 560, 0.8], [9.9, 1150, 560, 0.8], [10.5, 960, 540, 0.86], [20, 960, 540, 0.86]]
const camDay = (t: number) => camAt(t, CAM_DAY)
const KPI_SLOT = toS(camAt(10.6, CAM_DAY), KPI1)
const OCTO_SLOT = ptS(camAt(4.3, CAM_DAY), BRIEF.x + 62, BRIEF.y + 66)
const HERO_R = { cx: 1300, cy: 500 }

function Day({ t }: { t: number }) {
  const cam = camDay(t)
  const lifted = t >= 6.0 && t < 10.75
  const veil = 0.84 * Math.min(pr(t, 6.1, 6.6), 1 - pr(t, 9.9, 10.4))
  return (
    <g>
      <rect width={1920} height={1080} fill={Lt.stage} />
      {t > 3.0 && (
        <g transform={camT(cam)}>
          <Overview P={Lt} appear={pr(t, 3.1, 4.4)} coverage={t < 10.75 ? '78%' : '95%'} hideKpi1={lifted} />
        </g>
      )}
      {veil > 0 && <rect width={1920} height={1080} fill={Lt.stage} opacity={veil} />}
      <Hero
        t={t}
        presses={[2.9, 10.55]}
        keys={[
          { at: 2.25, cx: 960, cy: 520, w: 560, h: 128, r: 64, L: lyScan, dw: 560 },
          { at: 3.15, cx: 960, cy: 520, w: 150, h: 150, r: 75, L: lySpin, dw: 150 },
          { at: 3.5, cx: OCTO_SLOT[0], cy: OCTO_SLOT[1], w: 64, h: 64, r: 32, L: lySpin, dw: 150 },
          { at: 4.45, hide: true },
          { at: 6.0, jump: true, cx: KPI_SLOT.x + KPI_SLOT.w / 2, cy: KPI_SLOT.y + KPI_SLOT.h / 2, w: KPI_SLOT.w, h: KPI_SLOT.h, r: 24, fill: Lt.surface, L: lyKpi78, dw: 302 },
          { at: 6.25, ...HERO_R, w: 880, h: 380, r: 52, fill: Lt.surface, L: lyCoverage, dw: 880 },
          { at: 8.5, ...HERO_R, w: 1000, h: 300, r: 52, fill: Lt.secSoft, L: lySuggest, dw: 1000 },
          { at: 10.0, cx: KPI_SLOT.x + KPI_SLOT.w / 2, cy: KPI_SLOT.y + KPI_SLOT.h / 2, w: KPI_SLOT.w, h: KPI_SLOT.h, r: 24, fill: Lt.surface, L: lyKpi95, dw: 302 },
          { at: 10.75, hide: true },
        ]}
      />
      {t < 2.5 && <DropIntro t={t} />}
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
const BTN_SLOT = { x: PH_X + 20 * PH_S, y: PH_Y + 556 * PH_S, w: 350 * PH_S, h: 58 * PH_S }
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
      <Tx x={488} y={690} size={36} fill={n > 5.3 ? P.fg : P.fg2}>{n > 5.3 ? 'need a human' : 'alerts tonight'}</Tx>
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
  const alerts = n >= 2.0
  const veil = 0.78 * pr(n, 6.8, 7.3)
  const phoneIn = spring(pr(n, 11.2, 11.9) / 1)
  const landed = n >= 12.75
  const tap = pr(n, 13.4, 13.65)
  return (
    <g>
      <rect width={1920} height={1080} fill={D.stage} />
      <g transform={camT(cam)}>
        {alerts ? (
          <Window P={D} active={1}><AlertsView n={n} /></Window>
        ) : (
          <Overview P={D} coverage="95%" lines={['All quiet. 2,442 assets,', 'one octopus on the night shift.']} />
        )}
      </g>
      {veil > 0 && <rect width={1920} height={1080} fill={D.stage} opacity={veil} />}
      {n > 11.1 && (
        <g transform={`translate(${(1 - phoneIn) * 760} 0)`}>
          <Phone P={D} x={PH_X} y={PH_Y} s={PH_S}>
            <PhoneDetail P={D} o={1} press={tap} done={n > 13.55} toast={pr(n, 13.75, 14.1)} hideBtn={!landed} />
          </Phone>
        </g>
      )}
      <Hero
        t={n}
        keys={[
          { at: 6.6, jump: true, cx: ROW_SLOT.x + ROW_SLOT.w / 2, cy: ROW_SLOT.y + ROW_SLOT.h / 2, w: ROW_SLOT.w, h: ROW_SLOT.h, r: 22, fill: D.surface, L: lyRow, dw: 820 },
          { at: 6.85, ...HERO_L, w: 1040, h: 400, r: 52, fill: D.secSoft, L: lyRead, dw: 1040 },
          { at: 9.4, ...HERO_L, w: 760, h: 460, r: 52, fill: D.surface, L: lyMap, dw: 760 },
          { at: 11.0, cx: 860, cy: 600, w: 560, h: 120, r: 60, fill: D.pri, L: lyRevoke, dw: 560 },
          { at: 12.1, cx: BTN_SLOT.x + BTN_SLOT.w / 2, cy: BTN_SLOT.y + BTN_SLOT.h / 2, w: BTN_SLOT.w, h: BTN_SLOT.h, r: BTN_SLOT.h / 2, fill: D.pri, L: lyRevoke, dw: 560 },
          { at: 12.75, hide: true },
        ]}
        shadow={0.4}
      />
      <Cap t={n} a={0.5} b={2.2} x={ptS(cam, WIN.x, 0)[0]} y={1012} size={44} inline title="Detect" line="03:12 · Ink is on the night shift." P={D} />
      <Cap t={n} a={7.3} b={9.35} x={1300} y={470} title="Detect" line="AI that shows its work." P={D} />
      <Cap t={n} a={9.45} b={10.95} x={1300} y={470} title="Detect" line="Impossible travel, in one look." P={D} />
      <Cap t={n} a={11.9} b={15.6} x={130} y={900} title="Respond" line="Approve from anywhere." P={D} />
    </g>
  )
}

/* ============================================================== MORNING */
const M0 = 26.4
const CAM_M: [number, number, number, number][] = [[0, 960, 540, 0.86], [2.1, 960, 540, 0.86], [2.8, 980, 540, 0.9], [7.6, 980, 540, 0.9], [8.3, 960, 540, 0.86], [20, 960, 540, 0.86]]
const camM = (m: number) => camAt(m, CAM_M)
const SEARCH_SLOT = toS(camM(1.9), { x: WIN.x + 24, y: WIN.y + 112, w: 226, h: 52 })

function Morning({ m }: { m: number }) {
  const cam = camM(m)
  const veil = Math.min(1, 0.8 * pr(m, 2.2, 2.7) + pr(m, 7.6, 8.1))
  return (
    <g>
      <rect width={1920} height={1080} fill={Lt.stage} />
      <g transform={camT(cam)}>
        <Overview P={Lt} coverage="95%" lines={['Morning, Maya. I closed 41 overnight;', 'one needed you and you approved it.']} />
      </g>
      {veil > 0 && <rect width={1920} height={1080} fill={Lt.stage} opacity={veil} />}
      <Hero
        t={m}
        presses={[1.85]}
        keys={[
          { at: 1.95, jump: true, cx: SEARCH_SLOT.x + SEARCH_SLOT.w / 2, cy: SEARCH_SLOT.y + SEARCH_SLOT.h / 2, w: SEARCH_SLOT.w, h: SEARCH_SLOT.h, r: SEARCH_SLOT.h / 2, fill: Lt.surface, L: lySearch, dw: 226 },
          { at: 2.2, cx: 1150, cy: 520, w: 900, h: 640, r: 40, fill: Lt.surface, L: lyChat, dw: 900 },
          { at: 8.0, cx: 960, cy: 470, w: 0, h: 0, r: 0, fill: Lt.surface, L: lyChat, dw: 900 },
          { at: 8.45, hide: true },
        ]}
      />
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
        const pop = eBack(pr(m, 8.2, 8.55))
        const lift = 1150 * eIn(pr(m, 11.5, 12.15))
        return <Ink3D seq="finale" t={m - 8.25} x={960} y={420 - lift} size={680 * pop} />
      })()}
      {m > 9.0 && m < 11.4 && (
        <g opacity={Math.min(pr(m, 9.0, 9.25), 1 - pr(m, 11.05, 11.35))} transform={`translate(0 ${(1 - eOut(pr(m, 9.0, 9.35))) * 14})`}>
          <Tx x={960} y={800} size={112} w={720} anchor="middle" fill={Lt.fg} ls={-3}>inkwell</Tx>
          <g opacity={pr(m, 9.4, 9.7)}><Tx x={960} y={860} size={34} anchor="middle" fill={Lt.fg2}>Black Hat USA · Booth 2417</Tx></g>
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

export const DURATION = M0 + 13.0
export const CHAPTERS = [
  { id: 'preempt', label: 'Pre-empt', start: 0, desc: 'Day. Ink scans for gaps; the desktop assembles; the coverage widget lifts out, Ink fixes it, and it flies back.' },
  { id: 'detect', label: 'Detect', start: N0, desc: 'Nightfall at 03:12. Alerts flood the desktop; Ink closes 41 of 43; an alert lifts out into Ink’s explanation and the sign-in map.' },
  { id: 'respond', label: 'Respond', start: N0 + 10.8, desc: 'The fix becomes a Revoke button that flies into the phone, where it is approved.' },
  { id: 'morning', label: 'Ask Ink', start: M0, desc: 'Dawn. Ask Ink unfolds from the search box and summarises the night.' },
  { id: 'end', label: 'End card', start: M0 + 7.9, desc: 'inkwell. Black Hat USA, booth 2417.' },
]

const CURSOR: [number, number, number][] = [
  [2.25, 1320, 820], [2.8, 1000, 526], [3.1, 1010, 540], [3.6, 1320, 820],
  [8.8, 1500, 920], [9.25, 1082, 604], [9.6, 1090, 612], [10.0, 1450, 880],
  [N0 + 1.0, 900, 820], [N0 + 1.7, 375, 377], [N0 + 2.0, 385, 385], [N0 + 2.4, 700, 700],
  [N0 + 12.8, 1500, 900], [N0 + 13.3, 1411, 685], [N0 + 13.8, 1420, 700], [N0 + 14.2, 1560, 900],
  [M0 + 1.0, 900, 820], [M0 + 1.75, 390, 273], [M0 + 2.0, 400, 285], [M0 + 2.4, 800, 700],
]
const CURSOR_ON: [number, number, boolean][] = [[2.25, 3.6, false], [8.8, 10.0, false], [N0 + 1.0, N0 + 2.4, false], [N0 + 12.8, N0 + 14.2, true], [M0 + 1.0, M0 + 2.4, false]]
const PRESSES = [2.9, 9.35, N0 + 1.8, N0 + 13.4, M0 + 1.85]

export function StoryStage({ t, calm }: { t: number; calm: boolean }) {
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
  const cx = kf(t, CURSOR.map(([a, x]) => [a, x])), cy = kf(t, CURSOR.map(([a, , y]) => [a, y]))
  const pz = PRESSES.find((p) => t >= p && t <= p + 0.3)
  return (
    <g>
      {body}
      {on && <Cursor finger={on[2]} x={cx} y={cy} press={pz !== undefined ? pr(t, pz, pz + 0.3) : 0} o={Math.min(pr(t, on[0], on[0] + 0.2), 1 - pr(t, on[1] - 0.2, on[1]))} />}
    </g>
  )
}
