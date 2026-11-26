import type { ReactNode } from 'react'
import { Icon } from '../components/Icon'
import type { Severity } from '../data/mock'
import { Cursor, DARK, Glyph, LIGHT, Octo, Tx, cl, eBack, eIO, eOut, kf, lerp, pr } from './kit'

/**
 * The reel is one object. A single black shape on a light canvas springs from
 * widget to widget; its contents swap in a tenth of a second; a cursor drives it.
 */

const C = { x: 960, y: 500 }
const P = DARK // contents live on the black object
const BLACK = '#0e0e0e'

/** Damped spring 0→1 with ~10% overshoot; settles by x≈1. */
const spring = (x: number) => (x <= 0 ? 0 : x >= 1 ? 1 : 1 - Math.exp(-6.5 * x) * Math.cos(9 * x))
const MORPH = 0.55
/** Close-up: the object is drawn a little larger than its design size. */
const ZOOM = 1.12

const hex = (h: string) => [1, 3, 5].map((i) => parseInt(h.slice(i, i + 2), 16))
const mix = (a: string, b: string, k: number) => {
  const A = hex(a), B = hex(b)
  return `rgb(${A.map((v, i) => Math.round(lerp(v, B[i], cl(k)))).join(' ')})`
}

type Ctx = { t: number; w: number; h: number }
type State = {
  at: number
  w: number
  h: number
  r?: number
  fill?: string
  /** Fill change inside the state, e.g. a toggle turning on: [local time, color]. */
  fill2?: [number, string]
  /** Local time of a press (squish). */
  press?: number
  caption?: string
  chapter?: string
  C: (c: Ctx) => ReactNode
}

/* ---------------------------------------------------------------- contents */
const T = (p: Parameters<typeof Tx>[0]) => <Tx {...p} />
const typed = (s: string, p: number) => s.slice(0, Math.round(s.length * cl(p)))

function Spinner({ t, color = P.pri }: { t: number; color?: string }) {
  return (
    <g transform={`rotate(${(t * 420) % 360})`}>
      <circle r={34} fill="none" stroke={P.line} strokeWidth={8} />
      <circle r={34} fill="none" stroke={color} strokeWidth={8} strokeLinecap="round" strokeDasharray="70 300" />
    </g>
  )
}
const Check = ({ s = 1, color = '#fff' }: { s?: number; color?: string }) => (
  <path transform={`scale(${s})`} d="M-22 0l14 14 30-32" fill="none" stroke={color} strokeWidth={9} strokeLinecap="round" strokeLinejoin="round" />
)
function Pill({ x, y, w, h = 64, label, fill, color, stroke, size = 26, done }: { x: number; y: number; w: number; h?: number; label: string; fill: string; color: string; stroke?: string; size?: number; done?: boolean }) {
  return (
    <g>
      <rect x={x} y={y} width={w} height={h} rx={h / 2} fill={fill} stroke={stroke} strokeWidth={stroke ? 2 : 0} />
      {done && <g transform={`translate(${x + 34} ${y + h / 2})`}><Check s={0.55} color={color} /></g>}
      <T x={x + w / 2 + (done ? 14 : 0)} y={y + h / 2 + size * 0.36} size={size} w={620} anchor="middle" fill={color}>{label}</T>
    </g>
  )
}
/** Small element popping in with overshoot (the "snap"). */
const Snap = ({ t, at, x = 0, y = 0, children }: { t: number; at: number; x?: number; y?: number; children: ReactNode }) => {
  const e = eBack(pr(t, at, at + 0.28))
  if (e <= 0) return null
  return <g opacity={cl(e * 3)} transform={`translate(${x} ${y}) scale(${0.6 + 0.4 * e}) translate(${-x} ${-y})`}>{children}</g>
}

