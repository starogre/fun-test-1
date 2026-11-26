import { useState, type ReactNode } from 'react'
import { Segmented, cx, useWidth } from './ui'
import type { Direction } from '../design/tokens'

export type FrameWidth = 'fit' | 360 | 768 | 1024 | 1440

/**
 * A preview "device". Content is a real CSS container at the chosen width,
 * scaled to fit — so container queries and cqi-based type behave exactly as
 * they would on that screen. "Fit" renders 1:1 (real size on your phone).
 */
export function Frame({
  children, height = 640, initial = 'fit', widths = ['fit', 360, 768, 1024, 1440], label = 'Preview width',
  direction, theme, className, controls = true,
}: {
  children: ReactNode; height?: number; initial?: FrameWidth; widths?: FrameWidth[]; label?: string
  direction?: Direction; theme?: 'light' | 'dark'; className?: string; controls?: boolean
}) {
  const [w, setW] = useState<FrameWidth>(initial)
  const [ref, avail] = useWidth<HTMLDivElement>()
  const width = w === 'fit' ? avail : w
  const scale = width ? Math.min(1, avail / width) : 1
  return (
    <div className={cx('min-w-0', className)}>
      {controls && (
        <div className="mb-3 flex items-center justify-between gap-3">
          <Segmented
            size="sm"
            label={label}
            as="radio"
            value={String(w)}
            onChange={(v) => setW(v === 'fit' ? 'fit' : (Number(v) as FrameWidth))}
            options={widths.map((x) => ({ value: String(x), label: x === 'fit' ? 'Fit' : x }))}
          />
          <span className="tnum hidden text-step-n1 text-fg-3 sm:inline">{Math.round(width)}px{scale < 1 ? ` · ${Math.round(scale * 100)}%` : ''}</span>
        </div>
      )}
      <div ref={ref} className="relative w-full overflow-hidden rounded-xl ring-1 ring-line" style={{ height: height * scale }}>
        {avail > 0 && (
          <div
            data-direction={direction}
            data-theme={theme}
            className="@container absolute left-0 top-0 overflow-hidden bg-bg text-fg"
            style={{ width, height, transform: scale < 1 ? `scale(${scale})` : undefined, transformOrigin: '0 0' }}
          >
            {children}
          </div>
        )}
      </div>
    </div>
  )
}
