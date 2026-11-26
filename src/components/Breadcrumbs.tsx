import { useLayoutEffect, useRef, useState } from 'react'
import { Icon } from './Icon'
import { Menu, cx } from './ui'

export type Crumb = { label: string; onSelect?: () => void }

/**
 * Breadcrumbs that keep the first and as many trailing levels as fit,
 * folding the middle into a "…" menu. Measures real widths, so it adapts to
 * any slot and any font.
 */
export function Breadcrumbs({ items, className }: { items: Crumb[]; className?: string }) {
  const wrap = useRef<HTMLDivElement>(null)
  const measure = useRef<HTMLOListElement>(null)
  const [tail, setTail] = useState(items.length - 1)

  useLayoutEffect(() => {
    const el = wrap.current
    if (!el) return
    const fit = () => {
      const widths = Array.from(measure.current?.children ?? []).map((c) => (c as HTMLElement).offsetWidth)
      const avail = el.clientWidth
      const total = widths.reduce((a, b) => a + b, 0)
      if (total <= avail) return setTail(items.length - 1)
      const ell = 44 + 20
      let k = 1
      let used = widths[0] + ell + widths[items.length - 1]
      while (k < items.length - 2 && used + widths[items.length - 1 - k] <= avail) {
        used += widths[items.length - 1 - k]
        k++
      }
      setTail(k)
    }
    fit()
    const ro = new ResizeObserver(fit)
    ro.observe(el)
    return () => ro.disconnect()
  }, [items])

  const collapsed = tail < items.length - 1
  const hidden = collapsed ? items.slice(1, items.length - tail) : []
  const shown = collapsed ? [items[0], null, ...items.slice(items.length - tail)] : items

  const Sep = () => <Icon name="chevronRight" size={14} className="mx-0.5 shrink-0 text-fg-3" />
  return (
    <nav aria-label="Breadcrumb" ref={wrap} className={cx('relative min-w-0', className)}>
      <ol ref={measure} aria-hidden className="pointer-events-none invisible absolute flex whitespace-nowrap text-step-n1">
        {items.map((c, i) => (
          <li key={i} className="flex items-center px-2"><span>{c.label}</span>{i < items.length - 1 && <Sep />}</li>
        ))}
      </ol>
      <ol className="flex min-w-0 items-center text-step-n1">
        {shown.map((c, i) => {
          const last = i === shown.length - 1
          return (
            <li key={c ? c.label : 'more'} className={cx('flex min-w-0 items-center', last && 'shrink')}>
              {c === null ? (
                <Menu
                  label="Hidden levels"
                  align="start"
                  trigger={(p) => (
                    <button {...p} aria-label={`Show ${hidden.length} more levels`} className="grid h-9 w-11 place-items-center rounded-md text-fg-2 hover:bg-sunken hover:text-fg">
                      <Icon name="more" size={18} strokeWidth={2.5} />
                    </button>
                  )}
                  items={hidden.map((h) => ({ label: h.label, onSelect: () => h.onSelect?.() }))}
                />
              ) : last ? (
                <span aria-current="page" className="truncate px-2 font-[600] text-fg">{c.label}</span>
              ) : (
                <button onClick={c.onSelect} className="truncate rounded-md px-2 py-1.5 text-fg-2 hover:bg-sunken hover:text-fg">{c.label}</button>
              )}
              {!last && <Sep />}
            </li>
          )
        })}
      </ol>
    </nav>
  )
}
