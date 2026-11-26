import { MotionConfig, useReducedMotion } from 'framer-motion'
import { createContext, useContext, useEffect, useMemo, useState, type ReactNode } from 'react'
import type { Direction } from './tokens'

type Theme = 'system' | 'light' | 'dark'
type MotionPref = 'system' | 'reduce'
type Prefs = {
  theme: Theme
  resolvedTheme: 'light' | 'dark'
  direction: Direction
  motion: MotionPref
  setTheme: (t: Theme) => void
  setDirection: (d: Direction) => void
  setMotion: (m: MotionPref) => void
}

const Ctx = createContext<Prefs | null>(null)

const read = <T,>(k: string, fallback: T): T => {
  try {
    const v = localStorage.getItem(k)
    return (v as T) ?? fallback
  } catch {
    return fallback
  }
}
const write = (k: string, v: string) => {
  try {
    localStorage.setItem(k, v)
  } catch {
    /* storage unavailable — preference lasts for this visit only */
  }
}

export function PrefsProvider({ children }: { children: ReactNode }) {
  const [theme, setTheme] = useState<Theme>(() => read('ink.theme', 'system'))
  const [direction, setDirection] = useState<Direction>(() => read('ink.direction', 'ink'))
  const [motion, setMotion] = useState<MotionPref>(() => read('ink.motion', 'system'))
  const [systemDark, setSystemDark] = useState(() => window.matchMedia('(prefers-color-scheme: dark)').matches)

  useEffect(() => {
    const mq = window.matchMedia('(prefers-color-scheme: dark)')
    const on = () => setSystemDark(mq.matches)
    mq.addEventListener('change', on)
    return () => mq.removeEventListener('change', on)
  }, [])

  const resolvedTheme = theme === 'system' ? (systemDark ? 'dark' : 'light') : theme

  useEffect(() => {
    const root = document.documentElement
    root.dataset.theme = resolvedTheme
    root.dataset.direction = direction
    if (motion === 'reduce') root.dataset.motion = 'reduce'
    else delete root.dataset.motion
    const meta = document.querySelectorAll('meta[name="theme-color"]')
    meta.forEach((m) => m.setAttribute('content', resolvedTheme === 'dark' ? '#0b0b0b' : '#f4f4f3'))
    write('ink.theme', theme)
    write('ink.direction', direction)
    write('ink.motion', motion)
  }, [theme, resolvedTheme, direction, motion])

  const value = useMemo(
    () => ({ theme, resolvedTheme, direction, motion, setTheme, setDirection, setMotion }),
    [theme, resolvedTheme, direction, motion],
  ) as Prefs

  return (
    <Ctx.Provider value={value}>
      <MotionConfig reducedMotion={motion === 'reduce' ? 'always' : 'user'}>{children}</MotionConfig>
    </Ctx.Provider>
  )
}

export function usePrefs() {
  const v = useContext(Ctx)
  if (!v) throw new Error('usePrefs outside PrefsProvider')
  return v
}

/** True when motion should be minimal: OS setting or the in-app override. */
export function useCalm() {
  const os = useReducedMotion()
  const { motion } = usePrefs()
  return Boolean(os) || motion === 'reduce'
}