const alertRows: [Severity, string, boolean][] = [
  ['low', 'Phishing report from ap@halyard.co', false],
  ['critical', 'Impossible travel for m.chen', true],
  ['medium', 'Failed MFA burst on d.marin', false],
  ['low', 'Port scan from 185.220.101.4', false],
  ['critical', 'halyard-invoices bucket made public', true],
  ['high', 'Credential stuffing on /login', false],
  ['low', 'TLS cert expires in 6 days', false],
]
function AlertRowS({ y, sev, title, closed, keep }: { y: number; sev: Severity; title: string; closed: number; keep?: boolean }) {
  return (
    <g opacity={1 - 0.6 * closed}>
      <rect x={-60} y={y} width={540} height={58} rx={18} fill={P.surface} stroke={keep && closed === 0 ? P.fg : P.line} strokeWidth={keep ? 2 : 1.5} />
      <Glyph sev={sev} x={-30} y={y + 29} s={14} fill={sev === 'critical' || sev === 'high' ? P.fg : P.fg2} />
      <T x={-8} y={y + 37} size={22} w={keep ? 620 : 500} fill={P.fg}>{title}</T>
      {closed > 0 && <line x1={-10} x2={-10 + title.length * 11 * closed} y1={y + 29} y2={y + 29} stroke={P.fg2} strokeWidth={2.5} />}
      {closed > 0.5 && <Octo x={450} y={y + 29} size={30} animate={false} />}
    </g>
  )
}

const readLines = ['Sign-ins from Rotterdam and Lagos,', '4 minutes apart. The Lagos session', 'used a token from before the reset.']

