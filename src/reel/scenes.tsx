import { useId, type ReactNode } from 'react'
import { Icon, type IconName } from '../components/Icon'
import { metrics, weekly, type Severity } from '../data/mock'
import {
  Avatar, Btn, Callout, Card, Cursor, DARK, Glyph, H, Headline, LAV, LIGHT, MAG, MONO, Octo, Spark, Tx, W,
  bloomBlobs, Blobs, camAt, camT, cl, eBack, eIO, eIn, eOut, kf, lerp, pr, toScreen, waveFrontAt, wavePath, win, type Pal,
} from './kit'

const scrim = (o = 1) => <rect x={0} y={H - 360} width={W} height={360} fill="url(#scrimB)" opacity={o} />
const typed = (s: string, p: number) => s.slice(0, Math.round(s.length * cl(p)))

/* ================================================================ 1 · Drop */
export function Drop({ t }: { t: number }) {
  const fall = pr(t, 0.4, 1.1)
  const dy = lerp(-60, 470, eIn(fall))
  const bloom = pr(t, 1.1, 2.1)
  const octo = eBack(pr(t, 1.9, 2.6))
  const fadeAll = 1 - pr(t, 4.55, 5.0)
  return (
    <g opacity={fadeAll}>
      <rect width={W} height={H} fill={DARK.stage} />
      <Tx x={96} y={104} size={24} family={MONO} fill={DARK.fg3} o={pr(t, 0.1, 0.6)}>03:12 · halyard-freight</Tx>
      {fall < 1 && <ellipse cx={960} cy={dy} rx={11} ry={11 + 14 * fall} fill={MAG} />}
      {[0, 1, 2].map((i) => {
        const q = pr(t, 1.1 + i * 0.16, 2.5 + i * 0.2)
        return q > 0 && q < 1 ? <ellipse key={i} cx={960} cy={470} rx={80 + 520 * eOut(q)} ry={(80 + 520 * eOut(q)) * 0.34} fill="none" stroke={i === 1 ? LAV : DARK.fg3} strokeWidth={2} opacity={(1 - q) * 0.8} /> : null
      })}
      {bloom > 0 && octo < 0.95 && (
        <g filter="url(#goo)" opacity={1 - pr(t, 2.0, 2.4)}>
          <Blobs blobs={bloomBlobs(960, 470, bloom, 150, 2)} fill={MAG} />
        </g>
      )}
      {octo > 0 && <g transform={`translate(960 450) scale(${octo}) translate(-960 -450)`}><Octo x={960} y={450} size={300} /></g>}
      <Headline t={t} a={2.6} b={5.2} x={960} y={790} size={124} anchor="middle" text="Meet Ink." />
      <g opacity={pr(t, 3.1, 3.6)}><Tx x={960} y={860} size={36} anchor="middle" fill={DARK.fg2}>The AI analyst for your SOC.</Tx></g>
    </g>
  )
}

/* ====================================================== 2–3 · Flood & triage */
const floodTitles: [string, Severity, string][] = [
  ['Phishing report from ap@halyard.co', 'low', 'Mail'], ['Failed MFA burst on d.marin', 'medium', 'Okta'], ['Port scan from 185.220.101.4', 'low', 'WAF'],
  ['Login from new device: s.ivanova', 'low', 'Okta'], ['Credential stuffing on /login', 'high', 'WAF'], ['PowerShell spawned by WINWORD.EXE', 'high', 'Endpoint'],
  ['DNS tunneling from build-runner-7', 'medium', 'Network'], ['TLS cert expires in 6 days', 'low', 'Scanner'], ['Phishing report from j.brandt', 'low', 'Mail'],
  ['OAuth app granted Mail.ReadWrite', 'high', 'Okta'], ['Container running as root', 'low', 'K8s'], ['Unusual SharePoint download', 'medium', 'M365'],
]
const flood = Array.from({ length: 43 }, (_, i) => {
  if (i === 35) return { id: 'ALR-4821', title: 'Impossible travel for m.chen', sev: 'critical' as Severity, src: 'Okta', who: 'PR' }
  if (i === 39) return { id: 'ALR-4819', title: 'Bucket halyard-invoices-archive made public', sev: 'critical' as Severity, src: 'AWS', who: 'DM' }
  const [title, sev, src] = floodTitles[(i * 7) % floodTitles.length]
  return { id: `ALR-${4777 + i}`, title, sev, src, who: '' }
})
const COLX = 820, COLW = 980, ROWH = 78, PITCH = 90
const survivors = [35, 39]
const survivorY = [370, 460]

function FloodRow({ r, y, P, closed = 0, collapse = 0, emph = 0 }: { r: (typeof flood)[number]; y: number; P: Pal; closed?: number; collapse?: number; emph?: number }) {
  if (y < -100 || y > H + 20) return null
  const sy = 1 - collapse
  if (sy <= 0.02) return null
  const cy = y + ROWH / 2
  const titleW = Math.min(620, r.title.length * 13.4)
  return (
    <g transform={`translate(0 ${cy}) scale(1 ${sy}) translate(0 ${-cy})`} opacity={1 - closed * 0.62}>
      <rect x={COLX} y={y} width={COLW} height={ROWH} rx={22} fill={P.surface} stroke={emph ? P.fg : P.line} strokeWidth={emph ? 2.5 : 1.5} />
      <Glyph sev={r.sev} x={COLX + 40} y={cy} s={18} fill={r.sev === 'critical' || r.sev === 'high' ? P.fg : P.fg2} />
      <Tx x={COLX + 72} y={cy + 9} size={26} w={r.sev === 'critical' ? 640 : 540} fill={P.fg}>{r.title}</Tx>
      {closed > 0 && <line x1={COLX + 70} y1={cy} x2={COLX + 74 + titleW * closed} y2={cy} stroke={P.fg2} strokeWidth={2.5} />}
      <Tx x={COLX + COLW - 120} y={cy + 8} size={20} family={MONO} anchor="end" fill={P.fg3}>{r.src}</Tx>
      {closed > 0.5 ? <Avatar x={COLX + COLW - 52} y={cy} r={20} P={P} ink /> : <Avatar x={COLX + COLW - 52} y={cy} r={20} P={P} label={r.who || undefined} />}
    </g>
  )
}

