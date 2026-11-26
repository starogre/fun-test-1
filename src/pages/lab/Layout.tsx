import { AnimatePresence, motion } from 'framer-motion'
import { useState } from 'react'
import { AlertRow } from '../../components/AlertRow'
import { Frame } from '../../components/Frame'
import { Icon } from '../../components/Icon'
import { Octopus } from '../../components/Octopus'
import { Shell, primaryNav } from '../../components/Shell'
import { IconButton, SeverityTag, Sparkline, cx } from '../../components/ui'
import { alerts, projects, userById } from '../../data/mock'
import { spring } from '../../design/tokens'
import { LabPage, Note } from './LabLayout'

/** Sample page used inside the shells: a project grid that reflows by slot width. */
function ProjectsSample() {
  return (
    <div className="px-4 py-5 @tablet:px-8 @tablet:py-8">
      <h1 className="text-step-3">Assets</h1>
      <p className="mt-1 text-step-n1 text-fg-3">6 environments · 2,442 assets</p>
      <ul className="mt-6 grid gap-3 @md:grid-cols-2 @4xl:grid-cols-3">
        {projects.map((p) => (
          <li key={p.id} className="@container rounded-xl bg-surface p-4 shadow-1 ring-1 ring-line">
            <div className="flex items-start justify-between gap-3">
              <div className="min-w-0">
                <div className="truncate font-[620]">{p.name}</div>
                <div className="text-step-n1 text-fg-3">{p.kind}</div>
              </div>
              <span className="tnum text-step-n1 text-fg-2">{p.open} open</span>
            </div>
            <div className="mt-4 flex items-end justify-between gap-3">
              <div>
                <div className="tnum font-display text-step-2 font-[650]">{p.coverage}%</div>
                <div className="text-step-n1 text-fg-3">covered</div>
              </div>
              <span className="text-fg-2"><Sparkline data={[60, 64, 70, 69, 75, 80, p.coverage - 4, p.coverage]} width={88} height={28} /></span>
            </div>
          </li>
        ))}
      </ul>
    </div>
  )
}

function FoldShell({ layout, mobileNav }: { layout: 'sidebar' | 'topnav'; mobileNav: 'tabs' | 'drawer' }) {
  const [active, setActive] = useState('assets')
  const [child, setChild] = useState<string | undefined>()
  return (
    <Shell layout={layout} mobileNav={mobileNav} active={active} activeChild={child} onNavigate={(id, c) => { setActive(id); setChild(c) }}>
      <ProjectsSample />
    </Shell>
  )
}

