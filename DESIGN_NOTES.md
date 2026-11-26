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

Color rules that make this work (updated: primary + secondary added after review):
- **Severity is shape, not hue.** Critical ◆ solid diamond, High ● solid dot,
  Medium ○ ring, Low dotted ring, always with a text label. Works for color-blind
  users and in print.
- **Emphasis is fill weight.** Primary actions, selected chips and the bulk bar
  are inverse (black on light, white on dark). Everything else is outline or tone.
- **Two brand colors, two jobs.** *Primary* (deep magenta, `#9b0f5f` light /
  `#d9418f` dark) marks actions **you** take: primary buttons, checked boxes,
  switches, the active nav icon, goal progress. *Secondary* (lavender, `#6b4fd8` /
  `#c7b8ff`) marks **Ink speaking**: the briefing, Ink's read, confidence, Ink's
  avatar. Everything else stays grayscale, so color always answers "who acts here?"
  Neither is used for severity or warnings; those stay shape + label.

---

## Topic notes

Each lab page has a collapsed **Trade-offs** toggle with the same content in
short form.

### 1. Typography — `/lab/typography`
The scale lives in `tokens.ts`: each step is
`clamp(min, intercept + slope·cqi, max)` between 360px and 1280px of the
*nearest container*, falling back to the viewport when there is none.

| Variation | Rationale | Use when | Trade-off |
|---|---|---|---|
| **Steady** (1.2 → 1.25) | Hierarchy without shouting | Queues, tables, settings | Headlines feel modest on big monitors |
| **Expressive** (1.2 → 1.38) | Headline carries the story | Incident write-ups, digests | Eats vertical space; h1 wraps sooner on tablets |
| **Bricolage** vs **System** vs **Serif + system** | One variable font (opsz + wdth + wght) gives personality at one request | Bricolage for Ink, System for Sonar, Serif for Tide | Bricolage costs ~40 KB and a font swap; System is free but faceless |
| **Comfortable / Compact**, **58ch / 76ch** | Density changes leading and the spacing unit, not font size | Compact for analysts on shift | Compact below 360px gets cramped |

Why `cqi` over `vw`: a heading in a 360px side panel on a 1440px screen should
size for 360px. The frames on the page are real containers, so what you see at
"360" is what a phone gets.

### 2. Layout — `/lab/layout`
| Variation | Rationale | Use when | Trade-off |
|---|---|---|---|
| **Fold** (bottom bar → rail → sidebar) | Nav is always one tap; grows labels and nesting as room allows | Default shell, 3–6 areas | Three renderings of one nav to keep in sync |
| **Top bar** | Gives charts full width | Few sections, report-like pages | No room for nesting; mobile hides nav in a drawer |
| **Split view** | Scan and read without losing your place | Triage | Pays off only ≥ 600px; becomes push navigation below |
| **Slots** | Same `AlertRow` in 300 / 460 / fill slots, three shapes via container queries | Anything reused in panels and pages | Each component owns its breakpoints; test them alone |

Breakpoints are container sizes: `@tablet` 600px, `@desk` 1024px, `@wide` 1360px.

### 3. Motion — `/lab/motion`
Tokens: durations `instant 80 · quick 140 · base 220 · slow 360 · lazy 600`;
easings `standard / enter / exit / ink`; springs `snappy / squish / gentle`.
Rule: **springs for things you touch, tweens for things that appear.**

| Demo | Rationale | Trade-off |
|---|---|---|
| **Squish vs Crisp** hover/press | Squish (overshoot) is the Ink personality; Crisp suits Sonar | Overshoot gets tiring on repeated bulk actions |
| **Skeleton vs Ink thinking** | Skeleton when the shape is known; octopus when the wait is AI work | Skeletons that don't match the result cause a jump |
| **Enter & exit** | New alerts squish in at the top; resolved ones slide out | Height animations reflow neighbors; keep lists short |
| **Card → detail** | Shared `layoutId` keeps identity across the jump | Expensive with many cards; never in tables |
| **Optimistic** | Flip state now, reconcile later; failure rolls back with a toast + Retry | Rollback must be loud or people trust a lie |

Reduced motion: `MotionConfig reducedMotion="user"` drops transforms and layout
animation but keeps opacity. CSS animations/transitions are zeroed under the
media query and under the in-app **Reduce motion** switch (`data-motion`). The
octopus stops morphing; the Ink page transition falls back to a fade.

### 4. Navigation — `/lab/navigation`
| Variation | Use when | Trade-off |
|---|---|---|
| **Bottom tabs** (mobile) | ≤ 5 areas used daily; thumb reach, always visible | Spends 64px forever |
| **Drawer** (mobile) | Many areas or deep nesting | Hidden nav gets used less; people lose their place |
| **Soft blob** active state | Ink default; a squishy fill that morphs between items | Low contrast in dark mode if `sunken` is too close to `bg` |
| **Ink fill** active state | Dense sidebars, fast scanning | Loud; competes with the page title |
| **Dot** active state | Keep labels unboxed (replaced the left bar, see critique) | Easy to miss at a glance |
| **⌘K palette** | Jump, act, or ask Ink a question inline | Invisible to new users, so the search field stays visible |

