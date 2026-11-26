import type { ReactNode } from 'react'
import { Icon } from '../components/Icon'
import {
  Btn, Card, Cursor, DARK, H, Headline, LIGHT, Octo, Tag, Tx, W,
  bloomBlobs, Blobs, eBack, eIO, eIn, eOut, inkEdge, kf, lerp, pr, type Pal,
} from './kit'
import { FloodRow, Overview, Phone, PhoneDetail, PhoneList, flood, survivorY, survivors, typed } from './parts'

/* ----------------------------------------------------------- shared bits */
/** The shared canvas: one light tone for the whole reel, dot grid that drifts with the camera. */
export const CANVAS = LIGHT
export function Canvas({ zoom = 1 }: { zoom?: number }) {
  return (
    <g>
      <rect width={W} height={H} fill={CANVAS.stage} />
      <pattern id="canvasDots" width={40} height={40} patternUnits="userSpaceOnUse" patternTransform={`translate(960 540) scale(${zoom}) translate(-960 -540)`}>
        <circle cx={20} cy={20} r={1.6} fill={CANVAS.lineS} />
      </pattern>
      <rect width={W} height={H} fill="url(#canvasDots)" opacity={0.55} />
    </g>
  )
}

const Caption = ({ t, a = 0.15, b, text, P }: { t: number; a?: number; b: number; text: string; P: Pal }) => (
  <Headline t={t} a={a} b={b} x={120} y={996} size={68} w={680} fill={P.fg} text={text} />
)

/** Close-up framing: draws children at origin, scaled and centered, with a slow drift in. */
function CloseUp({ t, w, h, s, cy = 450, children }: { t: number; w: number; h: number; s: number; cy?: number; children: ReactNode }) {
  const k = s * (1 + 0.025 * t)
  return <g transform={`translate(960 ${cy}) scale(${k}) translate(${-w / 2} ${-h / 2})`}>{children}</g>
}
/** Screen position of a point inside a CloseUp (ignoring the drift, which is tiny). */
const at = (w: number, h: number, s: number, x: number, y: number, cy = 450) => [960 + (x - w / 2) * s, cy + (y - h / 2) * s] as const


export function Steps({ step, P, o = 1 }: { step: number; P: Pal; o?: number }) {
  const items = ['Pre-empt', 'Detect', 'Respond']
  const xs = [700, 960, 1220]
  return (
    <g opacity={o}>
      {[0, 1].map((i) => <line key={i} x1={xs[i] + 92} x2={xs[i + 1] - 92} y1={74} y2={74} stroke={i < step ? P.fg2 : P.lineS} strokeWidth={2} />)}
      {items.map((l, i) => (
        <g key={l}>
          {i === step && <circle cx={xs[i] - 76} cy={74} r={7} fill={P.pri} />}
          <Tx x={xs[i] + (i === step ? 6 : 0)} y={85} size={32} w={i === step ? 680 : 520} anchor="middle" fill={i === step ? P.pri : i < step ? P.fg2 : P.fg3}>{l}</Tx>
        </g>
      ))}
    </g>
  )
}

