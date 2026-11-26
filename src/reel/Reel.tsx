import { AnimatePresence, motion } from 'framer-motion'
import { useCallback, useEffect, useRef, useState, type ComponentType } from 'react'
import { Icon } from '../components/Icon'
import { Octopus } from '../components/Octopus'
import { cx } from '../components/ui'
import { useCalm } from '../design/prefs'
import { spring } from '../design/tokens'
import { DARK, Defs, H, LAV, LIGHT, MAG, Octo, Tx, W, eIO, eIn, eOut, lerp, pr } from './kit'
import { Approve, Ask, Canvas, Coverage, End, Geo, InkRead, LOOP, LOOP_LABELS, Loop, Mobile, Open, Posture, POSTURE_S0, STEP_X, STEP_Y, Suggest, TITLES, TITLE_DUR, TitleWord, TitleDetect, TitlePreempt, TitleRespond, Triage } from './shots'

/* ------------------------------------------------------------- timeline */
// Shots share one light canvas. Each shot enters out of something in the previous
// one: a widget morphs into the next widget, the camera zooms out to reveal the
// UI around it, dives into a point, or the screen shrinks into the step indicator.
type R = { x: number; y: number; w: number; h: number }
type Enter =
  | { kind: 'none' }
  | { kind: 'morph'; dur: number; from: R; to: R; fill: string; rx: [number, number]; open?: boolean }
  | { kind: 'dive'; dur: number; at: [number, number] }
  | { kind: 'depth'; dur: number }
  | { kind: 'shrink'; dur: number; at: [number, number] }
type Shot = { id: string; C: ComponentType<{ t: number }>; dur: number; enter: Enter; step: number | null; ripple?: [number, number] }

/** Screen rect of a CloseUp (w×h at scale s, centered at y=cy) after t seconds of drift. */
const close = (w: number, h: number, s: number, cy: number, t: number, sub?: R): R => {
  const k = s * (1 + 0.025 * t)
  if (!sub) return { x: 960 - (w * k) / 2, y: cy - (h * k) / 2, w: w * k, h: h * k }
  return { x: 960 + (sub.x - w / 2) * k, y: cy + (sub.y - h / 2) * k, w: sub.w * k, h: sub.h * k }
}
const hudWord = (step: number): R => ({ x: STEP_X[step] - 78, y: STEP_Y - 30, w: 156, h: 42 })
const briefing: R = { x: 960 + (450 - 960) * POSTURE_S0, y: 522 + (210 - 540) * POSTURE_S0, w: 625 * POSTURE_S0, h: 200 * POSTURE_S0 }
const D = { morph: 0.95, dive: 0.85, depth: 0.75, shrink: 0.9 }

