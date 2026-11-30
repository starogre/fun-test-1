/*
 * Screenshot reel frames with the stage made transparent, so effects can be previewed behind the UI.
 *
 *   node capture-ui-layers.cjs <reel-url> <outDir> name=t [name=t ...]
 *   e.g. node capture-ui-layers.cjs http://localhost:4173/reel.html ui day=6.5 night=20.2 end=35.6
 *
 * Uses the player's #review-t=<t> deep link. Full-frame rects filled with a stage colour (STAGES)
 * are hidden; a full-frame veil at opacity ~1 hides everything under it (so an end card over a
 * veiled scene comes out clean). Edit STAGES to match the reel's palette.
 */
const { chromium } = require('playwright')
const fs = require('node:fs')
const STAGES = ['#070707', '#e9e9e7', '#050505', '#000']
const [base, outDir, ...shots] = process.argv.slice(2)
;(async () => {
  fs.mkdirSync(outDir, { recursive: true })
  const b = await chromium.launch({ args: ['--use-gl=angle', '--use-angle=swiftshader', '--enable-unsafe-swiftshader'] })
  const p = await b.newPage({ viewport: { width: 1920, height: 1300 } })
  for (const s of shots) {
    const [name, t] = s.split('=')
    await p.goto('about:blank')
    await p.goto(`${base}#review-t=${t}`)
    await p.waitForTimeout(1800)
    await p.evaluate((STAGES) => {
      document.documentElement.style.background = 'transparent'; document.body.style.background = 'transparent'
      document.querySelectorAll('*').forEach((e) => { if (!(e instanceof SVGElement)) e.style.background = 'transparent' })
      const svg = document.querySelector('svg[role=img]')
      svg.querySelectorAll('rect').forEach((r) => {
        if (+r.getAttribute('width') !== 1920) return
        if (r.getAttribute('opacity') && +r.getAttribute('opacity') > 0.99) { while (r.previousSibling) r.previousSibling.remove() }
        if (STAGES.includes((r.getAttribute('fill') || '').toLowerCase())) r.setAttribute('fill-opacity', '0')
      })
      svg.querySelectorAll('image').forEach((i) => { if (+i.getAttribute('width') === 1920) i.remove() }) // backdrop frames
    }, STAGES)
    await p.waitForTimeout(200)
    await (await p.$('svg[role=img]')).screenshot({ path: `${outDir}/${name}.png`, omitBackground: true })
    console.log(name, t)
  }
  await b.close()
})()
