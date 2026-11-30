# How the Inkwell reel was made, start to finish

This is the whole pipeline behind the Inkwell design lab, prototype and sizzle reel: what was
built, in what order, how each piece works, and what we learned on the way. The reusable version
of it is the `sizzle-reel` skill in `.claude/skills/sizzle-reel/`, which interviews you about each
element and rebuilds the pipeline for a new product, brand and feel.

| # | Phase | Output | Main files |
|---|---|---|---|
| 1 | Brand and design system | Tokens, three aesthetic directions, color roles | `src/design/tokens.ts`, `DESIGN_NOTES.md` |
| 2 | Design lab | Seven topic pages, each with variations and trade-offs | `src/pages/lab/*` |
| 3 | Tappable prototype | Desktop + phone app on mock data | `src/app/Prototype.tsx`, `src/data/mock.ts` |
| 4 | Reel plan | Script, focus areas, shot list, pacing, PMM critiques | `REEL.md` (steps 1–6) |
| 5 | Reel engine | A 1920×1080 SVG where every frame is a pure function of time | `src/reel/kit.tsx`, `parts.tsx`, `story.tsx`, `measure.ts` |
| 6 | 3D mascot | Procedural Three.js octopus, rendered to sprite sheets | `experiments/octopus/index.html`, `public/reel/ink-*.webp` |
| 7 | Music sync | Song-time → story-time map pinned to downbeats | `story.tsx` (`SYNC`), `public/reel/inky-octopus.mp3` |
| 8 | Story pass | Domain-true user story (MDR), consistent numbers, undo everywhere | `story.tsx`, `mock.ts`, `Prototype.tsx` |
| 9 | Backdrop shader | Five variants reviewed, PS2 caustics shipped | `src/reel/backdrop.tsx` |
| 10 | Player | Play/pause, scrub, chapters, loop, mute, fullscreen, deep links | `src/reel/Reel.tsx` |
| 11 | Video export | Frame-exact MP4 with the music | `reel-render.html`, `src/reel/render.tsx`, `scripts/render-reel.cjs` |

Stack: Vite + React + TypeScript + Tailwind v4 + Framer Motion for the lab and prototype; plain
SVG + React for the reel; Three.js 0.160 for the 3D mascot; WebGL2 for the backdrop; Playwright +
ffmpeg for rendering. Everything was published as private claude.ai artifacts for review on a
phone.

---

## 1. Brand and design system

**Premise.** Inkwell is a fictional AI-first MDR (managed detection and response) product. Its
analyst agent, Ink, is an octopus. The UI is grayscale; color belongs to the octopus.

**Color roles, not just colors.** Two brand colors, each with one job, so color always answers
"who acts here?":
- *Primary* (deep magenta `#9b0f5f` light / `#d9418f` dark): actions **you** take.
- *Secondary* (lavender `#6b4fd8` / `#c7b8ff`): **Ink speaking**.
- Severity is shape plus label (◆ ● ○ dotted), never hue.

**Three aesthetic directions on one token file**, switchable live: *Ink* (soft, amorphous, springy,
Bricolage Grotesque; the default), *Sonar* (dense pro tool), *Tide* (calm editorial). They share
color, motion and spacing tokens; only radius, font and spacing unit change.

**Tokens:** fluid type scale in `cqi` (container units, not `vw`), container breakpoints
(600 / 1024 / 1360), motion durations (80 / 140 / 220 / 360 / 600 ms), easings, and springs
(snappy / squish / gentle). Rule: *springs for things you touch, tweens for things that appear.*
Reduced motion is honored everywhere.

## 2. Design lab

Seven topic pages, each showing variations live inside resizable frames with a collapsed
Trade-offs panel: Typography, Layout, Motion, Navigation, Page navigation (breadcrumbs), Lists
and tables, Dashboard. Every topic got a critique pass (remove eyebrows, side borders, excess
copy). The rationale lives in `DESIGN_NOTES.md`.

## 3. Tappable prototype

