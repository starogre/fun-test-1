# Feel, design system and design lab

## Tokens first

One token module (Inkwell: `src/design/tokens.ts`) emits CSS variables and is the only place
values live. It holds:
- **Colour sets for light and dark:** stage (the reel's canvas), bg, surface, raised, sunken, line,
  strong line, fg, muted fg, primary + on-primary, secondary + soft secondary.
- **Colour roles.** Give each brand colour one job and write it down. Inkwell: primary = actions
  the user takes; secondary = the AI speaking; everything else grayscale; severity as shape plus
  label. With rules like these, every frame of the reel reads at a glance.
- **Type:** a fluid scale as `clamp(min, intercept + slope·cqi, max)` between 360 and 1280 px of
  the nearest container (not the viewport), plus density and measure settings.
- **Layout:** container breakpoints (Inkwell: 600 / 1024 / 1360).
- **Motion:** durations (80 / 140 / 220 / 360 / 600 ms), easings (standard, enter, exit, signature),
  springs (snappy, squish, gentle). Rule: springs for things you touch, tweens for things that
  appear. Reduced motion drops transforms but keeps opacity.

## Directions

Generate three directions on the same tokens (Inkwell: *Ink* soft and amorphous, *Sonar* dense
pro tool, *Tide* calm editorial), switchable live in the lab's top bar. Only radius, font and
spacing unit should differ; shared colour, motion and spacing keep them one system. Recommend one as
the default and say where the others still earn a place (dense tables, long reports).

## Lab pages

Each topic page shows its variations live inside resizable frames (real containers, so "360"
means a phone), with a collapsed Trade-offs panel giving rationale / use when / trade-off. Inkwell's
topics: Typography, Layout, Motion, Navigation, Page navigation, Lists and tables, Dashboard.

Finish with a critique pass over the whole lab (Inkwell removed eyebrows, side borders and excess
copy), and record the rationale per topic in a `DESIGN_NOTES.md`.

## Carrying the feel into the reel

The reel's palette object (`Pal` in Inkwell's `kit.tsx`) is a copy of the token colours for each
theme, plus the stage colour. The reel's springs, radii and font should match the chosen direction,
so the reel looks like the product, not like a separate ad.