export function FloodTriage({ t }: { t: number }) {
  const P = DARK
  const scroll = lerp(-1100, 33 * PITCH, eIO(pr(t, 0, 5.6)))
  const wave = pr(t, 5.4, 6.9)
  const count = t < 6.6 ? Math.round(43 * eOut(pr(t, 0.2, 5.2))) : Math.round(lerp(43, 2, eOut(pr(t, 7.0, 9.0))))
  const after = pr(t, 6.9, 7.4)
  const collapse = eIO(pr(t, 9.0, 10.2))
  const rows = (triaged: boolean) => (
    <g mask="url(#fadeMask)">
      {flood.map((r, i) => {
        const base = 120 + i * PITCH - scroll
        const keep = survivors.indexOf(i)
        if (!triaged) return <FloodRow key={i} r={r} y={base} P={P} />
        if (keep >= 0) return <FloodRow key={i} r={r} y={lerp(base, survivorY[keep], collapse)} P={P} emph={pr(t, 9.4, 10)} />
        return <FloodRow key={i} r={r} y={base} P={P} closed={1} collapse={collapse} />
      })}
    </g>
  )
  const left = (triaged: boolean) => (
    <g>
      <Tx x={150} y={600} size={300} w={700} fill={P.fg} ls={-10}>{count}</Tx>
      {!triaged ? (
        <Tx x={158} y={680} size={40} fill={P.fg2}>alerts since midnight</Tx>
      ) : (
        <g opacity={after}>
          <Tx x={158} y={680} size={40} fill={P.fg}>need you.</Tx>
          <Tx x={158} y={734} size={40} fill={P.fg2}>Ink closed {Math.max(0, 41 - (count - 2))}.</Tx>
        </g>
      )}
    </g>
  )
  const logP = pr(t, 10.1, 10.6)
  const [lx, ly] = [COLX + 70, 600]
  return (
    <g>
      <rect width={W} height={H} fill={P.stage} />
      {t < 6.9 && <g>{left(false)}{rows(false)}</g>}
      {wave > 0 && (
        <>
          {wave < 1 && <path d={wavePath(wave, 70)} fill={LAV} opacity={0.9} />}
          {wave < 1 && <path d={wavePath(wave, 34)} fill={MAG} />}
          <mask id="waveM" maskUnits="userSpaceOnUse" x={0} y={0} width={W} height={H}>
            <rect width={W} height={H} fill="#000" />
            <path d={wavePath(wave)} fill="#fff" />
          </mask>
          <g mask={wave < 1 ? 'url(#waveM)' : undefined}>
            <rect width={W} height={H} fill={P.stage} />
            {left(true)}
            {rows(true)}
          </g>
          {wave < 1 && <Octo x={waveFrontAt(wave, 540) + 40} y={540} size={190} />}
        </>
      )}
      <g opacity={logP}>
        <Octo x={lx + 18} y={ly} size={40} animate={false} />
        <Tx x={lx + 52} y={ly + 9} size={26} fill={P.fg2}>41 closed by Ink · view log</Tx>
      </g>
      <Callout x1={lx + 220} y1={ly + 28} x2={lx + 300} y2={ly + 150} label="Every close is logged. Undo anytime." p={pr(t, 10.5, 11.4)} o={win(t, 10.5, 13.0, 0.3)} />
    </g>
  )
}

/* ======================================================= desktop building */
const WIN = { x: 160, y: 90, w: 1600, h: 900 }
const CX0 = 450, CW = 1270
const nav: [string, IconName][] = [['Overview', 'overview'], ['Alerts', 'alerts'], ['Assets', 'assets'], ['Billing', 'billing']]

function IconAt({ name, x, y, size = 26, color }: { name: IconName; x: number; y: number; size?: number; color: string }) {
  return <g transform={`translate(${x - size / 2} ${y - size / 2})`} style={{ color }}><Icon name={name} size={size} /></g>
}

export function Window({ P, active, children }: { P: Pal; active: number; children: ReactNode }) {
  const id = useId().replace(/:/g, '')
  return (
    <g>
      <rect x={WIN.x} y={WIN.y} width={WIN.w} height={WIN.h} rx={34} fill={P.bg} stroke={P.line} strokeWidth={2} />
      <clipPath id={`win${id}`}><rect x={WIN.x} y={WIN.y} width={WIN.w} height={WIN.h} rx={34} /></clipPath>
      <g clipPath={`url(#win${id})`}>
        <Octo x={WIN.x + 58} y={WIN.y + 60} size={44} animate={false} />
        <Tx x={WIN.x + 90} y={WIN.y + 70} size={28} w={680} fill={P.fg}>inkwell</Tx>
        <rect x={WIN.x + 24} y={WIN.y + 112} width={226} height={52} rx={26} fill="none" stroke={P.line} strokeWidth={1.5} />
        <IconAt name="search" x={WIN.x + 54} y={WIN.y + 138} size={20} color={P.fg3} />
        <Tx x={WIN.x + 76} y={WIN.y + 145} size={19} fill={P.fg3}>Search or ask Ink</Tx>
        {nav.map(([label, icon], i) => {
          const y = WIN.y + 200 + i * 58
          return (
            <g key={label}>
              {i === active && <rect x={WIN.x + 24} y={y - 26} width={226} height={52} rx={24} fill={P.sunken} stroke={P.line} />}
              <IconAt name={icon} x={WIN.x + 56} y={y} size={22} color={i === active ? P.fg : P.fg3} />
              <Tx x={WIN.x + 82} y={y + 7} size={20} w={560} fill={i === active ? P.fg : P.fg3}>{label}</Tx>
              {label === 'Alerts' && <Tx x={WIN.x + 230} y={y + 7} size={18} anchor="end" fill={P.fg3}>2</Tx>}
            </g>
          )
        })}
        {children}
      </g>
    </g>
  )
}

const BRIEF = { x: CX0, y: 210, w: 625, h: 200 }
const KPI1 = { x: 1095, y: 210, w: 302, h: 200 }
const KPI2 = { x: 1418, y: 210, w: 302, h: 200 }
const CHART = { x: CX0, y: 430, w: 948, h: 420 }
const ACT = { x: 1418, y: 430, w: 302, h: 420 }
const briefL1 = 'Two criticals need a human.'
const briefL2 = 'I handled the other 41 overnight.'

