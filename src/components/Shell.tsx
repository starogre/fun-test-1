import { AnimatePresence, LayoutGroup, motion } from 'framer-motion'
import { useId, useState, type ReactNode } from 'react'
import { spring } from '../design/tokens'
import { users } from '../data/mock'
import { Icon, type IconName } from './Icon'
import { Logo, Octopus } from './Octopus'
import { usePalette } from './Palette'
import { Avatar, IconButton, Kbd, Sheet, cx } from './ui'

export type NavChild = { id: string; label: string; count?: number }
export type NavItem = { id: string; label: string; icon: IconName; badge?: number; children?: NavChild[] }

export const primaryNav: NavItem[] = [
  { id: 'overview', label: 'Overview', icon: 'overview' },
  {
    id: 'alerts', label: 'Alerts', icon: 'alerts', badge: 9,
    children: [
      { id: 'queue', label: 'Queue', count: 9 },
      { id: 'mine', label: 'Assigned to me', count: 2 },
      { id: 'identity', label: 'Identity · needs owner' },
    ],
  },
  { id: 'assets', label: 'Assets', icon: 'assets' },
  { id: 'billing', label: 'Billing', icon: 'billing' },
]

type ShellProps = {
  layout?: 'sidebar' | 'topnav'
  mobileNav?: 'tabs' | 'drawer'
  nav?: NavItem[]
  active: string
  activeChild?: string
  onNavigate: (id: string, child?: string) => void
  children: ReactNode
  /** Optional slot rendered at the very top of the main column on mobile instead of the default bar. */
  mobileBar?: ReactNode
  /** Indicator treatment for the Navigation lab. */
  indicator?: 'blob' | 'ink' | 'bar'
  /** Extra controls next to the avatar (theme toggle etc.). */
  tools?: ReactNode
}

/**
 * The app shell adapts to its *container*, not the viewport:
 *   < 600px  top bar + bottom tab bar (or drawer)
 *   600–1023 icon rail with short labels
 *   ≥ 1024   full sidebar with nested sections
 */
