import { AnimatePresence, motion, useMotionValueEvent, useScroll } from 'framer-motion'
import { useRef, useState, type MouseEvent } from 'react'
import { Breadcrumbs, type Crumb } from '../../components/Breadcrumbs'
import { Frame } from '../../components/Frame'
import { Icon } from '../../components/Icon'
import { Octopus } from '../../components/Octopus'
import { AlertRow } from '../../components/AlertRow'
import { Avatar, Button, IconButton, Menu, Segmented, SeverityTag, cx } from '../../components/ui'
import { alerts, users } from '../../data/mock'
import { useCalm } from '../../design/prefs'
import { duration, ease, spring } from '../../design/tokens'
import { LabPage, Note } from './LabLayout'

const deep: Crumb[] = ['Halyard Freight', 'Assets', 'corp-identity', 'Okta tenant', 'Users', 'm.chen', 'Session 7f3a'].map((label) => ({ label }))

function CrumbDemo() {
  return (
    <div className="grid gap-8">
      <div>
        <h2 className="mb-3 text-step-1">Fold the middle</h2>
        <Frame height={180}>
          <div className="flex h-full flex-col gap-4 p-4">
            <Breadcrumbs items={deep} />
            <h1 className="px-2 text-step-3">Session 7f3a</h1>
          </div>
        </Frame>
      </div>
      <div>
        <h2 className="mb-3 text-step-1">Parent only on small screens</h2>
        <Frame height={180}>
          <div className="flex h-full flex-col gap-4 p-4">
            <div className="@tablet:hidden">
              <button className="-ml-1 inline-flex h-10 items-center gap-1 rounded-md pr-2 text-step-n1 font-[560] text-fg-2 hover:text-fg">
                <Icon name="chevronLeft" size={18} /> m.chen
              </button>
            </div>
            <Breadcrumbs items={deep} className="hidden @tablet:block" />
            <h1 className="px-2 text-step-3">Session 7f3a</h1>
          </div>
        </Frame>
      </div>
    </div>
  )
}

/* ---------------------------------------------------------- push & pop */
type Screen = { kind: 'queue' } | { kind: 'alert'; id: string } | { kind: 'user' } | { kind: 'project' }
type Style = 'slide' | 'fade' | 'ink'
const key = (s: Screen) => (s.kind === 'alert' ? `alert-${s.id}` : s.kind)
const crumbsFor = (s: Screen): string[] =>
  s.kind === 'queue' ? ['Alerts'] : s.kind === 'alert' ? ['Alerts', s.id] : s.kind === 'user' ? ['Assets', 'corp-identity', 'Users', 'm.chen'] : ['Assets', 'corp-identity']
const titleFor = (s: Screen) => (s.kind === 'queue' ? 'Queue' : s.kind === 'alert' ? alerts.find((a) => a.id === s.id)!.title : s.kind === 'user' ? 'm.chen' : 'corp-identity')