function Briefing({ P, typeP = 1, press = 0 }: { P: Pal; typeP?: number; press?: number }) {
  const { x, y, w, h } = BRIEF
  const total = briefL1.length + briefL2.length
  const n = Math.round(total * typeP)
  return (
    <g>
      <Card x={x} y={y} w={w} h={h} P={P} />
      <Octo x={x + 62} y={y + 66} size={70} />
      <Tx x={x + 118} y={y + 62} size={29} fill={P.fg}>{briefL1.slice(0, n)}</Tx>
      <Tx x={x + 118} y={y + 100} size={29} fill={P.fg}>{briefL2.slice(0, Math.max(0, n - briefL1.length))}</Tx>
      <Btn x={x + 40} y={y + 128} w={150} h={48} size={20} label="Review 2" P={P} primary press={press} />
      <Tx x={x + 214} y={y + 159} size={20} w={560} fill={P.fg}>What did you close?</Tx>
    </g>
  )
}

function Kpi({ P, box, value, label, delta, series, draw = 1 }: { P: Pal; box: typeof KPI1; value: string; label: string; delta: string; series: number[]; draw?: number }) {
  const { x, y, w, h } = box
  return (
    <g>
      <Card x={x} y={y} w={w} h={h} P={P} />
      <Tx x={x + 28} y={y + 92} size={58} w={660} fill={P.fg} ls={-1}>{value}</Tx>
      <Spark x={x + w - 128} y={y + 38} w={100} h={50} data={series} draw={draw} stroke={P.fg} />
      <Tx x={x + 28} y={y + 152} size={21} fill={P.fg2}>{label}</Tx>
      <Tx x={x + w - 28} y={y + 152} size={21} w={640} anchor="end" fill={P.fg}>{delta}</Tx>
    </g>
  )
}

function Chart({ P, barsP = 1, tip = 0 }: { P: Pal; barsP?: number; tip?: number }) {
  const { x, y, w } = CHART
  const top = 60, bx = x + 74, bw = w - 104, base = y + 380, bh = 178
  const slot = bw / weekly.length
  return (
    <g>
      <Card x={x} y={y} w={w} h={CHART.h} P={P} />
      <Tx x={x + 30} y={y + 50} size={24} w={620} fill={P.fg}>Alerts closed</Tx>
      <Tx x={x + 30} y={y + 120} size={54} w={660} fill={P.fg}>603</Tx>
      <Tx x={x + 150} y={y + 118} size={21} fill={P.fg2}>last 14 days · 86% by Ink</Tx>
      <rect x={x + w - 230} y={y + 34} width={14} height={14} rx={3} fill={P.fg} />
      <Tx x={x + w - 208} y={y + 48} size={19} fill={P.fg2}>Ink</Tx>
      <rect x={x + w - 150} y={y + 34} width={14} height={14} rx={3} fill={P.lineS} />
      <Tx x={x + w - 128} y={y + 48} size={19} fill={P.fg2}>People</Tx>
      {[0, 20, 40, 60].map((v) => {
        const ly = base - (v / top) * bh
        return (
          <g key={v}>
            <line x1={bx} x2={x + w - 30} y1={ly} y2={ly} stroke={v === 0 ? P.lineS : P.line} strokeWidth={1.5} />
            <Tx x={bx - 12} y={ly + 6} size={16} anchor="end" fill={P.fg3}>{v}</Tx>
          </g>
        )
      })}
      {weekly.map((d, i) => {
        const g = eOut(pr(barsP, i * 0.035, 0.5 + i * 0.035))
        const hi = (d.ink / top) * bh * g, hh = (d.human / top) * bh * g
        const bx0 = bx + i * slot + slot * 0.14
        const dim = tip > 0 && i !== 12 ? 1 - 0.55 * tip : 1
        return (
          <g key={d.day} opacity={dim}>
            <rect x={bx0} y={base - hi} width={slot * 0.72} height={hi} fill={P.fg} />
            {hh > 1 && <path d={`M${bx0} ${base - hi - 3}v${-(hh - 5)}q0 -5 5 -5h${slot * 0.72 - 10}q5 0 5 5v${hh - 5}z`} fill={P.lineS} />}
          </g>
        )
      })}
      {tip > 0 && (
        <g opacity={tip} transform={`translate(${bx + 12.5 * slot} ${base - ((weekly[12].ink + weekly[12].human) / top) * bh - 18})`}>
          <rect x={-104} y={-74} width={208} height={66} rx={14} fill={P.inv} />
          <Tx x={0} y={-46} size={18} w={640} anchor="middle" fill={P.onInv}>Nov 25</Tx>
          <Tx x={0} y={-20} size={17} anchor="middle" fill={P.onInv}>Ink 55 · People 6</Tx>
        </g>
      )}
    </g>
  )
}

const acts: [boolean, string, string, string][] = [
  [true, '', 'Closed 6 duplicates', '2m'], [false, 'DM', 'Took the bucket alert', '18m'], [true, '', 'Linked 3 alerts', '34m'],
  [false, 'TL', 'Approved an IP block', '2h'], [false, 'MO', 'Saved a view', '3h'], [true, '', 'Wrote the digest', '5h'],
]
function Activity({ P }: { P: Pal }) {
  const { x, y, w, h } = ACT
  return (
    <g>
      <Card x={x} y={y} w={w} h={h} P={P} />
      <Tx x={x + 28} y={y + 50} size={24} w={620} fill={P.fg}>Activity</Tx>
      {acts.map(([ink, who, text, when], i) => (
        <g key={i}>
          <Avatar x={x + 46} y={y + 104 + i * 52} r={18} P={P} ink={ink} label={who} />
          <Tx x={x + 76} y={y + 111 + i * 52} size={18} fill={P.fg2}>{text}</Tx>
          <Tx x={x + w - 24} y={y + 111 + i * 52} size={17} anchor="end" fill={P.fg3}>{when}</Tx>
        </g>
      ))}
    </g>
  )
}