A working app on mock data (`src/data/mock.ts`): overview dashboard with Ink's briefing, alerts
queue, alert detail with Ink's read and evidence, assets, billing, a ⌘K palette with Ask Ink, and
the same flows at phone width. Later it was brought in line with the reel's story (section 8) so the
reel and the product say the same thing: the same people, times, counts and actions.

## 4. Reel plan

Written in `REEL.md` and revised 16 times. Each step was drafted, critiqued from the seat of a
product marketing manager (PMM), then revised:
1. **Script:** a feature tour was rejected for a story ("one night at Halyard Freight").
2. **Focus areas:** the product message and the design message for each beat.
3. **Screens and widgets:** which real components appear, and new ones built for the reel (the
   confidence ring, the sign-in map).
4. **Pacing:** seconds per beat, transitions, and the time each headline needs on screen.
5. **Animation notes:** one clock, ink masks, camera, reduced motion.
6. **Review:** a contact sheet of rendered frames, then fixes.

The structure went through six visual languages before settling. What survived:
- **One morphing hero object** driven by a cursor: spring-snapped shape (about 0.55 s, about 10%
  overshoot), instant content swaps, small parts snapping in.
- **Real UI in a real place:** widgets lift out of the actual desktop, transform as a close-up, and
  land back in their slot or fly to the phone. *Lift → transform → land.*
- **Composition on thirds**, with a camera that pans and dims rather than cuts.
- **Day → night → dawn as the story spine.** Ink masks (goo-filtered blob blooms) are kept for the
  two theme changes, each starting from the thing that caused it.
- **Captions belong to the UI:** under the window, aligned to its edge, or beside the hero.

## 5. Reel engine

- **Pure function of time.** `StoryStage({ t })` returns an SVG for any `t`, so scrubbing, chapters,
  deep links (`#review-t=12.5`) and offline rendering are exact.
