import { AnimatePresence, LayoutGroup, motion, type Transition } from 'framer-motion'
import { useEffect, useState } from 'react'
import { AlertRow } from '../../components/AlertRow'
import { Icon } from '../../components/Icon'
import { Octopus } from '../../components/Octopus'
import { Avatar, Button, IconButton, SeverityTag, Sparkline, cx, useToast } from '../../components/ui'
import { alerts as allAlerts, projects, users, type Alert } from '../../data/mock'
import { useCalm, usePrefs } from '../../design/prefs'
import { duration, ease, spring } from '../../design/tokens'
import { LabPage, Note } from './LabLayout'

function ReduceToggle() {
  const { motion: m, setMotion } = usePrefs()
  const calm = useCalm()
  return (
    <button
      role="switch"
      aria-checked={calm}
      onClick={() => setMotion(m === 'reduce' ? 'system' : 'reduce')}
      className="flex h-11 items-center gap-3 rounded-blob px-3 text-step-n1 font-[560] ring-1 ring-line hover:ring-line-strong"
    >
      Reduce motion
      <span className={cx('relative h-6 w-10 rounded-full transition-colors', calm ? 'bg-inverse' : 'bg-line-strong')}>
        <motion.span layout transition={spring.squish} className={cx('absolute top-1 size-4 rounded-full bg-surface', calm ? 'right-1' : 'left-1')} />
      </span>
    </button>
  )
}

/* ------------------------------------------------------------- tokens */
function Tokens() {
  const [run, setRun] = useState(0)
  const rows: { name: string; meta: string; t: Transition }[] = [
    ...Object.entries(duration).map(([k, v]) => ({ name: k, meta: `${v * 1000}ms · standard`, t: { duration: v, ease: ease.standard } as Transition })),
    ...Object.entries(ease).map(([k, v]) => ({ name: k, meta: `${duration.slow * 1000}ms · cubic-bezier(${v.join(', ')})`, t: { duration: duration.slow, ease: v } as Transition })),
    ...Object.entries(spring).map(([k, v]) => ({ name: k, meta: `spring ${v.stiffness}/${v.damping}`, t: v as Transition })),
  ]
  return (
    <div>
      <Button variant="primary" icon="refresh" onClick={() => setRun((r) => r + 1)}>Play all</Button>
      <ul className="mt-6 divide-y divide-line rounded-xl bg-surface ring-1 ring-line">
        {rows.map((r) => (
          <li key={r.name} className="grid grid-cols-1 items-center gap-2 px-4 py-3 sm:grid-cols-[12rem_1fr]">
            <div>
              <div className="font-[620]">{r.name}</div>
              <div className="font-mono text-[12px] text-fg-3">{r.meta}</div>
            </div>
            <div className="relative h-8 rounded-full bg-sunken">
              <motion.span
                key={run}
                initial={{ left: '0%' }}
                animate={{ left: 'calc(100% - 32px)' }}
                transition={r.t}
                className="absolute top-0 size-8 rounded-blob bg-inverse"
              />
            </div>
          </li>
        ))}
      </ul>
    </div>
  )
}

/* ------------------------------------------------------------- states */
function StateSet({ feel }: { feel: 'squish' | 'crisp' }) {
  const t = feel === 'squish' ? spring.squish : { duration: duration.quick, ease: ease.standard }
  const [on, setOn] = useState(true)
  const [liked, setLiked] = useState(false)
  return (
    <div data-direction={feel === 'crisp' ? 'sonar' : 'ink'} className="rounded-xl bg-surface p-5 ring-1 ring-line">
      <h3 className="text-step-1">{feel === 'squish' ? 'Squish' : 'Crisp'}</h3>
      <div className="mt-4 flex flex-wrap items-center gap-3">
        <motion.button whileHover={{ y: -1 }} whileTap={{ scale: feel === 'squish' ? 0.92 : 0.97 }} transition={t} className="h-11 rounded-lg bg-inverse px-4 font-[560] text-on-inverse">
          Approve fix
        </motion.button>
        <motion.button whileTap={{ scale: feel === 'squish' ? 0.92 : 0.97 }} transition={t} className="h-11 rounded-lg bg-surface px-4 font-[560] shadow-1 ring-1 ring-line hover:ring-line-strong">
          Snooze 1h
        </motion.button>
        <motion.button
          aria-pressed={liked}
          aria-label="Pin alert"
          onClick={() => setLiked((l) => !l)}
          whileTap={{ scale: 0.8, rotate: feel === 'squish' ? -8 : 0 }}
          transition={t}
          className={cx('grid size-11 place-items-center rounded-blob ring-1', liked ? 'bg-inverse text-on-inverse ring-inverse' : 'ring-line text-fg-2')}
        >
          <Icon name="bolt" size={18} />
        </motion.button>
        <button role="switch" aria-checked={on} aria-label="Auto-contain" onClick={() => setOn((o) => !o)} className={cx('relative h-8 w-14 rounded-full transition-colors', on ? 'bg-inverse' : 'bg-line-strong')}>
          <motion.span
            layout
            transition={t}
            whileTap={{ width: 30 }}
            className={cx('absolute top-1 block h-6 w-6 rounded-full bg-surface shadow-1', on ? 'right-1' : 'left-1')}
          />
        </button>
      </div>
      <motion.div
        whileHover={{ y: -3 }}
        whileTap={{ scale: 0.98 }}
        transition={t}
        tabIndex={0}
        className="mt-5 cursor-pointer rounded-lg bg-bg p-4 ring-1 ring-line transition-shadow hover:shadow-2"
      >
        <div className="flex items-center justify-between">
          <span className="font-[600]">prod-payments</span>
          <span className="text-fg-2"><Sparkline data={[3, 5, 4, 6, 5, 7, 6, 8]} width={64} height={22} fill={false} /></span>
        </div>
        <div className="mt-1 text-step-n1 text-fg-3">Hover lifts, press settles</div>
      </motion.div>
    </div>
  )
}