export function Overview({ P, typeP = 1, kpiN = 92, draw = 1, barsP = 1, tip = 0, press = 0, hideKpi2 = false }: { P: Pal; typeP?: number; kpiN?: number; draw?: number; barsP?: number; tip?: number; press?: number; hideKpi2?: boolean }) {
  return (
    <Window P={P} active={0}>
      <Tx x={CX0} y={WIN.y + 82} size={44} w={660} fill={P.fg} ls={-0.8}>Overview</Tx>
      <Briefing P={P} typeP={typeP} press={press} />
      <Kpi P={P} box={KPI1} value="4m 12s" label="Time to detect" delta="↓ 18%" series={metrics.mttd.series} draw={draw} />
      {!hideKpi2 && <Kpi P={P} box={KPI2} value={`${kpiN}%`} label="Triaged by Ink" delta="↑ 6%" series={metrics.triaged.series} draw={draw} />}
      <Chart P={P} barsP={barsP} tip={tip} />
      <Activity P={P} />
      <Kpi P={P} box={{ x: CX0, y: 870, w: 302, h: 200 }} value="38m" label="Time to contain" delta="↓ 11%" series={metrics.mttr.series} />
      <Kpi P={P} box={{ x: 773, y: 870, w: 302, h: 200 }} value="15" label="Open alerts" delta="↓ 25%" series={metrics.open.series} />
    </Window>
  )
}

/* ============================================================ 4 · Morning */
export function Morning({ t }: { t: number }) {
  const P = DARK
  const cam = camAt(t, [[0, 960, 540, 1], [1.2, 960, 540, 1], [2.3, 762, 310, 1.7], [3.9, 762, 310, 1.7], [4.8, 1569, 330, 1.95], [6.6, 1569, 330, 1.95], [7.5, 924, 640, 1.32], [8.7, 924, 640, 1.32], [9.4, 960, 540, 1]])
  const lift = win(t, 4.5, 6.9, 0.45)
  const kpiN = Math.round(lerp(71, 92, eOut(pr(t, 4.8, 6.0))))
  const draw = t < 4.6 ? 1 : pr(t, 4.8, 6.0)
  const rise = eOut(pr(t, 0, 1.1))
  const [k1, k2] = toScreen(cam, KPI2.x, KPI2.y + KPI2.h)
  const curX = kf(t, [[8.8, 1300], [9.45, BRIEF.x + 115]]), curY = kf(t, [[8.8, 760], [9.45, BRIEF.y + 152]])
  const press = pr(t, 9.5, 9.95)
  return (
    <g>
      <rect width={W} height={H} fill={P.stage} />
      <g transform={camT(cam)}>
        <g transform={`translate(0 ${(1 - rise) * 60})`} opacity={rise}>
          <Overview P={P} typeP={pr(t, 2.0, 3.5)} kpiN={kpiN} draw={draw} barsP={pr(t, 6.9, 8.4)} tip={win(t, 8.0, 9.3, 0.25)} press={press} hideKpi2={lift > 0} />
        </g>
        {lift > 0 && (
          <g>
            <rect x={0} y={0} width={W} height={H} fill="#000" opacity={0.62 * lift} />
            <g transform={`translate(${KPI2.x + KPI2.w / 2} ${KPI2.y + KPI2.h / 2}) scale(${1 + 0.1 * lift}) translate(${-(KPI2.x + KPI2.w / 2)} ${-(KPI2.y + KPI2.h / 2)})`}>
              <rect x={KPI2.x} y={KPI2.y + 14} width={KPI2.w} height={KPI2.h} rx={28} fill="#000" opacity={0.6 * lift} filter="url(#soft)" />
              <Kpi P={P} box={KPI2} value={`${kpiN}%`} label="Triaged by Ink" delta="↑ 6%" series={metrics.triaged.series} draw={draw} />
            </g>
          </g>
        )}
      </g>
      <Callout x1={k1 + 40} y1={k2 + 20} x2={k1 - 120} y2={k2 + 130} side="left" label="Closed without a human" p={pr(t, 5.0, 5.8)} o={win(t, 5.0, 6.8, 0.25)} />
      {t > 8.7 && <Cursor x={curX} y={curY} press={press} o={pr(t, 8.7, 8.95)} />}
      {scrim(win(t, 0.6, 4.1, 0.4))}
      <Headline t={t} a={0.8} b={4.1} x={120} y={1000} size={76} text="Your morning, already triaged." />
    </g>
  )
}
export const BRIEF_RECT = BRIEF
export const CONTENT_RECT = { x: CX0, y: 130, w: CW, h: 830 }

/* =========================================================== 5 · Receipts */
const INK = { x: CX0, y: 335, w: 830, h: 330 }
const GEO = { x: 1300, y: 335, w: 420, h: 330 }
const TL = { x: CX0, y: 690, w: CW, h: 200 }
const inkLines = ['Sign-ins from Rotterdam and Lagos', '4 minutes apart. The Lagos session', 'used a token from before the reset.']