const STATES: State[] = [
  // intro
  { at: 0.3, w: 180, h: 180, r: 90, chapter: 'Meet Ink', caption: 'Meet Ink.', C: () => <Octo x={0} y={-4} size={132} /> },
  // ---------------------------------------------------------------- Pre-empt
  {
    at: 2.0, w: 560, h: 128, r: 64, press: 0.65, chapter: 'Pre-empt', caption: 'Pre-empt',
    C: () => (<g><Octo x={-200} y={0} size={64} animate={false} /><T x={-150} y={14} size={40} w={620} fill={P.fg}>Scan for gaps</T></g>),
  },
  { at: 3.1, w: 160, h: 160, r: 80, caption: 'Scanning 2,442 assets', C: ({ t }) => <Spinner t={t} /> },
  {
    at: 4.2, w: 960, h: 400, r: 52, caption: 'Pre-empt · gaps found and fixed',
    C: ({ t }) => {
      const v = lerp(78, 95, eOut(pr(t, 0.35, 1.4)))
      return (
        <g>
          <T x={-430} y={-110} size={32} fill={P.fg2}>Endpoint coverage</T>
          <T x={-430} y={50} size={140} w={700} fill={P.fg} ls={-4}>{Math.round(v)}%</T>
          <T x={430} y={50} size={28} anchor="end" fill={P.fg3}>goal 95%</T>
          <rect x={-430} y={100} width={860} height={22} rx={11} fill={P.sunken} />
          <rect x={-430} y={100} width={860 * (v / 100)} height={22} rx={11} fill={P.pri} />
          <rect x={-430 + 860 * 0.95 - 2} y={90} width={4} height={42} rx={2} fill={P.fg} />
          <Snap t={t} at={1.4} x={340} y={-125}>
            <rect x={240} y={-150} width={200} height={52} rx={26} fill={P.secSoft} />
            <T x={340} y={-115} size={24} w={620} anchor="middle" fill={P.sec}>+107 laptops</T>
          </Snap>
        </g>
      )
    },
  },
  {
    at: 6.4, w: 1000, h: 300, r: 52, caption: 'Pre-empt · one-tap fixes',
    C: ({ t }) => {
      const done = t > 1.4
      return (
        <g>
          <Octo x={-405} y={-48} size={92} />
          <T x={-340} y={-50} size={34} fill={P.fg}>svc-backup-old was switched back on</T>
          <T x={-340} y={-6} size={34} fill={P.fg}>from an unmanaged laptop.</T>
          <T x={-340} y={36} size={24} w={600} fill={P.sec}>Ink suggests</T>
          <g transform={`translate(-220 102) scale(${1 - 0.07 * Math.sin(Math.PI * pr(t, 1.2, 1.45))}) translate(220 -102)`}>
            <Pill x={-340} y={70} w={240} label={done ? 'Disabled' : 'Disable account'} fill={done ? P.sunken : P.pri} color={done ? P.fg2 : P.onPri} done={done} />
          </g>
          <Pill x={-84} y={70} w={200} label="Ask Jonah" fill="none" stroke={P.lineS} color={P.fg} />
        </g>
      )
    },
  },
  // ------------------------------------------------------------------ Detect
  {
    at: 8.9, w: 300, h: 150, r: 75, fill2: [0.72, P.pri], chapter: 'Detect', caption: 'Detect · let Ink triage overnight',
    C: ({ t }) => {
      const k = spring(pr(t, 0.68, 1.2))
      return <circle cx={lerp(-75, 75, k)} cy={0} r={58} fill="#fff" />
    },
  },
  {
    at: 10.6, w: 1040, h: 620, r: 52, caption: 'Detect · 43 alerts tonight',
    C: ({ t }) => (
      <g>
        <T x={-460} y={50} size={210} w={700} fill={P.fg} ls={-8}>{Math.round(43 * eOut(pr(t, 0.15, 1.2)))}</T>
        <T x={-452} y={112} size={30} fill={P.fg2}>alerts tonight</T>
        {alertRows.map(([sev, title, keep], i) => (
          <Snap key={i} t={t} at={0.1 + i * 0.07} x={210} y={-250 + i * 74 + 29}>
            <AlertRowS y={-250 + i * 74} sev={sev} title={title} keep={keep} closed={keep ? 0 : pr(t, 1.6 + i * 0.05, 1.85 + i * 0.05)} />
          </Snap>
        ))}
      </g>
    ),
  },
  {
    at: 13.0, w: 1040, h: 340, r: 52, caption: 'Detect · Ink closed 41',
    C: () => (
      <g>
        <T x={-460} y={36} size={180} w={700} fill={P.fg} ls={-6}>2</T>
        <T x={-452} y={96} size={30} fill={P.fg}>need a human</T>
        <AlertRowS y={-72} sev="critical" title="Impossible travel for m.chen" keep closed={0} />
        <AlertRowS y={6} sev="critical" title="halyard-invoices bucket made public" keep closed={0} />
      </g>
    ),
  },
  {
    at: 14.5, w: 1100, h: 420, r: 52, caption: 'Detect · AI that shows its work',
    C: ({ t }) => {
      let n = Math.round(readLines.join('').length * pr(t, 0.2, 1.1))
      const ring = eOut(pr(t, 1.0, 1.6))
      const R = 64, Cc = 2 * Math.PI * R
      return (
        <g>
          <Octo x={-460} y={-112} size={100} />
          {readLines.map((l, i) => {
            const s = l.slice(0, Math.max(0, n))
            n -= l.length
            return <T key={i} x={-392} y={-110 + i * 48} size={32} fill={P.fg}>{s}</T>
          })}
          <circle cx={420} cy={-80} r={R} fill="none" stroke={P.line} strokeWidth={12} />
          <circle cx={420} cy={-80} r={R} fill="none" stroke={P.sec} strokeWidth={12} strokeLinecap="round" strokeDasharray={Cc} strokeDashoffset={Cc * (1 - 0.97 * ring)} transform="rotate(-90 420 -80)" />
          <T x={420} y={-68} size={34} w={700} anchor="middle" fill={P.fg}>{Math.round(97 * ring)}%</T>
          {['Okta sign-in logs', 'Token 7f3a', 'HR: not travelling'].map((c, i) => {
            const x = -392 + [0, 260, 450][i]
            const cw = c.length * 12.5 + 40
            return (
              <Snap key={c} t={t} at={1.5 + i * 0.1} x={x + cw / 2} y={110}>
                <rect x={x} y={86} width={cw} height={48} rx={24} fill="none" stroke={P.lineS} strokeWidth={2} />
                <T x={x + cw / 2} y={118} size={22} anchor="middle" fill={P.fg2}>{c}</T>
              </Snap>
            )
          })}
        </g>
      )
    },
  },
  {
    at: 17.0, w: 760, h: 460, r: 52, caption: 'Detect · impossible travel, in one look',
    C: ({ t }) => {
      const arc = eIO(pr(t, 0.2, 0.9))
      const a = { x: -220, y: -10 }, b = { x: 190, y: 90 }
      const d = `M${a.x} ${a.y}Q${(a.x + b.x) / 2 + 60} ${a.y - 170} ${b.x} ${b.y}`
      return (
        <g>
          <T x={-330} y={-170} size={28} w={620} fill={P.fg}>Sign-ins · m.chen</T>
          {Array.from({ length: 13 * 5 }).map((_, i) => <circle key={i} cx={-320 + (i % 13) * 53} cy={-110 + Math.floor(i / 13) * 52} r={2.6} fill={P.lineS} />)}
          <path d={d} fill="none" stroke={P.fg} strokeWidth={5} strokeLinecap="round" pathLength={1000} strokeDasharray={`${1000 * arc} 1000`} />
          <circle cx={a.x} cy={a.y} r={11} fill={P.fg} />
          <T x={a.x - 24} y={a.y + 46} size={22} fill={P.fg2}>Rotterdam 13:05</T>
          <Snap t={t} at={0.85} x={b.x} y={b.y}>
            <circle cx={b.x} cy={b.y} r={11} fill={P.pri} />
            <T x={b.x - 70} y={b.y + 46} size={22} fill={P.fg2}>Lagos 13:09</T>
          </Snap>
          <Snap t={t} at={1.0} x={-180} y={180}><T x={-330} y={192} size={38} w={700} fill={P.fg}>4 min · 4,750 km</T></Snap>
        </g>
      )
    },
  },
  // ----------------------------------------------------------------- Respond
  {
    at: 18.9, w: 640, h: 128, r: 64, fill: P.pri, press: 0.8, chapter: 'Respond', caption: 'Respond · Ink proposes, you decide',
    C: () => <T x={0} y={15} size={42} w={650} anchor="middle" fill={P.onPri}>Revoke all sessions</T>,
  },
  { at: 20.0, w: 150, h: 150, r: 75, caption: 'Revoking 3 sessions', C: ({ t }) => <Spinner t={t} /> },
  { at: 20.8, w: 150, h: 150, r: 75, fill: P.pri, caption: 'Revoking 3 sessions', C: ({ t }) => <Snap t={t} at={0.05}><Check s={1.2} color={P.onPri} /></Snap> },
  {
    at: 21.3, w: 700, h: 112, r: 56, caption: 'Respond · always reversible',
    C: () => (
      <g>
        <circle cx={-290} cy={0} r={22} fill={P.pri} />
        <g transform="translate(-290 0)"><Check s={0.5} color={P.onPri} /></g>
        <T x={-250} y={12} size={34} fill={P.fg}>Sessions revoked</T>
        <T x={300} y={12} size={34} w={700} anchor="end" fill={P.pri}>Undo</T>
      </g>
    ),
  },
  {
    at: 22.9, w: 900, h: 112, r: 36, caption: 'Respond · ask in plain words',
    C: ({ t }) => {
      const q = typed('is the public bucket leaking?', pr(t, 0.25, 1.4))
      return (
        <g>
          <rect x={-410} y={-22} width={62} height={44} rx={10} fill={P.sunken} stroke={P.lineS} />
          <T x={-379} y={8} size={20} w={600} anchor="middle" fill={P.fg2}>⌘K</T>
          <T x={-320} y={12} size={34} fill={P.fg}>{q}</T>
          {Math.floor(t * 2.6) % 2 === 0 && <rect x={-316 + q.length * 16.6} y={-20} width={3} height={40} fill={P.fg} />}
        </g>
      )
    },
  },
  {
    at: 24.6, w: 900, h: 400, r: 44, caption: 'Respond · ask in plain words',
    C: ({ t }) => {
      const ans = ['No. Nobody outside Halyard has read it.', 'ci-deployer made it public at 13:31.', 'Want me to make it private again?']
      let n = Math.round(ans.join('').length * pr(t, 0.15, 1.2))
      return (
        <g>
          <Octo x={-390} y={-148} size={44} />
          <T x={-350} y={-138} size={26} fill={P.fg3}>is the public bucket leaking?</T>
          <line x1={-450} x2={450} y1={-104} y2={-104} stroke={P.line} strokeWidth={2} />
          {ans.map((l, i) => {
            const s = l.slice(0, Math.max(0, n))
            n -= l.length
            return <T key={i} x={-400} y={-46 + i * 50} size={32} w={i === 2 ? 600 : 500} fill={i === 2 ? P.sec : P.fg}>{s}</T>
          })}
          <Snap t={t} at={1.3} x={-280} y={132}><Pill x={-400} y={100} w={240} label="Make private" fill={P.pri} color={P.onPri} /></Snap>
        </g>
      )
    },
  },
  {
    at: 26.9, w: 400, h: 800, r: 64, caption: 'Respond · from anywhere',
    C: ({ t }) => (
      <g>
        <T x={-150} y={-350} size={18} w={640} fill={P.fg}>13:14</T>
        <Snap t={t} at={0.25} x={0} y={-290}>
          <rect x={-180} y={-330} width={360} height={84} rx={26} fill={P.raised} stroke={P.lineS} />
          <Octo x={-140} y={-288} size={44} />
          <T x={-106} y={-296} size={18} w={680} fill={P.fg}>Ink</T>
          <T x={-106} y={-270} size={18} fill={P.fg2}>2 criticals need you</T>
        </Snap>
        <T x={-170} y={-200} size={36} w={680} fill={P.fg}>Alerts</T>
        {[['critical', 'Impossible travel', 'corp-identity · 6m'], ['critical', 'Public S3 bucket', 'prod-payments · 22m'], ['high', 'PowerShell from Word', 'fleet-laptops · 41m']].map(([sev, ti, me], i) => (
          <Snap key={ti} t={t} at={0.1 + i * 0.07} x={0} y={-120 + i * 140}>
            <g transform={i === 0 ? `translate(0 -110) scale(${1 - 0.04 * Math.sin(Math.PI * pr(t, 1.25, 1.5))}) translate(0 110)` : undefined}>
              <rect x={-180} y={-170 + i * 140} width={360} height={124} rx={26} fill={P.surface} stroke={P.line} />
              <Glyph sev={sev as Severity} x={-152} y={-136 + i * 140} s={13} fill={P.fg} />
              <T x={-136} y={-130 + i * 140} size={17} w={620} fill={P.fg}>{sev === 'critical' ? 'Critical' : 'High'}</T>
              <T x={-156} y={-92 + i * 140} size={22} w={620} fill={P.fg}>{ti}</T>
              <T x={-156} y={-62 + i * 140} size={17} fill={P.fg3}>{me}</T>
            </g>
          </Snap>
        ))}
      </g>
    ),
  },
  {
    at: 28.5, w: 400, h: 800, r: 64, caption: 'Respond · from anywhere',
    C: ({ t }) => {
      const done = t > 1.15
      return (
        <g>
          <g transform="translate(-178 -362)" style={{ color: P.fg }}><Icon name="arrowLeft" size={28} /></g>
          <T x={-170} y={-270} size={34} w={680} fill={P.fg}>Impossible travel</T>
          <T x={-170} y={-228} size={34} w={680} fill={P.fg}>for m.chen</T>
          <rect x={-180} y={-190} width={360} height={230} rx={26} fill={P.secSoft} />
          <Octo x={-140} y={-148} size={50} />
          {['Rotterdam and Lagos sign-ins', '4 minutes apart. The Lagos', 'session used an old token.'].map((l, i) => <T key={l} x={-106} y={-152 + i * 28} size={18} fill={P.fg}>{l}</T>)}
          <T x={-106} y={-50} size={16} w={620} fill={P.sec}>97% confidence</T>
          <g transform={`translate(0 129) scale(${1 - 0.06 * Math.sin(Math.PI * pr(t, 0.95, 1.2))}) translate(0 -129)`}>
            <Pill x={-180} y={100} w={360} h={58} size={20} label={done ? 'Approved' : 'Revoke all sessions'} fill={done ? P.sunken : P.pri} color={done ? P.fg2 : P.onPri} done={done} />
          </g>
          <Pill x={-180} y={170} w={360} h={58} size={20} label="Force MFA re-enroll" fill="none" stroke={P.lineS} color={P.fg} />
          <Snap t={t} at={1.3} x={0} y={318}>
            <rect x={-180} y={290} width={360} height={56} rx={28} fill={P.inv} />
            <T x={-152} y={325} size={18} fill={P.onInv}>Sessions revoked</T>
            <T x={152} y={325} size={18} w={700} anchor="end" fill={LIGHT.pri}>Undo</T>
          </Snap>
        </g>
      )
    },
  },
  // --------------------------------------------------------------------- end
  {
    at: 30.6, w: 820, h: 170, r: 85, chapter: 'End card', caption: 'Pre-empt · Detect · Respond',
    C: () => (<g><Octo x={-300} y={-4} size={112} /><T x={-220} y={26} size={84} w={700} fill={P.fg} ls={-2}>inkwell</T></g>),
  },
  { at: 33.0, w: 180, h: 180, r: 90, caption: 'Black Hat USA · Booth 2417', C: () => <Octo x={0} y={-4} size={132} /> },
  { at: 34.3, w: 0, h: 0, r: 0, C: () => null },
]
export const DURATION = 35.0

