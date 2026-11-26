import { motion } from 'framer-motion'
import { Link } from 'react-router-dom'
import { Icon, type IconName } from '../../components/Icon'
import { Octopus } from '../../components/Octopus'
import { spring } from '../../design/tokens'

export const topics: { to: string; title: string; line: string; icon: IconName }[] = [
  { to: 'typography', title: 'Typography', line: 'Fluid scale, pairings, density', icon: 'type' },
  { to: 'layout', title: 'Layout', line: 'Shells that fold to fit', icon: 'layout' },
  { to: 'motion', title: 'Motion', line: 'Tokens, states, transitions', icon: 'motion' },
  { to: 'navigation', title: 'Navigation', line: 'Sidebar, tabs, drawer, ⌘K', icon: 'compass' },
  { to: 'breadcrumbs', title: 'Page navigation', line: 'Crumbs, back, sticky headers', icon: 'crumbs' },
  { to: 'tables', title: 'Lists & tables', line: 'Filter, sort, select, reflow', icon: 'table' },
  { to: 'dashboard', title: 'Dashboard', line: 'Widgets on a living grid', icon: 'grid' },
]

export function LabIndex() {
  return (
    <div className="mx-auto max-w-[1440px] px-4 pb-24 sm:px-6">
      <div className="flex items-center gap-4 pb-8 pt-10 sm:gap-6 sm:pt-16">
        <Octopus size={84} />
        <h1 className="text-step-5">Design lab</h1>
      </div>
      <ul className="border-t border-line">
        {topics.map((t, i) => (
          <motion.li
            key={t.to}
            initial={{ opacity: 0, y: 12 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ ...spring.gentle, delay: i * 0.035 }}
            className="border-b border-line"
          >
            <Link to={t.to} className="group flex min-h-20 items-center gap-4 py-4 sm:gap-6">
              <span className="grid size-12 shrink-0 place-items-center rounded-blob bg-sunken text-fg-2 transition-[border-radius,background-color] duration-300 group-hover:rounded-[58%_42%_47%_53%/45%_55%_45%_55%] group-hover:bg-inverse group-hover:text-on-inverse">
                <Icon name={t.icon} size={22} />
              </span>
              <span className="min-w-0 flex-1">
                <span className="block text-step-2 font-[640] leading-tight">{t.title}</span>
                <span className="block text-step-n1 text-fg-3">{t.line}</span>
              </span>
              <Icon name="chevronRight" size={20} className="shrink-0 text-fg-3 transition-transform group-hover:translate-x-1 group-hover:text-fg" />
            </Link>
          </motion.li>
        ))}
      </ul>
    </div>
  )
}
