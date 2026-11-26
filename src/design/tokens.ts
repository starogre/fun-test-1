/**
 * Inkwell design tokens — the single source of truth.
 *
 * Color, spacing, radius, shadow, type and motion all live here. `tokensCss()`
 * turns them into CSS custom properties (light + dark, plus the three aesthetic
 * directions); Tailwind maps onto those variables in index.css; Framer Motion
 * imports the motion values directly.
 */

/* ------------------------------------------------------------------ color */
// Grayscale UI. Contrast targets: fg ≥ 15:1, fg2 ≥ 7:1, fg3 ≥ 4.6:1 on bg and surface.
export const color = {
  light: {
    bg: '#f4f4f3',
    surface: '#ffffff',
    sunken: '#ebebea',
    raised: '#ffffff',
    line: '#e1e1df',
    lineStrong: '#c4c4c1',
    fg: '#111111',
    fg2: '#4a4a48',
    fg3: '#666664',
    inverse: '#141414',
    onInverse: '#f6f6f5',
    scrim: 'rgb(10 10 10 / 0.36)',
    focus: '#111111',
    // Primary = actions you take (approve, revoke, save). AA with white text.
    primary: '#c2127a',
    onPrimary: '#ffffff',
    primarySoft: '#fbe6f2',
    // Secondary = Ink is speaking (AI reads, confidence, suggestions). AA as text on surface.
    secondary: '#6b4fd8',
    onSecondary: '#ffffff',
    secondarySoft: '#f0ecfd',
    // Octopus gradient only.
    magenta: '#d4168c',
    lavender: '#b9a5f2',
  },
  dark: {
    bg: '#0b0b0b',
    surface: '#151515',
    sunken: '#1f1f1f',
    raised: '#1d1d1d',
    line: '#262626',
    lineStrong: '#3a3a3a',
    fg: '#f2f2f1',
    fg2: '#b8b8b6',
    fg3: '#8f8f8d',
    inverse: '#f2f2f1',
    onInverse: '#111111',
    scrim: 'rgb(0 0 0 / 0.6)',
    focus: '#f2f2f1',
    primary: '#ff4db0',
    onPrimary: '#16000c',
    primarySoft: '#3a1028',
    secondary: '#c7b8ff',
    onSecondary: '#120c28',
    secondarySoft: '#1f1a33',
    magenta: '#ff3aa8',
    lavender: '#c7b8ff',
  },
} as const

/* ---------------------------------------------------------------- spacing */
// Tailwind's spacing scale multiplies one unit; density modes change the unit.
export const space = { comfortable: '0.25rem', compact: '0.2rem' } as const

/* ----------------------------------------------------------------- radius */
export const directions = {
  ink: {
    label: 'Ink',
    radius: { sm: '10px', md: '16px', lg: '24px', xl: '32px' },
    blob: '20px 26px 22px 18px / 22px 18px 26px 20px',
    fontDisplay: '"Bricolage Grotesque", ui-sans-serif, system-ui, sans-serif',
    fontBody: '"Bricolage Grotesque", ui-sans-serif, system-ui, sans-serif',
    space: space.comfortable,
    shadowScale: 1,
    displayStretch: '92%',
  },
  sonar: {
    label: 'Sonar',
    radius: { sm: '3px', md: '5px', lg: '7px', xl: '9px' },
    blob: '5px',
    fontDisplay: 'ui-sans-serif, system-ui, -apple-system, "Segoe UI", Roboto, sans-serif',
    fontBody: 'ui-sans-serif, system-ui, -apple-system, "Segoe UI", Roboto, sans-serif',
    space: space.compact,
    shadowScale: 0,
    displayStretch: '100%',
  },
  tide: {
    label: 'Tide',
    radius: { sm: '0px', md: '2px', lg: '2px', xl: '4px' },
    blob: '2px',
    fontDisplay: 'ui-serif, "New York", "Iowan Old Style", Georgia, serif',
    fontBody: 'ui-sans-serif, system-ui, -apple-system, "Segoe UI", Roboto, sans-serif',
    space: '0.28rem',
    shadowScale: 0.4,
    displayStretch: '100%',
  },
} as const
export type Direction = keyof typeof directions

/* ----------------------------------------------------------------- shadow */
const shadow = (s: number, dark: boolean) => {
  const a = (v: number) => (v * s * (dark ? 2.4 : 1)).toFixed(3)
  return {
    1: `0 1px 2px rgb(0 0 0 / ${a(0.06)}), 0 1px 1px rgb(0 0 0 / ${a(0.04)})`,
    2: `0 6px 16px -4px rgb(0 0 0 / ${a(0.1)}), 0 2px 4px rgb(0 0 0 / ${a(0.05)})`,
    3: `0 24px 48px -12px rgb(0 0 0 / ${a(0.22)}), 0 8px 16px -8px rgb(0 0 0 / ${a(0.12)})`,
  }
}

/* ------------------------------------------------------------------- type */
// Fluid modular scale. Each step interpolates between a size at 360px and a
// size at 1280px of the *nearest container* (cqi), falling back to the viewport.
export type Scale = { baseMin: number; baseMax: number; ratioMin: number; ratioMax: number }
export const scales = {
  steady: { baseMin: 15, baseMax: 17, ratioMin: 1.2, ratioMax: 1.25 },
  expressive: { baseMin: 15, baseMax: 18, ratioMin: 1.2, ratioMax: 1.38 },
} satisfies Record<string, Scale>
export const steps = [-2, -1, 0, 1, 2, 3, 4, 5] as const
export const fluidRange = { min: 360, max: 1280 }

