# Player and video export

## Player (Inkwell: `src/reel/Reel.tsx`)

- The SVG stage scales to the container width (`viewBox` 1920×1080). A poster frame plus a large
  play button; click the stage to toggle.
- Controls: play/pause, time readout, a scrubber with chapter ticks, chapter buttons with
  one-sentence descriptions, loop, mute (persisted, M key), fullscreen.
- Keyboard: Space play/pause, ← → seek 5 s, M mute.
- Deep links: `#t=12.5` opens paused on that frame; `#review-t=12.5` also hides the overlay, for
  screenshots.
- Preload sprite sheets and fonts on mount so the first frames never flash.
- Reduced motion: no autoplay; signature transitions become crossfades.
- Publishing as an artifact: build with Vite (`base: './'`, a separate `reel.html` entry), publish
  the HTML with its hashed assets in `files`, and set old hashed files to `null` on republish.

## Offline render page

A dev-only HTML entry (`reel-render.html` → `src/reel/render.tsx`) that:
1. waits for `document.fonts.ready` and decodes every sprite sheet;
2. renders `<svg width=1920 height=1080><Defs/><Stage t calm={false}/></svg>` inside the same
   providers as the app;
3. exposes `window.__reel = { duration, set(t) }`, where `set` does `flushSync(setT(t))`, waits a
   frame, awaits `backdropSettled()`, then waits two more frames.

## Export (`scripts/render-reel.cjs`)

```bash
npx vite --port 5179 &
node .claude/skills/sizzle-reel/scripts/render-reel.cjs exports/reel.mp4 30
```

Steps every frame in headless Chromium (SwiftShader WebGL flags), pipes PNG screenshots into
`ffmpeg -f image2pipe` with the song, and encodes H.264 `yuv420p` CRF 17 `-tune animation` +
AAC 256k, `+faststart`, with the exact duration and a 0.6 s audio fade at the end. Frame-exact
regardless of machine speed (Inkwell: 1,137 frames in about 3 minutes). Keep `exports/`
git-ignored, and send the file to the user.

Variants: `fps` 60 for smoother motion; a 4K render by setting the viewport and SVG to 3840×2160;
cut-downs by rendering a time range (add `start` / `end` arguments) and fading the audio at both
ends.
