# Mascot in 3D, rendered to sprite sheets

Worked example: `experiments/octopus/index.html` (one HTML file, Three.js 0.160 from jsDelivr via
an import map). Published as its own artifact so the user could play with it on a phone.

## Build the model procedurally first

- A sculpted head from a deformed sphere; limbs as tubes along curves (Inkwell: planar spirals with
  sucker instances); eyes with iris, highlight and lids; a mouth.
- **Expressions via parameters, not morph targets:** lid height and angle, iris size, brow tilt,
  mouth curve. Inkwell faces: focused (default), fierce, sleepy, surprised, curious, happy.
- **Moves as pose functions** `pose(name, u)` returning a parameter set (body squash, arm curl and
  flare `f`, spin, lift). Inkwell moves: idle, spin, puff (jellyfish pulse), fierce, and `finale` —
  one continuous take where each segment starts on the previous segment's last keyframe, so a long
  hero moment has no seams.
- The look: soft atmospheric lighting, one key plus fill plus a rim, subsurface-ish skin from vertex
  colours. Iterate the look with the user on the live page (buttons for each move and face) before
  rendering anything.
- **Check extreme poses from the reel's camera angle.** The fierce pose exposed a gap under the
  mouth; the fix was a belly mesh driven by the flare amount (`smoothstep(f, 0.05, 0.6)`), so poses
  without the flare didn't change.

## Render hook

```js
let ov = null;
window.__ink = { set: (name, u, face) => { ov = { name, u, face }; } };
if (/render/.test(location.hash)) document.body.classList.add('render'); // hide UI, transparent bg
// in the frame loop: const T = ov ? ov.u : clock.getElapsedTime(); use ov.name / ov.face when set
```

## Render and pack

```bash
python3 -m http.server 4180 --bind 127.0.0.1 &        # serve the model page (local three.js copy is faster)
node .claude/skills/sizzle-reel/scripts/render-sprites.cjs http://127.0.0.1:4180/index.html#render finale 24 0 89 sprites/
python3 .claude/skills/sizzle-reel/scripts/pack-sheets.py sprites/ public/reel/ finale spin puff
```

- 448 px frames, transparent, 24 fps for moves (12 for idle), 8 per row, WebP quality 86.
- SwiftShader is slow; split long sequences into chunks (0–30, 30–60, 60–89) and run them in
  parallel in the background.

## Use in the reel

```tsx
const SHEETS = { spin: { n: 32, fps: 24 }, puff: { n: 27, fps: 24 }, finale: { n: 89, fps: 24 } }
// Ink3D crops frame f from the sheet with a nested <svg viewBox> over an <image> of the whole sheet.
```
Preload the sheets in the player. Use 3D at hero moments (large) and a matching 2D vector version
inside the UI (small), and hand off between them at the same size and position so the swap is
invisible.