const round = (n: number, p = 4) => Number(n.toFixed(p))
export function stepSize(scale: Scale, step: number, width: number) {
  const min = scale.baseMin * scale.ratioMin ** step
  const max = scale.baseMax * scale.ratioMax ** step
  const t = Math.min(1, Math.max(0, (width - fluidRange.min) / (fluidRange.max - fluidRange.min)))
  return min + (max - min) * t
}
export function stepClamp(scale: Scale, step: number, unit: 'cqi' | 'vw' = 'cqi') {
  const min = scale.baseMin * scale.ratioMin ** step
  const max = scale.baseMax * scale.ratioMax ** step
  const slope = (max - min) / (fluidRange.max - fluidRange.min)
  const intercept = min - slope * fluidRange.min
  const lo = Math.min(min, max)
  const hi = Math.max(min, max)
  return `clamp(${round(lo / 16)}rem, ${round(intercept / 16)}rem + ${round(slope * 100, 3)}${unit}, ${round(hi / 16)}rem)`
}
export const stepVar = (s: number) => `--step-${s < 0 ? `n${-s}` : s}`
export function scaleVars(scale: Scale, unit: 'cqi' | 'vw' = 'cqi') {
  return Object.fromEntries(steps.map((s) => [stepVar(s), stepClamp(scale, s, unit)]))
}

export const leading = { comfortable: { body: 1.6, heading: 1.12 }, compact: { body: 1.42, heading: 1.08 } }
export const measure = { narrow: '58ch', wide: '76ch' }

/* ----------------------------------------------------------------- motion */
export const duration = { instant: 0.08, quick: 0.14, base: 0.22, slow: 0.36, lazy: 0.6 } as const
export const ease = {
  standard: [0.2, 0, 0, 1],
  enter: [0.05, 0.7, 0.1, 1],
  exit: [0.3, 0, 0.8, 0.15],
  ink: [0.65, 0, 0.35, 1],
} as const
export const spring = {
  snappy: { type: 'spring', stiffness: 520, damping: 38, mass: 0.9 },
  squish: { type: 'spring', stiffness: 380, damping: 19, mass: 0.85 },
  gentle: { type: 'spring', stiffness: 170, damping: 26 },
} as const

/* --------------------------------------------------------------- CSS emit */
const kebab = (k: string) => k.replace(/[A-Z]/g, (m) => '-' + m.toLowerCase())
const block = (sel: string, vars: Record<string, string | number>) =>
  `${sel}{${Object.entries(vars)
    .map(([k, v]) => `${k}:${v}`)
    .join(';')}}`

function colorVars(mode: 'light' | 'dark', dir: Direction = 'ink') {
  const c = color[mode]
  const sh = shadow(directions[dir].shadowScale, mode === 'dark')
  return {
    ...Object.fromEntries(Object.entries(c).map(([k, v]) => [`--c-${kebab(k)}`, v])),
    '--sh-1': sh[1],
    '--sh-2': sh[2],
    '--sh-3': sh[3],
    'color-scheme': mode,
  }
}
function directionVars(dir: Direction) {
  const d = directions[dir]
  return {
    '--r-sm': d.radius.sm,
    '--r-md': d.radius.md,
    '--r-lg': d.radius.lg,
    '--r-xl': d.radius.xl,
    '--r-blob': d.blob,
    '--font-display': d.fontDisplay,
    '--font-body': d.fontBody,
    '--space': d.space,
    '--display-stretch': d.displayStretch,
  }
}

export function tokensCss() {
  const base = {
    ...scaleVars(scales.steady),
    '--leading-body': leading.comfortable.body,
    '--leading-heading': leading.comfortable.heading,
    '--measure': measure.narrow,
    '--font-mono': 'ui-monospace, "SF Mono", "JetBrains Mono", Menlo, Consolas, monospace',
    ...Object.fromEntries(Object.entries(duration).map(([k, v]) => [`--dur-${k}`, `${v * 1000}ms`])),
    ...Object.fromEntries(Object.entries(ease).map(([k, v]) => [`--ease-${k}`, `cubic-bezier(${v.join(',')})`])),
  }
  const out: string[] = []
  out.push(block(':root', { ...base, ...directionVars('ink'), ...colorVars('light') }))
  out.push(`@media (prefers-color-scheme: dark){${block(':root:not([data-theme="light"])', colorVars('dark'))}}`)
  out.push(block('[data-theme="light"]', colorVars('light')))
  out.push(block('[data-theme="dark"]', colorVars('dark')))
  for (const dir of Object.keys(directions) as Direction[]) {
    out.push(block(`[data-direction="${dir}"]`, directionVars(dir)))
    // Shadows depend on direction too.
    const l = shadow(directions[dir].shadowScale, false)
    const dk = shadow(directions[dir].shadowScale, true)
    out.push(block(`[data-direction="${dir}"]`, { '--sh-1': l[1], '--sh-2': l[2], '--sh-3': l[3] }))
    out.push(
      `@media (prefers-color-scheme: dark){${block(`:root:not([data-theme="light"]) [data-direction="${dir}"],:root:not([data-theme="light"])[data-direction="${dir}"]`, { '--sh-1': dk[1], '--sh-2': dk[2], '--sh-3': dk[3] })}}`,
    )
    out.push(block(`[data-theme="dark"][data-direction="${dir}"],[data-theme="dark"] [data-direction="${dir}"]`, { '--sh-1': dk[1], '--sh-2': dk[2], '--sh-3': dk[3] }))
  }
  out.push(block('[data-density="compact"]', { '--space': space.compact, '--leading-body': leading.compact.body, '--leading-heading': leading.compact.heading }))
  return out.join('\n')
}

export function applyTokens() {
  const el = document.createElement('style')
  el.id = 'inkwell-tokens'
  el.textContent = tokensCss()
  document.head.prepend(el)
}