export function Shell({ layout = 'sidebar', mobileNav = 'tabs', nav = primaryNav, active, activeChild, onNavigate, children, mobileBar, indicator = 'blob', tools }: ShellProps) {
  const uid = useId()
  const [drawer, setDrawer] = useState(false)
  const palette = usePalette()
  const me = users[0]

  const go = (id: string, child?: string) => {
    onNavigate(id, child)
    setDrawer(false)
  }

  return (
    <LayoutGroup id={uid}>
      <div className="@container relative flex h-full w-full bg-bg text-fg">
        <a href="#main" className="sr-only focus:not-sr-only focus:absolute focus:left-3 focus:top-3 focus:z-[60] focus:rounded-md focus:bg-inverse focus:px-3 focus:py-2 focus:text-on-inverse">
          Skip to content
        </a>

        {layout === 'sidebar' && (
          <nav aria-label="Primary" className="hidden w-[84px] shrink-0 flex-col items-stretch gap-1 overflow-y-auto px-2 py-4 @tablet:flex @desk:w-[248px] @desk:px-3">
            <div className="mb-4 flex h-10 items-center justify-center @desk:justify-start @desk:px-2">
              <span className="@desk:hidden"><Octopus size={34} title="Inkwell" /></span>
              <span className="hidden @desk:inline-flex"><Logo /></span>
            </div>
            <button
              onClick={palette.open}
              className="mb-3 flex h-11 items-center justify-center gap-2.5 rounded-blob text-fg-2 ring-1 ring-line transition-colors hover:text-fg hover:ring-line-strong @desk:justify-start @desk:px-3"
              aria-label="Search or ask Ink"
            >
              <Icon name="search" size={18} />
              <span className="hidden flex-1 text-left text-step-n1 @desk:inline">Search or ask Ink</span>
              <span className="hidden @desk:inline"><Kbd>⌘K</Kbd></span>
            </button>
            {nav.map((it) => (
              <SideItem key={it.id} item={it} active={active === it.id} activeChild={activeChild} onGo={go} indicator={indicator} />
            ))}
            {tools && <div className="mt-auto flex flex-col items-center gap-1 @desk:flex-row">{tools}</div>}
            <div className={cx('flex items-center justify-center gap-3 pt-4 @desk:justify-start @desk:px-2', !tools && 'mt-auto')}>
              <Avatar user={me} size={32} />
              <div className="hidden min-w-0 leading-tight @desk:block">
                <div className="truncate text-step-n1 font-[600]">{me.name}</div>
                <div className="truncate text-step-n2 text-fg-3">Halyard Freight</div>
              </div>
            </div>
          </nav>
        )}

        <div className="flex min-w-0 flex-1 flex-col">
          {layout === 'topnav' && (
            <header className="flex h-16 shrink-0 items-center gap-2 border-b border-line px-3 @tablet:px-5">
              {mobileNav === 'drawer' && <IconButton className="@tablet:hidden" icon="menu" label="Open menu" onClick={() => setDrawer(true)} />}
              <Logo />
              <nav aria-label="Primary" className="ml-6 hidden h-full items-stretch gap-1 @tablet:flex">
                {nav.map((it) => (
                  <button
                    key={it.id}
                    onClick={() => go(it.id)}
                    aria-current={active === it.id ? 'page' : undefined}
                    className={cx('relative flex items-center gap-2 px-3 text-step-n1 font-[560] transition-colors', active === it.id ? 'text-fg' : 'text-fg-3 hover:text-fg')}
                  >
                    {it.label}
                    {it.badge ? <span className="tnum text-fg-3">{it.badge}</span> : null}
                    {active === it.id && <motion.span layoutId="top-ind" transition={spring.squish} className="absolute inset-x-2 bottom-0 h-[3px] rounded-full bg-fg" />}
                  </button>
                ))}
              </nav>
              <div className="ml-auto flex items-center gap-1">
                <IconButton icon="search" label="Search or ask Ink" onClick={palette.open} />
                {tools}
                <Avatar user={me} size={32} />
              </div>
            </header>
          )}

          {layout === 'sidebar' && (mobileBar ?? (
            <header className="flex h-14 shrink-0 items-center gap-1 px-2 @tablet:hidden">
              {mobileNav === 'drawer' ? <IconButton icon="menu" label="Open menu" onClick={() => setDrawer(true)} /> : <span className="w-2" />}
              <Logo size={28} />
              <div className="ml-auto flex items-center">
                <IconButton icon="search" label="Search or ask Ink" onClick={palette.open} />
                {tools}
                <span className="px-1.5"><Avatar user={me} size={30} /></span>
              </div>
            </header>
          ))}

          <main id="main" tabIndex={-1} className="@container relative min-h-0 flex-1 overflow-y-auto overscroll-contain outline-none">
            {children}
          </main>

          {mobileNav === 'tabs' && (
            <nav aria-label="Primary" className="pb-safe shrink-0 border-t border-line bg-bg/90 backdrop-blur-md @tablet:hidden">
              <ul className="flex">
                {nav.map((it) => {
                  const on = active === it.id
                  return (
                    <li key={it.id} className="flex-1">
                      <motion.button
                        whileTap={{ scale: 0.9 }}
                        transition={spring.squish}
                        onClick={() => go(it.id)}
                        aria-current={on ? 'page' : undefined}
                        className={cx('flex h-16 w-full flex-col items-center justify-center gap-1 text-[11.5px] font-[580]', on ? 'text-fg' : 'text-fg-3')}
                      >
                        <span className="relative grid h-8 w-14 place-items-center">
                          {on && <motion.span layoutId="tab-ind" transition={spring.squish} className="absolute inset-0 rounded-blob bg-sunken ring-1 ring-line" />}
                          <Icon name={it.icon} size={21} className={cx('relative', on && 'text-primary')} />
                          {it.badge ? <span className="tnum absolute -right-0.5 -top-1 grid h-4 min-w-4 place-items-center rounded-full bg-inverse px-1 text-[10px] text-on-inverse">{it.badge}</span> : null}
                        </span>
                        {it.label}
                      </motion.button>
                    </li>
                  )
                })}
              </ul>
            </nav>
          )}
        </div>

        <Sheet open={drawer} onClose={() => setDrawer(false)} side="left" title="Menu" width={300}>
          <div className="-mx-2 flex flex-col gap-1">
            {nav.map((it) => (
              <SideItem key={it.id} item={it} active={active === it.id} activeChild={activeChild} onGo={go} forceLabel indicator={indicator} />
            ))}
          </div>
        </Sheet>
      </div>
    </LayoutGroup>
  )
}

