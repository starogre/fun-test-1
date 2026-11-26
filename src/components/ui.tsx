import { AnimatePresence, motion, type HTMLMotionProps } from 'framer-motion'
import {
  createContext, useCallback, useContext, useEffect, useId, useLayoutEffect, useRef, useState,
  type KeyboardEvent, type ReactNode,
} from 'react'
import { ease, spring } from '../design/tokens'
import { Icon, type IconName } from './Icon'
import { Octopus } from './Octopus'
import type { AlertStatus, Severity, User } from '../data/mock'
import { useCalm } from '../design/prefs'

export const cx = (...c: (string | false | null | undefined)[]) => c.filter(Boolean).join(' ')

/* ---------------------------------------------------------------- Button */
type BtnVariant = 'primary' | 'secondary' | 'ghost' | 'quiet'
const btnBase =
  'inline-flex select-none items-center justify-center gap-2 whitespace-nowrap font-[560] transition-[background-color,color,box-shadow,border-color] duration-150 disabled:opacity-45'
const btnVariant: Record<BtnVariant, string> = {
  primary: 'bg-primary text-on-primary hover:opacity-90',
  secondary: 'bg-surface text-fg shadow-1 ring-1 ring-line hover:ring-line-strong',
  ghost: 'text-fg hover:bg-sunken',
  quiet: 'text-fg-2 hover:text-fg hover:bg-sunken',
}
const btnSize = { sm: 'h-8 px-3 text-step-n1 rounded-md', md: 'h-11 px-4 text-step-0 rounded-lg', lg: 'h-12 px-5 text-step-0 rounded-lg' }

export function Button({
  variant = 'secondary', size = 'md', icon, children, className, ...rest
}: { variant?: BtnVariant; size?: keyof typeof btnSize; icon?: IconName } & HTMLMotionProps<'button'>) {
  return (
    <motion.button
      whileTap={{ scale: 0.96 }}
      transition={spring.snappy}
      className={cx(btnBase, btnVariant[variant], btnSize[size], className)}
      {...rest}
    >
      {icon && <Icon name={icon} size={size === 'sm' ? 16 : 18} />}
      {children as ReactNode}
    </motion.button>
  )
}

export function IconButton({
  icon, label, size = 'md', className, active, ...rest
}: { icon: IconName; label: string; size?: 'sm' | 'md'; active?: boolean } & HTMLMotionProps<'button'>) {
  return (
    <motion.button
      whileTap={{ scale: 0.88 }}
      transition={spring.squish}
      aria-label={label}
      title={label}
      className={cx(
        'inline-grid shrink-0 place-items-center rounded-blob text-fg-2 transition-colors hover:bg-sunken hover:text-fg',
        size === 'sm' ? 'size-8' : 'size-11',
        active && 'bg-sunken text-fg',
        className,
      )}
      {...rest}
    >
      <Icon name={icon} size={size === 'sm' ? 16 : 20} />
    </motion.button>
  )
}

export const Kbd = ({ children }: { children: ReactNode }) => (
  <kbd className="inline-grid h-5 min-w-5 place-items-center rounded-sm bg-sunken px-1 font-mono text-[11px] text-fg-2 ring-1 ring-line">
    {children}
  </kbd>
)

