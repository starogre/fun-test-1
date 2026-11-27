import { useId, type ReactNode } from 'react'
import { Icon, type IconName } from '../components/Icon'
import { metrics, weekly, type Severity } from '../data/mock'
import { Avatar, Btn, Card, Glyph, H, MONO, Octo, Spark, Tx, btnW, cl, eBack, eOut, pr, type Pal } from './kit'
import { capTop, mid, textW } from './measure'

export const typed = (s: string, p: number) => s.slice(0, Math.round(s.length * cl(p)))


/* ====================================================== 2–3 · Flood & triage */
const floodTitles: [string, Severity, string][] = [
  ['Phishing report from ap@halyard.co', 'low', 'Mail'], ['Failed MFA burst on d.marin', 'medium', 'Okta'], ['Port scan from 185.220.101.4', 'low', 'WAF'],
  ['Login from new device: s.ivanova', 'low', 'Okta'], ['Credential stuffing on /login', 'high', 'WAF'], ['PowerShell spawned by WINWORD.EXE', 'high', 'Endpoint'],
  ['DNS tunneling from build-runner-7', 'medium', 'Network'], ['TLS cert expires in 6 days', 'low', 'Scanner'], ['Phishing report from j.brandt', 'low', 'Mail'],
  ['OAuth app granted Mail.ReadWrite', 'high', 'Okta'], ['Container running as root', 'low', 'K8s'], ['Unusual SharePoint download', 'medium', 'M365'],
]
export const flood = Array.from({ length: 43 }, (_, i) => {
  if (i === 35) return { id: 'ALR-4821', title: 'Impossible travel for m.chen', sev: 'critical' as Severity, src: 'Okta', who: 'PR' }
  if (i === 39) return { id: 'ALR-4819', title: 'Bucket halyard-invoices-archive made public', sev: 'critical' as Severity, src: 'AWS', who: 'DM' }
  const [title, sev, src] = floodTitles[(i * 7) % floodTitles.length]
  return { id: `ALR-${4777 + i}`, title, sev, src, who: '' }
})
export const COLX = 880, COLW = 820, ROWH = 64, PITCH = 74
export const survivors = [35, 39]
export const survivorY = [370, 460]

