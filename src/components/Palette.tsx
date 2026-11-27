import { AnimatePresence, motion } from 'framer-motion'
import { createContext, useCallback, useContext, useEffect, useMemo, useRef, useState, type ReactNode } from 'react'
import { createPortal } from 'react-dom'
import { useNavigate } from 'react-router-dom'
import { alerts } from '../data/mock'
import { useCalm, usePrefs } from '../design/prefs'
import { spring } from '../design/tokens'
import { Icon, type IconName } from './Icon'
import { Octopus } from './Octopus'
import { Kbd, SeverityGlyph, cx } from './ui'

type Cmd = { id: string; group: string; label: string; icon?: IconName; hint?: string; run: () => void; glyph?: ReactNode; keywords?: string }

const Ctx = createContext<{ open: () => void }>({ open: () => {} })
export const usePalette = () => useContext(Ctx)

function inkAnswer(q: string) {
  const s = q.toLowerCase()
  if (/bucket|s3|public|invoice/.test(s))
    return 'halyard-invoices-archive went public at 03:17 via the ci-deployer role. I restored the private ACL at 03:20 and Priya on our SOC confirmed. No outside reads in the access logs. Rotating the role keys is the one follow-up; Diego owns it.'
  if (/travel|chen|okta|login|sign/.test(s))
    return 'm.chen’s Lagos session reused a token from before the password reset, 97% an account takeover. I revoked every session and forced MFA re-enroll at 03:12; Priya on our SOC confirmed. You can undo it from the alert.'
  if (/week|digest|summary|how are we/.test(s))
    return 'This week: 567 alerts, I closed 92% without help. Detection is down to 4m 12s. Last night I contained 2 criticals, both checked by our SOC. Nothing needs you.'
  return '43 alerts overnight: I closed 41 and contained 2, m.chen’s sessions and the invoices bucket. Priya on our SOC checked both. Nothing needs you; both can be undone. Want the report?'
}

export function PaletteProvider({ children }: { children: ReactNode }) {
  const [open, setOpen] = useState(false)
  useEffect(() => {
    const onKey = (e: KeyboardEvent) => {
      if ((e.metaKey || e.ctrlKey) && e.key.toLowerCase() === 'k') {
        e.preventDefault()
        setOpen((o) => !o)
      }
    }
    window.addEventListener('keydown', onKey)
    return () => window.removeEventListener('keydown', onKey)
  }, [])
  const value = useMemo(() => ({ open: () => setOpen(true) }), [])
  return (
    <Ctx.Provider value={value}>
      {children}
      {createPortal(<AnimatePresence>{open && <Palette onClose={() => setOpen(false)} />}</AnimatePresence>, document.body)}
    </Ctx.Provider>
  )
}