function PushPop() {
  const calm = useCalm()
  const [style, setStyle] = useState<Style>('slide')
  const [stack, setStack] = useState<Screen[]>([{ kind: 'queue' }])
  const [c, setC] = useState({ dir: 1, x: 0, y: 0 })
  const box = useRef<HTMLDivElement>(null)
  const cur = stack[stack.length - 1]
  const pt = (e?: MouseEvent) => {
    const r = box.current?.getBoundingClientRect()
    const s = r ? box.current!.offsetWidth / r.width : 1
    return e && r ? { x: (e.clientX - r.left) * s, y: (e.clientY - r.top) * s } : { x: 24, y: 24 }
  }
  const push = (s: Screen) => (e: MouseEvent) => { setC({ dir: 1, ...pt(e) }); setStack((st) => [...st, s]) }
  const pop = (e?: MouseEvent) => { if (stack.length < 2) return; setC({ dir: -1, ...pt(e) }); setStack((st) => st.slice(0, -1)) }
  const up = (e: MouseEvent) => {
    const parent: Screen = cur.kind === 'alert' ? { kind: 'queue' } : cur.kind === 'user' ? { kind: 'project' } : { kind: 'queue' }
    setC({ dir: -1, ...pt(e) })
    setStack((st) => [...st, parent])
  }
  const s = calm && style !== 'fade' ? 'fade' : style
  const v = {
    slide: {
      initial: (k: typeof c) => ({ x: k.dir > 0 ? '100%' : '-25%', zIndex: k.dir > 0 ? 2 : 1, boxShadow: '0 0 0 rgba(0,0,0,0)' }),
      animate: { x: 0, transition: spring.snappy },
      exit: (k: typeof c) => ({ x: k.dir > 0 ? '-25%' : '100%', zIndex: k.dir > 0 ? 1 : 2, transition: spring.snappy }),
    },
    fade: {
      initial: { opacity: 0, scale: 0.985 },
      animate: { opacity: 1, scale: 1, transition: { duration: duration.base, delay: duration.instant, ease: ease.enter } },
      exit: { opacity: 0, transition: { duration: duration.instant } },
    },
    ink: {
      initial: (k: typeof c) => (k.dir > 0 ? { clipPath: `circle(0px at ${k.x}px ${k.y}px)`, zIndex: 2 } : { zIndex: 1 }),
      animate: (k: typeof c) => ({ clipPath: `circle(1600px at ${k.x}px ${k.y}px)`, transition: { duration: duration.lazy, ease: ease.ink } }),
      exit: (k: typeof c) => (k.dir > 0 ? { zIndex: 1, transition: { duration: duration.lazy } } : { clipPath: `circle(0px at ${k.x}px ${k.y}px)`, zIndex: 2, transition: { duration: duration.slow, ease: ease.ink } }),
    },
  }[s]

  const crumbs = crumbsFor(cur)
  return (
    <div>
      <Segmented size="sm" as="radio" label="Transition" value={style} onChange={setStyle} options={[{ value: 'slide', label: 'Slide' }, { value: 'fade', label: 'Fade through' }, { value: 'ink', label: 'Ink' }]} className="mb-4" />
      <Frame height={640} initial={360} widths={[360, 768, 'fit']}>
        <div className="flex h-full flex-col">
          <header className="flex h-14 shrink-0 items-center gap-1 border-b border-line px-2">
            <IconButton icon="arrowLeft" label="Back" onClick={(e) => pop(e as MouseEvent)} disabled={stack.length < 2} className="disabled:opacity-30" />
            <div className="min-w-0 flex-1">
              <Breadcrumbs items={crumbs.map((label) => ({ label }))} />
            </div>
          </header>
          <div ref={box} className="relative min-h-0 flex-1 overflow-hidden">
            <AnimatePresence initial={false} custom={c}>
              <motion.div key={key(cur) + stack.length} custom={c} variants={v} initial="initial" animate="animate" exit="exit" className="absolute inset-0 overflow-y-auto bg-bg p-4">
                <h1 className="text-step-2">{titleFor(cur)}</h1>
                {cur.kind === 'queue' && (
                  <div className="-mx-2 mt-3">{alerts.slice(0, 4).map((a) => <AlertRow key={a.id} a={a} onOpen={push({ kind: 'alert', id: a.id })} />)}</div>
                )}
                {cur.kind === 'alert' && (
                  <div className="mt-3">
                    <SeverityTag severity={alerts.find((a) => a.id === cur.id)!.severity} />
                    <div className="mt-4 flex gap-3"><Octopus size={28} animate={false} /><p className="text-fg-2">{alerts.find((a) => a.id === cur.id)!.ink}</p></div>
                    <div className="mt-5 flex flex-wrap gap-2">
                      <Button size="sm" onClick={push({ kind: 'user' })}>m.chen</Button>
                      <Button size="sm" onClick={push({ kind: 'project' })}>corp-identity</Button>
                    </div>
                  </div>
                )}
                {cur.kind === 'user' && (
                  <div className="mt-3">
                    <p className="text-fg-2">3 active sessions · last MFA 2d ago</p>
                    <Button size="sm" className="mt-4" onClick={push({ kind: 'project' })}>corp-identity</Button>
                  </div>
                )}
                {cur.kind === 'project' && (
                  <div className="mt-3 flex -space-x-2">{users.map((u) => <Avatar key={u.id} user={u} size={36} />)}</div>
                )}
                {cur.kind !== 'queue' && (
                  <button onClick={up} className="mt-8 inline-flex h-10 items-center gap-1.5 text-step-n1 text-fg-3 hover:text-fg">
                    <Icon name="arrowUp" size={16} /> Up to {crumbs[crumbs.length - 2] ?? 'Alerts'}
                  </button>
                )}
              </motion.div>
            </AnimatePresence>
          </div>
          <footer className="shrink-0 border-t border-line px-4 py-2.5 text-step-n1 text-fg-3">
            <span className="sr-only">History: </span>
            {stack.map((x, i) => <span key={i} className={i === stack.length - 1 ? 'font-[600] text-fg' : ''}>{i > 0 && ' → '}{x.kind === 'alert' ? x.id : titleFor(x)}</span>)}
          </footer>
        </div>
      </Frame>
    </div>
  )
}