/* ================================================================== open */
export function Open({ t }: { t: number }) {
  const P = LIGHT
  const fall = pr(t, 0.25, 0.85)
  const bloom = pr(t, 0.85, 1.7)
  const octo = eBack(pr(t, 1.35, 1.95))
  const leave = pr(t, 3.1, 3.5) // octopus + words are handed to the stage overlay at 3.5
  const words = ['Pre-empt', 'Detect', 'Respond']
  return (
    <g>
      {fall < 1 && <ellipse cx={960} cy={lerp(-60, 430, eIn(fall))} rx={12} ry={12 + 14 * fall} fill="#060606" />}
      {[0, 1].map((i) => {
        const q = pr(t, 0.9 + i * 0.18, 2.3 + i * 0.2)
        return q > 0 && q < 1 ? <circle key={i} cx={960} cy={430} r={240 + 300 * eOut(q)} fill="none" stroke={i ? P.sec : P.pri} strokeWidth={3} opacity={1 - q} /> : null
      })}
      {bloom > 0 && (
        <g filter="url(#goo)" opacity={1 - pr(t, 3.1, 3.5)} transform={`translate(960 430) scale(${1 - 0.9 * eIO(pr(t, 3.0, 3.6))}) translate(-960 -430)`}>
          <Blobs blobs={bloomBlobs(960, 430, bloom, 230, 3)} fill="#060606" />
        </g>
      )}
      {octo > 0 && t < 3.5 && <g transform={`translate(960 430) scale(${octo}) translate(-960 -430)`}><Octo x={960} y={420} size={250} /></g>}
      <Headline t={t} a={1.8} b={3.9} x={960} y={790} size={120} w={720} anchor="middle" fill={P.fg} text="Meet Ink." />
      {t < 3.5 && words.map((wd, i) => {
        const o = eOut(pr(t, 2.4 + i * 0.25, 2.8 + i * 0.25))
        return (
          <g key={wd} opacity={o} transform={`translate(0 ${(1 - o) * 14})`}>
            <Tx x={730 + i * 230} y={872} size={42} w={600} anchor="middle" fill={P.fg2}>{wd}</Tx>
            {i < 2 && <g opacity={1 - leave}><Tx x={845 + i * 230} y={872} size={42} anchor="middle" fill={P.lineS}>→</Tx></g>}
          </g>
        )
      })}
    </g>
  )
}


/* ------------------------------------------------------------ title cards */
export const STEP_X = [700, 960, 1220]
export const STEP_Y = 85
/** Chapter title (screen-anchored, drawn by the stage overlay): the word grows out of
 * the step indicator, holds, and returns to it while the canvas glides beneath. */
export function TitleWord({ t, dur, step, word, line }: { t: number; dur: number; step: number; word: string; line: string }) {
  const P = LIGHT
  const up = eIO(pr(t, 0.35, 1.0))
  const down = eIO(pr(t, dur - 0.55, dur))
  const k = up * (1 - down)
  const x = lerp(STEP_X[step], 960, k), y = lerp(STEP_Y, 590, k), size = lerp(32, 230, k)
  const lp = eOut(pr(t, 0.85, 1.25)) * (1 - pr(t, dur - 0.75, dur - 0.45))
  return (
    <g>
      {k > 0.01 && <Tx x={x} y={y} size={size} w={Math.round(lerp(680, 720, k))} anchor="middle" fill={P.fg} ls={-size * 0.02}>{word}</Tx>}
      <g opacity={lp} transform={`translate(0 ${(1 - lp) * 12})`}>
        <Tx x={960} y={680} size={44} anchor="middle" fill={P.fg2}>{line}</Tx>
      </g>
    </g>
  )
}
export const TITLES: Record<string, { step: number; word: string; line: string }> = {
  t1: { step: 0, word: 'Pre-empt', line: 'Close the gaps before anyone finds them.' },
  t2: { step: 1, word: 'Detect', line: 'Find the two alerts that matter.' },
  t3: { step: 2, word: 'Respond', line: 'Contain it in one tap, from anywhere.' },
}
const Empty = () => null
export const TITLE_DUR = 2.0
export const TitlePreempt = Empty
export const TitleDetect = Empty
export const TitleRespond = Empty


