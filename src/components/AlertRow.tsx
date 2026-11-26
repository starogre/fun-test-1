import { motion } from 'framer-motion'
import { projectById, userById, type Alert } from '../data/mock'
import { Avatar, Highlight, SeverityGlyph, SeverityTag, StatusText, cx } from './ui'

/**
 * One alert, three shapes — chosen by the width of the slot it sits in
 * (container queries), not the viewport.
 *   < 28rem  glyph + title + one meta line
 *   ≥ 28rem  adds project and assignee
 *   ≥ 48rem  full row with columns
 */
export function AlertRow({ a, q = '', selected, onOpen, layoutPrefix }: { a: Alert; q?: string; selected?: boolean; onOpen?: (e: React.MouseEvent) => void; layoutPrefix?: string }) {
  const p = projectById(a.project)
  const u = userById(a.assignee)
  return (
    <div className="@container">
      <motion.button
        layoutId={layoutPrefix ? `${layoutPrefix}-${a.id}` : undefined}
        onClick={onOpen}
        aria-current={selected ? 'true' : undefined}
        className={cx(
          'grid w-full grid-cols-[auto_1fr_auto] items-start gap-x-3 rounded-lg px-3 py-3 text-left transition-colors @3xl:grid-cols-[7rem_1fr_9rem_7rem_2.5rem_3.5rem] @3xl:items-center @3xl:py-2.5',
          selected ? 'bg-sunken ring-1 ring-line-strong' : 'hover:bg-sunken',
          a.status === 'resolved' && 'opacity-60',
        )}
      >
        <span className="pt-1 @3xl:hidden"><SeverityGlyph severity={a.severity} /></span>
        <span className="hidden @3xl:inline-flex"><SeverityTag severity={a.severity} /></span>
        <span className="min-w-0">
          <span className="line-clamp-2 font-[580] leading-snug @3xl:line-clamp-1"><Highlight text={a.title} q={q} /></span>
          <span className="mt-0.5 flex gap-2 text-step-n1 text-fg-3 @3xl:hidden">
            <span className="font-mono text-[0.92em]">{a.id}</span>
            <span className="hidden @md:inline">· {p?.name}</span>
            <span className="@md:hidden">· {a.age}</span>
          </span>
        </span>
        <span className="hidden truncate text-step-n1 text-fg-2 @3xl:block">{p?.name}</span>
        <span className="hidden @3xl:block"><StatusText status={a.status} /></span>
        <span className="hidden @md:flex @md:items-center @md:gap-3 @3xl:contents">
          <span className="text-step-n1 text-fg-3 @3xl:hidden">{a.age}</span>
          <Avatar user={u} size={28} />
        </span>
        <span className="tnum hidden text-right text-step-n1 text-fg-3 @3xl:block">{a.age}</span>
      </motion.button>
    </div>
  )
}
