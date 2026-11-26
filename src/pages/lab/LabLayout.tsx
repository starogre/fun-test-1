import { AnimatePresence, motion } from 'framer-motion'
import { useState, type ReactNode } from 'react'
import { Link, Outlet } from 'react-router-dom'
import { Icon } from '../../components/Icon'
import { Logo } from '../../components/Octopus'
import { usePalette } from '../../components/Palette'
import { IconButton, Menu, Segmented, cx } from '../../components/ui'
import { usePrefs } from '../../design/prefs'
import { directions, duration, ease, type Direction } from '../../design/tokens'

export function PrefsControls() {
  const { resolvedTheme, setTheme, direction, setDirection, motion: m, setMotion } = usePrefs()
  return (
    <div className="flex items-center gap-1">
      <Menu
        label="Style"
        trigger={(p) => (
          <button {...p} className="flex h-11 items-center gap-1.5 rounded-blob px-3 text-step-n1 font-[560] text-fg-2 hover:bg-sunken hover:text-fg">
            {directions[direction].label}
            <Icon name="chevronDown" size={14} />
          </button>
        )}
        items={[
          ...(Object.keys(directions) as Direction[]).map((d) => ({ label: directions[d].label, checked: direction === d, onSelect: () => setDirection(d) })),
          { label: 'Reduce motion', checked: m === 'reduce', onSelect: () => setMotion(m === 'reduce' ? 'system' : 'reduce') },
        ]}
      />
      <IconButton
        icon={resolvedTheme === 'dark' ? 'sun' : 'moon'}
        label={resolvedTheme === 'dark' ? 'Light theme' : 'Dark theme'}
        onClick={() => setTheme(resolvedTheme === 'dark' ? 'light' : 'dark')}
      />
    </div>
  )
}

export function LabLayout() {
  const palette = usePalette()
  return (
    <div className="min-h-dvh">
      <header className="sticky top-0 z-30 border-b border-line bg-bg/85 backdrop-blur-md">
        <div className="mx-auto flex h-16 max-w-[1440px] items-center gap-2 px-4 sm:px-6">
          <Link to="/lab" className="rounded-md" aria-label="Design lab home">
            <Logo />
          </Link>
          <span className="text-step-n1 text-fg-3">lab</span>
          <div className="ml-auto flex items-center gap-1">
            <IconButton icon="search" label="Search or ask Ink (⌘K)" onClick={palette.open} />
            <PrefsControls />
            <Link to="/reel" className="ml-1 hidden h-10 items-center rounded-blob px-3 text-step-n1 font-[560] text-fg-2 hover:bg-sunken hover:text-fg sm:flex">
              Reel
            </Link>
            <Link to="/" className="ml-1 hidden h-10 items-center rounded-blob bg-inverse px-4 text-step-n1 font-[560] text-on-inverse sm:flex">
              Prototype
            </Link>
          </div>
        </div>
      </header>
      <Outlet />
    </div>
  )
}

export type Variant = { id: string; label: string; render: () => ReactNode }

/** One lab topic: a title, a short line, and switchable variations. */
export function LabPage({ title, lede, variants, aside }: { title: string; lede?: string; variants: Variant[]; aside?: ReactNode }) {
  const [v, setV] = useState(variants[0].id)
  const cur = variants.find((x) => x.id === v)!
  return (
    <div className="mx-auto max-w-[1440px] px-4 pb-24 pt-6 sm:px-6 sm:pt-10">
      <Link to="/lab" className="-ml-2 mb-4 inline-flex h-9 items-center gap-1 rounded-md px-2 text-step-n1 text-fg-3 hover:text-fg">
        <Icon name="chevronLeft" size={16} /> All topics
      </Link>
      <div className="flex flex-wrap items-end justify-between gap-x-8 gap-y-4">
        <div className="min-w-0">
          <h1 className="text-step-4">{title}</h1>
          {lede && <p className="measure mt-2 text-step-0 text-fg-2">{lede}</p>}
        </div>
        {aside}
      </div>
      <div className="sticky top-16 z-20 -mx-4 mt-6 bg-bg/85 px-4 py-3 backdrop-blur-md sm:-mx-6 sm:px-6">
        <Segmented label={`${title} variations`} options={variants.map((x) => ({ value: x.id, label: x.label }))} value={v} onChange={setV} />
      </div>
      <AnimatePresence mode="wait" initial={false}>
        <motion.section
          key={v}
          role="tabpanel"
          aria-label={cur.label}
          initial={{ opacity: 0, y: 8 }}
          animate={{ opacity: 1, y: 0, transition: { duration: duration.base, ease: ease.enter } }}
          exit={{ opacity: 0, transition: { duration: duration.quick } }}
          className="mt-4"
        >
          {cur.render()}
        </motion.section>
      </AnimatePresence>
    </div>
  )
}

/** Short, scannable note: when to use / trade-off. Collapsed by default. */
export function Note({ use, cost }: { use: string; cost: string }) {
  const [open, setOpen] = useState(false)
  return (
    <div className="mt-4">
      <button onClick={() => setOpen((o) => !o)} aria-expanded={open} className="inline-flex h-9 items-center gap-1.5 rounded-md text-step-n1 text-fg-3 hover:text-fg">
        <Icon name={open ? 'minus' : 'plus'} size={14} /> Trade-offs
      </button>
      <AnimatePresence initial={false}>
        {open && (
          <motion.dl
            initial={{ height: 0, opacity: 0 }}
            animate={{ height: 'auto', opacity: 1 }}
            exit={{ height: 0, opacity: 0 }}
            className={cx('grid max-w-3xl gap-x-6 gap-y-1 overflow-hidden text-step-n1 sm:grid-cols-2')}
          >
            <div className="pt-2"><dt className="font-[620]">Use when</dt><dd className="text-fg-2">{use}</dd></div>
            <div className="pt-2"><dt className="font-[620]">Costs</dt><dd className="text-fg-2">{cost}</dd></div>
          </motion.dl>
        )}
      </AnimatePresence>
    </div>
  )
}