/* ======================================================= 1 · Pre-empt */
export function Coverage({ t }: { t: number }) {
  const P = LIGHT
  const w = 760, h = 300, s = 1.35
  const v = lerp(78, 95, eOut(pr(t, 0.35, 1.6)))
  const [tx, ty] = at(w, h, s, 44 + 672 * (v / 100), 246)
  return (
    <g>
      <CloseUp t={t} w={w} h={h} s={s}>
        <Card x={0} y={0} w={w} h={h} r={36} P={P} />
        <Tx x={44} y={72} size={30} w={560} fill={P.fg2}>Endpoint coverage</Tx>
        <Tx x={44} y={196} size={120} w={700} fill={P.fg} ls={-3}>{Math.round(v)}%</Tx>
        <Tx x={716} y={196} size={26} anchor="end" fill={P.fg3}>goal 95%</Tx>
        <rect x={44} y={236} width={672} height={20} rx={10} fill={P.sunken} />
        <rect x={44} y={236} width={672 * (v / 100)} height={20} rx={10} fill={P.pri} />
        <rect x={44 + 672 * 0.95 - 2} y={226} width={4} height={40} rx={2} fill={P.fg} />
      </CloseUp>
      <Tag x={tx} y={ty + 14} side="down" text="+107 laptops" p={pr(t, 1.5, 2.0)} P={LIGHT} />
      <Caption t={t} b={2.9} text="Ink finds the gaps." P={LIGHT} />
    </g>
  )
}

export function Suggest({ t }: { t: number }) {
  const P = LIGHT
  const w = 1000, h = 330, s = 1.25
  const [bx, by] = at(w, h, s, 150 + 150, 220 + 32)
  const press = pr(t, 1.4, 1.75)
  return (
    <g>
      <CloseUp t={t} w={w} h={h} s={s}>
        <rect x={0} y={0} width={w} height={h} rx={40} fill={P.secSoft} />
        <Octo x={84} y={92} size={100} />
        <Tx x={150} y={88} size={36} fill={P.fg}>svc-backup-old was switched back on</Tx>
        <Tx x={150} y={136} size={36} fill={P.fg}>from an unmanaged laptop.</Tx>
        <Tx x={150} y={184} size={24} w={600} fill={P.sec}>Ink suggests</Tx>
        <Btn x={150} y={220} w={300} h={64} size={26} label="Disable account" P={P} primary press={press} done={t > 1.6} />
        <Btn x={466} y={220} w={250} h={64} size={26} label="Ask Jonah" P={P} />
      </CloseUp>
      {t > 0.5 && t < 2.8 && <Cursor x={kf(t, [[0.5, 1500], [1.3, bx]])} y={kf(t, [[0.5, 930], [1.3, by]])} press={press} o={Math.min(pr(t, 0.5, 0.7), 1 - pr(t, 2.5, 2.8))} />}
      <Caption t={t} b={3.4} text="…and fixes them with you." P={LIGHT} />
    </g>
  )
}

export const POSTURE_S0 = 0.8
export function Posture({ t }: { t: number }) {
  const P = LIGHT
  const s = lerp(POSTURE_S0, 0.845, eOut(pr(t, 0, 2.5)))
  return (
    <g>
      <g transform={`translate(960 522) scale(${s}) translate(-960 -540)`}>
        <Overview P={P} typeP={1} appear={pr(t, 0.35, 1.6)} />
      </g>
      <Caption t={t} b={2.8} text="Security you can read at a glance." P={LIGHT} />
    </g>
  )
}