const SHOT_LIST: Shot[] = [
  { id: 'open', C: Open, dur: 4.2, enter: { kind: 'none' }, step: null },
  { id: 't1', C: TitlePreempt, dur: TITLE_DUR, enter: { kind: 'none' }, step: 0 },
  { id: 'coverage', C: Coverage, dur: 2.7, step: 0, enter: { kind: 'morph', dur: D.morph, from: hudWord(0), to: close(760, 300, 1.35, 450, 0), fill: LIGHT.surface, rx: [21, 48] } },
  { id: 'suggest', C: Suggest, dur: 3.0, step: 0, enter: { kind: 'morph', dur: D.morph, from: close(760, 300, 1.35, 450, 2.7), to: close(1000, 330, 1.25, 450, 0), fill: LIGHT.secSoft, rx: [52, 50] } },
  { id: 'posture', C: Posture, dur: 2.8, step: 0, enter: { kind: 'morph', dur: 1.05, from: close(1000, 330, 1.25, 450, 3.0), to: briefing, fill: LIGHT.secSoft, rx: [54, 22], open: true } },
  { id: 't2', C: TitleDetect, dur: TITLE_DUR + 0.3, step: 1, enter: { kind: 'dive', dur: D.dive, at: [briefing.x + 80, briefing.y + 150] }, ripple: [briefing.x + 80, briefing.y + 150] },
  { id: 'triage', C: Triage, dur: 4.8, step: 1, enter: { kind: 'morph', dur: D.morph, from: hudWord(1), to: { x: 80, y: 130, w: 1760, h: 790 }, fill: DARK.stage, rx: [21, 48] } },
  { id: 'read', C: InkRead, dur: 3.6, step: 1, enter: { kind: 'morph', dur: D.morph, from: { x: 80, y: 130, w: 1760, h: 790 }, to: close(1100, 380, 1.2, 450, 0), fill: DARK.secSoft, rx: [48, 53] } },
  { id: 'geo', C: Geo, dur: 2.6, step: 1, enter: { kind: 'morph', dur: D.morph, from: close(1100, 380, 1.2, 450, 3.6), to: close(760, 420, 1.3, 450, 0), fill: DARK.surface, rx: [57, 47] } },
  { id: 't3', C: TitleRespond, dur: TITLE_DUR + 0.3, step: 2, enter: { kind: 'shrink', dur: D.shrink, at: [STEP_X[2], STEP_Y - 10] }, ripple: [STEP_X[2], STEP_Y - 10] },
  { id: 'approve', C: Approve, dur: 3.2, step: 2, enter: { kind: 'morph', dur: D.morph, from: hudWord(2), to: close(1000, 300, 1.25, 420, 0), fill: LIGHT.surface, rx: [21, 50] } },
  { id: 'ask', C: Ask, dur: 3.4, step: 2, enter: { kind: 'depth', dur: D.depth } },
  { id: 'mobile', C: Mobile, dur: 3.8, step: 2, enter: { kind: 'morph', dur: 1.05, from: close(1000, 440, 1.15, 430, 3.4), to: { x: 1180, y: 140, w: 382, h: 827 }, fill: LIGHT.bg, rx: [50, 53] } },
  { id: 'loop', C: Loop, dur: 3.8, step: null, enter: { kind: 'shrink', dur: D.shrink, at: [960, 470] }, ripple: [960, 470] },
  { id: 'end', C: End, dur: 3.4, step: null, enter: { kind: 'dive', dur: D.dive, at: [960, 464] } },
]
const SHOTS = SHOT_LIST.reduce<(Shot & { start: number })[]>((acc, sh) => {
  const prev = acc[acc.length - 1]
  acc.push({ ...sh, start: prev ? prev.start + prev.dur : 0 })
  return acc
}, [])
export const DURATION = SHOTS[SHOTS.length - 1].start + SHOTS[SHOTS.length - 1].dur
const startOf = (id: string) => SHOTS.find((x) => x.id === id)!.start