### 5. Page navigation — `/lab/breadcrumbs`
- **Fold the middle**: keeps first + as many trailing crumbs as *measure* to fit,
  hides the rest in a "…" menu. Works in any slot or font.
- **Parent only** on small containers: one "‹ m.chen" link. Loses depth; that's fine on a phone.
- **Back vs Up**: Back pops history (where you came from); Up and crumbs go
  to the hierarchical parent. The demo shows the history stack so the difference is visible.
- **Transitions**: Slide for push/pop (direction-aware), Fade through for
  sibling sections, **Ink** (clip-path reveal from the tap point) for opening
  something new. Never use Ink for back; it's the slowest.
- **Sticky header**: title and primary action condense into the bar once the
  real title scrolls away; secondary actions live in "⋯".

### 6. Lists & tables — `/lab/tables`
One `AlertsTable` component: search-as-you-type with match highlight, severity
chips, removable facet chips, saved views (plus "Save view" when you diverge),
sortable columns with `aria-sort`, column visibility, row selection with an
indeterminate header box, and a floating bulk bar with Undo.

| Variation | Use when | Trade-off |
|---|---|---|
| **Cards** below 600px | Phones; one thumb target per alert | ~5 rows per screen |
| **Stacked rows** below 600px | Every field matters (audits, billing) | Longest scroll; slow to compare one field across rows |
| **Dense · Sonar** | Analysts on big monitors | Smaller radius and spacing; must keep 44px rows when narrow |

Facets are a collapsible side panel at ≥ 1024px and a draggable bottom sheet
below that, with "Show N" as the commit button.

### 7. Dashboard — `/lab/dashboard`
Grid is 1 → 2 → 4 columns by container width, `grid-flow-dense` with per-widget
spans. **Arrange** turns on drag-to-reorder (drop on another card) plus
arrow buttons, so keyboard and switch users can reorder too.

| Widget | Notes |
|---|---|
| Ink briefing | One sentence and two actions. The only card with color (the octopus). |
| KPI | Number first, label second, delta as an arrow + %. Direction is spelled out, not colored. |
| Alerts closed | Stacked bars, one axis, 2px gap between segments, legend, hover/focus tooltip, **Table** toggle for screen readers. |
| Activity | Ink's actions are marked by its avatar, not by color. |
| Goals | Bar + target tick + one line on what's left. |
| Empty / error / loading | Every widget ships all three. Empty offers the one action that fills it. |

**Ink vs Sonar:** Sonar puts KPIs first and the briefing last; same widgets,
different tokens.

---

## Critique: removing AI-slop patterns

After building everything, I reviewed screenshots at 390 / 820 / 1280 / 1440 in
both themes and removed patterns that make UIs look machine-generated:

| Found | Where | Change |
|---|---|---|
| **Eyebrows** (small meta line above a heading) | Alert detail, split view, sticky header demo, type specimen | Title first; severity/status/age moved under it |
| KPI label above the number | Dashboard | Number leads; label and delta sit under it |
| **Side borders** | Timeline used a `border-l` rail; "Bar" nav indicator was a left accent bar | Timeline is plain rows with hairlines; indicator became a dot |
| **Too much text** | A lede paragraph on every lab page | Removed (one 5-word hint stays on Dashboard) |
| | Lab index rows had icon-in-a-circle + subtitle | Just large titles |
| | "vs last month" repeated on four KPI cards | Delta only; full text in `title` and for screen readers |
| | ⌘K page had a three-row explainer list | One hint: *Try "public bucket"* |
| Greeting headline ("Good afternoon, Maya") | Prototype overview | "Overview" |
| Card soup (shadow on every card) | Dashboard | Flat tonal cards with a hairline |
| Lens-shaped "blobs" | `%` radii on wide pills made footballs | Blob radius is uneven px values, organic at any aspect ratio |
| Hidden overflow | Tab rows on phones cut off with no hint | Fade on the overflowing edge; active tab scrolls into view |

Also kept out from the start: gradient text, emoji, sparkle icons, all-caps
tracked labels, purple-gradient heroes, three-feature-card rows.

---

## Recommended combination

- **Direction:** Ink everywhere; Sonar as a density toggle for the queue and
  for wall dashboards; Tide only for long-form reports.
- **Type:** Steady scale, Bricolage Grotesque, comfortable density, 58ch measure.
- **Shell:** Fold (bottom tabs → rail → sidebar with nested sections), soft-blob active state, ⌘K always available.
- **Lists:** `AlertsTable` with cards on phones, side facets on desktop and a sheet on mobile.
- **Detail pages:** folding breadcrumbs that become parent-only on phones, a sticky header that carries the primary action.
- **Motion:** squish springs on touch, fade-through between sections, slide on
  drill-in, optimistic actions with Undo. Ink reveal only for "open something new".
- **Dashboard:** Ink briefing first, then 2–4 KPIs, one chart, the activity feed.

The prototype at `/` is exactly this combination.

## Running it

```bash
npm install
npm run dev        # http://localhost:5173/#/  (prototype)   #/lab  (lab)
npm run build      # static build in dist/, works from any path (hash routing)
```