- **Kit (`kit.tsx`):** `pr` (progress over a range), `kf` (keyframes), easings (`eIO`, `eOut`,
  `eIn`, `eBack`), `spring`, `lerp`, camera (`camAt`, `camT`, `toScreen`), `Cursor` (a person's or
  Ink's own), `Btn`, `Card`, `Spark`, `Blobs` + `bloomBlobs` + the `#goo` filter for ink masks.
- **Hero (`story.tsx`):** keyframes `{ at, cx, cy, w, h, r, fill, L: layer }`. Shapes spring
  between keys, layers swap content, and `glide: { dur, arc }` replaces the spring with a long
  ease-in-out on an arc for flights across the frame.
- **Measured box model (`measure.ts`):** text is measured in the real font with canvas
  `measureText`, placed by cap height, and padded on one spacing scale (8 / 12 / 16 / 24 / 32 / 48),
  so every pill, bubble and card hugs its content evenly.
- **Review loop:** Playwright opens `#review-t=…` deep links, screenshots the SVG, and Pillow tiles
  the shots into contact sheets. Every change was checked this way before publishing.

## 6. 3D mascot

- **Model (`experiments/octopus/index.html`):** procedural Three.js, with no imported meshes. A
  sculpted head, eight planar-spiral tentacles with suckers, lid-driven expressions (focused,
  fierce, sleepy, surprised, curious, happy), soft atmospheric lighting, and an interactive page with
  buttons for each move.
- **Moves:** idle, spin, jellyfish puff, fierce pose, and `finale`, one continuous take (spin →
  crouch → fierce → relax → jellyfish jet) where each segment starts on the last one's keyframe, so
  there are no seams.
- **Render hook:** `window.__ink.set(move, seconds, face)` freezes a moment, and `#render` hides
  the UI. Playwright with SwiftShader WebGL screenshots transparent 448 px frames, and Pillow
  packs them 8 per row into WebP sheets (spin 32, puff 27, finale 89 frames at 24 fps).
- **In the reel:** `Ink3D` crops one frame from a sheet with a nested SVG viewport. Large 3D
  appears for hero moments (the scan, the end card); a matching small 2D Ink appears inside the UI.
- **Lessons:** iterate the look on the live page first and re-render sheets last. Check extreme
  poses from the camera angle the reel uses: the fierce pose showed a gap under the mouth, fixed with
  a belly mesh driven by the pose's flare amount, so other poses are unchanged.

## 7. Music sync

- Track: "Inky Octopus", liquid drum & bass, 174 BPM, 40 s. One bar is 240 / 174 = 1.379 s.
- **The player clock is song time.** A piecewise-linear `SYNC` map converts song time to story
  time, pinning story beats to downbeats: nightfall on bar 8, the respond hand-off on the bar-15
  lift, dawn on bar 18, and the end-card pop on the bar-24 hit; 1:1 after that. Only the night
  scene speeds up noticeably (+11.6%).
- While playing, `audio.currentTime` is the master clock, with a frame clock as fallback.
- **Timing lock:** once the ending fit the music, the overall timing froze. Every later fix happens
  inside existing beats; pins and everything after the final hit never move.

## 8. Story pass (domain truth)

A critique against real MDR user stories found three problems, all fixed:
1. **One consistent night:** the same times, counts and names everywhere (43 alerts, 41 closed,
   2 contained; Rotterdam 03:06, Lagos 03:10, contained 03:12).
2. **Pre-empt is a real coverage gap:** 107 laptops without the endpoint agent; Ink suggests
   deploying through Intune; the number visibly climbs 78 → 95%.
3. **AI-native means trusted action, shown why, with undo:** Ink contains the threat itself, a SOC
   analyst co-signs, and the phone gets a silent record with Undo. Nobody triages at 3am.

The prototype's mock data and screens were then updated to tell the same story.

## 9. Backdrop shader

- **Brief:** a faint, wavy, 2000s PS2-era layer behind all UI, filling a third to a half of the
  frame (references: Wipeout, Xenogears).
- **Review page first:** UI frames captured with a transparent stage, five live WebGL2 variants
  behind them (Silk Ribbons, Anti-grav Grid, Ether, Scope Lines, Caustics), scene switching, fill
  and strength sliders, a PS2-framebuffer toggle, and the track playing so the kick pulse was audible.
  The pick was **Caustics + PS2 framebuffer**.
- **PS2 framebuffer recipe:** render at 640×360, 4×4 Bayer ordered dither on alpha, 5-bit alpha
  quantize, alternate-line dimming (field lines), and a bilinear upscale to 1080p.
- **Integration:** an off-screen WebGL2 canvas with the stage color baked in → JPEG blob → SVG
  `<image>`, with one frame in flight per palette. It replaces each scene's stage rect *and* its veil,
  so fading UI fades into the water. It runs on song time, so the kick stays on the beat. A canvas in
  `<foreignObject>` was avoided because WebKit mispositions it on phones.

## 10. Player

`Reel.tsx`: click-to-play poster, play/pause, a scrubber with chapter ticks and descriptions, loop,
mute (persisted, **M** key), fullscreen, keyboard (Space, ← →), `#t=` and `#review-t=` deep links,
and sprite-sheet preloading. Under reduced motion nothing autoplays and ink masks become crossfades.

## 11. Video export

`reel-render.html` (dev only) draws one 1920×1080 frame and exposes `window.__reel.set(t)`, which
resolves once the frame is fully drawn: React has committed, sprites are decoded, and the backdrop
frame is on screen. `scripts/render-reel.cjs` steps it at 30 fps in headless Chromium, pipes PNGs
into ffmpeg with the song, and writes H.264 + AAC with `+faststart` and a 0.6 s audio fade. It's
frame-exact however slow the machine is; about 3 minutes for 38 s.

---

## Working rules that paid off

- **Critique every draft from a named seat** (PMM at a trade show, motion editor, MDR buyer) before
  revising, and keep the critique in the doc.
- **Show, don't tell:** prefer receipts (confidence, evidence, a human co-sign, undo) over claims.
- **Review on the device people will use:** publish private artifacts and check them on a phone.
- **Offer 4–5 variants for any look decision**, behind the real UI and with the real music, then
  build only the pick.
- **Lock timing once it fits the music.** Polish inside beats.
- **Keep the product and the reel telling the same story:** the same data, names and times.