/* ------------------------------------------------------------ loading */
function Loading() {
  const [k, setK] = useState(0)
  const [ready, setReady] = useState(false)
  const calm = useCalm()
  useEffect(() => {
    setReady(false)
    const t = setTimeout(() => setReady(true), 1600)
    return () => clearTimeout(t)
  }, [k])
  return (
    <div>
      <Button icon="refresh" onClick={() => setK((x) => x + 1)}>Reload</Button>
      <div className="mt-5 grid gap-5 lg:grid-cols-2">
        <div className="rounded-xl bg-surface p-2 ring-1 ring-line">
          <h3 className="px-3 pb-1 pt-2 text-step-0">Skeleton</h3>
          <AnimatePresence mode="popLayout" initial={false}>
            {ready ? (
              <motion.div key="rows" initial="h" animate="s" variants={{ s: { transition: { staggerChildren: calm ? 0 : 0.05 } } }}>
                {allAlerts.slice(0, 5).map((a) => (
                  <motion.div key={a.id} variants={{ h: { opacity: 0, y: 8 }, s: { opacity: 1, y: 0, transition: spring.gentle } }}>
                    <AlertRow a={a} />
                  </motion.div>
                ))}
              </motion.div>
            ) : (
              <motion.div key="sk" exit={{ opacity: 0 }} aria-busy="true" aria-label="Loading alerts">
                {Array.from({ length: 5 }).map((_, i) => (
                  <div key={i} className="flex items-start gap-3 px-3 py-3">
                    <span className="skeleton mt-1 size-3 rounded-full" />
                    <span className="flex-1">
                      <span className="skeleton block h-4 rounded-md" style={{ width: `${82 - i * 9}%` }} />
                      <span className="skeleton mt-2 block h-3 w-28 rounded-md" />
                    </span>
                  </div>
                ))}
              </motion.div>
            )}
          </AnimatePresence>
        </div>
        <div className="grid min-h-72 place-items-center rounded-xl bg-surface p-6 ring-1 ring-line">
          <AnimatePresence mode="wait">
            {ready ? (
              <motion.div key="done" initial={{ opacity: 0, scale: 0.96 }} animate={{ opacity: 1, scale: 1 }} className="flex max-w-sm gap-3">
                <Octopus size={36} animate={false} />
                <p>Two criticals need you. I closed 41 others overnight.</p>
              </motion.div>
            ) : (
              <motion.div key="think" exit={{ opacity: 0, scale: 0.9 }} className="flex flex-col items-center gap-3" aria-live="polite">
                <Octopus size={64} />
                <div className="flex gap-1.5" aria-hidden>
                  {[0, 1, 2].map((i) => (
                    <motion.span
                      key={i}
                      className="size-2 rounded-full bg-fg"
                      animate={calm ? undefined : { y: [0, -6, 0], opacity: [0.3, 1, 0.3] }}
                      transition={{ duration: 0.9, repeat: Infinity, delay: i * 0.15 }}
                    />
                  ))}
                </div>
                <span className="text-step-n1 text-fg-3">Ink is reading 44 alerts</span>
              </motion.div>
            )}
          </AnimatePresence>
        </div>
      </div>
    </div>
  )
}

