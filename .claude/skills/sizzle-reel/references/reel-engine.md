# Reel engine

Inkwell's engine is `src/reel/` (kit.tsx, parts.tsx, story.tsx, measure.ts). Copy and re-skin it
rather than starting over when the new project is also React.

## Principles

- **One SVG at 1920×1080, a pure function of time.** `Stage({ t })` returns the frame for `t`. No
  timers, CSS animation or component state inside the stage. That makes scrubbing, chapters,
  `#review-t=` deep links and frame-exact export free.
- **Scenes are functions of local time** (`Day({ t })`, `Night({ n })`, `Morning({ m })`), composed by
  the stage with transitions between them.

## Kit

- `pr(t, a, b)`: 0→1 progress over [a, b], clamped. `win(t, a, b, d)`: fade in and out.
- `kf(t, [[t0, v0], …])`: linear keyframes. Easings `eIO`, `eOut`, `eIn`, `eBack`; `lerp`; and
  `spring(x) = 1 − e^(−6.5x)·cos(9x)` (about 10% overshoot).
- Camera: `camAt(t, keys)` → `{ x, y, s }`; `camT(cam)` gives the transform; `toScreen` maps
  world → screen so overlays can track objects under a moving camera.
- `Cursor` with a press squish; an `agent` variant (the AI's own tagged pointer).
- Ink transitions: `bloomBlobs(cx, cy, p, maxR, seed)` → circles merged by a `#goo` filter (blur +
  alpha threshold), used as a mask; a thin rim in the secondary colour drawn just ahead of the
  reveal. Keep the rim inside its card when masking a card.

## Hero object

`Hero({ t, keys, presses })`, where each key is `{ at, cx, cy, w, h, r, fill, L, dw, jump, hide, glide }`:
- Shape (centre, size, radius) springs between keys over `MORPH` = 0.55 s; fill crossfades.
- `L(localT)` is the content layer, drawn at design width `dw` and scaled to the box; contents swap
  instantly (the old one blurs and shrinks away in 0.12 s).
- `glide: { dur, arc }` replaces the spring with an ease-in-out on an arc, for long flights (a pill
  flying into a phone). Pick the arc so the path crosses nothing.
- `presses` add a press squish at click times; pair each with a cursor keyframe.

## Measured box model (`measure.ts`)

- `textW(str, size, weight)` measures in the real font via canvas `measureText`, cached and
  re-measured once the web font loads. `capTop` and `mid` place text by cap height.
- One spacing scale `SP` = 8 / 12 / 16 / 24 / 32 / 48. Every pill, bubble, chip, button and card
  gets its size from content plus padding; containers hug their content; bubbles size from the full
  text so typing never reflows.

## Choreography rules that held up

- Lift → transform → land: a widget leaves its real slot, does its thing as a close-up, and returns
  or travels on. The UI always shows where things came from.
- Compose on thirds; the camera pans and dims the desktop rather than hiding it.
- Every change is caused by something: a click, the AI's own cursor, a press. Real UI transitions
  (nav highlight springs, pages slide) instead of instant swaps.
- Signature transitions only at the moments that mean something; everything else is a morph or a
  camera move. Never fade the full frame to black mid-reel.
- When something "pops" or "disappears weirdly", give it a destination: the spinner became 3D Ink
  swimming into the briefing card; the chat closed into the avatar the 3D mascot then emerged from.

## Review loop

```bash
npx vite build && npx vite preview --port 4173 &
# screenshot each time into frames/, then:
python3 .claude/skills/sizzle-reel/scripts/contact-sheet.py frames/ sheet.png
```

Use the player's `#review-t=<song seconds>` deep link (opens paused, no overlay), select
`svg[role=img]`, and call `page.goto('about:blank')` between shots, because a hash-only change
doesn't reload. Look at transitions at three or four points, not just the start and end.