/* ------------------------------------------------------------- Segmented */
type SegOption<T extends string> = { value: T; label: ReactNode; icon?: IconName }
export function Segmented<T extends string>({
  options, value, onChange, label, size = 'md', className, as = 'tabs',
}: {
  options: SegOption<T>[]; value: T; onChange: (v: T) => void; label: string
  size?: 'sm' | 'md'; className?: string; as?: 'tabs' | 'radio'
}) {
  const id = useId()
  const refs = useRef<(HTMLButtonElement | null)[]>([])
  const box = useRef<HTMLDivElement>(null)
  const [edge, setEdge] = useState({ l: false, r: false })
  const idx = options.findIndex((o) => o.value === value)
  // Fade the edge that has more tabs behind it; keep the active tab in view.
  const measureEdge = useCallback(() => {
    const el = box.current
    if (el) setEdge({ l: el.scrollLeft > 2, r: el.scrollLeft + el.clientWidth < el.scrollWidth - 2 })
  }, [])
  useLayoutEffect(() => {
    measureEdge()
    const el = box.current
    if (!el) return
    const ro = new ResizeObserver(measureEdge)
    ro.observe(el)
    return () => ro.disconnect()
  }, [measureEdge])
  useEffect(() => {
    const b = refs.current[idx], el = box.current
    if (b && el && el.scrollWidth > el.clientWidth) el.scrollTo({ left: b.offsetLeft - el.clientWidth / 2 + b.offsetWidth / 2, behavior: 'smooth' })
  }, [idx])
  const mask = edge.l || edge.r ? `linear-gradient(to right, ${edge.l ? 'transparent, black 28px' : 'black'}, ${edge.r ? 'black calc(100% - 28px), transparent' : 'black'})` : undefined
  const onKey = (e: KeyboardEvent) => {
    const d = e.key === 'ArrowRight' ? 1 : e.key === 'ArrowLeft' ? -1 : 0
    if (!d) return
    e.preventDefault()
    const next = (idx + d + options.length) % options.length
    onChange(options[next].value)
    refs.current[next]?.focus()
  }
  return (
    <div
      role={as === 'tabs' ? 'tablist' : 'radiogroup'}
      aria-label={label}
      onKeyDown={onKey}
      ref={box}
      onScroll={measureEdge}
      style={{ maskImage: mask, WebkitMaskImage: mask }}
      className={cx('no-scrollbar relative inline-flex max-w-full gap-0.5 overflow-x-auto rounded-blob bg-sunken p-1', className)}
    >
      {options.map((o, i) => {
        const on = o.value === value
        return (
          <button
            key={o.value}
            ref={(el) => (refs.current[i] = el)}
            role={as === 'tabs' ? 'tab' : 'radio'}
            aria-selected={as === 'tabs' ? on : undefined}
            aria-checked={as === 'radio' ? on : undefined}
            tabIndex={on ? 0 : -1}
            onClick={() => onChange(o.value)}
            className={cx(
              'relative inline-flex shrink-0 items-center gap-1.5 whitespace-nowrap font-[560] transition-colors',
              size === 'sm' ? 'h-8 px-3 text-step-n1' : 'h-10 px-4 text-step-n1',
              on ? 'text-fg' : 'text-fg-3 hover:text-fg',
            )}
          >
            {on && (
              <motion.span
                layoutId={`seg-${id}`}
                transition={spring.squish}
                className="absolute inset-0 rounded-blob bg-surface shadow-1 ring-1 ring-line"
              />
            )}
            <span className="relative inline-flex items-center gap-1.5">
              {o.icon && <Icon name={o.icon} size={16} />}
              {o.label}
            </span>
          </button>
        )
      })}
    </div>
  )
}

/* ------------------------------------------------------------------ Chip */
export function Chip({
  children, pressed, onClick, onRemove, count,
}: { children: ReactNode; pressed?: boolean; onClick?: () => void; onRemove?: () => void; count?: number }) {
  return (
    <motion.span layout transition={spring.snappy} className="inline-flex">
      <motion.button
        type="button"
        whileTap={{ scale: 0.94 }}
        aria-pressed={onRemove ? undefined : pressed}
        onClick={onRemove ?? onClick}
        aria-label={onRemove ? `Remove filter ${typeof children === 'string' ? children : ''}` : undefined}
        className={cx(
          'inline-flex h-9 items-center gap-1.5 rounded-blob px-3.5 text-step-n1 font-[560] transition-colors',
          pressed || onRemove ? 'bg-inverse text-on-inverse' : 'bg-surface text-fg-2 ring-1 ring-line hover:text-fg hover:ring-line-strong',
        )}
      >
        {children}
        {count !== undefined && <span className="tnum opacity-60">{count}</span>}
        {onRemove && <Icon name="x" size={14} />}
      </motion.button>
    </motion.span>
  )
}

/* ------------------------------------------------------- Avatar & glyphs */
export function Avatar({ user, size = 28, ink }: { user?: User; size?: number; ink?: boolean }) {
  if (ink)
    return (
      <span className="inline-grid shrink-0 place-items-center rounded-full bg-secondary-soft" style={{ width: size, height: size }}>
        <Octopus size={size * 0.86} animate={false} title="Ink" />
      </span>
    )
  if (!user)
    return (
      <span
        className="inline-grid shrink-0 place-items-center rounded-full border border-dashed border-line-strong text-fg-3"
        style={{ width: size, height: size }}
        title="Unassigned"
      >
        <Icon name="user" size={size * 0.5} />
      </span>
    )
  return (
    <span
      title={user.name}
      className="inline-grid shrink-0 place-items-center rounded-full bg-sunken font-[620] text-fg-2 ring-1 ring-line"
      style={{ width: size, height: size, fontSize: size * 0.38 }}
    >
      {user.initials}
    </span>
  )
}

