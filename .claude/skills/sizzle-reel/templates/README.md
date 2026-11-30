# Templates

- `reel-brief.md`: the interview brief. Copy to the repo root as `reel-brief.md`.
- `backdrop-variants.html`: the shader review page used for Inkwell. It expects `ui/day.png`,
  `ui/night.png`, `ui/morning.png`, `ui/end.png` (from `scripts/capture-ui-layers.cjs`) and the song
  next to it. To reuse it: change `SCENES` (names, stage colours, dark flag), `COL` (brand colours
  for light and dark), `sceneAt` (scene boundaries in song time), `DURATION` and `BEAT`, the
  `<audio src>`, and replace the five `FX` shaders with ones that answer the new brief. Publish it with
  the PNGs and song in `files`.