/* -------------------------------------------------------------- lists */
const incoming: Alert[] = [
  { ...allAlerts[6], id: 'ALR-4830', title: 'Mass download from SharePoint by k.watanabe', severity: 'high', age: 'now', status: 'open' },
  { ...allAlerts[7], id: 'ALR-4831', title: 'New SSH key added to bastion-01', severity: 'medium', age: 'now', status: 'open' },
  { ...allAlerts[8], id: 'ALR-4832', title: 'MFA fatigue: 14 pushes to d.marin', severity: 'critical', age: 'now', status: 'open' },
]
function Lists() {
  const [items, setItems] = useState(allAlerts.slice(0, 5))
  const [n, setN] = useState(0)
  const [fresh, setFresh] = useState<string | null>(null)
  const add = () => {
    const next = { ...incoming[n % incoming.length], id: `ALR-${4830 + n}` }
    setItems((s) => [next, ...s])
    setFresh(next.id)
    setN((x) => x + 1)
  }
  return (
    <div>
      <div className="flex flex-wrap gap-2">
        <Button variant="primary" icon="plus" onClick={add}>New alert</Button>
        <Button icon="undo" onClick={() => { setItems(allAlerts.slice(0, 5)); setN(0) }}>Reset</Button>
      </div>
      <ul className="mt-5 max-w-2xl rounded-xl bg-surface p-1.5 ring-1 ring-line">
        <AnimatePresence initial={false}>
          {items.map((a) => (
            <motion.li
              key={a.id}
              layout
              initial={{ opacity: 0, height: 0, scale: 0.96 }}
              animate={{ opacity: 1, height: 'auto', scale: 1 }}
              exit={{ opacity: 0, height: 0, x: 40, transition: { duration: duration.base, ease: ease.exit } }}
              transition={spring.squish}
              className="overflow-hidden"
            >
              <div className={cx('flex items-center rounded-lg transition-colors duration-1000', fresh === a.id && 'bg-sunken')}>
                <div className="min-w-0 flex-1"><AlertRow a={a} /></div>
                <IconButton icon="check" label={`Resolve ${a.title}`} onClick={() => setItems((s) => s.filter((x) => x.id !== a.id))} />
              </div>
            </motion.li>
          ))}
        </AnimatePresence>
        {items.length === 0 && <li className="px-3 py-10 text-center text-fg-3">Queue is clear.</li>}
      </ul>
    </div>
  )
}

/* ------------------------------------------------------ shared element */
export function ProjectCards() {
  const [open, setOpen] = useState<string | null>(null)
  const p = projects.find((x) => x.id === open)
  useEffect(() => {
    if (!open) return
    const onKey = (e: KeyboardEvent) => e.key === 'Escape' && setOpen(null)
    window.addEventListener('keydown', onKey)
    return () => window.removeEventListener('keydown', onKey)
  }, [open])
  return (
    <LayoutGroup id="shared">
      <div className="relative">
        <ul className="grid gap-3 sm:grid-cols-2 lg:grid-cols-3">
          {projects.map((x) => (
            <li key={x.id}>
              <motion.button
                layoutId={`card-${x.id}`}
                onClick={() => setOpen(x.id)}
                transition={spring.snappy}
                className="w-full rounded-xl bg-surface p-4 text-left shadow-1 ring-1 ring-line"
                style={{ borderRadius: 24 }}
              >
                <motion.div layoutId={`title-${x.id}`} className="font-[620]">{x.name}</motion.div>
                <motion.div layoutId={`num-${x.id}`} className="tnum mt-3 font-display text-step-3 font-[650]">{x.coverage}%</motion.div>
                <div className="text-step-n1 text-fg-3">covered</div>
              </motion.button>
            </li>
          ))}
        </ul>
        <AnimatePresence>
          {p && (
            <>
              <motion.div key="scrim" className="fixed inset-0 z-40 bg-scrim" initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }} onClick={() => setOpen(null)} />
              <div className="pointer-events-none fixed inset-0 z-50 grid place-items-center p-3">
                <motion.div
                  layoutId={`card-${p.id}`}
                  transition={spring.snappy}
                  role="dialog"
                  aria-modal="true"
                  aria-label={p.name}
                  className="pointer-events-auto w-full max-w-lg bg-raised p-6 shadow-3 ring-1 ring-line"
                  style={{ borderRadius: 32 }}
                >
                  <div className="flex items-start justify-between">
                    <motion.div layoutId={`title-${p.id}`} className="text-step-2 font-[650]">{p.name}</motion.div>
                    <IconButton icon="x" label="Close" onClick={() => setOpen(null)} autoFocus />
                  </div>
                  <motion.div layoutId={`num-${p.id}`} className="tnum mt-2 font-display text-step-5 font-[650]">{p.coverage}%</motion.div>
                  <motion.div initial={{ opacity: 0, y: 8 }} animate={{ opacity: 1, y: 0, transition: { delay: 0.12 } }} exit={{ opacity: 0, transition: { duration: 0.08 } }}>
                    <p className="text-fg-2">of {p.assets} assets covered in {p.kind.toLowerCase()}</p>
                    <div className="mt-6 flex items-center gap-3">
                      {users.slice(0, 3).map((u) => <Avatar key={u.id} user={u} size={32} />)}
                      <span className="text-step-n1 text-fg-3">{p.open} open alerts</span>
                    </div>
                  </motion.div>
                </motion.div>
              </div>
            </>
          )}
        </AnimatePresence>
      </div>
    </LayoutGroup>
  )
}