/** Severity in grayscale: weight of fill, not hue. Always paired with a text label. */
export function SeverityGlyph({ severity, size = 12 }: { severity: Severity; size?: number }) {
  const s = size
  return (
    <svg width={s} height={s} viewBox="0 0 12 12" aria-hidden className="shrink-0">
      {severity === 'critical' && <path d="M6 .6 11.4 6 6 11.4.6 6Z" fill="currentColor" />}
      {severity === 'high' && <circle cx="6" cy="6" r="5" fill="currentColor" />}
      {severity === 'medium' && <circle cx="6" cy="6" r="4.2" fill="none" stroke="currentColor" strokeWidth="1.8" />}
      {severity === 'low' && <circle cx="6" cy="6" r="4.2" fill="none" stroke="currentColor" strokeWidth="1.4" strokeDasharray="1.6 1.9" />}
    </svg>
  )
}
const sevLabel: Record<Severity, string> = { critical: 'Critical', high: 'High', medium: 'Medium', low: 'Low' }
export function SeverityTag({ severity, compact }: { severity: Severity; compact?: boolean }) {
  return (
    <span className={cx('inline-flex items-center gap-1.5 text-step-n1', severity === 'critical' || severity === 'high' ? 'font-[620] text-fg' : 'text-fg-2')}>
      <SeverityGlyph severity={severity} />
      {compact ? <span className="sr-only">{sevLabel[severity]}</span> : sevLabel[severity]}
    </span>
  )
}
export function StatusText({ status }: { status: AlertStatus }) {
  const map = { open: 'Open', investigating: 'Investigating', contained: 'Contained', resolved: 'Resolved' }
  return <span className={cx('text-step-n1', status === 'resolved' ? 'text-fg-3 line-through decoration-1' : 'text-fg-2')}>{map[status]}</span>
}

/* ------------------------------------------------------------- Sparkline */
export function Sparkline({ data, width = 96, height = 32, fill = true, label }: { data: number[]; width?: number; height?: number; fill?: boolean; label?: string }) {
  const calm = useCalm()
  const min = Math.min(...data), max = Math.max(...data)
  const pts = data.map((v, i) => [(i / (data.length - 1)) * width, height - 3 - ((v - min) / (max - min || 1)) * (height - 6)])
  const line = pts.map(([x, y], i) => `${i ? 'L' : 'M'}${x.toFixed(1)} ${y.toFixed(1)}`).join('')
  const last = pts[pts.length - 1]
  return (
    <svg width={width} height={height} viewBox={`0 0 ${width} ${height}`} role={label ? 'img' : undefined} aria-label={label} aria-hidden={label ? undefined : true} className="overflow-visible">
      {fill && <path d={`${line}L${width} ${height}L0 ${height}Z`} fill="currentColor" opacity="0.08" />}
      <motion.path
        d={line}
        fill="none"
        stroke="currentColor"
        strokeWidth="1.75"
        strokeLinecap="round"
        strokeLinejoin="round"
        initial={calm ? false : ({ pathLength: 0 } as never)}
        animate={{ pathLength: 1 } as never}
        transition={{ duration: 0.9, ease: ease.ink }}
      />
      <circle cx={last[0]} cy={last[1]} r="2.6" fill="currentColor" />
    </svg>
  )
}

/* -------------------------------------------------------------- Checkbox */
export function Checkbox({ checked, indeterminate, onChange, label }: { checked: boolean; indeterminate?: boolean; onChange: (v: boolean) => void; label: string }) {
  const ref = useRef<HTMLInputElement>(null)
  useEffect(() => {
    if (ref.current) ref.current.indeterminate = Boolean(indeterminate)
  }, [indeterminate])
  return (
    <label className="relative inline-grid size-11 shrink-0 cursor-pointer place-items-center" onClick={(e) => e.stopPropagation()}>
      <input ref={ref} type="checkbox" className="peer absolute inset-0 cursor-pointer opacity-0" checked={checked} onChange={(e) => onChange(e.target.checked)} aria-label={label} />
      <span
        className={cx(
          'grid size-[18px] place-items-center rounded-[6px] ring-[1.5px] transition-colors peer-focus-visible:outline-2 peer-focus-visible:outline-offset-2 peer-focus-visible:outline-[var(--c-focus)]',
          checked || indeterminate ? 'bg-primary text-on-primary ring-primary' : 'bg-surface ring-line-strong',
        )}
      >
        {checked && <Icon name="check" size={13} strokeWidth={3} />}
        {!checked && indeterminate && <Icon name="minus" size={13} strokeWidth={3} />}
      </span>
    </label>
  )
}