export function FloodRow({ r, y, P, closed = 0, collapse = 0, emph = 0 }: { r: (typeof flood)[number]; y: number; P: Pal; closed?: number; collapse?: number; emph?: number }) {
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


/* ======================================================= desktop building */
export const WIN = { x: 160, y: 90, w: 1600, h: 900 }
export const CX0 = 450
const nav: [string, IconName][] = [['Overview', 'overview'], ['Alerts', 'alerts'], ['Assets', 'assets'], ['Billing', 'billing']]

export function IconAt({ name, x, y, size = 26, color }: { name: IconName; x: number; y: number; size?: number; color: string }) {
  return <g transform={`translate(${x - size / 2} ${y - size / 2})`} style={{ color }}><Icon name={name} size={size} /></g>
}

export function Window({ P, active, children, chromeO = 1 }: { P: Pal; active: number; children: ReactNode; chromeO?: number }) {
  const id = useId().replace(/:/g, '')
  return (
    <g>
      <g opacity={chromeO}>
      <rect x={WIN.x} y={WIN.y} width={WIN.w} height={WIN.h} rx={34} fill={P.bg} stroke={P.line} strokeWidth={2} />
      <clipPath id={`win${id}`}><rect x={WIN.x} y={WIN.y} width={WIN.w} height={WIN.h} rx={34} /></clipPath>
      </g>
      <g clipPath={`url(#win${id})`}>
        <g opacity={chromeO}>
        <Octo x={WIN.x + 58} y={WIN.y + 60} size={44} animate={false} />
        <Tx x={WIN.x + 90} y={WIN.y + 70} size={28} w={680} fill={P.fg}>inkwell</Tx>
        <rect x={WIN.x + 24} y={WIN.y + 112} width={226} height={52} rx={26} fill="none" stroke={P.line} strokeWidth={1.5} />
        <IconAt name="search" x={WIN.x + 54} y={WIN.y + 138} size={20} color={P.fg3} />
        <Tx x={WIN.x + 76} y={WIN.y + 145} size={19} fill={P.fg3}>Search or ask Ink</Tx>
        {/* Active blob: `active` can be fractional, so the highlight slides between items. */}
        <rect x={WIN.x + 24} y={WIN.y + 200 + active * 58 - 26} width={226} height={52} rx={24} fill={P.sunken} stroke={P.line} />
        {nav.map(([label, icon], i) => {
          const y = WIN.y + 200 + i * 58
          const on = i === Math.round(active)
          return (
            <g key={label}>
              <IconAt name={icon} x={WIN.x + 56} y={y} size={22} color={on ? P.pri : P.fg3} />
              <Tx x={WIN.x + 82} y={y + 7} size={20} w={560} fill={on ? P.fg : P.fg3}>{label}</Tx>
              {label === 'Alerts' && <Tx x={WIN.x + 230} y={y + 7} size={18} anchor="end" fill={P.fg3}>2</Tx>}
            </g>
          )
        })}
        </g>
        {children}
      </g>
    </g>
  )
}

export const BRIEF = { x: CX0, y: 210, w: 625, h: 200 }
export const KPI1 = { x: 1095, y: 210, w: 302, h: 200 }
const KPI2 = { x: 1418, y: 210, w: 302, h: 200 }
const CHART = { x: CX0, y: 430, w: 948, h: 420 }
const ACT = { x: 1418, y: 430, w: 302, h: 420 }
// Day default: the scan just found the coverage gap (the night hasn't happened yet).
const briefL1 = 'Coverage is under goal:'
const briefL2 = '107 laptops have no agent.'

// Dashboard cards share one inset (28) on every side.
const IN = 28
function Briefing({ P, typeP = 1, press = 0, lines = [briefL1, briefL2], cta = 'Fix it', link = 'Show the list', inkO = 1 }: { P: Pal; typeP?: number; press?: number; lines?: [string, string]; cta?: string; link?: string; inkO?: number }) {
  const [l1, l2] = lines
  const { x, y, w, h } = BRIEF
  const n = Math.round((l1.length + l2.length) * typeP)
  const av = 56, X = x + IN + av + 20
  const b1 = y + IN + capTop(26)
  const by = y + h - IN - 48
  const bw = btnW(cta, 20, 22)
  return (
    <g>
      <Card x={x} y={y} w={w} h={h} P={P} fill={P.secSoft} />
      {inkO > 0 && <g opacity={inkO}><Octo x={x + IN + av / 2} y={y + IN + av / 2} size={av} /></g>}
      <Tx x={X} y={b1} size={26} fill={P.fg}>{l1.slice(0, n)}</Tx>
      <Tx x={X} y={b1 + 36} size={26} fill={P.fg}>{l2.slice(0, Math.max(0, n - l1.length))}</Tx>
      <Btn x={X} y={by} w={bw} h={48} size={20} label={cta} P={P} primary press={press} />
      <Tx x={X + bw + 20} y={by + 24 + mid(20)} size={20} w={560} fill={P.fg}>{link}</Tx>
    </g>
  )
}

export function Kpi({ P, box, value, label, delta, series, draw = 1 }: { P: Pal; box: typeof KPI1; value: string; label: string; delta: string; series: number[]; draw?: number }) {
  const { x, y, w, h } = box
  const foot = y + h - IN - 4
  return (
    <g>
      <Card x={x} y={y} w={w} h={h} P={P} />
      <Tx x={x + IN} y={y + IN + capTop(58)} size={58} w={660} fill={P.fg} ls={-1}>{value}</Tx>
      <Spark x={x + w - IN - 100} y={y + IN} w={100} h={44} data={series} draw={draw} stroke={P.fg} />
      <Tx x={x + IN} y={foot} size={21} fill={P.fg2}>{label}</Tx>
      <Tx x={x + w - IN} y={foot} size={21} w={640} anchor="end" fill={P.fg}>{delta}</Tx>
    </g>
  )
}

function Chart({ P, barsP = 1, tip = 0 }: { P: Pal; barsP?: number; tip?: number }) {
  const { x, y, w } = CHART
  const titleY = y + IN + capTop(24), totalY = titleY + 24 + capTop(54)
  const top = 60, bx = x + IN + 34, base = y + CHART.h - IN - 8, bh = base - (totalY + 40), bw = x + w - IN - bx
  const slot = bw / weekly.length
  return (
    <g>
      <Card x={x} y={y} w={w} h={CHART.h} P={P} />
      <Tx x={x + IN} y={titleY} size={24} w={620} fill={P.fg}>Alerts closed</Tx>
      <Tx x={x + IN} y={totalY} size={54} w={660} fill={P.fg}>603</Tx>
      <Tx x={x + IN + textW('603', 54, 660) + 16} y={totalY} size={21} fill={P.fg2}>last 14 days · 86% by Ink</Tx>
      {(() => {
        // Legend, right-aligned on the title row: swatch 14, gap 8, label; 20 between items.
        const pW = textW('People', 19), iW = textW('Ink', 19)
        const xP = x + w - IN - pW - 8 - 14, xI = xP - 20 - iW - 8 - 14
        const cy = y + IN + 9
        return (
          <g>
            <rect x={xI} y={cy - 7} width={14} height={14} rx={3} fill={P.fg} />
            <Tx x={xI + 22} y={cy + mid(19)} size={19} fill={P.fg2}>Ink</Tx>
            <rect x={xP} y={cy - 7} width={14} height={14} rx={3} fill={P.lineS} />
            <Tx x={xP + 22} y={cy + mid(19)} size={19} fill={P.fg2}>People</Tx>
          </g>
        )
      })()}
      {[0, 20, 40, 60].map((v) => {
        const ly = base - (v / top) * bh
        return (
          <g key={v}>
            <line x1={bx} x2={x + w - IN} y1={ly} y2={ly} stroke={v === 0 ? P.lineS : P.line} strokeWidth={1.5} />
            <Tx x={bx - 12} y={ly + mid(16)} size={16} anchor="end" fill={P.fg3}>{v}</Tx>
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
          {(() => {
            const pad = 14, tw = Math.max(textW('Nov 25', 18, 640), textW('Ink 55 · People 6', 17)) + pad * 2
            const th = pad * 2 + capTop(18) + 24 + 4
            return (
              <g>
                <rect x={-tw / 2} y={-th - 8} width={tw} height={th} rx={12} fill={P.inv} />
                <Tx x={-tw / 2 + pad} y={-th - 8 + pad + capTop(18)} size={18} w={640} fill={P.onInv}>Nov 25</Tx>
                <Tx x={-tw / 2 + pad} y={-th - 8 + pad + capTop(18) + 24} size={17} fill={P.onInv}>Ink 55 · People 6</Tx>
              </g>
            )
          })()}
        </g>
      )}
    </g>
  )
}

const acts: [boolean, string, string, string][] = [
  [true, '', 'Closed 6 duplicates', '2m'], [false, 'DM', 'Took the bucket', '18m'], [true, '', 'Linked 3 alerts', '34m'],
  [false, 'TL', 'Approved IP block', '2h'], [false, 'MO', 'Saved a view', '3h'], [true, '', 'Wrote the digest', '5h'],
]
/** Trim text with an ellipsis so it never runs into its neighbour. */
const fit = (t: string, size: number, max: number) => {
  if (textW(t, size) <= max) return t
  let s = t
  while (s.length > 1 && textW(s + '…', size) > max) s = s.slice(0, -1)
  return s.trimEnd() + '…'
}
function Activity({ P }: { P: Pal }) {
  const { x, y, w, h } = ACT
  const r = 18, rowH = 52, first = y + IN + capTop(24) + 24 + r
  return (
    <g>
      <Card x={x} y={y} w={w} h={h} P={P} />
      <Tx x={x + IN} y={y + IN + capTop(24)} size={24} w={620} fill={P.fg}>Activity</Tx>
      {acts.map(([ink, who, text, when], i) => {
        const cy = first + i * rowH
        return (
          <g key={i}>
            <Avatar x={x + IN + r} y={cy} r={r} P={P} ink={ink} label={who} />
            <Tx x={x + IN + r * 2 + 12} y={cy + mid(17)} size={17} fill={P.fg2}>{fit(text, 17, w - IN * 2 - r * 2 - 12 - textW(when, 16) - 12)}</Tx>
            <Tx x={x + w - IN} y={cy + mid(16)} size={16} anchor="end" fill={P.fg3}>{when}</Tx>
          </g>
        )
      })}
    </g>
  )
}

/** A widget popping into its slot: scale up from its own center with a small overshoot. */
function Pop({ a, d, box, children }: { a: number; d: number; box: { x: number; y: number; w: number; h: number }; children: ReactNode }) {
  const e = eBack(pr(a, d, d + 0.5))
  if (e >= 0.999 && a >= d + 0.5) return <>{children}</>
  if (e <= 0) return null
  const cx = box.x + box.w / 2, cy = box.y + box.h / 2
  return <g opacity={cl(e * 2)} transform={`translate(${cx} ${cy}) scale(${0.55 + 0.45 * e}) translate(${-cx} ${-cy})`}>{children}</g>
}

/** `appear` 0→1 pops the widgets in around the briefing card (which is always present). */
export function Overview({ P, typeP = 1, kpiN = 92, draw = 1, barsP = 1, tip = 0, press = 0, hideKpi2 = false, appear = 1, coverage = '95%', hideKpi1 = false, lines, cta, link, inkO = 1, nav = 0, out = 0 }: { P: Pal; typeP?: number; kpiN?: number; draw?: number; barsP?: number; tip?: number; press?: number; hideKpi2?: boolean; appear?: number; coverage?: string; hideKpi1?: boolean; lines?: [string, string]; cta?: string; link?: string; inkO?: number; nav?: number; out?: number }) {
  const B1 = { x: CX0, y: 870, w: 302, h: 200 }, B2 = { x: 773, y: 870, w: 302, h: 200 }
  return (
    <Window P={P} active={nav} chromeO={cl(appear * 2.5)}>
      <g opacity={1 - out} transform={`translate(${-70 * out} 0)`}>
      <g opacity={cl(appear * 3 - 0.3)}><Tx x={CX0} y={WIN.y + 82} size={44} w={660} fill={P.fg} ls={-0.8}>Overview</Tx></g>
      <Briefing P={P} typeP={typeP} press={press} lines={lines} cta={cta} link={link} inkO={inkO} />
      {hideKpi1 ? (
        <rect x={KPI1.x} y={KPI1.y} width={KPI1.w} height={KPI1.h} rx={28} fill="none" stroke={P.lineS} strokeWidth={2} strokeDasharray="8 8" />
      ) : (
        <Pop a={appear} d={0.1} box={KPI1}><Kpi P={P} box={KPI1} value={coverage} label="Coverage" delta="goal 95%" series={[60, 64, 66, 70, 71, 74, 76, 78, coverage === '95%' ? 95 : 78]} draw={draw} /></Pop>
      )}
      {!hideKpi2 && <Pop a={appear} d={0.18} box={KPI2}><Kpi P={P} box={KPI2} value={`${kpiN}%`} label="Triaged by Ink" delta="↑ 6%" series={metrics.triaged.series} draw={draw} /></Pop>}
      <Pop a={appear} d={0.22} box={CHART}><Chart P={P} barsP={barsP} tip={tip} /></Pop>
      <Pop a={appear} d={0.32} box={ACT}><Activity P={P} /></Pop>
      <Pop a={appear} d={0.4} box={B1}><Kpi P={P} box={B1} value="38m" label="Time to contain" delta="↓ 11%" series={metrics.mttr.series} /></Pop>
      <Pop a={appear} d={0.46} box={B2}><Kpi P={P} box={B2} value="15" label="Open alerts" delta="↓ 25%" series={metrics.open.series} /></Pop>
      </g>
    </Window>
  )
}


/* =========================================================== 7 · Anywhere */
export const PH = { x: 1074, y: 84, s: 1.08 }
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
      {(() => {
        let cx = 20
        return [['◆ Critical 2', true], ['● High 4', false], ['○ Medium 3', false]].map(([l, on]) => {
          const w = textW(l as string, 15, 600) + 28
          const x = cx
          cx += w + 8
          return (
            <g key={l as string}>
              <rect x={x} y={184} width={w} height={38} rx={19} fill={on ? P.inv : P.surface} stroke={on ? 'none' : P.line} />
              <Tx x={x + w / 2} y={203 + mid(15)} size={15} w={600} anchor="middle" fill={on ? P.onInv : P.fg2}>{l as string}</Tx>
            </g>
          )
        })
      })()}
      {phCards.map(([sev, title, meta, who], i) => {
        const y = 240 + i * 132
        const s = i === 0 ? 1 - 0.04 * Math.sin(Math.PI * tapCard) : 1
        const isC = i === 0 && contained > 0
        return (
          <g key={title} transform={`translate(195 ${y + 60}) scale(${s}) translate(-195 ${-(y + 60)})`} opacity={isC ? 1 - 0.55 * contained : 1}>
            <rect x={20} y={y} width={350} height={120} rx={24} fill={P.surface} stroke={P.line} strokeWidth={1.2} />
            <Glyph sev={sev} x={40 + 6} y={y + 20 + 9} s={12} fill={P.fg} />
            <Tx x={40 + 20} y={y + 20 + 9 + mid(15)} size={15} w={620} fill={P.fg}>{sev === 'critical' ? 'Critical' : 'High'}</Tx>
            <Tx x={350} y={y + 20 + 9 + mid(14)} size={14} anchor="end" fill={P.fg3}>{['6m', '22m', '41m'][i]}</Tx>
            <Tx x={40} y={y + 66} size={19} w={600} fill={P.fg}>{title}</Tx>
            <Tx x={40} y={y + 120 - 20 - 4} size={15} fill={P.fg3}>{isC ? 'corp-identity · Contained' : meta}</Tx>
            <Avatar x={350 - 14} y={y + 120 - 20 - 14} r={14} P={P} label={who || undefined} />
          </g>
        )
      })}
      <rect x={0} y={760} width={390} height={84} fill={P.bg} />
      <line x1={0} x2={390} y1={760} y2={760} stroke={P.line} />
      {(['overview', 'alerts', 'assets', 'billing'] as IconName[]).map((ic, i) => (
        <g key={ic}>
          {i === 1 && <rect x={i * 97.5 + 20} y={772} width={57} height={32} rx={16} fill={P.sunken} stroke={P.line} />}
          <g transform={`translate(${i * 97.5 + 37} ${777})`} style={{ color: i === 1 ? P.pri : P.fg3 }}><Icon name={ic} size={22} /></g>
          <Tx x={i * 97.5 + 48.5} y={822} size={11.5} w={600} anchor="middle" fill={i === 1 ? P.fg : P.fg3}>{['Overview', 'Alerts', 'Assets', 'Billing'][i]}</Tx>
        </g>
      ))}
    </g>
  )
}

/** Phone detail: the record of what Ink did, delivered silently at 03:13. Nothing to approve; Undo is
 *  the only action. Everything on a 20px gutter; the Ink box hugs its content. */
export const PHONE_BTN = { x: 20, y: 451, w: 350, h: 58 }
export const PHONE_DONE = 'Revoked by Ink · 03:12'
export function PhoneDetail({ P, o, toast, hideBtn = false }: { P: Pal; o: number; toast: number; hideBtn?: boolean }) {
  const G = 20, BX = 20, BW = 350, BY = 272, IP = 20, av = 44
  const TX = BX + IP + av + 12
  const l1 = BY + IP + capTop(18)
  const conf = l1 + 26 * 2 + 30
  const barY = conf + 12
  const boxH = barY + 8 + IP - BY
  const mx = 352, my = 30
  return (
    <g opacity={o}>
      <Tx x={34} y={36} size={16} w={640} fill={P.fg}>03:13</Tx>
      {/* Do Not Disturb moon: the notification arrived silently. */}
      <path d={`M${mx + 4} ${my - 8}a8 8 0 1 0 6 12a6.5 6.5 0 0 1 -6 -12z`} fill={P.fg2} />
      <g transform={`translate(${G} 56)`} style={{ color: P.fg }}><Icon name="arrowLeft" size={26} /></g>
      <Tx x={G} y={170} size={32} w={660} fill={P.fg} ls={-0.6}>Impossible travel</Tx>
      <Tx x={G} y={208} size={32} w={660} fill={P.fg} ls={-0.6}>for m.chen</Tx>
      <Glyph sev="critical" x={G + 6.5} y={240} s={13} fill={P.fg} />
      <Tx x={G + 22} y={240 + mid(16)} size={16} w={620} fill={P.fg}>Critical · Contained · 03:12</Tx>
      <rect x={BX} y={BY} width={BW} height={boxH} rx={24} fill={P.secSoft} />
      <Octo x={BX + IP + av / 2} y={BY + IP + av / 2} size={av} />
      {['Contained in 2 minutes.', 'Lagos used a stale token;', 'Priya (SOC) confirmed.'].map((l, i) => (
        <Tx key={l} x={TX} y={l1 + i * 26} size={18} fill={P.fg}>{l}</Tx>
      ))}
      <Tx x={TX} y={conf} size={15} w={620} fill={P.sec}>97% confidence</Tx>
      <rect x={TX} y={barY} width={BX + BW - IP - TX} height={8} rx={4} fill={P.sunken} />
      <rect x={TX} y={barY} width={(BX + BW - IP - TX) * 0.97} height={8} rx={4} fill={P.sec} />
      {!hideBtn && <Btn x={PHONE_BTN.x} y={PHONE_BTN.y} w={PHONE_BTN.w} h={PHONE_BTN.h} size={20} label={PHONE_DONE} doneLabel={PHONE_DONE} P={P} done />}
      <Btn x={PHONE_BTN.x} y={PHONE_BTN.y + PHONE_BTN.h + 12} w={PHONE_BTN.w} h={PHONE_BTN.h} size={20} label="Undo" P={P} />
      {toast > 0 && (
        <g opacity={cl(toast * 3)} transform={`translate(0 ${(1 - eOut(cl(toast * 2))) * 30})`}>
          <rect x={G} y={694} width={350} height={56} rx={28} fill={P.inv} />
          <Tx x={G + 175} y={694 + 28 + mid(17)} size={17} anchor="middle" fill={P.onInv}>Sent silently · nothing needs you</Tx>
        </g>
      )}
    </g>
  )
}
