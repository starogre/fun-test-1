import { AnimatePresence, motion } from 'framer-motion'
import { useCallback, useEffect, useRef, useState, type ComponentType } from 'react'
import { Icon } from '../components/Icon'
import { Octopus } from '../components/Octopus'
import { cx } from '../components/ui'
import { useCalm } from '../design/prefs'
import { spring } from '../design/tokens'
import { Blobs, DARK, Defs, H, LAV, MAG, W, bloomBlobs, dripBlobs, eIO, lerp, pr, wavePath } from './kit'
import { Anywhere, Ask, BRIEF_RECT, CONTENT_RECT, Calm, Drop, EndCard, FloodTriage, Morning, Receipts } from './scenes'

/* ------------------------------------------------------------- timeline */
type Scene = { id: string; label: string; desc: string; start: number; C: ComponentType<{ t: number }> }
export const SCENES: Scene[] = [
  { id: 'drop', label: 'Meet Ink', desc: 'A drop of ink blooms into the octopus. Meet Ink.', start: 0, C: Drop },
  { id: 'triage', label: 'Triage', desc: '43 alerts arrive overnight. An ink wave passes and Ink closes 41; 2 need a human.', start: 5.0, C: FloodTriage },
  { id: 'morning', label: 'Overview', desc: 'The desktop overview: Ink’s briefing, 92% triaged by Ink, alerts closed per day.', start: 17.4, C: Morning },
  { id: 'receipts', label: 'Receipts', desc: 'Ink explains the impossible-travel alert with 97% confidence, a sign-in map and a timeline. A person approves revoking sessions, with Undo.', start: 27.4, C: Receipts },
  { id: 'ask', label: 'Ask Ink', desc: 'Command K. Someone asks if the public bucket is leaking; Ink answers in plain words.', start: 39.0, C: Ask },
  { id: 'anywhere', label: 'Mobile', desc: 'On a phone: a notification, the alert, and approving the fix with a thumb.', start: 44.4, C: Anywhere },
  { id: 'calm', label: 'Design', desc: 'Desktop and phone flip from dark to light. Severity is shown by shape, not color.', start: 53.0, C: Calm },
  { id: 'end', label: 'End card', desc: 'inkwell. Black Hat USA, booth 2417.', start: 57.4, C: EndCard },
]
export const DURATION = 62.5

type Tr =
  | { at: number; dur: number; kind: 'bloom'; o: [number, number]; maxR: number; seed: number; rim?: number }
  | { at: number; dur: number; kind: 'wave' | 'drip' }
  | { at: number; dur: number; kind: 'expand'; from: { x: number; y: number; w: number; h: number }; to: { x: number; y: number; w: number; h: number } }
const TRANS: Tr[] = [
  { at: 17.4, dur: 1.4, kind: 'bloom', o: [1310, 409], maxR: 2100, seed: 5 },
  { at: 27.4, dur: 0.8, kind: 'expand', from: BRIEF_RECT, to: CONTENT_RECT },
  { at: 44.4, dur: 1.4, kind: 'drip' },
  { at: 53.0, dur: 1.2, kind: 'wave' },
  { at: 57.4, dur: 1.5, kind: 'bloom', o: [960, 540], maxR: 1500, seed: 9, rim: 1.3 },
]

const sceneAt = (t: number) => {
  let i = 0
  SCENES.forEach((s, j) => { if (t >= s.start) i = j })
  return i
}

/* ---------------------------------------------------------------- stage */
export function Stage({ t, calm }: { t: number; calm: boolean }) {
  const tr = TRANS.find((x) => t >= x.at && t < x.at + x.dur)
  const i = sceneAt(t)
  const S = SCENES[i]
  if (!tr) return <S.C t={t - S.start} />
  const A = SCENES[i - 1]
  const p = pr(t, tr.at, tr.at + tr.dur)
  const from = <A.C t={t - A.start} />
  const to = <S.C t={t - S.start} />
  if (calm) return (<g>{from}<g opacity={eIO(p)}>{to}</g></g>)

  if (tr.kind === 'expand') {
    const e = eIO(p)
    const r = { x: lerp(tr.from.x, tr.to.x, e), y: lerp(tr.from.y, tr.to.y, e), w: lerp(tr.from.w, tr.to.w, e), h: lerp(tr.from.h, tr.to.h, e) }
    return (
      <g>
        {from}
        <rect x={r.x} y={r.y} width={r.w} height={r.h} rx={28} fill={DARK.surface} stroke={DARK.lineS} strokeWidth={2} />
        <g opacity={pr(p, 0.55, 1)}>{to}</g>
      </g>
    )
  }
  if (tr.kind === 'wave') {
    return (
      <g>
        {from}
        <path d={wavePath(p, 90)} fill={LAV} />
        <path d={wavePath(p, 44)} fill={MAG} />
        <mask id="trWave" maskUnits="userSpaceOnUse" x={0} y={0} width={W} height={H}>
          <rect width={W} height={H} fill="#000" />
          <path d={wavePath(p)} fill="#fff" />
        </mask>
        <g mask="url(#trWave)">{to}</g>
      </g>
    )
  }
  const drip = tr.kind === 'drip'
  const bl = (g: number) => (tr.kind === 'bloom' ? bloomBlobs(tr.o[0], tr.o[1], p, tr.maxR, tr.seed, g * (g > 1 ? tr.rim ?? 1 : 1)) : dripBlobs(p))
  const blobs = bl(1)
  const rimA = bl(1.1)
  const rimB = bl(1.2)
  return (
    <g>
      {from}
      <g filter="url(#goo)">
        {drip ? <g transform="translate(0 64)"><Blobs blobs={blobs} fill={LAV} /></g> : <Blobs blobs={rimB} fill={LAV} />}
      </g>
      <g filter="url(#goo)">
        {drip ? <g transform="translate(0 30)"><Blobs blobs={blobs} fill={MAG} /></g> : <Blobs blobs={rimA} fill={MAG} />}
      </g>
      <mask id="trInk" maskUnits="userSpaceOnUse" x={0} y={0} width={W} height={H}>
        <rect width={W} height={H} fill="#000" />
        <g filter="url(#goo)"><Blobs blobs={blobs} fill="#fff" /></g>
      </mask>
      <g mask="url(#trInk)">{to}</g>
    </g>
  )
}

/* --------------------------------------------------------------- player */
const fmt = (s: number) => `${Math.floor(s / 60)}:${String(Math.floor(s % 60)).padStart(2, '0')}`
const POSTER = 3.9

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
