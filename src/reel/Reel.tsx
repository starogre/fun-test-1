import { AnimatePresence, motion } from 'framer-motion'
import { useCallback, useEffect, useRef, useState } from 'react'
import { Icon } from '../components/Icon'
import { Octopus } from '../components/Octopus'
import { cx } from '../components/ui'
import { useCalm } from '../design/prefs'
import { spring } from '../design/tokens'
import { Defs, H, LAV, MAG, W } from './kit'
import { CHAPTERS, DURATION, SHEET_URLS, SONG_URL, StoryStage } from './story'
import { preloadFonts } from './measure'

/* ------------------------------------------------------------- timeline */
// Day → night → dawn on the real product; see story.tsx.
export { DURATION }
export const SCENES = CHAPTERS
const sceneAt = (t: number) => {
  let i = 0
  SCENES.forEach((s, j) => { if (t >= s.start) i = j })
  return i
}
export const Stage = StoryStage

/* --------------------------------------------------------------- player */
const fmt = (s: number) => `${Math.floor(s / 60)}:${String(Math.floor(s % 60)).padStart(2, '0')}`
const POSTER = 1.6

export function ReelPlayer() {
  const calm = useCalm()
  // Warm the 3D sprite sheets so the first frames never flash.
  useEffect(() => { SHEET_URLS.forEach((u) => { const i = new Image(); i.src = u }); preloadFonts() }, [])
  // Debug/deep-link: "#t=12.5" opens paused on that frame (used for frame-by-frame review).
  const deep = typeof location !== 'undefined' ? Number(/t=([\d.]+)/.exec(location.hash)?.[1]) : NaN
  const [t, setT] = useState(Number.isFinite(deep) ? deep : POSTER)
  const [playing, setPlaying] = useState(false)
  const [started, setStarted] = useState(Number.isFinite(deep))
  const review = Number.isFinite(deep) && /review/.test(location.hash)
  const [loop, setLoop] = useState(true)
  const [muted, setMuted] = useState(() => { try { return localStorage.getItem('reel-muted') === '1' } catch { return false } })
  const box = useRef<HTMLDivElement>(null)
  const audio = useRef<HTMLAudioElement>(null)
  const tRef = useRef(t)
  tRef.current = t
  const loopRef = useRef(loop)
  loopRef.current = loop

  useEffect(() => {
    if (audio.current) audio.current.muted = muted
    try { localStorage.setItem('reel-muted', muted ? '1' : '0') } catch { /* private mode */ }
  }, [muted])

  // The soundtrack is the master clock while it plays (picture follows the music, never the
  // other way round); if it is still buffering or blocked, a frame clock carries on alone.
  useEffect(() => {
    const a = audio.current
    if (!playing) { a?.pause(); return }
    if (a) {
      if (Math.abs(a.currentTime - tRef.current) > 0.05) a.currentTime = tRef.current
      a.play().catch(() => {})
    }
    let raf = 0
    let last: number | null = null
    const tick = (now: number) => {
      const dt = last == null ? 0 : Math.min(0.1, (now - last) / 1000)
      last = now
      const audible = a && !a.paused && !a.seeking && a.readyState >= 3
      let n = audible ? a.currentTime : tRef.current + dt
      if (n >= DURATION) {
        if (loopRef.current) { n = 0; if (a) a.currentTime = 0 }
        else { n = DURATION; setPlaying(false) }
      }
      tRef.current = n
      setT(n)
      raf = requestAnimationFrame(tick)
    }
    raf = requestAnimationFrame(tick)
    return () => cancelAnimationFrame(raf)
  }, [playing])

  const play = useCallback(() => {
    if (!started || t >= DURATION - 0.05) { setStarted(true); setT(0); tRef.current = 0 }
    setPlaying(true)
  }, [started, t])
  const toggle = useCallback(() => (playing ? setPlaying(false) : play()), [playing, play])
  const seek = (v: number) => {
    const n = Math.max(0, Math.min(DURATION, v))
    setStarted(true); setT(n); tRef.current = n
    if (audio.current) audio.current.currentTime = n
  }

  const onKey = (e: React.KeyboardEvent) => {
    if ((e.target as HTMLElement).tagName === 'INPUT' && e.key !== ' ') return
    if (e.key === ' ' || e.key === 'k') { e.preventDefault(); toggle() }
    if (e.key === 'ArrowRight') { e.preventDefault(); seek(t + 5) }
    if (e.key === 'ArrowLeft') { e.preventDefault(); seek(t - 5) }
    if (e.key === 'Home') { e.preventDefault(); seek(0) }
    if (e.key === 'm') { e.preventDefault(); setMuted((x) => !x) }
  }
  const fsOk = typeof document !== 'undefined' && document.fullscreenEnabled
  const cur = sceneAt(t)

  return (
    <div ref={box} onKeyDown={onKey} className="mx-auto w-full max-w-[1280px] bg-bg [&:fullscreen]:flex [&:fullscreen]:max-w-none [&:fullscreen]:flex-col [&:fullscreen]:justify-center [&:fullscreen]:bg-black">
      <audio ref={audio} src={SONG_URL} preload="auto" muted={muted} />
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
        <button onClick={() => setMuted((x) => !x)} aria-pressed={muted} aria-label={muted ? 'Unmute' : 'Mute'} title={muted ? 'Unmute (M)' : 'Mute (M)'} className="grid size-11 shrink-0 place-items-center rounded-blob text-fg-2 transition-colors hover:text-fg">
          <svg viewBox="0 0 24 24" className="size-5" fill="none" stroke="currentColor" strokeWidth="1.75" strokeLinecap="round" strokeLinejoin="round" aria-hidden>
            <path d="M4 9.5h3.2L12 5.5v13l-4.8-4H4z" fill="currentColor" stroke="none" />
            {muted ? <path d="m16 9.5 5 5m0-5-5 5" /> : <><path d="M15.5 9a4 4 0 0 1 0 6" /><path d="M18.2 6.5a7.5 7.5 0 0 1 0 11" /></>}
          </svg>
        </button>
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
