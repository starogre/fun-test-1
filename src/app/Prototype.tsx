import { AnimatePresence, motion } from 'framer-motion'
import { useEffect, useRef, useState } from 'react'
import { Link, useLocation, useNavigate, useOutlet, useParams } from 'react-router-dom'
import { AlertsTable } from '../components/AlertsTable'
import { Breadcrumbs } from '../components/Breadcrumbs'
import { Icon } from '../components/Icon'
import { Octopus } from '../components/Octopus'
import { Shell } from '../components/Shell'
import { Avatar, Button, IconButton, Menu, SeverityTag, StatusText, cx, useToast } from '../components/ui'
import { DashboardGrid } from '../components/Widgets'
import { alertById, alerts, invoices, money, projectById, userById } from '../data/mock'
import { useCalm, usePrefs } from '../design/prefs'
import { duration, ease, spring } from '../design/tokens'
import { ProjectCards } from '../pages/lab/Motion'

const sectionOf = (path: string) => (path.startsWith('/alerts') ? 'alerts' : path.startsWith('/assets') ? 'assets' : path.startsWith('/billing') ? 'billing' : 'overview')
const depth = (path: string) => path.split('/').filter(Boolean).length

function ThemeToggle() {
  const { resolvedTheme, setTheme } = usePrefs()
  return <IconButton icon={resolvedTheme === 'dark' ? 'sun' : 'moon'} label={resolvedTheme === 'dark' ? 'Light theme' : 'Dark theme'} onClick={() => setTheme(resolvedTheme === 'dark' ? 'light' : 'dark')} />
}

/** Root of the prototype: shell + page transitions (fade-through between sections, slide for drill-in). */
export function Prototype() {
  const loc = useLocation()
  const nav = useNavigate()
  const outlet = useOutlet()
  const calm = useCalm()
  const prev = useRef(loc.pathname)
  const dir = depth(loc.pathname) > depth(prev.current) ? 1 : depth(loc.pathname) < depth(prev.current) ? -1 : 0
  useEffect(() => {
    prev.current = loc.pathname
    document.getElementById('main')?.scrollTo({ top: 0 })
  }, [loc.pathname])

  const v = {
    initial: (d: number) => (d === 0 || calm ? { opacity: 0, y: calm ? 0 : 6 } : { opacity: 0, x: d * 40 }),
    animate: { opacity: 1, x: 0, y: 0, transition: { duration: duration.base, ease: ease.enter } },
    exit: (d: number) => (d === 0 || calm ? { opacity: 0, transition: { duration: duration.instant } } : { opacity: 0, x: d * -24, transition: { duration: duration.quick } }),
  }

  return (
    <div className="h-full">
      <Shell
        active={sectionOf(loc.pathname)}
        activeChild={loc.pathname === '/alerts' ? 'queue' : undefined}
        onNavigate={(id) => nav(id === 'overview' ? '/' : `/${id}`)}
        nav={[
          { id: 'overview', label: 'Overview', icon: 'overview' },
          { id: 'alerts', label: 'Alerts', icon: 'alerts', badge: alerts.filter((x) => x.status === 'open' || x.status === 'investigating').length },
          { id: 'assets', label: 'Assets', icon: 'assets' },
          { id: 'billing', label: 'Billing', icon: 'billing' },
        ]}
        tools={<ThemeToggle />}
      >
        <AnimatePresence mode="wait" initial={false} custom={dir}>
          <motion.div key={loc.pathname} custom={dir} variants={v} initial="initial" animate="animate" exit="exit" className="min-h-full">
            {outlet}
          </motion.div>
        </AnimatePresence>
      </Shell>
    </div>
  )
}

export function OverviewScreen() {
  return (
    <>
      <DashboardGrid />
      <div className="px-4 pb-10 @tablet:px-6">
        <Link to="/lab" className="inline-flex h-11 items-center gap-1.5 text-step-n1 text-fg-3 hover:text-fg">
          Design lab <Icon name="chevronRight" size={16} />
        </Link>
      </div>
    </>
  )
}

export function AlertsScreen() {
  const nav = useNavigate()
  return (
    <div className="absolute inset-0">
      <AlertsTable onOpen={(a) => nav(`/alerts/${a.id}`)} />
    </div>
  )
}

