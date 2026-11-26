import { AnimatePresence, motion } from 'framer-motion'
import { useCallback, useEffect, useRef, useState, type ComponentType } from 'react'
import { Icon } from '../components/Icon'
import { Octopus } from '../components/Octopus'
import { cx } from '../components/ui'
import { useCalm } from '../design/prefs'
import { spring } from '../design/tokens'
import { DARK, Defs, H, LAV, LIGHT, MAG, W, eIO, inkEdge, inkFronts } from './kit'
import { Approve, Ask, Coverage, End, Geo, InkRead, Loop, Mobile, Open, Posture, Steps, Suggest, TitleDetect, TitlePreempt, TitleRespond, Triage } from './shots'

/* ------------------------------------------------------------- timeline */
type Enter = 'cut' | 'push' | 'inkBlack' | 'inkWhite' | 'fade'
type Shot = { id: string; C: ComponentType<{ t: number }>; dur: number; enter: Enter; step: number | null; theme: 'light' | 'dark' }
const SHOT_LIST: Shot[] = [
  { id: 'open', C: Open, dur: 4.2, enter: 'cut', step: null, theme: 'light' },
  { id: 't1', C: TitlePreempt, dur: 1.6, enter: 'cut', step: 0, theme: 'light' },
  { id: 'coverage', C: Coverage, dur: 2.5, enter: 'push', step: 0, theme: 'light' },
  { id: 'suggest', C: Suggest, dur: 3.0, enter: 'push', step: 0, theme: 'light' },
  { id: 'posture', C: Posture, dur: 2.4, enter: 'push', step: 0, theme: 'light' },
  { id: 't2', C: TitleDetect, dur: 2.2, enter: 'inkBlack', step: 1, theme: 'dark' },
  { id: 'triage', C: Triage, dur: 4.8, enter: 'push', step: 1, theme: 'dark' },
  { id: 'read', C: InkRead, dur: 3.6, enter: 'push', step: 1, theme: 'dark' },
  { id: 'geo', C: Geo, dur: 2.4, enter: 'push', step: 1, theme: 'dark' },
  { id: 't3', C: TitleRespond, dur: 2.2, enter: 'inkWhite', step: 2, theme: 'light' },
  { id: 'approve', C: Approve, dur: 3.2, enter: 'push', step: 2, theme: 'light' },
  { id: 'ask', C: Ask, dur: 3.4, enter: 'push', step: 2, theme: 'light' },
  { id: 'mobile', C: Mobile, dur: 3.8, enter: 'push', step: 2, theme: 'light' },
  { id: 'loop', C: Loop, dur: 3.6, enter: 'inkBlack', step: null, theme: 'dark' },
  { id: 'end', C: End, dur: 3.6, enter: 'fade', step: null, theme: 'dark' },
]
const SHOTS = SHOT_LIST.reduce<(Shot & { start: number })[]>((acc, sh) => {
  const prev = acc[acc.length - 1]
  acc.push({ ...sh, start: prev ? prev.start + prev.dur : 0 })
  return acc
}, [])
export const DURATION = SHOTS[SHOTS.length - 1].start + SHOTS[SHOTS.length - 1].dur
const ENTER_DUR: Record<Enter, number> = { cut: 0, push: 0.42, inkBlack: 1.25, inkWhite: 1.25, fade: 0.5 }

type Chapter = { id: string; label: string; desc: string; start: number }
const chapterStart = (id: string) => SHOTS.find((x) => x.id === id)!.start
export const SCENES: Chapter[] = [
  { id: 'intro', label: 'Meet Ink', desc: 'A drop of ink becomes the octopus. Meet Ink. Pre-empt, detect, respond.', start: 0 },
  { id: 'preempt', label: 'Pre-empt', desc: 'Pre-empt: Ink raises endpoint coverage to 95%, suggests disabling a risky account, and shows posture at a glance.', start: chapterStart('t1') },
  { id: 'detect', label: 'Detect', desc: 'Detect: 43 alerts tonight, Ink clears all but 2, explains one with 97% confidence and evidence, and maps the impossible travel.', start: chapterStart('t2') },
  { id: 'respond', label: 'Respond', desc: 'Respond: a person approves Ink’s fix with Undo available, asks a question in plain words, and approves from a phone.', start: chapterStart('t3') },
  { id: 'loop', label: 'Loop', desc: 'Pre-empt, detect, respond. One loop, always on. inkwell, Black Hat USA booth 2417.', start: chapterStart('loop') },
]