/* ------------------------------------------------------- sticky header */
function Sticky() {
  const ref = useRef<HTMLDivElement>(null)
  const { scrollY } = useScroll({ container: ref })
  const [stuck, setStuck] = useState(false)
  useMotionValueEvent(scrollY, 'change', (y) => setStuck(y > 96))
  const a = alerts[0]
  return (
    <Frame height={640}>
      <div ref={ref} className="h-full overflow-y-auto">
        <div className={cx('sticky top-0 z-10 flex h-14 items-center gap-2 px-3 transition-colors @tablet:px-6', stuck ? 'border-b border-line bg-bg/90 backdrop-blur-md' : 'border-b border-transparent')}>
          <IconButton icon="arrowLeft" label="Back to queue" />
          <AnimatePresence>
            {stuck && (
              <motion.div initial={{ opacity: 0, y: 8 }} animate={{ opacity: 1, y: 0 }} exit={{ opacity: 0, y: 4 }} transition={spring.snappy} className="flex min-w-0 flex-1 items-center gap-2">
                <SeverityTag severity={a.severity} compact />
                <span className="truncate font-[600]">{a.title}</span>
              </motion.div>
            )}
          </AnimatePresence>
          <div className="ml-auto flex items-center gap-2">
            <AnimatePresence>
              {stuck && (
                <motion.div initial={{ opacity: 0, scale: 0.9 }} animate={{ opacity: 1, scale: 1 }} exit={{ opacity: 0, scale: 0.9 }} transition={spring.squish}>
                  <Button size="sm" variant="primary">Revoke sessions</Button>
                </motion.div>
              )}
            </AnimatePresence>
            <Menu label="More actions" trigger={(p) => <IconButton {...p} icon="more" label="More actions" />} items={[{ label: 'Assign to me', icon: 'user', onSelect: () => {} }, { label: 'Force MFA re-enroll', icon: 'lock', onSelect: () => {} }, { label: 'Snooze 1h', icon: 'bell', onSelect: () => {} }]} />
          </div>
        </div>
        <div className="px-5 pb-16 @tablet:px-10">
          <h1 className="max-w-[22ch] text-step-4">{a.title}</h1>
          <div className="mt-2"><SeverityTag severity={a.severity} /></div>
          <div className="mt-5 flex flex-wrap gap-2">
            <Button variant="primary">Revoke sessions</Button>
            <Button>Assign to me</Button>
          </div>
          <div className="mt-8 flex gap-3">
            <Octopus size={32} animate={false} />
            <p className="measure">{a.ink}</p>
          </div>
          <h2 className="mt-10 text-step-1">Timeline</h2>
          <ol className="mt-3">
            {['13:02 Password changed from Rotterdam office', '13:05 Token refresh from Rotterdam', '13:09 Sign-in from Lagos with pre-change token', '13:09 Mail rule created: forward to external', '13:11 Ink flagged impossible travel', '13:12 Priya Raman assigned', '13:15 Ink drafted session revocation', '13:17 Waiting for approval'].map((t) => (
              <li key={t} className="flex gap-4 border-b border-line py-3 text-step-n1 last:border-0"><span className="tnum w-12 shrink-0 font-[600]">{t.slice(0, 5)}</span><span className="text-fg-2">{t.slice(6)}</span></li>
            ))}
          </ol>
        </div>
      </div>
    </Frame>
  )
}

export function BreadcrumbsPage() {
  return (
    <LabPage
      title="Page navigation"
      variants={[
        { id: 'crumbs', label: 'Breadcrumbs', render: () => <><CrumbDemo /><Note use="Fold: deep hierarchies (assets → identities → sessions). Parent-only: mobile, where one step up is all anyone wants." cost="Fold hides the middle behind a tap. Parent-only loses the sense of depth." /></> },
        { id: 'push', label: 'Back & transitions', render: () => <><PushPop /><Note use="Back returns where you came from (history). Up and crumbs go to the parent (hierarchy). Slide for push/pop, fade through for tabs, Ink for opening something new." cost="Ink reveal is the most delightful and the slowest; never use it for back." /></> },
        { id: 'sticky', label: 'Sticky header', render: () => <><Sticky /><Note use="Long detail pages where the primary action should follow you." cost="Two places for the same action; keep them in sync and identical in label." /></> },
      ]}
    />
  )
}
