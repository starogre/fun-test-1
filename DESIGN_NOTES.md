# Inkwell — design notes

Inkwell is a fictional AI-first security platform. Its analyst agent, **Ink**, is
an octopus: it triages alerts, explains them in plain words and proposes fixes a
human approves. The UI is grayscale. Magenta and lavender belong to the octopus
alone, so the only color on screen means "Ink is here".

## Aesthetic directions

Three directions, all built on the same token file (`src/design/tokens.ts`) and
switchable live from the lab's top bar.

### 1. Ink — soft & amorphous (default)
Large, uneven radii; blobs instead of pills; springy motion that settles with a
small overshoot; Bricolage Grotesque for headings and body. Feels like a
creature, not a cockpit.
- **Use for:** the product default. Security tools are stressful; softness lowers
  the temperature without lowering the information density much.
- **Trade-off:** the playful motion has to be disciplined (short, interruptible,
  off under reduced motion) or it reads as a toy.

### 2. Sonar — dense pro-tool
Small radii, hairline borders, no shadows, compact spacing unit, system UI
font with tabular numerals. Closer to a terminal.
- **Use for:** the alert queue and tables when analysts work a shift. Fits ~40%
  more rows per screen.
- **Trade-off:** loses the brand personality; easy to become every other SIEM.

### 3. Tide — calm editorial
Serif display (system `ui-serif`), generous measure, square corners, very little
chrome. Reads like a report.
- **Use for:** incident write-ups, weekly digests, exec views of Ink's summaries.
- **Trade-off:** too slow for operational screens; serif numerals don't align.

**Default:** Ink. Sonar is offered as a density mode for tables and dashboards,
Tide for long-form reading. The three share color, motion and spacing *tokens*,
only radius, font and spacing unit change.
