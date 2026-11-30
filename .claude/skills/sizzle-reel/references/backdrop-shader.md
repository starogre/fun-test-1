# Backdrop / atmosphere shader

## Review page first

1. Capture the reel's UI with a transparent stage at 3–4 moments (light and dark scenes, the end
   card): `scripts/capture-ui-layers.cjs`.
2. Copy `templates/backdrop-variants.html` next to those PNGs and the song. It stacks: stage colour
   → WebGL2 canvas → UI PNG, with scene chips, Play music (scenes follow the song), fill and
   strength sliders, a PS2-framebuffer toggle, Hide backdrop, and keys 1–5.
3. Write 4–5 fragment shaders that answer the brief's references. Inkwell's five:
   - **Silk Ribbons** (PS2 menu): translucent sine-warped bands with edge glints.
   - **Anti-grav Grid** (Wipeout): perspective floor `z = k / (horizon − y)`, grid lines via
     `fwidth`, one row per beat, horizon glow.
   - **Ether** (Xenogears): domain-warped fbm rising from a corner, posterised into 5 bands with
     Bayer dither.
   - **Scope Lines** (oscilloscope): 20 thin sine lines; the kick swells them and the swell rolls
     across a bar.
   - **Caustics** (PS2 underwater): the iterative-sine caustic on a perspective seabed. **The pick.**
4. Publish it, let the user pick or mix, and record the settings in the brief.

## PS2 framebuffer recipe

- Render at 640×360 and let the browser upscale with bilinear smoothing.
- Ordered dither on alpha: `bayer4(fragCoord)`, ±1/14.
- Quantise alpha to 24 levels; dim alternate lines by 12% (field lines).
- Low max alpha (Inkwell: 0.34 on light, 0.5 on dark) and a soft region mask filling the lower
  third to half: `1 − smoothstep(cov·0.55, cov·1.15, y)`.
- Colours: the two brand colours for that theme.

## Integration (`src/reel/backdrop.tsx`)

- One off-screen WebGL2 canvas (alpha off, `preserveDrawingBuffer`) draws the shader **with the
  stage colour baked in**, then `canvas.toBlob('image/jpeg', 0.92)` → object URL → `img.decode()` →
  shown as an SVG `<image>` over a plain stage rect. One frame in flight per palette, so it runs as
  fast as the device allows; old URLs are revoked after a delay. Without WebGL2 the plain stage
  colour stays.
- **Not `<foreignObject><canvas>`:** WebKit mispositions composited canvases inside scaled SVG,
  and the reel gets watched on iPhones.
- `<Backdrop dark opacity>` replaces each scene's stage rect **and its veil**, so UI that fades out
  fades into the atmosphere and the end card keeps it.
- It reads song time from a `SongT` context provided by the stage, so beat pulses stay on the beat.
- Export: expose `backdropSettled()` so the offline renderer waits for the right frame.