type Chapter = { id: string; label: string; desc: string; start: number }
export const SCENES: Chapter[] = [
  { id: 'intro', label: 'Meet Ink', desc: 'A drop of ink becomes the octopus. Meet Ink. Pre-empt, detect, respond.', start: 0 },
  { id: 'preempt', label: 'Pre-empt', desc: 'Pre-empt: Ink raises endpoint coverage to 95%, suggests disabling a risky account, and shows posture at a glance.', start: startOf('t1') },
  { id: 'detect', label: 'Detect', desc: 'Detect: 43 alerts tonight, Ink clears all but 2, explains one with 97% confidence and evidence, and maps the impossible travel.', start: startOf('t2') },
  { id: 'respond', label: 'Respond', desc: 'Respond: a person approves Ink’s fix with Undo available, asks a question in plain words, and approves from a phone.', start: startOf('t3') },
  { id: 'loop', label: 'Loop', desc: 'Pre-empt, detect, respond. One loop, always on. inkwell, Black Hat USA booth 2417.', start: startOf('loop') },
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
const lerpPt = (a: readonly [number, number, number], b: readonly [number, number, number], k: number) => [lerp(a[0], b[0], k), lerp(a[1], b[1], k), lerp(a[2], b[2], k)] as const
const OCTO_STEP = (step: number): [number, number, number] => [STEP_X[step], STEP_Y - 50, 40]

/** Octopus guide: leaves the intro, marks the active step, then carries the loop and end card. */
function octoAt(t: number, stepPos: number): readonly [number, number, number, number] {
  const L = startOf('loop'), E = startOf('end')
  const hud: [number, number, number] = [lerp(OCTO_STEP(0)[0], OCTO_STEP(2)[0], stepPos / 2), OCTO_STEP(0)[1] - 6 * Math.sin(Math.PI * (stepPos % 1)), 40]
  if (t < 3.5) return [0, 0, 0, 0]
  if (t < 4.3) { const p = lerpPt([960, 420, 250], OCTO_STEP(0), eIO(pr(t, 3.5, 4.3))); return [p[0], p[1], p[2], 1] }
  if (t < L) return [...hud, 1]
  if (t < E) { const p = lerpPt(hud, [LOOP.cx, LOOP.cy - 6, 170], eIO(pr(t, L, L + 1.0))); return [p[0], p[1], p[2], 1] }
  const p = lerpPt([LOOP.cx, LOOP.cy - 6, 170], [960, 410, 300], eIO(pr(t, E, E + 0.8)))
  const out = eIO(pr(t, E + 2.6, E + 3.3))
  return [p[0], p[1] - 30 * out, p[2] * (1 - 0.6 * out), 1 - out]
}

/** Step position as a float (0..2) so the octopus swims between steps during a chapter glide. */
function stepPosAt(t: number) {
  const s2 = startOf('t2'), s3 = startOf('t3')
  return eIO(pr(t, s2, s2 + 0.9)) + eIO(pr(t, s3, s3 + 0.9))
}

function Overlay({ t }: { t: number }) {
  const P = LIGHT
  const L = startOf('loop'), E = startOf('end')
  const sp = stepPosAt(t)
  const words = ['Pre-empt', 'Detect', 'Respond']
  const shot = SHOTS[shotAt(t)]
  // Words: intro line (y 872) → step indicator → loop labels → gone.
  const intro = eIO(pr(t, 3.5, 4.3))
  const toLoop = eIO(pr(t, L, L + 1.0))
  const gone = eIO(pr(t, E, E + 0.6))
  const [ox, oy, os, oo] = octoAt(t, sp)
  const lineO = intro * (1 - toLoop)
  return (
    <g>
      {t >= 3.5 && gone < 1 && (
        <g opacity={1 - gone}>
          {[0, 1].map((i) => <line key={i} x1={STEP_X[i] + 92} x2={STEP_X[i + 1] - 92} y1={STEP_Y - 11} y2={STEP_Y - 11} stroke={i < Math.round(sp) ? P.fg2 : P.lineS} strokeWidth={2} opacity={lineO} />)}
          {words.map((w, i) => {
            const active = Math.abs(sp - i) < 0.5 && toLoop === 0
            // Hide the active word while its chapter title is on screen (the title *is* that word).
            const titling = /^t\d$/.test(shot.id) && shot.step === i && t - shot.start > 0.3 && t - shot.start < shot.dur - 0.05
            if (titling) return null
            const from: [number, number, number] = [730 + i * 230, 872, 42]
            const hud: [number, number, number] = [STEP_X[i] + (active ? 8 : 0), STEP_Y, 32]
            const lp: [number, number, number] = [LOOP_LABELS[i][0], LOOP_LABELS[i][1], 44]
            const a = lerpPt(from, hud, intro)
            const p = lerpPt(a, lp, toLoop)
            const fill = toLoop > 0 ? P.fg : active ? P.pri : i < sp ? P.fg2 : P.fg3
            return <Tx key={w} x={p[0]} y={p[1]} size={p[2]} w={active || toLoop > 0.5 ? 680 : 560} anchor="middle" fill={fill}>{w}</Tx>
          })}
        </g>
      )}
      {TITLES[shot.id] && <TitleWord t={t - shot.start} dur={shot.dur} {...TITLES[shot.id]} />}
      {oo > 0 && <g opacity={oo}><Octo x={ox} y={oy} size={os} /></g>}
    </g>
  )
}

/** Chapter accent: thin primary + secondary wavy rings expanding from the focus point. */
function Ripple({ p, at }: { p: number; at: [number, number] }) {
  const ring = (r: number, ph: number) => {
    const pts: string[] = []
    for (let i = 0; i <= 72; i++) {
      const a = (i / 72) * Math.PI * 2
      const rr = r * (1 + 0.035 * Math.sin(a * 5 + p * 8 + ph) + 0.02 * Math.sin(a * 11 - p * 5))
      pts.push(`${(at[0] + Math.cos(a) * rr).toFixed(1)} ${(at[1] + Math.sin(a) * rr).toFixed(1)}`)
    }
    return 'M' + pts.join('L') + 'Z'
  }
  const r = 40 + 1500 * eOut(p)
  return (
    <g fill="none" opacity={1 - eIn(p)}>
      <path d={ring(r, 0)} stroke={LIGHT.pri} strokeWidth={5} />
      <path d={ring(r * 0.9, 2)} stroke={LIGHT.sec} strokeWidth={3} />
    </g>
  )
}

const around = (x: number, y: number, k: number) => `translate(${x} ${y}) scale(${k}) translate(${-x} ${-y})`

export function Stage({ t, calm }: { t: number; calm: boolean }) {
  const i = shotAt(t)
  const S = SHOTS[i]
  const lt = t - S.start
  const en = S.enter
  const ed = en.kind === 'none' ? 0 : en.dur
  let body = <S.C t={lt} />
  let zoom = 1
  if (i > 0 && ed > 0 && lt < ed) {
    const A = SHOTS[i - 1]
    const p = lt / ed
    const e = eIO(p)
    const from = <A.C t={t - A.start} />
    const to = body
    if (calm) {
      body = <g><g opacity={1 - e}>{from}</g><g opacity={e}>{to}</g></g>
    } else if (en.kind === 'morph') {
      // One widget becomes the next: shared rect interpolates, both layers ride the same zoom.
      const { from: fr, to: tr } = en
      const k = tr.w / fr.w
      const cx = lerp(fr.x + fr.w / 2, tr.x + tr.w / 2, e), cy = lerp(fr.y + fr.h / 2, tr.y + tr.h / 2, e)
      const outK = lerp(1, k, e), inK = lerp(1 / k, 1, e)
      const rr = { x: lerp(fr.x, tr.x, e), y: lerp(fr.y, tr.y, e), w: lerp(fr.w, tr.w, e), h: lerp(fr.h, tr.h, e) }
      zoom = inK
      body = (
        <g>
          <g opacity={1 - pr(e, 0.05, 0.4)} transform={`translate(${cx} ${cy}) scale(${outK}) translate(${-(fr.x + fr.w / 2)} ${-(fr.y + fr.h / 2)})`}>{from}</g>
          <rect x={rr.x} y={rr.y} width={rr.w} height={rr.h} rx={lerp(en.rx[0], en.rx[1], e)} fill={en.fill} opacity={en.open ? Math.min(1, 2.2 * Math.sin(Math.PI * p)) : 1} />
          {!en.open && (
            <clipPath id="morphClip"><rect x={rr.x} y={rr.y} width={rr.w} height={rr.h} rx={lerp(en.rx[0], en.rx[1], e)} /></clipPath>
          )}
          <g clipPath={en.open ? undefined : 'url(#morphClip)'}>
            <g opacity={en.open ? pr(e, 0.15, 0.55) : pr(e, 0.05, 0.35)} transform={`translate(${cx} ${cy}) scale(${inK}) translate(${-(tr.x + tr.w / 2)} ${-(tr.y + tr.h / 2)})`}>{to}</g>
          </g>
        </g>
      )
    } else if (en.kind === 'dive') {
      const [x, y] = en.at
      zoom = lerp(1.5, 1, e)
      body = (
        <g>
          <g opacity={1 - pr(e, 0.1, 0.5)} transform={around(x, y, lerp(1, 3.4, eIn(p)))}>{from}</g>
          <g opacity={pr(e, 0.35, 0.85)} transform={around(960, 540, lerp(0.9, 1, e))}>{to}</g>
        </g>
      )
    } else if (en.kind === 'depth') {
      zoom = lerp(1.1, 1, e)
      body = (
        <g>
          <g opacity={1 - pr(e, 0, 0.4)} transform={around(960, 540, lerp(1, 0.82, e))}>{from}</g>
          <g opacity={pr(e, 0.3, 0.75)} transform={around(960, 540, lerp(1.16, 1, e))}>{to}</g>
        </g>
      )
    } else if (en.kind === 'shrink') {
      const [x, y] = en.at
      const q = eIn(pr(p, 0, 0.75))
      zoom = lerp(0.85, 1, e)
      body = (
        <g>
          <g opacity={1 - pr(p, 0.55, 0.8)} transform={`translate(${lerp(960, x, q)} ${lerp(540, y, q)}) scale(${lerp(1, 0.03, q)}) translate(-960 -540)`}>{from}</g>
          <g opacity={pr(e, 0.55, 1)} transform={around(960, 540, lerp(0.94, 1, e))}>{to}</g>
        </g>
      )
    }
    if (S.ripple && !calm) body = <g>{body}<Ripple p={p} at={S.ripple} /></g>
  }
  return (
    <g>
      <Canvas zoom={zoom} />
      {body}
      <Overlay t={t} />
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