export function Detail({ P, typeP = 1, ring = 1, arc = 1, tl = 1, press = 0, done = false, toast = 0 }: { P: Pal; typeP?: number; ring?: number; arc?: number; tl?: number; press?: number; done?: boolean; toast?: number }) {
  const total = inkLines.join('').length
  let n = Math.round(total * typeP)
  const R = 58, C = 2 * Math.PI * R
  const rx = INK.x + INK.w - 110, ry = INK.y + 118
  const a = { x: GEO.x + 96, y: GEO.y + 128 }, b = { x: GEO.x + 300, y: GEO.y + 236 }
  const arcD = `M${a.x} ${a.y}Q${(a.x + b.x) / 2 + 40} ${a.y - 120} ${b.x} ${b.y}`
  return (
    <Window P={P} active={1}>
      <Tx x={CX0} y={170} size={22} fill={P.fg3}>Alerts   ›   corp-identity   ›   <tspan fill={P.fg} fontWeight={600}>ALR-4821</tspan></Tx>
      <Tx x={CX0} y={248} size={60} w={660} fill={P.fg} ls={-1.2}>Impossible travel for m.chen</Tx>
      <Glyph sev="critical" x={CX0 + 9} y={290} s={18} fill={P.fg} />
      <Tx x={CX0 + 28} y={298} size={22} w={620} fill={P.fg}>Critical</Tx>
      <Tx x={CX0 + 128} y={298} size={22} fill={P.fg2}>Open · 6m ago</Tx>

      <Card x={INK.x} y={INK.y} w={INK.w} h={INK.h} P={P} />
      <Octo x={INK.x + 64} y={INK.y + 74} size={80} />
      {inkLines.map((l, i) => {
        const s = l.slice(0, Math.max(0, n))
        n -= l.length
        return <Tx key={i} x={INK.x + 126} y={INK.y + 70 + i * 44} size={29} fill={P.fg}>{s}</Tx>
      })}
      <circle cx={rx} cy={ry} r={R} fill="none" stroke={P.sunken} strokeWidth={10} />
      <circle cx={rx} cy={ry} r={R} fill="none" stroke={P.fg} strokeWidth={10} strokeLinecap="round" strokeDasharray={C} strokeDashoffset={C * (1 - 0.97 * ring)} transform={`rotate(-90 ${rx} ${ry})`} />
      <Tx x={rx} y={ry + 8} size={30} w={680} anchor="middle" fill={P.fg}>{Math.round(97 * ring)}%</Tx>
      <Tx x={rx} y={ry + 96} size={18} anchor="middle" fill={P.fg3}>confidence</Tx>
      <Btn x={INK.x + 126} y={INK.y + 238} w={290} label="Revoke all sessions" P={P} primary press={press} done={done} />
      <Btn x={INK.x + 432} y={INK.y + 238} w={270} label="Force MFA re-enroll" P={P} />

      <Card x={GEO.x} y={GEO.y} w={GEO.w} h={GEO.h} P={P} />
      <Tx x={GEO.x + 28} y={GEO.y + 48} size={22} w={620} fill={P.fg}>Sign-ins · m.chen</Tx>
      {Array.from({ length: 9 * 5 }).map((_, i) => (
        <circle key={i} cx={GEO.x + 40 + (i % 9) * 43} cy={GEO.y + 92 + Math.floor(i / 9) * 38} r={2.2} fill={P.lineS} />
      ))}
      <path d={arcD} fill="none" stroke={P.lineS} strokeWidth={2} strokeDasharray="6 9" />
      <path d={arcD} fill="none" stroke={P.fg} strokeWidth={3.5} strokeLinecap="round" pathLength={1000} strokeDasharray={`${1000 * arc} 1000`} />
      <circle cx={a.x} cy={a.y} r={9} fill={P.fg} />
      <Tx x={a.x - 12} y={a.y + 40} size={18} fill={P.fg2}>Rotterdam 13:05</Tx>
      <g opacity={pr(arc, 0.85, 1)}>
        <circle cx={b.x} cy={b.y} r={9} fill={P.fg} />
        <circle cx={b.x} cy={b.y} r={9 + 18 * pr(arc, 0.85, 1)} fill="none" stroke={P.fg} strokeWidth={2} opacity={1 - pr(arc, 0.85, 1)} />
        <Tx x={b.x - 60} y={b.y + 40} size={18} fill={P.fg2}>Lagos 13:09</Tx>
      </g>
      <Tx x={GEO.x + 28} y={GEO.y + GEO.h - 30} size={26} w={660} fill={P.fg} o={pr(arc, 0.6, 1)}>4 min · 4,750 km</Tx>

      <Card x={TL.x} y={TL.y} w={TL.w} h={TL.h} P={P} />
      <line x1={TL.x + 60} x2={TL.x + 60 + (TL.w - 120) * tl} y1={TL.y + 80} y2={TL.y + 80} stroke={P.lineS} strokeWidth={2} />
      {[['13:02', 'Password reset'], ['13:05', 'Token refresh · Rotterdam'], ['13:09', 'Sign-in · Lagos'], ['13:11', 'Ink flagged it']].map(([tm, txt], i) => {
        const px = TL.x + 60 + i * ((TL.w - 120) / 3)
        const o = pr(tl, i * 0.25, i * 0.25 + 0.2)
        return (
          <g key={tm} opacity={o}>
            <circle cx={px} cy={TL.y + 80} r={i === 3 ? 10 : 7} fill={i === 3 ? P.fg : P.bg} stroke={P.fg} strokeWidth={2.5} />
            <Tx x={px} y={TL.y + 130} size={22} w={660} anchor={i === 3 ? 'end' : i === 0 ? 'start' : 'middle'} fill={P.fg}>{tm}</Tx>
            <Tx x={px} y={TL.y + 160} size={19} anchor={i === 3 ? 'end' : i === 0 ? 'start' : 'middle'} fill={P.fg2}>{txt}</Tx>
          </g>
        )
      })}

      {toast > 0 && (
        <g opacity={Math.min(1, toast * 3)} transform={`translate(0 ${(1 - eOut(cl(toast * 2))) * 40})`}>
          <rect x={1085 - 270} y={890} width={540} height={66} rx={33} fill={P.inv} />
          <Tx x={1085 - 236} y={932} size={22} fill={P.onInv}>Revoke all sessions — done</Tx>
          <Tx x={1085 + 236} y={932} size={22} w={700} anchor="end" fill={P.onInv}>Undo</Tx>
        </g>
      )}
    </Window>
  )
}

export function Receipts({ t }: { t: number }) {
  const P = DARK
  const cam = camAt(t, [[0, 960, 540, 1], [0.7, 960, 540, 1], [1.8, 865, 500, 1.6], [3.9, 865, 500, 1.6], [4.6, 1510, 500, 1.55], [5.7, 1510, 500, 1.55], [6.5, 1000, 640, 1.2], [9.9, 1000, 640, 1.2], [10.9, 960, 540, 1]])
  const btn = { x: INK.x + 126 + 145, y: INK.y + 238 + 28 }
  const [bx, by] = toScreen(cam, btn.x, btn.y)
  const curX = kf(t, [[6.2, 1600], [7.0, bx]]), curY = kf(t, [[6.2, 980], [7.0, by]])
  const press = pr(t, 7.05, 7.45)
  const [rx, ry] = toScreen(cam, INK.x + INK.w - 110, INK.y + 118)
  const [ux, uy] = toScreen(cam, 1085 + 210, 923)
  return (
    <g>
      <rect width={W} height={H} fill={P.stage} />
      <g transform={camT(cam)}>
        <Detail P={P} typeP={pr(t, 1.0, 3.2)} ring={eOut(pr(t, 2.8, 3.8))} arc={eIO(pr(t, 4.5, 5.5))} tl={pr(t, 0.3, 1.8)} press={press} done={t > 7.3} toast={pr(t, 7.5, 8.1) * (1 - pr(t, 10.3, 10.8))} />
      </g>
      <Callout x1={rx - 72} y1={ry + 30} x2={rx - 250} y2={ry + 230} side="left" label="Evidence and confidence, every call" p={pr(t, 3.0, 3.7)} o={win(t, 3.0, 4.3, 0.2)} />
      <Callout x1={ux} y1={uy - 10} x2={ux + 80} y2={uy - 160} label="Optimistic, and reversible" p={pr(t, 8.1, 8.8)} o={win(t, 8.1, 10.3, 0.25)} />
      {t > 6.1 && t < 9.6 && <Cursor x={curX} y={curY} press={press} o={win(t, 6.1, 9.6, 0.25)} />}
      {scrim()}
      <Headline t={t} a={0.9} b={5.6} x={120} y={1000} size={80} text="Shows its work." />
      <Headline t={t} a={6.0} b={11.4} x={120} y={1000} size={80} text="Waits for your yes." />
    </g>
  )
}
export const receiptsEnd = () => <Detail P={DARK} done toast={0} />

