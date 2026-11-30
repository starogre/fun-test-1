/*
 * Render frames of a 3D model page into transparent PNGs for sprite sheets.
 *
 *   node render-sprites.cjs <page-url#render> <move> <fps> <from> <to> [outDir=sprites] [size=448] [face]
 *
 * The page must expose window.__ink.set(move, seconds, face) (any name works if you edit HOOK) and
 * hide its UI with a transparent background when the URL hash contains "render".
 * SwiftShader is slow: split long moves into chunks and run them in parallel.
 */
const { chromium } = require('playwright')
const fs = require('node:fs')
const [url, move, fps, from, to, outDir = 'sprites', size = '448', face] = process.argv.slice(2)
const HOOK = '__ink'
if (!url || !move) { console.error('usage: render-sprites.cjs <url> <move> <fps> <from> <to> [outDir] [size] [face]'); process.exit(1) }
;(async () => {
  fs.mkdirSync(outDir, { recursive: true })
  const S = Number(size)
  const b = await chromium.launch({ args: ['--use-gl=angle', '--use-angle=swiftshader', '--enable-unsafe-swiftshader'] })
  const p = await b.newPage({ viewport: { width: S, height: S } })
  await p.goto(url)
  await p.waitForFunction((h) => window[h], HOOK, { timeout: 60000 })
  await p.waitForTimeout(1500)
  for (let i = Number(from); i < Number(to); i++) {
    await p.evaluate(([h, n, u, f]) => new Promise((r) => { window[h].set(n, u, f || undefined); requestAnimationFrame(() => requestAnimationFrame(r)) }), [HOOK, move, i / Number(fps), face])
    await p.screenshot({ path: `${outDir}/${move}-${String(i).padStart(3, '0')}.png`, omitBackground: true, clip: { x: 0, y: 0, width: S, height: S }, timeout: 180000 })
  }
  console.log('done', move, from, to)
  await b.close()
})().catch((e) => { console.error('FAILED', e.message); process.exit(1) })