/* --------------------------------------------------------- optimistic */
function Optimistic() {
  const toast = useToast()
  const [fail, setFail] = useState(false)
  const [state, setState] = useState<Record<string, 'idle' | 'pending' | 'done'>>({})
  const list = allAlerts.slice(0, 4)
  const approve = (a: Alert) => {
    setState((s) => ({ ...s, [a.id]: 'done' })) // optimistic
    const willFail = fail
    setTimeout(() => {
      if (willFail) {
        setState((s) => ({ ...s, [a.id]: 'idle' }))
        toast({ text: 'Okta timed out. Change undone.', action: { label: 'Retry', run: () => approve(a) } })
      } else {
        toast({ text: `${a.actions[0]} — done`, action: { label: 'Undo', run: () => setState((s) => ({ ...s, [a.id]: 'idle' })) } })
      }
    }, 1100)
  }
  return (
    <div>
      <button role="switch" aria-checked={fail} onClick={() => setFail((f) => !f)} className="flex h-11 items-center gap-3 rounded-blob px-3 text-step-n1 font-[560] ring-1 ring-line">
        Next request fails
        <span className={cx('relative h-6 w-10 rounded-full transition-colors', fail ? 'bg-inverse' : 'bg-line-strong')}>
          <motion.span layout transition={spring.squish} className={cx('absolute top-1 size-4 rounded-full bg-surface', fail ? 'right-1' : 'left-1')} />
        </span>
      </button>
      <ul className="mt-5 grid max-w-3xl gap-3">
        {list.map((a) => {
          const done = state[a.id] === 'done'
          return (
            <li key={a.id} className="flex flex-col gap-3 rounded-xl bg-surface p-4 ring-1 ring-line sm:flex-row sm:items-center">
              <div className="min-w-0 flex-1">
                <SeverityTag severity={a.severity} />
                <div className="mt-1 font-[580]">{a.title}</div>
              </div>
              <motion.button
                layout
                whileTap={{ scale: 0.94 }}
                transition={spring.squish}
                onClick={() => !done && approve(a)}
                aria-pressed={done}
                className={cx('inline-flex h-11 items-center justify-center gap-2 rounded-blob px-4 text-step-n1 font-[580]', done ? 'bg-sunken text-fg-2' : 'bg-inverse text-on-inverse')}
              >
                <AnimatePresence mode="popLayout" initial={false}>
                  <motion.span key={String(done)} initial={{ opacity: 0, y: 8 }} animate={{ opacity: 1, y: 0 }} exit={{ opacity: 0, y: -8 }} className="inline-flex items-center gap-2">
                    {done ? <><Icon name="check" size={16} /> Approved</> : a.actions[0]}
                  </motion.span>
                </AnimatePresence>
              </motion.button>
            </li>
          )
        })}
      </ul>
    </div>
  )
}

export function MotionPage() {
  return (
    <LabPage
      title="Motion"
      lede="Springs for things you touch, tweens for things that appear. Reduced motion keeps fades, drops movement."
      aside={<ReduceToggle />}
      variants={[
        { id: 'tokens', label: 'Tokens', render: () => <><Tokens /><Note use="Every transition picks from these. No one-off durations." cost="Springs have no fixed duration; QA has to judge by feel." /></> },
        { id: 'states', label: 'Hover & press', render: () => <><div className="grid gap-5 lg:grid-cols-2"><StateSet feel="squish" /><StateSet feel="crisp" /></div><Note use="Squish for the default Ink feel; Crisp for Sonar and dense tools." cost="Squish overshoot can look sloppy at high repetition (bulk actions)." /></> },
        { id: 'loading', label: 'Loading', render: () => <><Loading /><Note use="Skeletons when the shape is known; Ink thinking when the wait is AI work." cost="Skeletons that don't match the final layout cause a jump." /></> },
        { id: 'lists', label: 'Enter & exit', render: () => <><Lists /><Note use="Queues where items arrive and leave while you watch." cost="Height animations reflow neighbors; keep lists short or virtualize." /></> },
        { id: 'shared', label: 'Card → detail', render: () => <><ProjectCards /><Note use="Opening an object you just tapped; keeps place and identity." cost="Layout animations are expensive with many cards; avoid in tables." /></> },
        { id: 'optimistic', label: 'Optimistic', render: () => <><Optimistic /><Note use="Reversible actions with high success rates: approve, assign, snooze." cost="Rollback must be loud and clear, or people trust a lie." /></> },
      ]}
    />
  )
}