export function AlertDetailScreen() {
  const { id } = useParams()
  const nav = useNavigate()
  const toast = useToast()
  const a = alertById(id)
  const [approved, setApproved] = useState<Record<string, boolean>>({})
  const [stuck, setStuck] = useState(false)
  const [undone, setUndone] = useState(false)
  const sentinel = useRef<HTMLDivElement>(null)

  useEffect(() => {
    const el = sentinel.current
    if (!el) return
    const io = new IntersectionObserver(([e]) => setStuck(!e.isIntersecting), { root: document.getElementById('main') })
    io.observe(el)
    return () => io.disconnect()
  }, [])

  if (!a) return <div className="p-8">That alert doesn’t exist. <Link to="/alerts" className="underline">Back to alerts</Link></div>
  const p = projectById(a.project)
  const u = userById(a.assignee)
  const primary = a.actions[0]
  const run = (act: string) => {
    setApproved((s) => ({ ...s, [act]: true }))
    toast({ text: `${act} — done`, action: { label: 'Undo', run: () => setApproved((s) => ({ ...s, [act]: false })) } })
  }

  return (
    <div className="pb-24">
      <div className={cx('sticky top-0 z-20 flex h-14 items-center gap-2 px-2 transition-colors @tablet:px-4', stuck ? 'border-b border-line bg-bg/90 backdrop-blur-md' : 'border-b border-transparent')}>
        <IconButton icon="arrowLeft" label="Back" onClick={() => (window.history.length > 1 ? nav(-1) : nav('/alerts'))} />
        <div className="min-w-0 flex-1">
          <AnimatePresence mode="wait" initial={false}>
            {stuck ? (
              <motion.div key="t" initial={{ opacity: 0, y: 6 }} animate={{ opacity: 1, y: 0 }} exit={{ opacity: 0, y: -4 }} className="flex min-w-0 items-center gap-2">
                <SeverityTag severity={a.severity} compact />
                <span className="truncate font-[600]">{a.title}</span>
              </motion.div>
            ) : (
              <motion.div key="c" initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }}>
                <Breadcrumbs items={[{ label: 'Alerts', onSelect: () => nav('/alerts') }, { label: p?.name ?? '', onSelect: () => nav('/assets') }, { label: a.id }]} />
              </motion.div>
            )}
          </AnimatePresence>
        </div>
        <AnimatePresence>
          {stuck && primary && !approved[primary] && (
            <motion.div initial={{ opacity: 0, scale: 0.9 }} animate={{ opacity: 1, scale: 1 }} exit={{ opacity: 0, scale: 0.9 }} transition={spring.squish} className="hidden @md:block">
              <Button size="sm" variant="primary" onClick={() => run(primary)}>{primary}</Button>
            </motion.div>
          )}
        </AnimatePresence>
        <Menu label="More" trigger={(t) => <IconButton {...t} icon="more" label="More actions" />} items={[{ label: 'Assign to me', icon: 'user', onSelect: () => toast({ text: 'Assigned to you' }) }, { label: 'Snooze 1 hour', icon: 'bell', onSelect: () => toast({ text: 'Snoozed until 15:40' }) }, { label: 'Copy link', icon: 'external', onSelect: () => toast({ text: 'Link copied' }) }]} />
      </div>

      <div className="mx-auto max-w-3xl px-5 @tablet:px-8">
        <h1 className="mt-2 text-step-4">{a.title}</h1>
        <div className="mt-2 flex flex-wrap items-center gap-x-3 gap-y-1">
          <SeverityTag severity={a.severity} />
          <StatusText status={a.status} />
          <span className="text-step-n1 text-fg-3">{a.age} ago</span>
        </div>
        <div ref={sentinel} />

        <section aria-label="Ink’s read" className="mt-8 rounded-xl bg-secondary-soft p-5">
          <div className="flex gap-3">
            <Octopus size={40} />
            <div className="min-w-0">
              <p className="text-step-1 leading-snug">{a.ink}</p>
              <p className="mt-2 text-step-n1 font-[600] text-secondary">{a.confidence}% sure</p>
            </div>
          </div>
          {a.inkDid && (() => {
            const did = a.inkDid
            const checker = userById(did.checkedBy)
            return (
              <div className="mt-5 rounded-lg bg-surface p-4 ring-1 ring-line">
                <div className="flex flex-wrap items-center gap-x-4 gap-y-3">
                  <div className="min-w-0 flex-1">
                    <p className={cx('flex items-start gap-2 font-[600]', undone && 'text-fg-3 line-through')}>
                      <span className="mt-[0.2em] shrink-0"><Icon name="check" size={18} /></span>
                      <span>{did.action} at {did.at}</span>
                    </p>
                    {checker && (
                      <p className="mt-2 flex items-center gap-2 pl-[26px] text-step-n1 text-fg-2">
                        <Avatar user={checker} size={22} />Checked by {checker.name.split(' ')[0]} · Inkwell SOC
                      </p>
                    )}
                  </div>
                  <Button
                    size="sm"
                    onClick={() => {
                      setUndone((x) => !x)
                      if (!undone) toast({ text: `${did.undo}: done`, action: { label: 'Redo', run: () => setUndone(false) } })
                    }}
                  >
                    {undone ? 'Redo' : did.undo}
                  </Button>
                </div>
              </div>
            )
          })()}
          {a.actions.length > 0 && (
            <div className="mt-5 flex flex-wrap gap-2">
              {a.actions.map((act, i) => (
                <motion.button
                  key={act}
                  layout
                  whileTap={{ scale: 0.94 }}
                  transition={spring.squish}
                  disabled={approved[act]}
                  onClick={() => run(act)}
                  className={cx(
                    'inline-flex h-11 items-center gap-2 rounded-blob px-4 text-step-n1 font-[580] disabled:cursor-default',
                    approved[act] ? 'bg-sunken text-fg-2' : i === 0 ? 'bg-primary text-on-primary' : 'ring-1 ring-line hover:bg-sunken',
                  )}
                >
                  {approved[act] && <Icon name="check" size={16} />}
                  {act}
                </motion.button>
              ))}
            </div>
          )}
        </section>

        <dl className="mt-8 grid grid-cols-2 gap-x-6 gap-y-5 @md:grid-cols-4">
          <div><dt className="text-step-n1 text-fg-3">Owner</dt><dd className="mt-1 flex items-center gap-2 font-[560]"><Avatar user={u} size={24} />{u?.name.split(' ')[0] ?? 'Nobody'}</dd></div>
          <div><dt className="text-step-n1 text-fg-3">Project</dt><dd className="mt-1 font-[560]">{p?.name}</dd></div>
          <div><dt className="text-step-n1 text-fg-3">Source</dt><dd className="mt-1 font-[560]">{a.source}</dd></div>
          <div><dt className="text-step-n1 text-fg-3">ID</dt><dd className="mt-1 font-mono text-step-n1">{a.id}</dd></div>
        </dl>

        <h2 className="mt-10 text-step-1">Timeline</h2>
        <ol className="mt-3">
 {(a.timeline ?? [
            ['13:02', 'First signal from ' + a.source],
            ['13:09', 'Pattern matched'],
            ['13:11', 'Ink opened this alert'],
            ['13:12', (u?.name ?? 'Nobody') + ' assigned'],
            ['13:15', 'Ink drafted a fix'],
          ]).map(([t, txt], i) => (
            <li key={i} className="flex gap-4 border-b border-line py-3 text-step-n1 last:border-0">
              <span className="tnum w-12 shrink-0 font-[600]">{t}</span>
              <span className="text-fg-2">{txt}</span>
            </li>
          ))}
        </ol>
      </div>
    </div>
  )
}