function Palette({ onClose }: { onClose: () => void }) {
  const nav = useNavigate()
  const calm = useCalm()
  const { setTheme, resolvedTheme, setDirection, motion: m, setMotion } = usePrefs()
  const [q, setQ] = useState('')
  const [active, setActive] = useState(0)
  const [answer, setAnswer] = useState<{ q: string; text: string } | null>(null)
  const [typed, setTyped] = useState(0)
  const input = useRef<HTMLInputElement>(null)
  const prevFocus = useRef<HTMLElement | null>(document.activeElement as HTMLElement)

  const go = useCallback((to: string) => () => { nav(to); onClose() }, [nav, onClose])
  const all: Cmd[] = useMemo(() => [
    { id: 'n-overview', group: 'Go to', label: 'Overview', icon: 'overview', run: go('/') },
    { id: 'n-alerts', group: 'Go to', label: 'Alerts', icon: 'alerts', run: go('/alerts') },
    { id: 'n-assets', group: 'Go to', label: 'Assets', icon: 'assets', run: go('/assets') },
    { id: 'n-billing', group: 'Go to', label: 'Billing', icon: 'billing', run: go('/billing') },
    { id: 'n-lab', group: 'Go to', label: 'Design lab', icon: 'grid', run: go('/lab'), keywords: 'design system' },
    ...alerts.slice(0, 8).map((a) => ({
      id: a.id, group: 'Alerts', label: a.title, hint: a.id, keywords: a.id + ' ' + a.source, run: go(`/alerts/${a.id}`),
      glyph: <SeverityGlyph severity={a.severity} />,
    })),
    { id: 't-theme', group: 'Settings', label: resolvedTheme === 'dark' ? 'Light theme' : 'Dark theme', icon: resolvedTheme === 'dark' ? 'sun' : 'moon', run: () => { setTheme(resolvedTheme === 'dark' ? 'light' : 'dark'); onClose() } },
    { id: 't-motion', group: 'Settings', label: m === 'reduce' ? 'Full motion' : 'Reduce motion', icon: 'motion', run: () => { setMotion(m === 'reduce' ? 'system' : 'reduce'); onClose() } },
    { id: 'd-ink', group: 'Settings', label: 'Style: Ink', icon: 'type', keywords: 'direction soft', run: () => { setDirection('ink'); onClose() } },
    { id: 'd-sonar', group: 'Settings', label: 'Style: Sonar', icon: 'type', keywords: 'direction dense compact', run: () => { setDirection('sonar'); onClose() } },
    { id: 'd-tide', group: 'Settings', label: 'Style: Tide', icon: 'type', keywords: 'direction editorial serif', run: () => { setDirection('tide'); onClose() } },
  ], [go, resolvedTheme, setTheme, m, setMotion, setDirection, onClose])

  const results = useMemo(() => {
    const terms = q.toLowerCase().split(/\s+/).filter(Boolean)
    const hits = terms.length ? all.filter((c) => terms.every((t) => (c.label + ' ' + (c.keywords ?? '') + ' ' + c.group).toLowerCase().includes(t))) : all.filter((c) => c.group !== 'Settings').slice(0, 9)
    const ask: Cmd | null = q.trim().length > 1 ? { id: 'ask', group: 'Ink', label: q.trim(), run: () => setAnswer({ q: q.trim(), text: inkAnswer(q) }) } : null
    return ask ? [ask, ...hits.slice(0, 9)] : hits
  }, [q, all])

  useEffect(() => setActive(0), [q])
  useEffect(() => () => prevFocus.current?.focus?.(), [])
  useEffect(() => {
    if (!answer) return
    if (calm) { setTyped(answer.text.length); return }
    setTyped(0)
    const t = setInterval(() => setTyped((n) => (n >= answer.text.length ? (clearInterval(t), n) : n + 2)), 16)
    return () => clearInterval(t)
  }, [answer, calm])

  const onKey = (e: React.KeyboardEvent) => {
    if (e.key === 'Escape') { e.preventDefault(); answer ? setAnswer(null) : onClose() }
    if (answer) return
    if (e.key === 'ArrowDown') { e.preventDefault(); setActive((a) => Math.min(results.length - 1, a + 1)) }
    if (e.key === 'ArrowUp') { e.preventDefault(); setActive((a) => Math.max(0, a - 1)) }
    if (e.key === 'Enter') { e.preventDefault(); results[active]?.run() }
  }
  useEffect(() => {
    document.getElementById(`cmd-${results[active]?.id}`)?.scrollIntoView({ block: 'nearest' })
  }, [active, results])

  let lastGroup = ''
  return (
    <div className="fixed inset-0 z-[80]" onKeyDown={onKey}>
      <motion.div className="absolute inset-0 bg-scrim" initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }} transition={{ duration: 0.18 }} onClick={onClose} />
      <motion.div
        role="dialog"
        aria-modal="true"
        aria-label="Command menu"
        initial={{ opacity: 0, scale: 0.94, y: -12 }}
        animate={{ opacity: 1, scale: 1, y: 0 }}
        exit={{ opacity: 0, scale: 0.97, transition: { duration: 0.12 } }}
        transition={spring.squish}
        className="absolute inset-x-3 top-3 mx-auto flex max-h-[min(560px,calc(100dvh-24px))] max-w-[620px] flex-col overflow-hidden rounded-xl bg-raised shadow-3 ring-1 ring-line sm:top-[12vh]"
      >
        <div className="flex h-14 shrink-0 items-center gap-3 border-b border-line px-4">
          {answer ? <Octopus size={26} /> : <Icon name="search" size={20} className="text-fg-3" />}
          <input
            ref={input}
            autoFocus
            value={answer ? answer.q : q}
            readOnly={!!answer}
            onChange={(e) => setQ(e.target.value)}
            placeholder="Search or ask Ink"
            role="combobox"
            aria-expanded="true"
            aria-controls="cmd-list"
            aria-activedescendant={answer ? undefined : `cmd-${results[active]?.id}`}
            className="h-full min-w-0 flex-1 bg-transparent text-step-0 outline-none placeholder:text-fg-3"
          />
          <button onClick={answer ? () => setAnswer(null) : onClose} className="rounded-md px-2 py-1 text-step-n1 text-fg-3 hover:text-fg">
            {answer ? 'Back' : 'Esc'}
          </button>
        </div>
        {answer ? (
          <div className="overflow-y-auto p-5" aria-live="polite">
            <p className="measure text-step-0 leading-relaxed">
              {answer.text.slice(0, typed)}
              {typed < answer.text.length && <span className="ml-0.5 inline-block h-[1em] w-[2px] translate-y-[2px] animate-pulse bg-fg" />}
            </p>
            {typed >= answer.text.length && (
              <motion.div initial={{ opacity: 0, y: 6 }} animate={{ opacity: 1, y: 0 }} className="mt-5 flex flex-wrap gap-2">
                <button onClick={go('/alerts')} className="h-10 rounded-blob bg-primary px-4 text-step-n1 font-[560] text-on-primary">Open queue</button>
                <button onClick={() => setAnswer(null)} className="h-10 rounded-blob px-4 text-step-n1 font-[560] ring-1 ring-line hover:bg-sunken">Ask something else</button>
              </motion.div>
            )}
          </div>
        ) : (
          <ul id="cmd-list" role="listbox" aria-label="Results" className="min-h-0 flex-1 overflow-y-auto overscroll-contain p-2">
            {results.length === 0 && <li className="px-3 py-8 text-center text-step-n1 text-fg-3">Nothing matches “{q}”.</li>}
            {results.map((c, i) => {
              const header = c.group !== lastGroup && c.group !== 'Ink'
              lastGroup = c.group
              return (
                <li key={c.id} role="presentation">
                  {header && <div className="px-3 pb-1 pt-3 text-step-n1 text-fg-3">{c.group}</div>}
                  <div
                    id={`cmd-${c.id}`}
                    role="option"
                    aria-selected={i === active}
                    onPointerMove={() => setActive(i)}
                    onClick={c.run}
                    className={cx('relative flex h-11 cursor-pointer items-center gap-3 rounded-lg px-3 text-step-n1', i === active ? 'text-fg' : 'text-fg-2')}
                  >
                    {i === active && <motion.span layoutId="cmd-active" transition={spring.snappy} className="absolute inset-0 rounded-lg bg-sunken" />}
                    <span className="relative grid w-5 place-items-center text-fg-2">
                      {c.id === 'ask' ? <Octopus size={22} animate={false} /> : c.glyph ?? (c.icon && <Icon name={c.icon} size={18} />)}
                    </span>
                    <span className="relative flex-1 truncate">{c.id === 'ask' ? <>Ask Ink <span className="text-fg-3">“{c.label}”</span></> : c.label}</span>
                    {c.hint && <span className="relative font-mono text-[12px] text-fg-3">{c.hint}</span>}
                    {i === active && <span className="relative hidden sm:inline"><Kbd>↵</Kbd></span>}
                  </div>
                </li>
              )
            })}
          </ul>
        )}
      </motion.div>
    </div>
  )
}