/* ========================================================= 2 · Detect */
export function Triage({ t }: { t: number }) {
  const P = DARK
  const scroll = lerp(-1100, 33 * 90, eIO(pr(t, 0, 1.9))) + 20
  const sweep = pr(t, 1.9, 2.9)
  const count = t < 2.9 ? Math.round(43 * eOut(pr(t, 0.1, 1.8))) : Math.round(lerp(43, 2, eOut(pr(t, 2.9, 3.8))))
  const collapse = eIO(pr(t, 3.5, 4.3))
  const lead = lerp(-200, W + 300, eIO(sweep))
  const rows = (triaged: boolean) => (
    <g mask="url(#fadeMask)">
      {flood.map((r, i) => {
        const base = 120 + i * 90 - scroll
        const keep = survivors.indexOf(i)
        if (!triaged) return <FloodRow key={i} r={r} y={base} P={P} />
        if (keep >= 0) return <FloodRow key={i} r={r} y={lerp(base, survivorY[keep], collapse)} P={P} emph={pr(t, 3.8, 4.3)} />
        return <FloodRow key={i} r={r} y={base} P={P} closed={1} collapse={collapse} />
      })}
    </g>
  )
  const left = (triaged: boolean) => (
    <g>
      <Tx x={150} y={600} size={300} w={700} fill={P.fg} ls={-10}>{count}</Tx>
      <Tx x={158} y={684} size={44} fill={triaged && t > 3.2 ? P.fg : P.fg2}>{triaged && t > 3.2 ? 'need a human' : 'alerts tonight'}</Tx>
    </g>
  )
  const panel = <rect x={80} y={130} width={1760} height={790} rx={48} fill={P.stage} />
  return (
    <g>
      <clipPath id="triPanel"><rect x={80} y={130} width={1760} height={790} rx={48} /></clipPath>
      {panel}
      <g clipPath="url(#triPanel)">
      {sweep < 1 && <g>{left(false)}{rows(false)}</g>}
      {sweep > 0 && (
        <>
          {sweep < 1 && <path d={inkEdge(lead + 16, sweep, 2, 40)} fill={P.sec} />}
          <mask id="sweepM" maskUnits="userSpaceOnUse" x={0} y={0} width={W} height={H}>
            <rect width={W} height={H} fill="#000" />
            <path d={inkEdge(lead, sweep, 2, 40)} fill="#fff" />
          </mask>
          <g mask={sweep < 1 ? 'url(#sweepM)' : undefined}>
            {panel}
            {left(true)}
            {rows(true)}
          </g>
          {sweep < 1 && <Octo x={lead - 30} y={525} size={170} />}
        </>
      )}
      </g>
      <Caption t={t} b={5.2} text="Ink clears the noise." P={LIGHT} />
    </g>
  )
}

const readLines = ['Sign-ins from Rotterdam and Lagos,', '4 minutes apart. The Lagos session', 'used a token from before the reset.']
export function InkRead({ t }: { t: number }) {
  const P = DARK
  const w = 1100, h = 380, s = 1.2
  const total = readLines.join('').length
  let n = Math.round(total * pr(t, 0.25, 1.7))
  const ring = eOut(pr(t, 1.5, 2.3))
  const R = 78, C = 2 * Math.PI * R
  const [rx, ry] = at(w, h, s, 960, 150)
  return (
    <g>
      <CloseUp t={t} w={w} h={h} s={s}>
        <rect x={0} y={0} width={w} height={h} rx={44} fill={P.secSoft} />
        <Octo x={90} y={96} size={112} />
        {readLines.map((l, i) => {
          const sl = l.slice(0, Math.max(0, n))
          n -= l.length
          return <Tx key={i} x={170} y={96 + i * 52} size={36} fill={P.fg}>{sl}</Tx>
        })}
        <circle cx={960} cy={150} r={R} fill="none" stroke={P.line} strokeWidth={14} />
        <circle cx={960} cy={150} r={R} fill="none" stroke={P.sec} strokeWidth={14} strokeLinecap="round" strokeDasharray={C} strokeDashoffset={C * (1 - 0.97 * ring)} transform="rotate(-90 960 150)" />
        <Tx x={960} y={164} size={42} w={700} anchor="middle" fill={P.fg}>{Math.round(97 * ring)}%</Tx>
        {['Okta sign-in logs', 'Token 7f3a', 'HR: not travelling'].map((c, i) => {
          const o = eOut(pr(t, 1.9 + i * 0.15, 2.3 + i * 0.15))
          const x = 170 + [0, 270, 470][i]
          const cw = c.length * 13 + 40
          return (
            <g key={c} opacity={o}>
              <rect x={x} y={262} width={cw} height={50} rx={25} fill="none" stroke={P.lineS} strokeWidth={2} />
              <Tx x={x + cw / 2} y={295} size={23} anchor="middle" fill={P.fg2}>{c}</Tx>
            </g>
          )
        })}
      </CloseUp>
      <Tag x={rx + R * s + 10} y={ry} side="right" text="Confidence" p={pr(t, 2.2, 2.7)} P={LIGHT} />
      <Caption t={t} b={3.9} text="AI that shows its work." P={LIGHT} />
    </g>
  )
}