/* ================================================================ 6 · Ask */
const askQ = 'is the public bucket leaking?'
const askA = ['No. Nobody outside Halyard has read it.', 'ci-deployer made it public at 13:31.', 'I can restore the private ACL and rotate its keys.']
export function Ask({ t }: { t: number }) {
  const P = DARK
  const dim = pr(t, 0, 0.4)
  const pop = eBack(pr(t, 0.55, 1.05))
  const kc = eBack(pr(t, 0.0, 0.35)) * (1 - pr(t, 0.6, 0.85))
  const q = typed(askQ, pr(t, 1.1, 2.4))
  const entered = t > 2.6
  const ans = pr(t, 2.7, 4.9)
  const total = askA.join('').length
  let n = Math.round(total * ans)
  const s = kf(t, [[0, 1], [6.4, 1.06]])
  const X = 510, Y = 250, PW = 900
  return (
    <g>
      <rect width={W} height={H} fill={P.stage} />
      <g transform={`translate(960 540) scale(${s}) translate(-960 -540)`}>
        <Detail P={P} done />
        <rect width={W} height={H} fill="#000" opacity={0.62 * dim} />
        {kc > 0 && (
          <g transform={`translate(960 540) scale(${kc}) translate(-960 -540)`}>
            {['⌘', 'K'].map((k, i) => (
              <g key={k}>
                <rect x={850 + i * 120} y={480} width={100} height={100} rx={22} fill={P.raised} stroke={P.lineS} strokeWidth={2} />
                <Tx x={900 + i * 120} y={548} size={48} w={600} anchor="middle" fill={P.fg}>{k}</Tx>
              </g>
            ))}
          </g>
        )}
        {pop > 0 && (
          <g transform={`translate(960 ${Y}) scale(${0.9 + 0.1 * pop}) translate(-960 ${-Y})`} opacity={cl(pop)}>
            <rect x={X} y={Y + 18} width={PW} height={440} rx={34} fill="#000" opacity={0.5} filter="url(#soft)" />
            <rect x={X} y={Y} width={PW} height={440} rx={34} fill={P.raised} stroke={P.line} strokeWidth={2} />
            {entered ? <Octo x={X + 50} y={Y + 46} size={44} /> : <g transform={`translate(${X + 34} ${Y + 32})`} style={{ color: P.fg3 }}><Icon name="search" size={28} /></g>}
            <Tx x={X + 86} y={Y + 56} size={30} fill={q ? P.fg : P.fg3}>{q || 'Search or ask Ink'}</Tx>
            {!entered && t > 1.1 && Math.floor(t * 2.5) % 2 === 0 && <rect x={X + 90 + q.length * 14.6} y={Y + 28} width={3} height={36} fill={P.fg} />}
            <line x1={X} x2={X + PW} y1={Y + 92} y2={Y + 92} stroke={P.line} strokeWidth={1.5} />
            {!entered ? (
              <g opacity={pr(t, 1.2, 1.5)}>
                <rect x={X + 16} y={Y + 110} width={PW - 32} height={64} rx={18} fill={P.sunken} />
                <Octo x={X + 52} y={Y + 142} size={34} animate={false} />
                <Tx x={X + 84} y={Y + 150} size={24} fill={P.fg}>Ask Ink <tspan fill={P.fg3}>“{q}”</tspan></Tx>
                {[['critical', 'Bucket halyard-invoices-archive made public', 'ALR-4819'], ['high', 'OAuth app granted Mail.ReadWrite', 'ALR-4812']].map(([sev, ti, id], i) => (
                  <g key={id} opacity={0.75}>
                    <Glyph sev={sev as Severity} x={X + 52} y={Y + 222 + i * 64} s={14} fill={P.fg2} />
                    <Tx x={X + 84} y={Y + 230 + i * 64} size={23} fill={P.fg2}>{ti}</Tx>
                    <Tx x={X + PW - 34} y={Y + 230 + i * 64} size={18} family={MONO} anchor="end" fill={P.fg3}>{id}</Tx>
                  </g>
                ))}
              </g>
            ) : (
              <g>
                {askA.map((l, i) => {
                  const sl = l.slice(0, Math.max(0, n))
                  n -= l.length
                  return <Tx key={i} x={X + 40} y={Y + 160 + i * 50} size={30} fill={P.fg}>{sl}</Tx>
                })}
                <g opacity={pr(t, 4.9, 5.3)}>
                  <Btn x={X + 40} y={Y + 330} w={220} h={56} label="Restore ACL" P={P} primary />
                  <Btn x={X + 276} y={Y + 330} w={250} h={56} label="Show access log" P={P} />
                </g>
              </g>
            )}
          </g>
        )}
      </g>
      {scrim(0.8)}
      <Headline t={t} a={1.1} b={6.6} x={120} y={1000} size={80} text="Just ask." />
    </g>
  )
}

/* =========================================================== 7 · Anywhere */
const PH = { x: 1074, y: 84, s: 1.08 }
const phCards: [Severity, string, string, string][] = [
  ['critical', 'Impossible travel for m.chen', 'corp-identity · Open', 'PR'],
  ['critical', 'Public S3 bucket in prod-payments', 'prod-payments · Investigating', 'DM'],
  ['high', 'PowerShell spawned by Word', 'fleet-laptops · Open', ''],
]

