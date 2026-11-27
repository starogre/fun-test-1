import { AnimatePresence, LayoutGroup, motion } from 'framer-motion'
import { useRef, useState, type ReactNode } from 'react'
import { activity, goals, metrics, userById, weekly } from '../data/mock'
import { useCalm } from '../design/prefs'
import { ease, spring } from '../design/tokens'
import { Icon } from './Icon'
import { Octopus } from './Octopus'
import { Avatar, Button, IconButton, Segmented, Sparkline, cx } from './ui'

/* -------------------------------------------------------------- card shell */
export function Card({ title, action, children, className }: { title?: string; action?: ReactNode; children: ReactNode; className?: string }) {
  return (
    <section aria-label={title} className={cx('@container flex h-full min-w-0 flex-col rounded-xl bg-surface p-4 ring-1 ring-line @tablet:p-5', className)}>
      {(title || action) && (
        <header className="mb-3 flex min-h-8 items-center justify-between gap-2">
          {title && <h2 className="text-step-0 font-[620]">{title}</h2>}
          {action}
        </header>
      )}
      {children}
    </section>
  )
}

/* -------------------------------------------------------------------- KPI */
export function Kpi({ k }: { k: keyof typeof metrics }) {
  const m = metrics[k]
  // For time and open-count metrics, down is good. Direction is spelled out, not colored.
  const better = k === 'triaged' ? m.delta > 0 : m.delta < 0
  return (
    <Card>
      <div className="flex flex-wrap items-end justify-between gap-x-3 gap-y-2">
        <div className="tnum font-display text-step-4 font-[650] leading-none tracking-tight">{m.value}</div>
        <span className="text-fg"><Sparkline data={m.series} width={96} height={34} label={`${m.label}, last 12 weeks`} /></span>
      </div>
      <div className="mt-2 flex items-center justify-between gap-2 text-step-n1">
        <span className="text-fg-2">{m.label}</span>
        <span className={cx('inline-flex items-center gap-0.5 font-[600]', better ? 'text-fg' : 'text-fg-2')} title="vs last month">
          <Icon name={m.delta < 0 ? 'arrowDown' : 'arrowUp'} size={14} />
          {Math.abs(m.delta)}%<span className="sr-only"> vs last month</span>
        </span>
      </div>
    </Card>
  )
}