/* ------------------------------------------------------------------ Menu */
export type MenuItem = { label: string; onSelect: () => void; checked?: boolean; icon?: IconName; hint?: string }
export function Menu({
  trigger, items, align = 'end', label,
}: { trigger: (p: { onClick: () => void; 'aria-expanded': boolean; 'aria-haspopup': 'menu'; ref: (el: HTMLButtonElement | null) => void }) => ReactNode; items: MenuItem[]; align?: 'start' | 'end'; label: string }) {
  const [open, setOpen] = useState(false)
  const triggerEl = useRef<HTMLButtonElement | null>(null)
  const listRef = useRef<HTMLDivElement>(null)
  const close = useCallback((focus = true) => {
    setOpen(false)
    if (focus) triggerEl.current?.focus()
  }, [])
  useEffect(() => {
    if (!open) return
    const first = listRef.current?.querySelector<HTMLElement>('[role^=menuitem]')
    first?.focus()
    const onDoc = (e: PointerEvent) => {
      if (!listRef.current?.contains(e.target as Node) && !triggerEl.current?.contains(e.target as Node)) close(false)
    }
    document.addEventListener('pointerdown', onDoc)
    return () => document.removeEventListener('pointerdown', onDoc)
  }, [open, close])
  const onKey = (e: KeyboardEvent) => {
    const els = Array.from(listRef.current?.querySelectorAll<HTMLElement>('[role^=menuitem]') ?? [])
    const i = els.indexOf(document.activeElement as HTMLElement)
    if (e.key === 'ArrowDown') { e.preventDefault(); els[(i + 1) % els.length]?.focus() }
    if (e.key === 'ArrowUp') { e.preventDefault(); els[(i - 1 + els.length) % els.length]?.focus() }
    if (e.key === 'Escape' || e.key === 'Tab') { e.preventDefault(); close() }
  }
  return (
    <div className="relative inline-flex">
      {trigger({ onClick: () => setOpen((o) => !o), 'aria-expanded': open, 'aria-haspopup': 'menu', ref: (el) => (triggerEl.current = el) })}
      <AnimatePresence>
        {open && (
          <motion.div
            ref={listRef}
            role="menu"
            aria-label={label}
            onKeyDown={onKey}
            initial={{ opacity: 0, scale: 0.92, y: -4 }}
            animate={{ opacity: 1, scale: 1, y: 0 }}
            exit={{ opacity: 0, scale: 0.96, transition: { duration: 0.1 } }}
            transition={spring.snappy}
            style={{ originX: align === 'end' ? 1 : 0, originY: 0 }}
            className={cx('absolute top-full z-40 mt-2 min-w-52 rounded-lg bg-raised p-1.5 shadow-3 ring-1 ring-line', align === 'end' ? 'right-0' : 'left-0')}
          >
            {items.map((it) => (
              <button
                key={it.label}
                role={it.checked === undefined ? 'menuitem' : 'menuitemcheckbox'}
                aria-checked={it.checked}
                tabIndex={-1}
                onClick={() => {
                  it.onSelect()
                  if (it.checked === undefined) close()
                }}
                className="flex h-10 w-full items-center gap-2.5 rounded-md px-2.5 text-left text-step-n1 text-fg outline-none hover:bg-sunken focus:bg-sunken"
              >
                {it.checked !== undefined && (
                  <span className={cx('grid size-4 place-items-center rounded-[5px] ring-[1.5px]', it.checked ? 'bg-primary text-on-primary ring-primary' : 'ring-line-strong')}>
                    {it.checked && <Icon name="check" size={11} strokeWidth={3} />}
                  </span>
                )}
                {it.icon && <Icon name={it.icon} size={16} className="text-fg-2" />}
                <span className="flex-1 truncate">{it.label}</span>
                {it.hint && <span className="text-fg-3">{it.hint}</span>}
              </button>
            ))}
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  )
}

/* ----------------------------------------------------------------- Sheet */
function useFocusTrap(active: boolean, onClose: () => void) {
  const ref = useRef<HTMLDivElement>(null)
  useEffect(() => {
    if (!active) return
    const prev = document.activeElement as HTMLElement | null
    const t = setTimeout(() => {
      const el = ref.current?.querySelector<HTMLElement>('[data-autofocus], button, [href], input, [tabindex]:not([tabindex="-1"])')
      el?.focus()
    }, 30)
    const onKey = (e: globalThis.KeyboardEvent) => {
      if (e.key === 'Escape') { e.stopPropagation(); onClose() }
      if (e.key !== 'Tab' || !ref.current) return
      const f = Array.from(ref.current.querySelectorAll<HTMLElement>('button, [href], input, select, [tabindex]:not([tabindex="-1"])')).filter((x) => !x.hasAttribute('disabled'))
      if (!f.length) return
      const first = f[0], last = f[f.length - 1]
      if (e.shiftKey && document.activeElement === first) { e.preventDefault(); last.focus() }
      else if (!e.shiftKey && document.activeElement === last) { e.preventDefault(); first.focus() }
    }
    document.addEventListener('keydown', onKey)
    return () => {
      clearTimeout(t)
      document.removeEventListener('keydown', onKey)
      prev?.focus?.()
    }
  }, [active, onClose])
  return ref
}

/**
 * Sheet renders inside the nearest positioned ancestor (so it works inside a
 * preview frame as well as full-screen). Bottom sheets can be dragged down to close.
 */
export function Sheet({
  open, onClose, side = 'bottom', title, children, width = 320,
}: { open: boolean; onClose: () => void; side?: 'bottom' | 'left' | 'right'; title: string; children: ReactNode; width?: number }) {
  const ref = useFocusTrap(open, onClose)
  const off = side === 'bottom' ? { y: '100%' } : side === 'left' ? { x: '-100%' } : { x: '100%' }
  return (
    <AnimatePresence>
      {open && (
        <div className="absolute inset-0 z-50 overflow-hidden">
          <motion.div
            className="absolute inset-0 bg-scrim"
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            transition={{ duration: 0.2 }}
            onClick={onClose}
          />
          <motion.div
            ref={ref}
            role="dialog"
            aria-modal="true"
            aria-label={title}
            initial={off}
            animate={{ x: 0, y: 0 }}
            exit={off}
            transition={spring.snappy}
            drag={side === 'bottom' ? 'y' : 'x'}
            dragConstraints={{ top: 0, bottom: 0, left: 0, right: 0 }}
            dragElastic={side === 'bottom' ? { top: 0.05, bottom: 0.9 } : side === 'left' ? { left: 0.9, right: 0.05 } : { left: 0.05, right: 0.9 }}
            dragListener
            onDragEnd={(_, i) => {
              if (side === 'bottom' && (i.offset.y > 90 || i.velocity.y > 500)) onClose()
              if (side === 'left' && (i.offset.x < -80 || i.velocity.x < -500)) onClose()
              if (side === 'right' && (i.offset.x > 80 || i.velocity.x > 500)) onClose()
            }}
            className={cx(
              'absolute flex flex-col bg-raised shadow-3',
              side === 'bottom' && 'inset-x-0 bottom-0 max-h-[86%] rounded-t-xl pb-safe',
              side === 'left' && 'inset-y-0 left-0 rounded-r-xl',
              side === 'right' && 'inset-y-0 right-0 rounded-l-xl',
            )}
            style={side !== 'bottom' ? { width: `min(${width}px, 86%)` } : undefined}
          >
            {side === 'bottom' && <div className="mx-auto mt-2.5 h-1.5 w-10 shrink-0 rounded-full bg-line-strong" aria-hidden />}
            <div className="flex shrink-0 items-center justify-between gap-2 px-5 pb-2 pt-3">
              <h2 className="text-step-1">{title}</h2>
              <IconButton icon="x" label="Close" onClick={onClose} />
            </div>
            <div className="min-h-0 flex-1 overflow-y-auto overscroll-contain px-5 pb-5" onPointerDown={(e) => e.stopPropagation()}>
              {children}
            </div>
          </motion.div>
        </div>
      )}
    </AnimatePresence>
  )
}

/* ----------------------------------------------------------------- Toast */
type Toast = { id: number; text: string; action?: { label: string; run: () => void } }
const ToastCtx = createContext<(t: Omit<Toast, 'id'>) => void>(() => {})
export const useToast = () => useContext(ToastCtx)
export function ToastProvider({ children }: { children: ReactNode }) {
  const [toasts, setToasts] = useState<Toast[]>([])
  const push = useCallback((t: Omit<Toast, 'id'>) => {
    const id = Date.now() + Math.random()
    setToasts((s) => [...s.slice(-2), { ...t, id }])
    setTimeout(() => setToasts((s) => s.filter((x) => x.id !== id)), 4200)
  }, [])
  return (
    <ToastCtx.Provider value={push}>
      {children}
      <div aria-live="polite" className="pointer-events-none fixed inset-x-0 bottom-[calc(88px+env(safe-area-inset-bottom))] z-[70] flex flex-col items-center gap-2 px-4 sm:bottom-6">
        <AnimatePresence initial={false}>
          {toasts.map((t) => (
            <motion.div
              key={t.id}
              layout
              initial={{ opacity: 0, y: 24, scale: 0.9 }}
              animate={{ opacity: 1, y: 0, scale: 1 }}
              exit={{ opacity: 0, scale: 0.9, transition: { duration: 0.15 } }}
              transition={spring.squish}
              className="pointer-events-auto flex min-h-12 items-center gap-3 rounded-blob bg-inverse py-2 pl-5 pr-2 text-step-n1 text-on-inverse shadow-3"
            >
              <span>{t.text}</span>
              {t.action && (
                <button
                  className="h-9 rounded-blob px-3 font-[620] underline-offset-4 hover:underline"
                  onClick={() => {
                    t.action!.run()
                    setToasts((s) => s.filter((x) => x.id !== t.id))
                  }}
                >
                  {t.action.label}
                </button>
              )}
            </motion.div>
          ))}
        </AnimatePresence>
      </div>
    </ToastCtx.Provider>
  )
}

/* ---------------------------------------------------------- measurement */
export function useWidth<T extends HTMLElement>() {
  const ref = useRef<T>(null)
  const [w, setW] = useState(0)
  useLayoutEffect(() => {
    if (!ref.current) return
    const ro = new ResizeObserver(([e]) => setW(e.contentRect.width))
    ro.observe(ref.current)
    setW(ref.current.getBoundingClientRect().width)
    return () => ro.disconnect()
  }, [])
  return [ref, w] as const
}

export function SearchField({ value, onChange, placeholder, autoFocus, className, inputRef }: { value: string; onChange: (v: string) => void; placeholder: string; autoFocus?: boolean; className?: string; inputRef?: React.Ref<HTMLInputElement> }) {
  return (
    <label className={cx('relative flex h-11 items-center rounded-blob bg-surface ring-1 ring-line transition-shadow focus-within:ring-2 focus-within:ring-fg', className)}>
      <Icon name="search" size={18} className="ml-3.5 shrink-0 text-fg-3" />
      <input
        ref={inputRef}
        type="search"
        value={value}
        autoFocus={autoFocus}
        onChange={(e) => onChange(e.target.value)}
        placeholder={placeholder}
        aria-label={placeholder}
        className="h-full min-w-0 flex-1 bg-transparent px-2.5 text-step-0 outline-none placeholder:text-fg-3 [&::-webkit-search-cancel-button]:hidden"
      />
      {value && (
        <button type="button" onClick={() => onChange('')} aria-label="Clear search" className="mr-1 grid size-9 place-items-center rounded-full text-fg-3 hover:text-fg">
          <Icon name="x" size={16} />
        </button>
      )}
    </label>
  )
}

/** Highlights the matched substring for search-as-you-type. */
export function Highlight({ text, q }: { text: string; q: string }) {
  if (!q) return <>{text}</>
  const i = text.toLowerCase().indexOf(q.toLowerCase())
  if (i < 0) return <>{text}</>
  return (
    <>
      {text.slice(0, i)}
      <mark className="rounded-[3px] bg-inverse px-0.5 text-on-inverse">{text.slice(i, i + q.length)}</mark>
      {text.slice(i + q.length)}
    </>
  )
}