function SideItem({ item, active, activeChild, onGo, forceLabel, indicator }: { item: NavItem; active: boolean; activeChild?: string; onGo: (id: string, child?: string) => void; forceLabel?: boolean; indicator: 'blob' | 'ink' | 'bar' }) {
  return (
    <div>
      <motion.button
        whileTap={{ scale: 0.95 }}
        transition={spring.squish}
        onClick={() => onGo(item.id, item.children?.[0]?.id)}
        aria-current={active && !activeChild ? 'page' : undefined}
        aria-expanded={item.children ? active : undefined}
        className={cx(
          'relative flex w-full items-center gap-3 rounded-blob font-[560] transition-colors',
          forceLabel ? 'h-12 flex-row px-3 text-step-0' : 'h-16 flex-col justify-center gap-1 text-[11px] @desk:h-11 @desk:flex-row @desk:justify-start @desk:gap-3 @desk:px-3 @desk:text-step-n1',
          active ? (indicator === 'ink' ? 'text-on-inverse' : 'text-fg') : 'text-fg-3 hover:text-fg',
        )}
      >
        {active && indicator !== 'bar' && (
          <motion.span
            layoutId="side-ind"
            transition={spring.squish}
            className={cx('absolute inset-0 rounded-blob', indicator === 'ink' ? 'bg-inverse' : 'bg-sunken ring-1 ring-line')}
          />
        )}
        {active && indicator === 'bar' && (
          <motion.span layoutId="side-ind" transition={spring.squish} className="absolute left-1/2 top-1.5 size-1.5 -translate-x-1/2 rounded-full bg-fg @desk:left-auto @desk:right-3 @desk:top-1/2 @desk:-translate-y-1/2 @desk:translate-x-0" />
        )}
        <Icon name={item.icon} size={20} className={cx('relative shrink-0', active && indicator !== 'ink' && 'text-primary')} />
        <span className={cx('relative', forceLabel ? '' : 'leading-none @desk:leading-normal')}>{item.label}</span>
        {item.badge ? <span className={cx('tnum relative ml-auto text-step-n1', active && indicator === 'ink' ? 'opacity-70' : 'text-fg-3', forceLabel ? '' : 'hidden @desk:inline')}>{item.badge}</span> : null}
      </motion.button>
      <AnimatePresence initial={false}>
        {active && item.children && (
          <motion.ul
            initial={{ height: 0, opacity: 0 }}
            animate={{ height: 'auto', opacity: 1 }}
            exit={{ height: 0, opacity: 0 }}
            transition={{ duration: 0.24, ease: [0.2, 0, 0, 1] }}
            className={cx('overflow-hidden', forceLabel ? 'block' : 'hidden @desk:block')}
          >
            {item.children.map((c) => (
              <li key={c.id}>
                <button
                  onClick={() => onGo(item.id, c.id)}
                  aria-current={activeChild === c.id ? 'page' : undefined}
                  className={cx(
                    'relative flex h-10 w-full items-center gap-2 rounded-blob pl-11 pr-3 text-step-n1 transition-colors',
                    activeChild === c.id ? 'font-[600] text-fg' : 'text-fg-3 hover:text-fg',
                  )}
                >
                  {activeChild === c.id && <motion.span layoutId="child-ind" transition={spring.squish} className="absolute left-[26px] size-1.5 rounded-full bg-fg" />}
                  <span className="truncate">{c.label}</span>
                  {c.count !== undefined && <span className="tnum ml-auto text-fg-3">{c.count}</span>}
                </button>
              </li>
            ))}
          </motion.ul>
        )}
      </AnimatePresence>
    </div>
  )
}
