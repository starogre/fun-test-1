/*
 * Export the reel as an MP4 (1920×1080, H.264 + AAC, music included).
 *
 *   npx vite --port 5179 &            # dev server (serves reel-render.html)
 *   REEL_SONG=public/reel/song.mp3 node render-reel.cjs [out.mp4] [fps]   (run from the repo root)
 *
 * Steps the reel frame by frame in headless Chromium and pipes PNGs into ffmpeg, so the result is
 * exact regardless of how fast the machine is. Needs Playwright's Chromium and ffmpeg on PATH.
 */
const { chromium } = require('playwright')
const { spawn } = require('node:child_process')
const path = require('node:path')

const out = process.argv[2] || 'exports/inkwell-reel.mp4'
const fps = Number(process.argv[3] || 30)
const url = process.env.REEL_URL || 'http://localhost:5179/reel-render.html'
const song = process.env.REEL_SONG || path.join(process.cwd(), 'public', 'reel', 'inky-octopus.mp3')

;(async () => {
  require('node:fs').mkdirSync(path.dirname(path.resolve(out)), { recursive: true })
  const browser = await chromium.launch({ args: ['--use-gl=angle', '--use-angle=swiftshader', '--enable-unsafe-swiftshader'] })
  const page = await browser.newPage({ viewport: { width: 1920, height: 1080 }, deviceScaleFactor: 1 })
  page.on('pageerror', (e) => console.error('page error:', e.message))
  await page.goto(url)
  await page.waitForFunction(() => window.__reel, null, { timeout: 60000 })
  const duration = await page.evaluate(() => window.__reel.duration)
  const frames = Math.round(duration * fps)
  const fade = 0.6

  const ff = spawn('ffmpeg', [
    '-y', '-loglevel', 'error',
    '-f', 'image2pipe', '-framerate', String(fps), '-c:v', 'png', '-i', '-',
    '-i', song,
    '-map', '0:v', '-map', '1:a',
    '-c:v', 'libx264', '-preset', 'slow', '-crf', '17', '-pix_fmt', 'yuv420p', '-tune', 'animation',
    '-c:a', 'aac', '-b:a', '256k', '-af', `afade=t=out:st=${(frames / fps - fade).toFixed(3)}:d=${fade}`,
    '-t', (frames / fps).toFixed(3), '-movflags', '+faststart', out,
  ], { stdio: ['pipe', 'inherit', 'inherit'] })

  const t0 = Date.now()
  for (let f = 0; f < frames; f++) {
    await page.evaluate((t) => window.__reel.set(t), f / fps)
    const png = await page.screenshot({ type: 'png' })
    if (!ff.stdin.write(png)) await new Promise((r) => ff.stdin.once('drain', r))
    if (f % fps === 0) process.stdout.write(`\r${f}/${frames} frames · ${Math.round((Date.now() - t0) / 1000)}s`)
  }
  ff.stdin.end()
  await new Promise((r, j) => ff.on('close', (c) => (c === 0 ? r() : j(new Error('ffmpeg exited ' + c)))))
  await browser.close()
  console.log(`\nWrote ${out} (${frames} frames at ${fps} fps, ${(frames / fps).toFixed(2)}s)`)
})().catch((e) => { console.error(e); process.exit(1) })
