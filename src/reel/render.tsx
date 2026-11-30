import { useState } from 'react'
import { flushSync } from 'react-dom'
import ReactDOM from 'react-dom/client'
import { PrefsProvider } from '../design/prefs'
import { applyTokens } from '../design/tokens'
import { backdropSettled } from './backdrop'
import { Defs, H, W } from './kit'
import { preloadFonts } from './measure'
import { DURATION, SHEET_URLS, StoryStage } from './story'

/*
 * Offline renderer for the reel (see scripts/render-reel.cjs). Draws one frame at a fixed 1920×1080
 * and exposes window.__reel.set(songT), which resolves once that frame is fully drawn: React has
 * committed, sprite sheets are decoded and the caustics backdrop for that instant is on screen.
 */
applyTokens()

let setT: (t: number) => void = () => {}
function Frame() {
  const [t, set] = useState(0)
  setT = set
  return (
    <svg width={W} height={H} viewBox={`0 0 ${W} ${H}`} style={{ display: 'block' }}>
      <Defs />
      <StoryStage t={t} calm={false} />
    </svg>
  )
}

const raf = () => new Promise<void>((r) => requestAnimationFrame(() => r()))

async function boot() {
  preloadFonts()
  await document.fonts.ready
  await Promise.all(SHEET_URLS.map((u) => { const i = new Image(); i.src = u; return i.decode().catch(() => {}) }))
  ReactDOM.createRoot(document.getElementById('root')!).render(<PrefsProvider><Frame /></PrefsProvider>)
  await raf()
  ;(window as unknown as { __reel: unknown }).__reel = {
    duration: DURATION,
    async set(t: number) {
      flushSync(() => setT(t))
      await raf()            // effects run → backdrop frame requested
      await backdropSettled()
      await raf(); await raf() // backdrop's new image committed and painted
    },
  }
}
boot()
