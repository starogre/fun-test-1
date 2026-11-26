import { AnimatePresence, motion } from 'framer-motion'
import { useMemo, useState } from 'react'
import { alerts as seed, projects, severityOrder, statusLabel, users, userById, projectById, type Alert, type AlertStatus, type Severity } from '../data/mock'
import { spring } from '../design/tokens'
import { Icon } from './Icon'
import {
  Avatar, Button, Checkbox, Chip, Highlight, IconButton, Menu, SearchField, SeverityGlyph, SeverityTag, Sheet, StatusText, cx, useToast, useWidth,
} from './ui'

type Filters = { severity: Severity[]; status: AlertStatus[]; project: string[]; assignee: string[] }
type SortKey = 'severity' | 'title' | 'project' | 'status' | 'assignee' | 'age'
type Col = Exclude<SortKey, 'title'> | 'source'
type View = { id: string; name: string; filters: Filters; q?: string }

const empty: Filters = { severity: [], status: [], project: [], assignee: [] }
const builtInViews: View[] = [
  { id: 'open', name: 'Open', filters: { ...empty, status: ['open', 'investigating'] } },
  { id: 'crit', name: 'Critical', filters: { ...empty, severity: ['critical'] } },
  { id: 'mine', name: 'Mine', filters: { ...empty, assignee: ['u1'] } },
  { id: 'all', name: 'Everything', filters: empty },
]
const colLabel: Record<Col, string> = { severity: 'Severity', project: 'Project', source: 'Source', status: 'Status', assignee: 'Owner', age: 'Age' }
const sevs: Severity[] = ['critical', 'high', 'medium', 'low']
const statuses: AlertStatus[] = ['open', 'investigating', 'contained', 'resolved']
const same = (a: Filters, b: Filters) => (Object.keys(a) as (keyof Filters)[]).every((k) => [...a[k]].sort().join() === [...b[k]].sort().join())

export type Reflow = 'cards' | 'stacked'