const shotAt = (t: number) => {
  let i = 0
  SHOTS.forEach((s, j) => { if (t >= s.start) i = j })
  return i
}
const sceneAt = (t: number) => {
  let i = 0
  SCENES.forEach((s, j) => { if (t >= s.start) i = j })
  return i
}

/* ---------------------------------------------------------------- stage */
function InkBand({ p, color, P }: { p: number; color: string; P: typeof DARK }) {
  const { lead } = inkFronts(p)
  return (
    <g filter="url(#wobble)">
      <path d={inkEdge(lead + 28, p, 1)} fill={P.sec} />
      <path d={inkEdge(lead + 13, p, 1)} fill={P.pri} />
      <path d={inkEdge(lead, p, 1)} fill={color} />
    </g>
  )
}

export function Stage({ t, calm }: { t: number; calm: boolean }) {
  const i = shotAt(t)
  const S = SHOTS[i]
  const lt = t - S.start
  const ed = ENTER_DUR[S.enter]
  const cur = <S.C t={lt} />
  const pal = (sh: Shot) => (sh.theme === 'dark' ? DARK : LIGHT)
  let body = cur
  if (i > 0 && lt < ed) {
    const A = SHOTS[i - 1]
    const from = <A.C t={t - A.start} />
    const p = lt / ed
    if (calm || S.enter === 'fade') body = <g>{from}<g opacity={eIO(p)}>{cur}</g></g>
    else if (S.enter === 'push') {
      const e = eIO(p)
      body = (
        <g>
          <g opacity={1 - e} transform={`translate(${-90 * e} 0)`}>{from}</g>
          <g opacity={e} transform={`translate(${140 * (1 - e)} 0)`}>{cur}</g>
        </g>
      )
    } else {
      const { trail } = inkFronts(p)
      body = (
        <g>
          {from}
          <InkBand p={p} color={S.enter === 'inkBlack' ? '#050505' : '#f7f7f5'} P={pal(S)} />
          <mask id="inkTrail" maskUnits="userSpaceOnUse" x={0} y={0} width={W} height={H}>
            <rect width={W} height={H} fill="#000" />
            <path d={inkEdge(trail, p, 1)} fill="#fff" filter="url(#wobble)" />
          </mask>
          <g mask="url(#inkTrail)">{cur}</g>
        </g>
      )
    }
  }
  // Step indicator follows the shot (switches theme halfway through an ink pass).
  const hudShot = i > 0 && lt < ed * 0.55 ? SHOTS[i - 1] : S
  const hudO = hudShot.step === null ? 0 : Math.min(1, (t - SHOTS[1].start) / 0.4)
  return (
    <g>
      {body}
      {hudShot.step !== null && <Steps step={hudShot.step} P={pal(hudShot)} o={hudO} />}
    </g>
  )
}

/* --------------------------------------------------------------- player */
const fmt = (s: number) => `${Math.floor(s / 60)}:${String(Math.floor(s % 60)).padStart(2, '0')}`
const POSTER = 3.6