export function Geo({ t }: { t: number }) {
  const P = DARK
  const w = 760, h = 420, s = 1.3
  const arc = eIO(pr(t, 0.2, 1.2))
  const a = { x: 170, y: 180 }, b = { x: 560, y: 300 }
  const d = `M${a.x} ${a.y}Q${(a.x + b.x) / 2 + 60} ${a.y - 170} ${b.x} ${b.y}`
  return (
    <g>
      <CloseUp t={t} w={w} h={h} s={s}>
        <Card x={0} y={0} w={w} h={h} r={36} P={P} />
        <Tx x={40} y={66} size={30} w={620} fill={P.fg}>Sign-ins · m.chen</Tx>
        {Array.from({ length: 13 * 5 }).map((_, i) => <circle key={i} cx={60 + (i % 13) * 54} cy={120 + Math.floor(i / 13) * 48} r={3} fill={P.lineS} />)}
        <path d={d} fill="none" stroke={P.fg} strokeWidth={5} strokeLinecap="round" pathLength={1000} strokeDasharray={`${1000 * arc} 1000`} />
        <circle cx={a.x} cy={a.y} r={12} fill={P.fg} />
        <Tx x={a.x - 20} y={a.y + 52} size={24} fill={P.fg2}>Rotterdam 13:05</Tx>
        <g opacity={pr(arc, 0.85, 1)}>
          <circle cx={b.x} cy={b.y} r={12} fill={P.pri} />
          <circle cx={b.x} cy={b.y} r={12 + 26 * pr(t, 1.2, 1.9)} fill="none" stroke={P.pri} strokeWidth={3} opacity={1 - pr(t, 1.2, 1.9)} />
          <Tx x={b.x - 80} y={b.y + 52} size={24} fill={P.fg2}>Lagos 13:09</Tx>
        </g>
        <g opacity={pr(t, 1.1, 1.5)}><Tx x={40} y={h - 34} size={40} w={700} fill={P.fg}>4 min · 4,750 km</Tx></g>
      </CloseUp>
      <Caption t={t} b={2.9} text="Context in one look." P={LIGHT} />
    </g>
  )
}

/* ======================================================== 3 · Respond */
export function Approve({ t }: { t: number }) {
  const P = LIGHT
  const w = 1000, h = 300, s = 1.25
  const press = pr(t, 1.05, 1.4)
  const [bx, by] = at(w, h, s, 48 + 165, 176 + 35, 420)
  const toast = eOut(pr(t, 1.5, 1.9))
  return (
    <g>
      <CloseUp t={t} w={w} h={h} s={s} cy={420}>
        <Card x={0} y={0} w={w} h={h} r={40} P={P} />
        <Tx x={48} y={84} size={42} w={660} fill={P.fg}>Revoke m.chen’s sessions?</Tx>
        <Octo x={64} y={124} size={34} animate={false} />
        <Tx x={92} y={133} size={26} fill={P.sec} w={560}>Ink drafted this · 3 active sessions</Tx>
        <Btn x={48} y={176} w={330} h={70} size={28} label="Revoke all sessions" P={P} primary press={press} done={t > 1.25} />
        <Btn x={394} y={176} w={180} h={70} size={28} label="Not now" P={P} />
      </CloseUp>
      {toast > 0 && (
        <g opacity={toast} transform={`translate(0 ${(1 - toast) * 30})`}>
          <rect x={960 - 270} y={680} width={540} height={76} rx={38} fill={P.inv} />
          <Tx x={960 - 236} y={729} size={28} fill={P.onInv}>Sessions revoked</Tx>
          <Tx x={960 + 236} y={729} size={28} w={700} anchor="end" fill={DARK.pri}>Undo</Tx>
        </g>
      )}
      <Tag x={960 + 270} y={718} side="right" text="Always reversible" p={pr(t, 1.9, 2.4)} P={LIGHT} />
      {t > 0.2 && t < 2.4 && <Cursor x={kf(t, [[0.2, 1500], [1.0, bx]])} y={kf(t, [[0.2, 900], [1.0, by]])} press={press} o={Math.min(pr(t, 0.2, 0.4), 1 - pr(t, 2.1, 2.4))} />}
      <Caption t={t} b={3.7} text="Ink proposes. You decide." P={LIGHT} />
    </g>
  )
}