export const CHAPTERS = STATES.filter((s) => s.chapter).map((s) => ({
  id: s.chapter!.toLowerCase().replace(/\W+/g, '-'),
  label: s.chapter!,
  start: Math.max(0, s.at - 0.3),
  desc: s.caption ?? s.chapter!,
}))

/** Cursor path: [time, x, y] keyframes, with visible windows and press times. */
const CURSOR: [number, number, number][] = [
  [1.9, 1320, 820], [2.55, 1000, 512], [3.0, 1010, 520], [3.6, 1300, 780],
  [6.8, 1320, 820], [7.45, 742, 604], [7.9, 750, 610], [8.4, 1240, 760],
  [9.0, 1240, 760], [9.5, 890, 506], [10.0, 920, 520], [10.4, 1240, 760],
  [19.0, 1320, 820], [19.6, 1000, 512], [20.0, 1010, 520], [20.4, 1300, 780],
  [27.4, 1320, 820], [28.05, 990, 392], [28.6, 1000, 410], [29.3, 980, 632], [29.9, 1000, 650], [30.3, 1300, 820],
]
const CURSOR_ON: [number, number][] = [[1.9, 3.6], [6.8, 8.4], [9.0, 10.4], [19.0, 20.4], [27.4, 30.3]]
const PRESSES = [2.65, 7.6, 9.6, 19.7, 28.15, 29.45]