/* ------------------------------------------------------------------ chart */
export function ClosedChart() {
  const calm = useCalm()
  const [hover, setHover] = useState<number | null>(null)
  const [mode, setMode] = useState<'chart' | 'table'>('chart')
  const max = Math.max(...weekly.map((d) => d.ink + d.human))
  const total = weekly.reduce((a, d) => a + d.ink + d.human, 0)
  const inkShare = Math.round((weekly.reduce((a, d) => a + d.ink, 0) / total) * 100)
  const H = 168
  const ticks = [0, 20, 40, 60]
  const top = 60
  return (
    <Card
      title="Alerts closed"
      action={<Segmented size="sm" as="radio" label="View as" value={mode} onChange={setMode} options={[{ value: 'chart', label: 'Chart' }, { value: 'table', label: 'Table' }]} />}
    >
      <div className="flex flex-wrap items-baseline gap-x-4 gap-y-1">
        <span className="tnum font-display text-step-3 font-[650]">{total}</span>
        <span className="text-step-n1 text-fg-2">last 14 days · {inkShare}% by Ink</span>
      </div>
      <div className="mt-3 flex gap-4 text-step-n1 text-fg-2" aria-hidden={mode === 'table'}>
        <span className="inline-flex items-center gap-1.5"><span className="size-2.5 rounded-[3px] bg-fg" />Ink</span>
        <span className="inline-flex items-center gap-1.5"><span className="size-2.5 rounded-[3px] bg-line-strong" />People</span>
      </div>
      {mode === 'chart' ? (
        <div className="relative mt-4 flex-1" onPointerLeave={() => setHover(null)}>
          <div className="relative" style={{ height: H }}>
            {ticks.map((t) => (
              <div key={t} className="absolute inset-x-0 flex items-center gap-2" style={{ bottom: (t / top) * H - 6 }}>
                <span className="tnum w-6 text-right text-[11px] text-fg-3">{t}</span>
                <span className={cx('h-px flex-1', t === 0 ? 'bg-line-strong' : 'bg-line')} />
              </div>
            ))}
            <div className="absolute inset-y-0 left-8 right-0 flex items-end gap-[3px] @tablet:gap-1.5" role="img" aria-label={`Bar chart: alerts closed per day by Ink and people, ${total} total`}>
              {weekly.map((d, i) => {
                const hi = (d.ink / top) * H
                const hh = (d.human / top) * H
                return (
                  <div
                    key={d.day}
                    className="relative flex h-full flex-1 cursor-default flex-col justify-end"
                    onPointerEnter={() => setHover(i)}
                    onFocus={() => setHover(i)}
                    tabIndex={0}
                    aria-label={`${d.day}: Ink ${d.ink}, people ${d.human}`}
                  >
                    <motion.div
                      initial={calm ? false : { scaleY: 0 }}
                      animate={{ scaleY: 1 }}
                      transition={{ duration: 0.6, delay: i * 0.025, ease: ease.ink }}
                      style={{ originY: 1 }}
                      className={cx('flex flex-col justify-end gap-[2px] transition-opacity', hover !== null && hover !== i && 'opacity-40')}
                    >
                      <div className="rounded-t-[4px] bg-line-strong" style={{ height: hh }} />
                      <div className="bg-fg" style={{ height: hi }} />
                    </motion.div>
                  </div>
                )
              })}
            </div>
            <AnimatePresence>
              {hover !== null && (
                <motion.div
                  key="tip"
                  initial={{ opacity: 0, y: 4 }}
                  animate={{ opacity: 1, y: 0, left: `calc(2rem + ${((hover + 0.5) / weekly.length) * 100}% - ${((hover + 0.5) / weekly.length) * 2}rem)` }}
                  exit={{ opacity: 0 }}
                  transition={spring.snappy}
                  className="pointer-events-none absolute -top-2 z-10 -translate-x-1/2 -translate-y-full whitespace-nowrap rounded-md bg-inverse px-3 py-2 text-step-n1 text-on-inverse shadow-2"
                >
                  <div className="font-[600]">{weekly[hover].day}</div>
                  <div className="tnum opacity-80">Ink {weekly[hover].ink} · People {weekly[hover].human}</div>
                </motion.div>
              )}
            </AnimatePresence>
          </div>
          <div className="ml-8 mt-2 flex justify-between text-[11px] text-fg-3">
            <span>{weekly[0].day}</span>
            <span>{weekly[weekly.length - 1].day}</span>
          </div>
          <span className="sr-only">Max per day {max}</span>
        </div>
      ) : (
        <div className="mt-3 max-h-56 overflow-y-auto">
          <table className="w-full text-step-n1">
            <thead className="sticky top-0 bg-surface text-fg-3"><tr><th className="py-1.5 text-left font-[560]">Day</th><th className="text-right font-[560]">Ink</th><th className="text-right font-[560]">People</th></tr></thead>
            <tbody className="tnum">{weekly.map((d) => <tr key={d.day} className="border-t border-line"><td className="py-1.5">{d.day}</td><td className="text-right">{d.ink}</td><td className="text-right">{d.human}</td></tr>)}</tbody>
          </table>
        </div>
      )}
    </Card>
  )
}

/* --------------------------------------------------------------- activity */
export function ActivityFeed({ limit = 6 }: { limit?: number }) {
  return (
    <Card title="Activity">
      <ol className="-mx-1 flex flex-col">
        {activity.slice(0, limit).map((a) => (
          <li key={a.id} className="flex gap-3 rounded-lg px-1 py-2">
            <Avatar ink={a.who === 'ink'} user={userById(a.who)} size={28} />
            <div className="min-w-0 flex-1 text-step-n1 leading-snug">
              <span className="font-[600]">{a.who === 'ink' ? 'Ink' : userById(a.who)?.name.split(' ')[0]}</span>{' '}
              <span className="text-fg-2">{a.text.charAt(0).toLowerCase() + a.text.slice(1)}</span>
              {a.ref && <span className="ml-1 font-mono text-[11.5px] text-fg-3">{a.ref}</span>}
            </div>
            <span className="tnum shrink-0 text-step-n1 text-fg-3">{a.when}</span>
          </li>
        ))}
      </ol>
    </Card>
  )
}