const askQ = 'is the public bucket leaking?'
const askA = ['No. Nobody outside Halyard has read it.', 'ci-deployer made it public at 13:31.', 'Want me to make it private again?']
export function Ask({ t }: { t: number }) {
  const P = LIGHT
  const w = 1000, h = 440, s = 1.15
  const q = typed(askQ, pr(t, 0.15, 1.2))
  const entered = t > 1.35
  const total = askA.join('').length
  let n = Math.round(total * pr(t, 1.45, 2.6))
  return (
    <g>
      <CloseUp t={t} w={w} h={h} s={s} cy={430}>
        <rect x={0} y={18} width={w} height={h} rx={40} fill="#000" opacity={0.18} filter="url(#soft)" />
        <rect x={0} y={0} width={w} height={h} rx={40} fill={P.raised} stroke={P.line} strokeWidth={2} />
        {entered ? <Octo x={56} y={52} size={52} /> : <g transform="translate(38 34)" style={{ color: P.fg3 }}><Icon name="search" size={34} /></g>}
        <Tx x={100} y={64} size={34} fill={P.fg}>{q}</Tx>
        {!entered && Math.floor(t * 2.5) % 2 === 0 && <rect x={104 + q.length * 16.4} y={34} width={3} height={40} fill={P.fg} />}
        <line x1={0} x2={w} y1={104} y2={104} stroke={P.line} strokeWidth={2} />
        {entered && askA.map((l, i) => {
          const sl = l.slice(0, Math.max(0, n))
          n -= l.length
          return <Tx key={i} x={48} y={176 + i * 54} size={34} fill={i === 2 ? P.sec : P.fg} w={i === 2 ? 600 : 500}>{sl}</Tx>
        })}
        <g opacity={pr(t, 2.6, 2.9)}>
          <Btn x={48} y={340} w={240} h={64} size={26} label="Make private" P={P} primary />
          <Btn x={304} y={340} w={200} h={64} size={26} label="Show log" P={P} />
        </g>
      </CloseUp>
      <Caption t={t} b={3.9} text="Ask in plain words." P={LIGHT} />
    </g>
  )
}