export function AssetsScreen() {
  return (
    <div className="px-4 py-5 @tablet:px-6 @tablet:py-6">
      <h1 className="mb-5 text-step-3">Assets</h1>
      <ProjectCards />
    </div>
  )
}

export function BillingScreen() {
  const due = invoices.find((i) => i.status === 'due')!
  return (
    <div className="mx-auto max-w-4xl px-4 py-5 @tablet:px-6 @tablet:py-6">
      <h1 className="text-step-3">Billing</h1>
      <div className="mt-5 grid gap-3 @md:grid-cols-2">
        <section className="rounded-xl bg-inverse p-5 text-on-inverse">
          <div className="text-step-n1 opacity-75">Due Dec 1</div>
          <div className="tnum mt-1 font-display text-step-4 font-[650]">{money(due.amount)}</div>
          <div className="mt-1 text-step-n1 opacity-75">{due.seats} seats · Team plan</div>
          <button className="mt-5 h-11 rounded-blob bg-bg px-4 text-step-n1 font-[600] text-fg">Pay now</button>
        </section>
        <section className="rounded-xl bg-surface p-5 ring-1 ring-line">
          <div className="text-step-n1 text-fg-2">Ink this month</div>
          <div className="tnum mt-1 font-display text-step-4 font-[650]">1,184</div>
          <div className="mt-1 text-step-n1 text-fg-3">alerts triaged · included in plan</div>
        </section>
      </div>
      <h2 className="mt-10 text-step-1">Invoices</h2>
      <ul className="mt-3 divide-y divide-line rounded-xl bg-surface ring-1 ring-line">
        {invoices.map((inv) => (
          <li key={inv.id} className="flex items-center gap-3 px-4 py-3">
            <div className="min-w-0 flex-1">
              <div className="font-[580]">{inv.period}</div>
              <div className="font-mono text-[12px] text-fg-3">{inv.id}</div>
            </div>
            <span className={cx('hidden text-step-n1 @md:inline', inv.status === 'due' ? 'font-[600]' : 'text-fg-3')}>{inv.status === 'due' ? 'Due' : 'Paid'}</span>
            <span className="tnum w-20 text-right font-[580]">{money(inv.amount)}</span>
            <IconButton icon="download" label={`Download ${inv.id}`} />
          </li>
        ))}
      </ul>
    </div>
  )
}