/** Split view: list + detail side by side when there is room, push navigation when not. */
function SplitView() {
  const [sel, setSel] = useState<string | null>(alerts[1].id)
  const a = alerts.find((x) => x.id === sel)
  return (
    <div className="@container h-full">
      <div className="flex h-full">
        <nav aria-label="Primary" className="hidden w-16 shrink-0 flex-col items-center gap-2 border-r border-line py-4 @desk:flex">
          <Octopus size={30} />
          {primaryNav.map((n) => (
            <span key={n.id} className={cx('grid size-11 place-items-center rounded-blob', n.id === 'alerts' ? 'bg-sunken text-fg ring-1 ring-line' : 'text-fg-3')} title={n.label}>
              <Icon name={n.icon} size={20} />
            </span>
          ))}
        </nav>
        <section
          aria-label="Alert list"
          className={cx('@container min-w-0 flex-1 overflow-y-auto border-line @tablet:max-w-[22rem] @tablet:flex-none @tablet:basis-[45%] @tablet:border-r @wide:max-w-[28rem]', sel && 'hidden @tablet:block')}
        >
          <div className="sticky top-0 z-10 bg-bg/90 px-4 pb-2 pt-4 backdrop-blur">
            <h2 className="text-step-2">Queue</h2>
          </div>
          <div className="px-1 pb-4">
            {alerts.slice(0, 9).map((x) => (
              <AlertRow key={x.id} a={x} selected={x.id === sel} onOpen={() => setSel(x.id)} />
            ))}
          </div>
        </section>
        <section aria-label="Alert detail" className={cx('min-w-0 flex-1 overflow-y-auto', !sel && 'hidden @tablet:block')}>
          <AnimatePresence mode="wait" initial={false}>
            {a ? (
              <motion.div key={a.id} initial={{ opacity: 0, x: 16 }} animate={{ opacity: 1, x: 0 }} exit={{ opacity: 0 }} transition={spring.snappy} className="px-5 py-4 @tablet:px-8 @tablet:py-6">
                <IconButton icon="arrowLeft" label="Back to queue" className="-ml-3 mb-2 @tablet:hidden" onClick={() => setSel(null)} />
                <SeverityTag severity={a.severity} />
                <h1 className="mt-2 text-step-3">{a.title}</h1>
                <div className="mt-6 flex gap-3">
                  <Octopus size={30} animate={false} />
                  <p className="measure">{a.ink}</p>
                </div>
                <dl className="mt-6 grid grid-cols-2 gap-4 text-step-n1">
                  <div><dt className="text-fg-3">Assignee</dt><dd className="font-[560]">{userById(a.assignee)?.name ?? 'Unassigned'}</dd></div>
                  <div><dt className="text-fg-3">Ink’s confidence</dt><dd className="tnum font-[560]">{a.confidence}%</dd></div>
                </dl>
              </motion.div>
            ) : (
              <div className="grid h-full place-items-center text-fg-3">Pick an alert</div>
            )}
          </AnimatePresence>
        </section>
      </div>
    </div>
  )
}

/** The same component dropped into three slot widths. */
function Slots() {
  const sample = alerts.slice(0, 4)
  return (
    <div className="grid gap-5 lg:grid-cols-[300px_460px_1fr]">
      {[
        ['300px slot', 'w-full max-w-[300px]'],
        ['460px slot', 'w-full max-w-[460px]'],
        ['Fill', 'w-full'],
      ].map(([label, cls]) => (
        <div key={label} className="min-w-0">
          <div className="mb-2 text-step-n1 text-fg-3">{label}</div>
          <div className={cx('rounded-xl bg-surface p-1 ring-1 ring-line', cls)}>
            {sample.map((a) => <AlertRow key={a.id} a={a} />)}
          </div>
        </div>
      ))}
    </div>
  )
}

export function LayoutPage() {
  return (
    <LabPage
      title="Layout"
      lede="Shells respond to their container. Pick a width and tap around."
      variants={[
        {
          id: 'fold', label: 'Fold',
          render: () => (
            <>
              <Frame height={720}><FoldShell layout="sidebar" mobileNav="tabs" /></Frame>
              <Note use="Default product shell. 3–6 top-level areas, frequent switching." cost="Three nav renderings to keep in sync; rail labels must stay short." />
            </>
          ),
        },
        {
          id: 'top', label: 'Top bar',
          render: () => (
            <>
              <Frame height={720}><FoldShell layout="topnav" mobileNav="drawer" /></Frame>
              <Note use="Few sections, wide content (dashboards, reports). Full width for charts." cost="No room for nested sections; mobile hides nav behind a menu." />
            </>
          ),
        },
        {
          id: 'split', label: 'Split view',
          render: () => (
            <>
              <Frame height={720}><SplitView /></Frame>
              <Note use="Triage: scan a queue and read details without losing your place." cost="Needs ≥ 600px to pay off; below that it becomes push navigation." />
            </>
          ),
        },
        {
          id: 'slots', label: 'Slots',
          render: () => (
            <>
              <Slots />
              <Note use="Components reused in lists, side panels and full pages." cost="Each component owns its breakpoints; test them in isolation." />
            </>
          ),
        },
      ]}
    />
  )
}