export function Mobile({ t }: { t: number }) {
  const P = LIGHT
  const ph = { x: 1180, y: 140, s: 0.98 }
  const notif = eOut(pr(t, 0.15, 0.6)) * (1 - pr(t, 1.0, 1.25))
  const ex = eIO(pr(t, 1.05, 1.5))
  const press = pr(t, 2.1, 2.45)
  const f = (px: number, py: number) => [ph.x + px * ph.s, ph.y + py * ph.s] as const
  const [fx, fy] = f(kf(t, [[0.5, 300], [0.95, 200], [1.6, 240], [2.05, 195]]), kf(t, [[0.5, 400], [0.95, 96], [1.6, 500], [2.05, 585]]))
  const [bx, by] = f(20, 585)
  return (
    <g>
      <Phone P={P} x={ph.x} y={ph.y} s={ph.s}>
        <PhoneList P={P} />
        {ex > 0.001 && (
          <g>
            <rect x={lerp(10, 0, ex)} y={lerp(54, 0, ex)} width={lerp(370, 390, ex)} height={lerp(84, 760, ex)} rx={lerp(26, 0, ex)} fill={P.bg} />
            <PhoneDetail P={P} o={pr(ex, 0.6, 1)} press={press} done={t > 2.3} toast={pr(t, 2.5, 2.9)} />
          </g>
        )}
        {notif > 0.01 && (
          <g transform={`translate(0 ${(notif - 1) * 120})`} opacity={notif}>
            <rect x={10} y={54} width={370} height={84} rx={26} fill={P.raised} stroke={P.lineS} />
            <Octo x={48} y={96} size={44} />
            <Tx x={82} y={88} size={17} w={680} fill={P.fg}>Ink</Tx>
            <Tx x={82} y={114} size={17} fill={P.fg2}>2 criticals need you</Tx>
            <Tx x={360} y={88} size={14} anchor="end" fill={P.fg3}>now</Tx>
          </g>
        )}
      </Phone>
      {t > 0.5 && t < 3.0 && <Cursor finger x={fx} y={fy} press={t < 1.2 ? pr(t, 0.95, 1.2) : press} o={Math.min(pr(t, 0.5, 0.7), 1 - pr(t, 2.7, 3.0))} />}
      <Tag x={bx - 4} y={by} side="left" text="Thumb-zone actions" p={pr(t, 2.6, 3.1)} P={LIGHT} />
      <Caption t={t} b={4.1} text="Respond from anywhere." P={LIGHT} />
    </g>
  )
}

/* ================================================================== loop */
export const LOOP = { cx: 960, cy: 470, R: 250 }
export const LOOP_LABELS: [number, number][] = [[960, 164], [1310, 644], [610, 644]]
export function Loop({ t }: { t: number }) {
  const P = LIGHT
  const { R, cx, cy } = LOOP
  const angles = [-90, 30, 150]
  const prog = eIO(pr(t, 1.0, 3.2))
  const rad = (d: number) => (d * Math.PI) / 180
  const ang = -90 + prog * 360
  const C = 2 * Math.PI * R
  const appear = eOut(pr(t, 0.3, 0.9))
  return (
    <g opacity={appear}>
      <circle cx={cx} cy={cy} r={R} fill="none" stroke={P.line} strokeWidth={6} />
      <circle cx={cx} cy={cy} r={R} fill="none" stroke={P.pri} strokeWidth={6} strokeLinecap="round" strokeDasharray={`${C * prog} ${C}`} transform={`rotate(-90 ${cx} ${cy})`} />
      {angles.map((a) => {
        const x = cx + Math.cos(rad(a)) * R, y = cy + Math.sin(rad(a)) * R
        const lit = prog * 360 >= ((a + 90 + 360) % 360) - 1
        return <circle key={a} cx={x} cy={y} r={22} fill={lit ? P.pri : P.stage} stroke={lit ? P.pri : P.fg2} strokeWidth={4} />
      })}
      {prog > 0 && prog < 1 && <circle cx={cx + Math.cos(rad(ang)) * R} cy={cy + Math.sin(rad(ang)) * R} r={14} fill={P.fg} />}
      <Caption t={t} a={1.0} b={4} text="One loop. Always on." P={LIGHT} />
    </g>
  )
}


/* ================================================================== end */
export function End({ t }: { t: number }) {
  const P = LIGHT
  const out = eIO(pr(t, 2.7, 3.3))
  return (
    <g opacity={1 - out} transform={`translate(0 ${-24 * out})`}>
      <Headline t={t} a={0.5} b={9} x={960} y={724} size={130} w={720} anchor="middle" fill={P.fg} text="inkwell" />
      <g opacity={pr(t, 1.0, 1.4)}><Tx x={960} y={804} size={36} anchor="middle" fill={P.fg2}>Black Hat USA · Booth 2417</Tx></g>
    </g>
  )
}