function stateAt(t: number) {
  let i = 0
  STATES.forEach((s, j) => { if (t >= s.at) i = j })
  return i
}

export function MorphStage({ t, calm }: { t: number; calm: boolean }) {
  const i = t < STATES[0].at ? -1 : stateAt(t)
  const cur = i >= 0 ? STATES[i] : null
  const prev = i > 0 ? STATES[i - 1] : { w: 0, h: 0, r: 0, fill: BLACK, C: () => null } as unknown as State
  const lt = cur ? t - cur.at : 0
  const q = calm ? 1 : spring(lt / MORPH)
  const w = cur ? Math.max(0, lerp(prev.w, cur.w, q)) : 0
  const h = cur ? Math.max(0, lerp(prev.h, cur.h, q)) : 0
  const r = Math.min(w / 2, h / 2, cur ? lerp(prev.r ?? 40, cur.r ?? 40, q) : 0)
  const prevFill = prev.fill2 ? prev.fill2[1] : prev.fill ?? BLACK
  let fill = mix(prevFill, cur?.fill ?? BLACK, eOut(pr(lt, 0, 0.14)))
  if (cur?.fill2) fill = mix(cur.fill ?? BLACK, cur.fill2[1], eOut(pr(lt, cur.fill2[0], cur.fill2[0] + 0.25)))
  const press = cur?.press !== undefined ? Math.sin(Math.PI * pr(lt, cur.press, cur.press + 0.25)) : 0
  const sq = (1 - 0.06 * press) * ZOOM

  // Content swap: old contents blur and shrink away in 0.12 s; new contents snap in.
  const outO = 1 - pr(lt, 0, 0.12)
  const inP = pr(lt, 0.1, 0.3)
  const blur = 6 * pr(lt, 0, 0.12)

  // Caption sits just under the object and travels with it.
  const capY = C.y + (h / 2) * ZOOM + 74
  const capPrev = i > 0 ? STATES[i - 1].caption : undefined
  const capChanged = cur?.caption !== capPrev
  const capP = capChanged ? eOut(pr(lt, 0.14, 0.4)) : 1
  const capOut = capChanged ? pr(lt, 0, 0.12) : 1

  const curP = CURSOR_ON.find(([a, b]) => t >= a && t <= b)
  const cx = kf(t, CURSOR.map(([a, x]) => [a, x])), cy = kf(t, CURSOR.map(([a, , y]) => [a, y]))
  const pressNow = PRESSES.find((p) => t >= p && t <= p + 0.3)

  return (
    <g>
      <rect width={1920} height={1080} fill={LIGHT.stage} />
      <defs>
        <radialGradient id="glow" cx="0.5" cy="0.46" r="0.6">
          <stop offset="0" stopColor="#fbfbfa" />
          <stop offset="1" stopColor={LIGHT.stage} />
        </radialGradient>
        <filter id="outBlur" x="-20%" y="-20%" width="140%" height="140%"><feGaussianBlur stdDeviation={blur.toFixed(2)} /></filter>
        <clipPath id="obj"><rect x={C.x - w / 2} y={C.y - h / 2} width={w} height={h} rx={r} /></clipPath>
      </defs>
      <rect width={1920} height={1080} fill="url(#glow)" />
      {cur && w > 1 && (
        <g transform={`translate(${C.x} ${C.y}) scale(${sq}) translate(${-C.x} ${-C.y})`}>
          <rect x={C.x - w / 2} y={C.y - h / 2 + 26} width={w} height={h} rx={r} fill="#000" opacity={0.22} filter="url(#soft)" />
          <rect x={C.x - w / 2} y={C.y - h / 2} width={w} height={h} rx={r} fill={fill} />
          <g clipPath="url(#obj)">
            {i > 0 && outO > 0 && (
              <g opacity={outO} filter={blur > 0.3 ? 'url(#outBlur)' : undefined} transform={`translate(${C.x} ${C.y}) scale(${1 - 0.04 * (1 - outO)})`}>
                {prev.C({ t: t - prev.at, w: prev.w, h: prev.h })}
              </g>
            )}
            {inP > 0 && (
              <g opacity={inP} transform={`translate(${C.x} ${C.y}) scale(${0.96 + 0.04 * inP})`}>
                {cur.C({ t: lt, w: cur.w, h: cur.h })}
              </g>
            )}
          </g>
        </g>
      )}
      {cur?.caption && h > 1 && (
        <g>
          {capChanged && capPrev && capOut < 1 && (
            <g opacity={1 - capOut} transform={`translate(0 ${-8 * capOut})`}>
              <Tx x={C.x} y={capY} size={30} w={560} anchor="middle" fill={LIGHT.fg2}>{capPrev}</Tx>
            </g>
          )}
          <g opacity={capP} transform={`translate(0 ${10 * (1 - capP)})`}>
            <Tx x={C.x} y={capY} size={30} w={560} anchor="middle" fill={LIGHT.fg2}>{cur.caption}</Tx>
          </g>
        </g>
      )}
      {curP && <Cursor x={cx} y={cy} press={pressNow !== undefined ? pr(t, pressNow, pressNow + 0.3) : 0} o={Math.min(pr(t, curP[0], curP[0] + 0.2), 1 - pr(t, curP[1] - 0.2, curP[1]))} />}
    </g>
  )
}