export function Phone({ P, x = PH.x, y = PH.y, s = PH.s, children }: { P: Pal; x?: number; y?: number; s?: number; children: ReactNode }) {
  const id = useId().replace(/:/g, '')
  return (
    <g transform={`translate(${x} ${y}) scale(${s})`}>
      <rect x={-14} y={-14} width={418} height={872} rx={66} fill="#000" stroke="#333" strokeWidth={3} />
      <clipPath id={`ph${id}`}><rect x={0} y={0} width={390} height={844} rx={54} /></clipPath>
      <g clipPath={`url(#ph${id})`}>
        <rect width={390} height={844} fill={P.bg} />
        {children}
        <rect x={135} y={12} width={120} height={34} rx={17} fill="#000" />
      </g>
    </g>
  )
}

export function PhoneList({ P, tapCard = 0, contained = 0 }: { P: Pal; tapCard?: number; contained?: number }) {
  return (
    <g>
      <Tx x={34} y={36} size={16} w={640} fill={P.fg}>13:14</Tx>
      <rect x={326} y={24} width={30} height={14} rx={4} fill="none" stroke={P.fg} strokeWidth={1.5} />
      <rect x={328} y={26} width={20} height={10} rx={2} fill={P.fg} />
      <Octo x={36} y={86} size={34} animate={false} />
      <Tx x={58} y={93} size={20} w={680} fill={P.fg}>inkwell</Tx>
      <g transform="translate(330 74)" style={{ color: P.fg2 }}><Icon name="search" size={24} /></g>
      <Tx x={20} y={160} size={34} w={660} fill={P.fg} ls={-0.6}>Alerts</Tx>
      {[['◆ Critical 2', true, 20, 128], ['● High 4', false, 158, 98], ['○ Medium 3', false, 266, 112]].map(([l, on, cx, w]) => (
        <g key={l as string}>
          <rect x={cx as number} y={184} width={w as number} height={38} rx={19} fill={on ? P.inv : P.surface} stroke={on ? 'none' : P.line} />
          <Tx x={(cx as number) + (w as number) / 2} y={209} size={15} w={600} anchor="middle" fill={on ? P.onInv : P.fg2}>{l as string}</Tx>
        </g>
      ))}
      {phCards.map(([sev, title, meta, who], i) => {
        const y = 240 + i * 132
        const s = i === 0 ? 1 - 0.04 * Math.sin(Math.PI * tapCard) : 1
        const isC = i === 0 && contained > 0
        return (
          <g key={title} transform={`translate(195 ${y + 60}) scale(${s}) translate(-195 ${-(y + 60)})`} opacity={isC ? 1 - 0.55 * contained : 1}>
            <rect x={14} y={y} width={362} height={120} rx={24} fill={P.surface} stroke={P.line} strokeWidth={1.2} />
            <Glyph sev={sev} x={38} y={y + 32} s={12} fill={P.fg} />
            <Tx x={52} y={y + 37} size={15} w={620} fill={P.fg}>{sev === 'critical' ? 'Critical' : 'High'}</Tx>
            <Tx x={352} y={y + 37} size={14} anchor="end" fill={P.fg3}>{['6m', '22m', '41m'][i]}</Tx>
            <Tx x={30} y={y + 70} size={19} w={600} fill={P.fg}>{title}</Tx>
            <Tx x={30} y={y + 100} size={15} fill={P.fg3}>{isC ? 'corp-identity · Contained' : meta}</Tx>
            <Avatar x={346} y={y + 94} r={14} P={P} label={who || undefined} />
          </g>
        )
      })}
      <rect x={0} y={760} width={390} height={84} fill={P.bg} />
      <line x1={0} x2={390} y1={760} y2={760} stroke={P.line} />
      {(['overview', 'alerts', 'assets', 'billing'] as IconName[]).map((ic, i) => (
        <g key={ic}>
          {i === 1 && <rect x={i * 97.5 + 20} y={772} width={57} height={32} rx={16} fill={P.sunken} stroke={P.line} />}
          <g transform={`translate(${i * 97.5 + 37} ${777})`} style={{ color: i === 1 ? P.fg : P.fg3 }}><Icon name={ic} size={22} /></g>
          <Tx x={i * 97.5 + 48.5} y={822} size={11.5} w={600} anchor="middle" fill={i === 1 ? P.fg : P.fg3}>{['Overview', 'Alerts', 'Assets', 'Billing'][i]}</Tx>
        </g>
      ))}
    </g>
  )
}

function PhoneDetail({ P, o, press, done, toast }: { P: Pal; o: number; press: number; done: boolean; toast: number }) {
  return (
    <g opacity={o}>
      <g transform="translate(18 66)" style={{ color: P.fg }}><Icon name="arrowLeft" size={26} /></g>
      <Tx x={20} y={170} size={32} w={660} fill={P.fg} ls={-0.6}>Impossible travel</Tx>
      <Tx x={20} y={208} size={32} w={660} fill={P.fg} ls={-0.6}>for m.chen</Tx>
      <Glyph sev="critical" x={27} y={240} s={13} fill={P.fg} />
      <Tx x={42} y={246} size={16} w={620} fill={P.fg}>Critical · Open · 6m</Tx>
      <rect x={14} y={276} width={362} height={250} rx={24} fill={P.surface} stroke={P.line} />
      <Octo x={50} y={318} size={48} />
      {['Rotterdam and Lagos sign-ins', '4 minutes apart. The Lagos', 'session used an old token.'].map((l, i) => (
        <Tx key={l} x={84} y={314 + i * 28} size={18} fill={P.fg}>{l}</Tx>
      ))}
      <Tx x={84} y={410} size={15} fill={P.fg3}>97% confidence</Tx>
      <rect x={84} y={430} width={260} height={8} rx={4} fill={P.sunken} />
      <rect x={84} y={430} width={252} height={8} rx={4} fill={P.fg} />
      <Btn x={20} y={556} w={350} h={58} size={20} label="Revoke all sessions" P={P} primary press={press} done={done} />
      <Btn x={20} y={624} w={350} h={58} size={20} label="Force MFA re-enroll" P={P} />
      {toast > 0 && (
        <g opacity={cl(toast * 3)} transform={`translate(0 ${(1 - eOut(cl(toast * 2))) * 30})`}>
          <rect x={20} y={694} width={350} height={56} rx={28} fill={P.inv} />
          <Tx x={44} y={729} size={17} fill={P.onInv}>Sessions revoked</Tx>
          <Tx x={346} y={729} size={17} w={700} anchor="end" fill={P.onInv}>Undo</Tx>
        </g>
      )}
    </g>
  )
}

