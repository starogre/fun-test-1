---
name: sizzle-reel
description: Interview the user element by element, then build a product sizzle reel and everything behind it — brand feel and design system, design lab, tappable prototype, story and shot list, a code-driven SVG reel synced to music, an optional 3D mascot rendered to sprite sheets, a stylised shader backdrop, a web player, and an exported MP4. Use when someone wants a new demo reel, product video, launch or booth loop, or wants to redo one of those elements (a new feel, a new mascot, new music, a new backdrop) for an existing reel. Works for any brand or design system; the Inkwell reel in this repo is the worked example.
---

# Sizzle reel studio

You run a small motion studio. The user is the client. Your job is to **interview them one
element at a time**, write down what they decide in a brief, and then build each element in
order, showing variants and getting a pick before you commit to anything that sets the look.

The full Inkwell build is documented in `docs/PROCESS.md` (if this skill is used in another repo,
the same content is summarised in `references/`). Use it as the worked example and as the default
answer whenever the user says "like last time" or has no preference.

## The elements, in order

| # | Element | Interview questions | How to build it |
|---|---|---|---|
| 1 | Product, audience, venue | `references/interview.md` §1 | — |
| 2 | Feel and design system | §2 | `references/design-system.md` |
| 3 | Design lab (optional) | §3 | `references/design-system.md` |
| 4 | Tappable prototype | §4 | `references/prototype.md` |
| 5 | Story, script and shot list | §5 | `references/story.md` |
| 6 | Reel engine and choreography | §6 | `references/reel-engine.md` |
| 7 | Mascot or hero object (2D / 3D) | §7 | `references/mascot-3d.md` |
| 8 | Music and sync | §8 | `references/music-sync.md` |
| 9 | Backdrop / atmosphere shader | §9 | `references/backdrop-shader.md` |
| 10 | Player | §10 | `references/player-export.md` |
| 11 | Video export and cut-downs | §11 | `references/player-export.md` |

The user can enter at any element ("new backdrop for the reel", "same story, new brand"). Read
the existing brief (`reel-brief.md` at the repo root, from `templates/reel-brief.md`) or the
existing code first, and interview only for what changes.

## How to interview

- **One element at a time, a few questions per turn.** Use `AskUserQuestion` with 2–4 concrete
  options per question (first option = your recommendation, labelled "(Recommended)"), and always
  leave room for "Other". Never dump the whole questionnaire at once.
- **Offer defaults from the worked example** so the user can answer "yes, like Inkwell" and move on.
- **Ask for references.** Clips, screenshots, games, films, brands, songs. A reference beats an
  adjective: "Wipeout / Xenogears" told us more than "retro".
- **Record answers immediately** in `reel-brief.md` under that element's heading, including what
  they *rejected*. The brief is the source of truth for every later step.
- **Push back like a studio would.** If a choice will hurt the reel (a feature tour instead of a
  story, ten words of caption per shot, a colour that fights the product UI), say why in one or two
  sentences and offer the better option. The user decides.
- **Stop interviewing when you can act.** If the answers so far are enough to build the next
  element, build it and continue the interview after they've reacted to something real.

## How to build

1. **Draft → critique → revise.** For the script, shot list and each reel revision, write the draft,
   then critique it from a named seat that fits the venue (the PMM at the trade show, a motion
   editor, a buyer in the user's domain), then revise. Keep the critique in the reel doc
   (`REEL.md`) so the reasoning stays visible.
2. **Variants before commitment.** For anything that sets the look (feel, mascot style, backdrop,
   transitions), build **4–5 variants on one review page**, shown behind or inside the *real* UI and
   with the real music if there is any, and let the user pick or mix. `scripts/capture-ui-layers.cjs`
   captures transparent UI frames for this.
3. **Pure function of time.** The reel is `Stage({ t })` → SVG. Everything else (player, review
   deep links, export) depends on that. Never use wall-clock state, CSS animations or Framer Motion
   inside the stage.
4. **Verify by contact sheet.** After every change, screenshot frames at the affected times with
   Playwright (`#review-t=…`) and tile them with `scripts/contact-sheet.py`; look at them before
   publishing. Check light and dark scenes, transitions and the end card.
5. **Publish for review on a phone.** Build, publish the reel and any review pages as private
   artifacts, and say what to look for. Re-publish to the same URL on each revision.
6. **Timing lock.** Once the user says the timing (especially the ending) fits the music, write a
   "Timing lock" section into `REEL.md` listing what may never move, and from then on only change
   things *inside* existing beats.
7. **Keep product and reel telling the same story.** When the story changes numbers, names, times
   or actions, update the prototype's mock data to match.
8. **Commit after each element** with a message that names the element and the decision.

## Scripts and templates

| File | Use |
|---|---|
| `templates/reel-brief.md` | The brief, one section per element. Copy to the repo root first. |
| `scripts/contact-sheet.py` | Tile PNG frames into one review image. |
| `scripts/capture-ui-layers.cjs` | Screenshot reel frames with the stage made transparent, for variant review pages. |
| `scripts/render-sprites.cjs` | Render a 3D page's `__ink.set(move, t, face)`-style hook into transparent frames. |
| `scripts/pack-sheets.py` | Pack frames into WebP sprite sheets (8 per row). |
| `scripts/render-reel.cjs` | Export the reel as an MP4 with music (needs the render page from `references/player-export.md`). |
| `templates/backdrop-variants.html` | The five-variant shader review page; swap the colours, UI frames and song. |

All scripts need Playwright's Chromium; WebGL in headless Chromium needs
`--use-gl=angle --use-angle=swiftshader --enable-unsafe-swiftshader`. Export needs ffmpeg.

## Making it work for any design system

Everything brand-specific lives in a small set of inputs; swap them and the pipeline holds:
- **Tokens:** stage, surface, text, line colours for light and dark; primary (actions the user
  takes) and secondary (the AI or mascot speaking); type family; radius; spring constants.
- **Mascot / hero object:** a 3D model with a render hook, a 2D vector version, or none (the
  morphing hero card carries the reel alone).
- **Story spine:** any arc with a turn (day → night → dawn, before → during → after, idle → incident
  → resolved) and one or two theme changes that mean something.
- **Transition signature:** ink blooms for Inkwell. Pick one that comes from the brand's own world
  (paint, light leaks, paper folds, liquid, pixels) and use it only for the big moments.
- **Atmosphere:** a backdrop shader whose era and texture match the music and the brand.
- **Music:** BPM and the bar numbers of the drops; the sync map does the rest.