/* ------------------------------------------------------------------ goals */
export function Goals() {
  const calm = useCalm()
  return (
    <Card title="Goals">
      <ul className="grid gap-4">
        {goals.map((g) => (
          <li key={g.id}>
            <div className="flex items-baseline justify-between gap-3 text-step-n1">
              <span className="font-[580]">{g.label}</span>
              <span className="tnum shrink-0 whitespace-nowrap text-fg-2"><span className="font-[650] text-fg">{g.value}%</span> / {g.target}</span>
            </div>
            <div className="relative mt-2 h-2.5 rounded-full bg-sunken" role="progressbar" aria-valuenow={g.value} aria-valuemin={0} aria-valuemax={100} aria-label={g.label}>
              <motion.div
                initial={calm ? false : { width: 0 }}
                animate={{ width: `${g.value}%` }}
                transition={{ duration: 0.9, ease: ease.ink }}
                className="h-full rounded-full bg-primary"
              />
              <span className="absolute -top-1 h-4.5 w-[2px] rounded-full bg-fg-3" style={{ left: `calc(${g.target}% - 1px)` }} aria-hidden />
            </div>
            <div className="mt-1 text-step-n1 text-fg-3">{g.note}</div>
          </li>
        ))}
      </ul>
    </Card>
  )
}

/* ---------------------------------------------------------- Ink briefing */
export function Briefing() {
  return (
    <Card className="justify-between bg-secondary-soft ring-0">
      <div className="flex gap-3">
        <Octopus size={44} />
        <p className="text-step-1 leading-snug">Morning, Maya. Nothing needs you. I contained 2 overnight; both can be undone.</p>
      </div>
      <div className="mt-4 flex flex-wrap gap-2">
        <Button variant="primary" size="sm">Open report</Button>
        <Button variant="ghost" size="sm">What did you close?</Button>
      </div>
    </Card>
  )
}

/* ----------------------------------------------------------------- states */
export function EmptyState() {
  return (
    <Card title="Data lake coverage">
      <div className="grid flex-1 place-items-center py-6 text-center">
        <div className="grid justify-items-center gap-3">
          <Octopus size={56} mono className="text-line-strong" animate={false} />
          <p className="text-fg-2">No GCP logs connected yet.</p>
          <Button size="sm" icon="plus">Connect GCP</Button>
        </div>
      </div>
    </Card>
  )
}
export function ErrorState() {
  const [tries, setTries] = useState(0)
  const [busy, setBusy] = useState(false)
  return (
    <Card title="Endpoint health">
      <div className="grid flex-1 place-items-center py-6 text-center" role="alert">
        <div className="grid justify-items-center gap-3">
          <span className="grid size-12 place-items-center rounded-blob bg-sunken"><Icon name="refresh" size={22} className={busy ? 'animate-spin' : ''} /></span>
          <p className="text-fg-2">Couldn’t reach the EDR API{tries ? ` (tried ${tries + 1}×)` : ''}.</p>
          <Button size="sm" disabled={busy} onClick={() => { setBusy(true); setTimeout(() => { setBusy(false); setTries((t) => t + 1) }, 900) }}>
            {busy ? 'Retrying…' : 'Retry'}
          </Button>
        </div>
      </div>
    </Card>
  )
}
export function LoadingCard() {
  return (
    <Card title="Threat intel">
      <div className="grid gap-3" aria-busy="true" aria-label="Loading">
        <span className="skeleton h-8 w-24 rounded-md" />
        <span className="skeleton h-3 w-full rounded-md" />
        <span className="skeleton h-3 w-4/5 rounded-md" />
        <span className="skeleton h-24 w-full rounded-lg" />
      </div>
    </Card>
  )
}

/* ------------------------------------------------------------------- grid */
export type WidgetId = 'brief' | 'mttd' | 'mttr' | 'triaged' | 'open' | 'chart' | 'activity' | 'goals' | 'empty' | 'error' | 'loading'
const render: Record<WidgetId, () => ReactNode> = {
  brief: () => <Briefing />, mttd: () => <Kpi k="mttd" />, mttr: () => <Kpi k="mttr" />, triaged: () => <Kpi k="triaged" />, open: () => <Kpi k="open" />,
  chart: () => <ClosedChart />, activity: () => <ActivityFeed />, goals: () => <Goals />, empty: () => <EmptyState />, error: () => <ErrorState />, loading: () => <LoadingCard />,
}
const names: Record<WidgetId, string> = { brief: 'Ink briefing', mttd: 'Time to detect', mttr: 'Time to contain', triaged: 'Triaged by Ink', open: 'Open alerts', chart: 'Alerts closed', activity: 'Activity', goals: 'Goals', empty: 'Coverage', error: 'Endpoint health', loading: 'Threat intel' }
// Column spans per container breakpoint: 1 col → 2 cols (tablet) → 4 cols (desk).
const span: Record<WidgetId, string> = {
  brief: '@tablet:col-span-2 @desk:col-span-2', mttd: '', mttr: '', triaged: '', open: '',
  chart: '@tablet:col-span-2 @desk:col-span-3', activity: '@tablet:col-span-1 @desk:col-span-1 @desk:row-span-2', goals: '@tablet:col-span-1 @desk:col-span-1',
  empty: '@desk:col-span-1', error: '@desk:col-span-1', loading: '@desk:col-span-1',
}