export function ReelPlayer() {
  const calm = useCalm()
  // Debug/deep-link: "#t=12.5" opens paused on that frame (used for frame-by-frame review).
  const deep = typeof location !== 'undefined' ? Number(/t=([\d.]+)/.exec(location.hash)?.[1]) : NaN
  const [t, setT] = useState(Number.isFinite(deep) ? deep : POSTER)
  const [playing, setPlaying] = useState(false)
  const [started, setStarted] = useState(Number.isFinite(deep))
  const review = Number.isFinite(deep) && /review/.test(location.hash)
  const [loop, setLoop] = useState(true)
  const box = useRef<HTMLDivElement>(null)
  const last = useRef<number | null>(null)
  const loopRef = useRef(loop)
  loopRef.current = loop

  useEffect(() => {
    if (!playing) { last.current = null; return }
    let raf = 0
    const tick = (now: number) => {
      const dt = last.current == null ? 0 : Math.min(0.1, (now - last.current) / 1000)
      last.current = now
      setT((x) => {
        const n = x + dt
        if (n >= DURATION) {
          if (loopRef.current) return 0
          setPlaying(false)
          return DURATION
        }
        return n
      })
      raf = requestAnimationFrame(tick)
    }
    raf = requestAnimationFrame(tick)
    return () => cancelAnimationFrame(raf)
  }, [playing])

  const play = useCallback(() => {
    if (!started) { setStarted(true); setT(0) }
    else if (t >= DURATION - 0.05) setT(0)
    setPlaying(true)
  }, [started, t])
  const toggle = useCallback(() => (playing ? setPlaying(false) : play()), [playing, play])
  const seek = (v: number) => { setStarted(true); setT(Math.max(0, Math.min(DURATION, v))) }

  const onKey = (e: React.KeyboardEvent) => {
    if ((e.target as HTMLElement).tagName === 'INPUT' && e.key !== ' ') return
    if (e.key === ' ' || e.key === 'k') { e.preventDefault(); toggle() }
    if (e.key === 'ArrowRight') { e.preventDefault(); seek(t + 5) }
    if (e.key === 'ArrowLeft') { e.preventDefault(); seek(t - 5) }
    if (e.key === 'Home') { e.preventDefault(); seek(0) }
  }
  const fsOk = typeof document !== 'undefined' && document.fullscreenEnabled
  const cur = sceneAt(t)

  return (
    <div ref={box} onKeyDown={onKey} className="mx-auto w-full max-w-[1280px] bg-bg [&:fullscreen]:flex [&:fullscreen]:max-w-none [&:fullscreen]:flex-col [&:fullscreen]:justify-center [&:fullscreen]:bg-black">
      <div className="relative overflow-hidden rounded-xl bg-black ring-1 ring-line [:fullscreen_&]:rounded-none [:fullscreen_&]:ring-0">
        <svg viewBox={`0 0 ${W} ${H}`} className="block h-auto w-full select-none" role="img" aria-label={`Inkwell reel, ${SCENES[cur].label}`} onClick={toggle}>
          <Defs />
          <Stage t={t} calm={calm} />
        </svg>
        <AnimatePresence>
          {!playing && !review && (
            <motion.button
              key="big"
              onClick={play}
              initial={{ opacity: 0, scale: 0.8 }}
              animate={{ opacity: 1, scale: 1 }}
              exit={{ opacity: 0, scale: 1.15 }}
              transition={spring.squish}
              whileHover={{ scale: 1.06 }}
              whileTap={{ scale: 0.92 }}
              aria-label={started ? 'Play' : 'Play reel'}
              className={cx('absolute left-1/2 top-1/2 grid -translate-x-1/2 -translate-y-1/2 place-items-center text-[#111]', started ? 'size-20 sm:size-24' : 'size-24 sm:size-32')}
              style={{ borderRadius: '46% 54% 50% 50% / 55% 48% 52% 45%', background: '#f2f2f1', boxShadow: '0 20px 60px -10px rgba(255,58,168,.55)' }}
            >
              <svg viewBox="0 0 24 24" className="ml-1 size-1/2" aria-hidden><path d="M7 4.5v15a1 1 0 0 0 1.5.86l12.4-7.5a1 1 0 0 0 0-1.72L8.5 3.64A1 1 0 0 0 7 4.5Z" fill="currentColor" /></svg>
            </motion.button>
          )}
        </AnimatePresence>
      </div>

      {/* controls */}
      <div className="mt-3 flex items-center gap-2 px-1 sm:gap-3">
        <button onClick={toggle} aria-label={playing ? 'Pause' : 'Play'} className="grid size-11 shrink-0 place-items-center rounded-blob bg-inverse text-on-inverse">
          {playing ? (
            <svg viewBox="0 0 24 24" className="size-5" aria-hidden><rect x="6" y="5" width="4" height="14" rx="1.5" fill="currentColor" /><rect x="14" y="5" width="4" height="14" rx="1.5" fill="currentColor" /></svg>
          ) : (
            <svg viewBox="0 0 24 24" className="ml-0.5 size-5" aria-hidden><path d="M7 4.5v15a1 1 0 0 0 1.5.86l12.4-7.5a1 1 0 0 0 0-1.72L8.5 3.64A1 1 0 0 0 7 4.5Z" fill="currentColor" /></svg>
          )}
        </button>
        <span className="tnum w-[5.5rem] shrink-0 text-step-n1 text-fg-2">{fmt(started ? t : 0)} / {fmt(DURATION)}</span>
        <div className="relative h-11 min-w-0 flex-1">
          <div className="pointer-events-none absolute inset-x-0 top-1/2 h-1.5 -translate-y-1/2 rounded-full bg-sunken">
            <div className="h-full rounded-full" style={{ width: `${((started ? t : 0) / DURATION) * 100}%`, background: `linear-gradient(90deg, ${LAV}, ${MAG})` }} />
          </div>
          {SCENES.slice(1).map((s) => (
            <span key={s.id} aria-hidden className="pointer-events-none absolute top-1/2 h-3 w-[2px] -translate-y-1/2 bg-bg" style={{ left: `${(s.start / DURATION) * 100}%` }} />
          ))}
          <input
            type="range"
            min={0}
            max={DURATION}
            step={0.01}
            value={started ? t : 0}
            onChange={(e) => seek(Number(e.target.value))}
            aria-label="Seek"
            aria-valuetext={`${fmt(t)}, ${SCENES[cur].label}`}
            className="absolute inset-0 h-full w-full cursor-pointer appearance-none bg-transparent [&::-moz-range-thumb]:size-4 [&::-moz-range-thumb]:rounded-full [&::-moz-range-thumb]:border-0 [&::-moz-range-thumb]:bg-fg [&::-webkit-slider-thumb]:size-4 [&::-webkit-slider-thumb]:appearance-none [&::-webkit-slider-thumb]:rounded-full [&::-webkit-slider-thumb]:bg-fg"
          />
        </div>
        <button onClick={() => setLoop((l) => !l)} aria-pressed={loop} aria-label="Loop" title="Loop" className={cx('grid size-11 shrink-0 place-items-center rounded-blob transition-colors', loop ? 'bg-sunken text-fg' : 'text-fg-3 hover:text-fg')}>
          <Icon name="refresh" size={18} />
        </button>
        {fsOk && (
          <button
            onClick={() => (document.fullscreenElement ? document.exitFullscreen() : box.current?.requestFullscreen?.())?.catch?.(() => {})}
            aria-label="Full screen"
            title="Full screen"
            className="hidden size-11 shrink-0 place-items-center rounded-blob text-fg-3 hover:text-fg sm:grid"
          >
            <svg viewBox="0 0 24 24" className="size-5" fill="none" stroke="currentColor" strokeWidth="1.75" strokeLinecap="round" aria-hidden><path d="M4 9V4h5M20 9V4h-5M4 15v5h5M20 15v5h-5" /></svg>
          </button>
        )}
      </div>

      {/* chapters */}
      <nav aria-label="Chapters" className="no-scrollbar mt-2 flex gap-1 overflow-x-auto px-1 pb-1">
        {SCENES.map((s, i) => (
          <button
            key={s.id}
            onClick={() => { seek(s.start + 0.01); if (!playing) setPlaying(true) }}
            aria-current={i === cur ? 'true' : undefined}
            className={cx('relative h-10 shrink-0 rounded-blob px-3.5 text-step-n1 font-[560] transition-colors', i === cur ? 'text-fg' : 'text-fg-3 hover:text-fg')}
          >
            {i === cur && <motion.span layoutId="chap" transition={spring.squish} className="absolute inset-0 rounded-blob bg-sunken ring-1 ring-line" />}
            <span className="relative">{s.label}</span>
          </button>
        ))}
      </nav>
      <p className="sr-only" aria-live="polite">{started ? SCENES[cur].desc : ''}</p>
    </div>
  )
}

export function ReelPage() {
  return (
    <div className="min-h-full px-4 pb-16 pt-5 sm:px-6 sm:pt-8">
      <div className="mx-auto mb-5 flex max-w-[1280px] items-center gap-3">
        <Octopus size={36} />
        <h1 className="text-step-2">Inkwell reel</h1>
      </div>
      <ReelPlayer />
    </div>
  )
}
