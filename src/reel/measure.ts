import { FONT } from './kit'

/**
 * Text measurement in the real font, so pills, bubbles, chips and captions size
 * from their content with exact padding instead of guessed widths.
 * Cached; re-measures once the web font has loaded.
 */
const cache = new Map<string, number>()
let ctx: CanvasRenderingContext2D | null = null

export function textW(text: string, size: number, weight = 500) {
  const ready = typeof document !== 'undefined' && document.fonts?.check?.(`${weight} ${size}px "Bricolage Grotesque"`) ? 1 : 0
  const k = `${ready}|${weight}|${size}|${text}`
  const hit = cache.get(k)
  if (hit !== undefined) return hit
  if (!ctx && typeof document !== 'undefined') ctx = document.createElement('canvas').getContext('2d')
  let w = text.length * size * 0.52
  if (ctx) {
    ctx.font = `${weight} ${size}px ${FONT}`
    w = ctx.measureText(text).width
  }
  cache.set(k, w)
  return w
}

/** Baseline offset that visually centers a line of text on y (cap-height based). */
export const mid = (size: number) => size * 0.35
/** Distance from a text box's top edge to the first baseline (cap height). */
export const capTop = (size: number) => size * 0.72

/** One spacing scale for every component in the reel. */
export const SP = { xs: 8, sm: 12, md: 16, lg: 24, xl: 32, xxl: 48 } as const

/** Warm the font so the first measured frame is already correct. */
export function preloadFonts() {
  if (typeof document === 'undefined' || !document.fonts?.load) return
  for (const w of [400, 500, 560, 600, 620, 640, 650, 660, 680, 700]) document.fonts.load(`${w} 24px "Bricolage Grotesque"`)
}