export const defaultOrder: WidgetId[] = ['brief', 'mttd', 'triaged', 'chart', 'activity', 'mttr', 'open', 'goals']

export function DashboardGrid({ initial = defaultOrder, editable = true, title = 'Overview' }: { initial?: WidgetId[]; editable?: boolean; title?: string }) {
  const [order, setOrder] = useState(initial)
  const [edit, setEdit] = useState(false)
  const [dragging, setDragging] = useState<WidgetId | null>(null)
  const gridRef = useRef<HTMLUListElement>(null)
  const move = (id: WidgetId, by: number) => setOrder((o) => {
    const i = o.indexOf(id), j = Math.max(0, Math.min(o.length - 1, i + by))
    const n = [...o]; n.splice(i, 1); n.splice(j, 0, id); return n
  })
  const dropAt = (id: WidgetId, x: number, y: number) => {
    const target = document.elementsFromPoint(x, y).map((el) => (el as HTMLElement).closest?.('[data-widget]') as HTMLElement | null).find((el) => el && el.dataset.widget !== id)
    const to = target?.dataset.widget as WidgetId | undefined
    if (!to) return
    setOrder((o) => { const n = o.filter((w) => w !== id); n.splice(o.indexOf(to), 0, id); return n })
  }
  return (
    <div className="px-4 py-5 @tablet:px-6 @tablet:py-6">
      <div className="mb-5 flex items-center justify-between gap-3">
        <h1 className="text-step-3">{title}</h1>
        {editable && (
          <Button size="sm" variant={edit ? 'primary' : 'secondary'} icon={edit ? 'check' : 'grid'} onClick={() => setEdit((e) => !e)} aria-pressed={edit}>
            {edit ? 'Done' : 'Arrange'}
          </Button>
        )}
      </div>
      <LayoutGroup>
        <ul ref={gridRef} className="grid grid-flow-dense grid-cols-1 items-start gap-3 @tablet:grid-cols-2 @tablet:gap-4 @desk:grid-cols-4">
          {order.map((id) => (
            <motion.li
              key={id}
              data-widget={id}
              layout
              transition={spring.snappy}
              drag={edit}
              dragSnapToOrigin
              dragElastic={0.15}
              whileDrag={{ scale: 1.03, zIndex: 20, rotate: -1 }}
              onDragStart={() => setDragging(id)}
              onDragEnd={(e) => {
                const p = 'changedTouches' in e ? (e as TouchEvent).changedTouches[0] : (e as PointerEvent)
                setDragging(null)
                dropAt(id, p.clientX, p.clientY)
              }}
              className={cx('relative min-w-0', span[id], edit && 'cursor-grab touch-none active:cursor-grabbing', dragging === id && 'z-20')}
            >
              <div className={cx('h-full transition-transform', edit && 'pointer-events-none select-none [&>section]:outline-2 [&>section]:outline-offset-2 [&>section]:outline-dashed [&>section]:outline-line-strong')}>{render[id]()}</div>
              <AnimatePresence>
                {edit && (
                  <motion.div initial={{ opacity: 0, scale: 0.8 }} animate={{ opacity: 1, scale: 1 }} exit={{ opacity: 0, scale: 0.8 }} transition={spring.squish} className="absolute right-2 top-2 flex gap-1 rounded-blob bg-raised p-1 shadow-2 ring-1 ring-line">
                    <IconButton size="sm" icon="chevronLeft" label={`Move ${names[id]} earlier`} onClick={() => move(id, -1)} onPointerDown={(e) => e.stopPropagation()} />
                    <IconButton size="sm" icon="chevronRight" label={`Move ${names[id]} later`} onClick={() => move(id, 1)} onPointerDown={(e) => e.stopPropagation()} />
                    <span className="grid size-8 place-items-center text-fg-3" aria-hidden><Icon name="grip" size={16} strokeWidth={3} /></span>
                  </motion.div>
                )}
              </AnimatePresence>
            </motion.li>
          ))}
        </ul>
      </LayoutGroup>
    </div>
  )
}