export function Anywhere({ t }: { t: number }) {
  const P = DARK
  const enter = eOut(pr(t, 0.0, 1.1))
  const notif = eOut(pr(t, 0.9, 1.4)) * (1 - pr(t, 2.15, 2.45))
  const tapN = pr(t, 1.85, 2.2)
  const tapCard = pr(t, 2.75, 3.05)
  const ex = eIO(pr(t, 3.05, 3.65)) * (1 - eIO(pr(t, 7.1, 7.6)))
  const press = pr(t, 4.9, 5.25)
  const r0 = { x: 14, y: 240, w: 362, h: 120, r: 24 }
  const rr = { x: lerp(r0.x, 0, ex), y: lerp(r0.y, 0, ex), w: lerp(r0.w, 390, ex), h: lerp(r0.h, 760, ex), r: lerp(24, 0, ex) }
  // finger positions in phone space → screen
  const f = (px: number, py: number) => [PH.x + px * PH.s, PH.y + py * PH.s] as const
  const fingerPts: [number, number, number][] = [[1.4, 300, 900], [1.85, 200, 60], [2.4, 230, 500], [2.75, 200, 300], [3.4, 260, 520], [4.85, 195, 585], [6.6, 195, 585], [6.9, 40, 80], [7.2, 40, 80]]
  const fx = kf(t, fingerPts.map(([a, x]) => [a, x])), fy = kf(t, fingerPts.map(([a, , y]) => [a, y]))
  const [sfx, sfy] = f(fx, fy)
  const tapBack = pr(t, 6.95, 7.25)
  const fingerPress = t < 2.3 ? tapN : t < 3.2 ? tapCard : t < 6 ? press : tapBack
  const [cx1, cy1] = f(20, 585)
  return (
    <g>
      <rect width={W} height={H} fill={P.stage} />
      <Headline t={t} a={1.3} b={8.9} x={150} y={470} size={96} text="Approve from" />
      <Headline t={t} a={1.45} b={8.9} x={150} y={574} size={96} text="anywhere." />
      <g transform={`translate(0 ${(1 - enter) * 180})`} opacity={cl(enter * 1.5)}>
        <Phone P={P}>
          <PhoneList P={P} tapCard={tapCard} contained={pr(t, 7.5, 8.0)} />
          {ex > 0.001 && (
            <g>
              <rect x={rr.x} y={rr.y} width={rr.w} height={rr.h} rx={rr.r} fill={P.bg} stroke={ex < 0.99 ? P.line : 'none'} />
              <PhoneDetail P={P} o={pr(ex, 0.6, 1)} press={press} done={t > 5.1} toast={pr(t, 5.3, 5.8) * (1 - pr(t, 6.9, 7.1))} />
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
      </g>
      {t > 1.4 && t < 7.6 && <Cursor finger x={sfx} y={sfy} press={fingerPress} o={win(t, 1.4, 7.6, 0.3)} />}
      <Callout x1={cx1 + 4} y1={cy1 + 10} x2={cx1 - 170} y2={cy1 + 150} side="left" label="Thumb zone · 58px targets" p={pr(t, 5.6, 6.3)} o={win(t, 5.6, 8.4, 0.3)} />
    </g>
  )
}

/* =============================================================== 8 · Calm */
function CalmFrame({ P }: { P: Pal }) {
  return (
    <g>
      <rect width={W} height={H} fill={P.stage} />
      <g transform="translate(80 205) scale(0.66) translate(-160 -90)"><Overview P={P} /></g>
      <Phone P={P} x={1300} y={170} s={0.78}><PhoneList P={P} /></Phone>
    </g>
  )
}
export function Calm({ t }: { t: number }) {
  const flip = eIO(pr(t, 0.7, 1.9))
  const R = flip * 2300
  const o = { x: 1452, y: 500 }
  const legend: [Severity, string][] = [['critical', 'Critical'], ['high', 'High'], ['medium', 'Medium'], ['low', 'Low']]
  const lp = pr(t, 2.1, 2.7)
  const P = flip > 0.5 ? LIGHT : DARK
  return (
    <g>
      <CalmFrame P={DARK} />
      {flip > 0 && (
        <>
          <clipPath id="flipC"><circle cx={o.x} cy={o.y} r={R} /></clipPath>
          <g clipPath="url(#flipC)"><CalmFrame P={LIGHT} /></g>
          {flip < 1 && <circle cx={o.x} cy={o.y} r={R} fill="none" stroke={LAV} strokeWidth={8} />}
        </>
      )}
      <Headline t={t} a={0.3} b={5.4} x={960} y={130} size={76} anchor="middle" fill={P.fg} text="One color. It’s Ink." />
      <g opacity={lp} transform={`translate(0 ${(1 - lp) * 16})`}>
        {legend.map(([s, l], i) => {
          const x = 960 - 330 + i * 190
          return (
            <g key={s}>
              <Glyph sev={s} x={x} y={968} s={26} fill={P.fg} />
              <Tx x={x + 26} y={978} size={28} w={560} fill={P.fg}>{l}</Tx>
            </g>
          )
        })}
        <Tx x={960} y={1036} size={24} anchor="middle" fill={P.fg2}>Severity is shape, not color.</Tx>
      </g>
    </g>
  )
}

/* =========================================================== 9 · End card */
export function EndCard({ t }: { t: number }) {
  const octo = eBack(pr(t, 0.7, 1.4))
  const fade = 1 - pr(t, 4.6, 5.1)
  return (
    <g>
      <rect width={W} height={H} fill="#000" />
      <g opacity={fade}>
        {octo > 0 && <g transform={`translate(960 430) scale(${octo}) translate(-960 -430)`}><Octo x={960} y={420} size={340} /></g>}
        <Headline t={t} a={1.3} b={6} x={960} y={730} size={128} w={700} anchor="middle" text="inkwell" />
        <g opacity={pr(t, 1.9, 2.4)}><Tx x={960} y={810} size={34} anchor="middle" fill={DARK.fg2}>Black Hat USA · Booth 2417</Tx></g>
      </g>
    </g>
  )
}