export function AlertsTable({ reflow = 'cards', onOpen, title = 'Alerts' }: { reflow?: Reflow; onOpen?: (a: Alert) => void; title?: string }) {
  const toast = useToast()
  const [rows, setRows] = useState<Alert[]>(seed)
  const [views, setViews] = useState<View[]>(builtInViews)
  const [viewId, setViewId] = useState('open')
  const [filters, setFilters] = useState<Filters>(builtInViews[0].filters)
  const [q, setQ] = useState('')
  const [sort, setSort] = useState<{ key: SortKey; dir: 1 | -1 }>({ key: 'severity', dir: 1 })
  const [cols, setCols] = useState<Record<Col, boolean>>({ severity: true, project: true, source: false, status: true, assignee: true, age: true })
  const [sel, setSel] = useState<Set<string>>(new Set())
  const [panel, setPanel] = useState(true)
  const [sheet, setSheet] = useState(false)
  const [root, w] = useWidth<HTMLDivElement>()

  const view = views.find((v) => v.id === viewId)
  const dirty = !view || !same(view.filters, filters)

  const filtered = useMemo(() => {
    const s = q.trim().toLowerCase()
    const out = rows.filter((a) =>
      (!filters.severity.length || filters.severity.includes(a.severity)) &&
      (!filters.status.length || filters.status.includes(a.status)) &&
      (!filters.project.length || filters.project.includes(a.project)) &&
      (!filters.assignee.length || filters.assignee.includes(a.assignee ?? 'none')) &&
      (!s || (a.title + ' ' + a.id + ' ' + projectById(a.project)?.name + ' ' + a.source).toLowerCase().includes(s)),
    )
    const val = (a: Alert): string | number => {
      switch (sort.key) {
        case 'severity': return severityOrder[a.severity]
        case 'title': return a.title.toLowerCase()
        case 'project': return projectById(a.project)?.name ?? ''
        case 'status': return statuses.indexOf(a.status)
        case 'assignee': return userById(a.assignee)?.name ?? '~'
        case 'age': return a.ageMin
      }
    }
    return out.sort((a, b) => (val(a) < val(b) ? -1 : val(a) > val(b) ? 1 : a.ageMin - b.ageMin) * sort.dir)
  }, [rows, filters, q, sort])

  const count = (k: keyof Filters, v: string) => rows.filter((a) => (k === 'assignee' ? (a.assignee ?? 'none') : a[k]) === v).length
  const toggle = (k: keyof Filters, v: string) => {
    setFilters((f) => ({ ...f, [k]: f[k].includes(v as never) ? f[k].filter((x) => x !== v) : [...f[k], v] }))
    setSel(new Set())
  }
  const pickView = (id: string) => {
    const v = views.find((x) => x.id === id)!
    setViewId(id)
    setFilters(v.filters)
    setQ(v.q ?? '')
    setSel(new Set())
  }
  const saveView = () => {
    const parts = [
      ...filters.severity.map((s) => s[0].toUpperCase() + s.slice(1)),
      ...filters.project.map((p) => projectById(p)?.name),
      ...filters.assignee.map((u) => (u === 'none' ? 'Unowned' : userById(u)?.name.split(' ')[0])),
      ...filters.status.map((s) => statusLabel[s]),
    ].filter(Boolean)
    const name = parts.slice(0, 2).join(' · ') || 'My view'
    const v: View = { id: `v${Date.now()}`, name, filters, q }
    setViews((s) => [...s, v])
    setViewId(v.id)
    toast({ text: `Saved “${name}”` })
  }
  const setSortKey = (key: SortKey) => setSort((s) => ({ key, dir: s.key === key ? ((-s.dir) as 1 | -1) : 1 }))

  const allSel = filtered.length > 0 && filtered.every((a) => sel.has(a.id))
  const someSel = filtered.some((a) => sel.has(a.id))
  const toggleRow = (id: string) => setSel((s) => { const n = new Set(s); n.has(id) ? n.delete(id) : n.add(id); return n })
  const bulk = (label: string, patch: Partial<Alert>) => {
    const ids = new Set(sel)
    const before = rows
    setRows((r) => r.map((a) => (ids.has(a.id) ? { ...a, ...patch } : a)))
    setSel(new Set())
    toast({ text: `${label} ${ids.size} alert${ids.size > 1 ? 's' : ''}`, action: { label: 'Undo', run: () => setRows(before) } })
  }

  const activeChips = [
    ...filters.status.map((v) => ({ k: 'status' as const, v, label: statusLabel[v] })),
    ...filters.project.map((v) => ({ k: 'project' as const, v, label: projectById(v)?.name ?? v })),
    ...filters.assignee.map((v) => ({ k: 'assignee' as const, v, label: v === 'none' ? 'Unowned' : userById(v)?.name ?? v })),
  ]

  const facets = () => (
    <div className="grid gap-6">
      <FacetGroup title="Status" items={statuses.map((s) => ({ v: s, label: statusLabel[s], n: count('status', s), on: filters.status.includes(s) }))} onToggle={(v) => toggle('status', v)} />
      <FacetGroup title="Project" items={projects.map((p) => ({ v: p.id, label: p.name, n: count('project', p.id), on: filters.project.includes(p.id) }))} onToggle={(v) => toggle('project', v)} />
      <FacetGroup title="Owner" items={[...users.slice(0, 5).map((u) => ({ v: u.id, label: u.name, n: count('assignee', u.id), on: filters.assignee.includes(u.id) })), { v: 'none', label: 'Unowned', n: count('assignee', 'none'), on: filters.assignee.includes('none') }]} onToggle={(v) => toggle('assignee', v)} />
    </div>
  )

  const sortTh = (k: SortKey, label: string, className?: string) => (
    <th scope="col" aria-sort={sort.key === k ? (sort.dir === 1 ? 'ascending' : 'descending') : 'none'} className={cx('h-11 px-2 font-[560]', className)}>
      <button onClick={() => setSortKey(k)} className={cx('-mx-1 inline-flex h-9 items-center gap-1 rounded-md px-1 hover:text-fg', sort.key === k ? 'text-fg' : 'text-fg-3')}>
        {label}
        <Icon name={sort.key === k && sort.dir === -1 ? 'arrowUp' : 'arrowDown'} size={13} className={sort.key === k ? 'opacity-100' : 'opacity-0'} />
      </button>
    </th>
  )

  return (
    <div ref={root} className="@container relative flex h-full flex-col">
      {/* header */}
      <div className="flex flex-wrap items-center gap-2 px-4 pb-3 pt-5 @tablet:px-6">
        <h1 className="mr-auto text-step-3">{title}</h1>
        <SearchField value={q} onChange={(v) => { setQ(v); setSel(new Set()) }} placeholder="Search alerts" className="order-last w-full @tablet:order-none @tablet:w-64" />
        <Button
          size="md"
          icon="filter"
          onClick={() => (w >= 1024 ? setPanel((p) => !p) : setSheet(true))}
          aria-expanded={w >= 1024 ? panel : sheet}
          aria-label="Filters"
          className="px-3"
        >
          <span className="tnum">{activeChips.length || ''}</span>
        </Button>
        <div className="hidden @tablet:block">
          <Menu
            label="Columns"
            trigger={(p) => <IconButton {...p} icon="columns" label="Columns" />}
            items={(Object.keys(colLabel) as Col[]).map((c) => ({ label: colLabel[c], checked: cols[c], onSelect: () => setCols((s) => ({ ...s, [c]: !s[c] })) }))}
          />
        </div>
      </div>

      {/* views */}
      <div className="no-scrollbar flex shrink-0 items-center gap-1 overflow-x-auto px-4 @tablet:px-6" role="tablist" aria-label="Saved views">
        {views.map((v) => (
          <button
            key={v.id}
            role="tab"
            aria-selected={v.id === viewId}
            onClick={() => pickView(v.id)}
            className={cx('relative h-10 shrink-0 px-3 text-step-n1 font-[560]', v.id === viewId ? 'text-fg' : 'text-fg-3 hover:text-fg')}
          >
            {v.name}
            {v.id === viewId && <motion.span layoutId="view-ind" transition={spring.squish} className="absolute inset-x-2 bottom-0 h-[3px] rounded-full bg-fg" />}
          </button>
        ))}
        <AnimatePresence>
          {dirty && (
            <motion.button initial={{ opacity: 0, scale: 0.9 }} animate={{ opacity: 1, scale: 1 }} exit={{ opacity: 0, scale: 0.9 }} onClick={saveView} className="ml-1 inline-flex h-8 shrink-0 items-center gap-1 rounded-blob px-3 text-step-n1 font-[560] text-fg ring-1 ring-line-strong hover:bg-sunken">
              <Icon name="plus" size={14} /> Save view
            </motion.button>
          )}
        </AnimatePresence>
      </div>
      <div className="mx-4 border-b border-line @tablet:mx-6" />

      {/* chips */}
      <div className="no-scrollbar flex shrink-0 items-center gap-2 overflow-x-auto px-4 py-3 @tablet:px-6">
        {sevs.map((s) => (
          <Chip key={s} pressed={filters.severity.includes(s)} onClick={() => toggle('severity', s)} count={count('severity', s)}>
            <SeverityGlyph severity={s} size={10} /> {s[0].toUpperCase() + s.slice(1)}
          </Chip>
        ))}
        {activeChips.length > 0 && <span className="mx-1 h-6 w-px shrink-0 bg-line" aria-hidden />}
        <AnimatePresence initial={false}>
          {activeChips.map((c) => (
            <motion.span key={c.k + c.v} initial={{ opacity: 0, scale: 0.8 }} animate={{ opacity: 1, scale: 1 }} exit={{ opacity: 0, scale: 0.8 }} transition={spring.squish}>
              <Chip onRemove={() => toggle(c.k, c.v)}>{c.label}</Chip>
            </motion.span>
          ))}
        </AnimatePresence>
      </div>

      {/* body */}
      <div className="flex min-h-0 flex-1">
        <AnimatePresence initial={false}>
          {panel && (
            <motion.aside
              aria-label="Filters"
              initial={{ width: 0, opacity: 0 }}
              animate={{ width: 248, opacity: 1 }}
              exit={{ width: 0, opacity: 0 }}
              transition={spring.snappy}
              className="hidden shrink-0 overflow-hidden @desk:block"
            >
              <div className="h-full w-[248px] overflow-y-auto py-2 pl-6 pr-4">{facets()}</div>
            </motion.aside>
          )}
        </AnimatePresence>

        <div className="min-w-0 flex-1 overflow-y-auto px-2 pb-24 @tablet:px-4">
          <div className="flex items-center gap-1 px-1 text-step-n1 text-fg-3 @tablet:hidden">
            <Checkbox checked={allSel} indeterminate={!allSel && someSel} onChange={(v) => setSel(v ? new Set(filtered.map((a) => a.id)) : new Set())} label="Select all" />
            <span className="tnum">{filtered.length} alerts</span>
            <Menu
              label="Sort"
              trigger={(p) => <button {...p} className="ml-auto inline-flex h-10 items-center gap-1 rounded-md px-2 hover:text-fg">Sort: {sort.key} <Icon name="chevronDown" size={14} /></button>}
              items={(['severity', 'age', 'title', 'status'] as SortKey[]).map((k) => ({ label: k[0].toUpperCase() + k.slice(1), checked: sort.key === k, onSelect: () => setSortKey(k) }))}
            />
          </div>

          {/* table ≥ 600px */}
          <table className="hidden w-full border-separate border-spacing-0 text-left text-step-n1 @tablet:table">
            <caption className="sr-only">{title}, {filtered.length} results</caption>
            <thead className="sticky top-0 z-10 bg-bg">
              <tr>
                <th scope="col" className="w-11 border-b border-line">
                  <Checkbox checked={allSel} indeterminate={!allSel && someSel} onChange={(v) => setSel(v ? new Set(filtered.map((a) => a.id)) : new Set())} label="Select all" />
                </th>
                {cols.severity && sortTh("severity", "Severity", "w-28 border-b border-line")}
                {sortTh("title", "Alert", "border-b border-line")}
                {cols.project && sortTh("project", "Project", "hidden border-b border-line @3xl:table-cell")}
                {cols.source && <th scope="col" className="hidden border-b border-line px-2 font-[560] text-fg-3 @3xl:table-cell">Source</th>}
                {cols.status && sortTh("status", "Status", "border-b border-line")}
                {cols.assignee && sortTh("assignee", "Owner", "hidden w-16 border-b border-line @3xl:table-cell")}
                {cols.age && sortTh("age", "Age", "w-16 border-b border-line text-right")}
              </tr>
            </thead>
            <motion.tbody layout>
              <AnimatePresence initial={false}>
                {filtered.map((a) => (
                  <motion.tr
                    key={a.id}
                    layout="position"
                    initial={{ opacity: 0 }}
                    animate={{ opacity: a.status === 'resolved' ? 0.55 : 1 }}
                    exit={{ opacity: 0 }}
                    transition={{ duration: 0.18 }}
                    onClick={() => onOpen?.(a)}
                    className={cx('group cursor-pointer', sel.has(a.id) ? 'bg-sunken' : 'hover:bg-sunken/60')}
                  >
                    <td className="border-b border-line" onClick={(e) => e.stopPropagation()}>
                      <Checkbox checked={sel.has(a.id)} onChange={() => toggleRow(a.id)} label={`Select ${a.title}`} />
                    </td>
                    {cols.severity && <td className="border-b border-line px-2 py-2.5"><SeverityTag severity={a.severity} /></td>}
                    <td className="border-b border-line px-2 py-2.5">
                      <button onClick={(e) => { e.stopPropagation(); onOpen?.(a) }} className="text-left font-[560] text-fg hover:underline hover:underline-offset-4">
                        <Highlight text={a.title} q={q} />
                      </button>
                      <div className="font-mono text-[12px] text-fg-3"><Highlight text={a.id} q={q} /></div>
                    </td>
                    {cols.project && <td className="hidden border-b border-line px-2 py-2.5 text-fg-2 @3xl:table-cell"><Highlight text={projectById(a.project)?.name ?? ''} q={q} /></td>}
                    {cols.source && <td className="hidden border-b border-line px-2 py-2.5 text-fg-2 @3xl:table-cell">{a.source}</td>}
                    {cols.status && <td className="border-b border-line px-2 py-2.5"><StatusText status={a.status} /></td>}
                    {cols.assignee && <td className="hidden border-b border-line px-2 py-2.5 @3xl:table-cell"><Avatar user={userById(a.assignee)} size={26} /></td>}
                    {cols.age && <td className="tnum border-b border-line px-2 py-2.5 text-right text-fg-3">{a.age}</td>}
                  </motion.tr>
                ))}
              </AnimatePresence>
            </motion.tbody>
          </table>

          {/* reflow < 600px */}
          <ul className={cx('@tablet:hidden', reflow === 'cards' ? 'grid gap-2' : 'divide-y divide-line')}>
            <AnimatePresence initial={false}>
              {filtered.map((a) => (
                <motion.li
                  key={a.id}
                  layout="position"
                  initial={{ opacity: 0, y: 6 }}
                  animate={{ opacity: a.status === 'resolved' ? 0.55 : 1, y: 0 }}
                  exit={{ opacity: 0, scale: 0.97 }}
                  transition={spring.snappy}
                >
                  {reflow === 'cards' ? (
                    <div className={cx('flex gap-1 rounded-xl p-1 pr-3 ring-1 transition-colors', sel.has(a.id) ? 'bg-sunken ring-line-strong' : 'bg-surface ring-line')}>
                      <Checkbox checked={sel.has(a.id)} onChange={() => toggleRow(a.id)} label={`Select ${a.title}`} />
                      <button onClick={() => onOpen?.(a)} className="min-w-0 flex-1 py-2.5 text-left">
                        <div className="flex items-center justify-between gap-2">
                          <SeverityTag severity={a.severity} />
                          <span className="tnum text-step-n1 text-fg-3">{a.age}</span>
                        </div>
                        <div className="mt-1 font-[580] leading-snug"><Highlight text={a.title} q={q} /></div>
                        <div className="mt-2 flex items-center justify-between gap-2 text-step-n1 text-fg-3">
                          <span className="truncate">{projectById(a.project)?.name} · <StatusText status={a.status} /></span>
                          <Avatar user={userById(a.assignee)} size={24} />
                        </div>
                      </button>
                    </div>
                  ) : (
                    <div className={cx('flex gap-1 py-2', sel.has(a.id) && 'bg-sunken')}>
                      <Checkbox checked={sel.has(a.id)} onChange={() => toggleRow(a.id)} label={`Select ${a.title}`} />
                      <button onClick={() => onOpen?.(a)} className="min-w-0 flex-1 py-2 pr-2 text-left">
                        <div className="font-[580] leading-snug"><Highlight text={a.title} q={q} /></div>
                        <dl className="mt-2 grid grid-cols-[5.5rem_1fr] gap-y-1 text-step-n1">
                          <dt className="text-fg-3">Severity</dt><dd><SeverityTag severity={a.severity} /></dd>
                          <dt className="text-fg-3">Project</dt><dd className="text-fg-2">{projectById(a.project)?.name}</dd>
                          <dt className="text-fg-3">Status</dt><dd><StatusText status={a.status} /></dd>
                          <dt className="text-fg-3">Owner</dt><dd className="text-fg-2">{userById(a.assignee)?.name ?? 'Unowned'}</dd>
                          <dt className="text-fg-3">Age</dt><dd className="tnum text-fg-2">{a.age}</dd>
                        </dl>
                      </button>
                    </div>
                  )}
                </motion.li>
              ))}
            </AnimatePresence>
          </ul>

          {filtered.length === 0 && (
            <div className="grid place-items-center gap-3 px-4 py-16 text-center">
              <p className="text-fg-2">No alerts match.</p>
              <Button size="sm" onClick={() => { setFilters(empty); setQ('') }}>Clear filters</Button>
            </div>
          )}
        </div>
      </div>

      {/* bulk bar */}
      <AnimatePresence>
        {sel.size > 0 && (
          <motion.div
            role="toolbar"
            aria-label="Bulk actions"
            initial={{ y: 80, opacity: 0 }}
            animate={{ y: 0, opacity: 1 }}
            exit={{ y: 80, opacity: 0 }}
            transition={spring.squish}
            className="absolute inset-x-3 bottom-3 z-20 mx-auto flex max-w-xl items-center gap-1 rounded-blob bg-inverse p-1.5 pl-4 text-on-inverse shadow-3"
          >
            <span className="tnum mr-auto text-step-n1 font-[600]">{sel.size} selected</span>
            <button onClick={() => bulk('Assigned to you:', { assignee: 'u1' })} className="h-10 rounded-blob px-3 text-step-n1 font-[560] hover:bg-white/10 dark:hover:bg-black/10">Assign me</button>
            <button onClick={() => bulk('Resolved', { status: 'resolved' })} className="h-10 rounded-blob px-3 text-step-n1 font-[560] hover:bg-white/10 dark:hover:bg-black/10">Resolve</button>
            <button onClick={() => setSel(new Set())} aria-label="Clear selection" className="grid size-10 place-items-center rounded-full hover:bg-white/10 dark:hover:bg-black/10"><Icon name="x" size={18} /></button>
          </motion.div>
        )}
      </AnimatePresence>

      <Sheet open={sheet} onClose={() => setSheet(false)} title="Filters">
        {facets()}
        <div className="sticky bottom-0 -mx-5 mt-6 flex gap-2 bg-raised px-5 pt-3">
          <Button className="flex-1" onClick={() => setFilters(empty)}>Clear</Button>
          <Button variant="primary" className="flex-1" onClick={() => setSheet(false)}>Show {filtered.length}</Button>
        </div>
      </Sheet>
    </div>
  )
}

function FacetGroup({ title, items, onToggle }: { title: string; items: { v: string; label: string; n: number; on: boolean }[]; onToggle: (v: string) => void }) {
  return (
    <fieldset>
      <legend className="mb-1 text-step-n1 font-[620]">{title}</legend>
      {items.map((it) => (
        <label key={it.v} className="flex h-10 cursor-pointer items-center gap-2.5 rounded-md text-step-n1">
          <input type="checkbox" checked={it.on} onChange={() => onToggle(it.v)} className="peer sr-only" />
          <span className={cx('grid size-[18px] shrink-0 place-items-center rounded-[6px] ring-[1.5px] peer-focus-visible:outline-2 peer-focus-visible:outline-offset-2 peer-focus-visible:outline-[var(--c-focus)]', it.on ? 'bg-inverse text-on-inverse ring-inverse' : 'ring-line-strong')}>
            {it.on && <Icon name="check" size={12} strokeWidth={3} />}
          </span>
          <span className={cx('flex-1 truncate', it.on ? 'text-fg' : 'text-fg-2')}>{it.label}</span>
          <span className="tnum text-fg-3">{it.n}</span>
        </label>
      ))}
    </fieldset>
  )
}
