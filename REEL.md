# Inkwell — Black Hat reel

A ~60 second, loopable, sound-off product reel for the booth screen and the
website. Rendered live as SVG (`/reel`, `reel.html`), driven by one clock, so it
can be scrubbed, paused and chaptered like a video.

Each step below was drafted, then critiqued from the seat of a product marketing
manager prepping for Black Hat, then revised. The critiques are kept so the
reasoning is visible.

## Revision 8 · component structure pass

**Feedback:** the person's chat bubble and the dialog didn't have even padding;
check every component in the reel.

**Cause:** pills, bubbles, chips, captions and buttons used hard-coded widths and
eyeballed text offsets, so padding varied with each label and containers had empty
bands.

**Fix:** a shared box model for the whole reel (`src/reel/measure.ts`):
- Text is **measured in the real font** (canvas `measureText`, cached, re-measured
  once Bricolage loads), so every pill, bubble, chip, button, tooltip and caption
  is sized from its content plus fixed padding.
- Text is placed by **cap height**, so it is optically centered in its box.
- **One spacing scale:** 8 / 12 / 16 / 24 / 32 / 48. Hero cards inset 48 (map 40),
  chat 32, dashboard cards 28, phone screens on a 20 gutter.
- **Containers hug content:** the chat panel, Ink's bubble, the suggestion card,
  Ink's read card and the phone's Ink box take their height from what is inside.
- Bubbles are sized from the **full** text, so typing never reflows them.
- "Approved" / "Disabled" states center the check and label as one group.
- Activity rows are fitted to the space left of the timestamp.

| Component | Before | After |
|---|---|---|
| User chat bubble | fixed 290 wide, text centered by guess | text + 16 on every side |
| Ink chat bubble | fixed 760 × 200, empty lower band | text + 20 on every side |
| Chat panel | 640 tall, uneven insets | 32 inset, height from content |
| Buttons and chips | fixed widths | label + even padding |
| Coverage / suggestion / read cards | mixed 40–60 insets | 48 on every side |
| Dashboard cards | 50 top vs 28 left | 28 on every side |
| Phone detail | mixed 14 / 20 gutters, empty box space | 20 gutter, box hugs content |

## Revision 7 · Ink in 3D and 2D, sized to the moment (current)

**Feedback:** remove the eye bags and blush; richer, less translucent head; quicker,
snappier moves; use the 3D Ink and a matching 2D version in the reel at small,
medium or large sizes depending on the moment.

| Size | Version | Where |
|---|---|---|
| **Large** | 3D, pre-rendered sprite sheets from the real model | Intro: springs out of the ink splash, spins, shrinks into the Scan button's icon. End card: pops out of the collapsing chat, strikes the fierce pose, relaxes above the wordmark. |
| **Medium** | 3D | Rides the triage sweep with a jellyfish jet pulse. |
| **Small** | 2D, redrawn to match the chibi | Every UI appearance: sidebar logo, briefing card, chat avatar, Ink's read, phone notification, activity feed. |

**Ending (updated):** the end card is one continuous 3D take, rendered as a single
89-frame sheet (`ink-finale.webp`) from the model's `finale` move: spin → crouch →
fierce burst and hold → relax → jellyfish jet, with the face easing focused → fierce
→ focused. Every segment starts on the previous segment's last keyframe, so there
are no seams. On the jet squeeze Ink launches up and out of frame, a black ink plume
blooms from the launch point and floods the screen, and the reel ends on black. The
opening now blooms the light canvas out of that black, so the loop is seamless.

The 3D frames are rendered from `experiments/octopus` through its `window.__ink`
hook into transparent 448px frames, packed 8 per row as WebP sheets in
`public/reel/` (spin, puff and fierce at 24 fps, idle at 12 fps). The reel crops one
frame at a time with a nested SVG viewport, and the player preloads the sheets.

**PMM critique:** the mascot now carries the brand at the two moments people
remember (the open and the close) without competing with the product in the
middle, where the small 2D Ink just does its job inside the UI.

## Revision 6 · day → night → dawn on the real product (current)

**Feedback:** smoother, but bring back the dynamic motion of widgets going into the
real desktop platform and the mobile UX; it should show real UI; less dead-center
snapping; use ink or masks to switch light ↔ dark *at the right moments*.

### Critique of v5 (motion-graphics animator + storytelling)
| Problem | Why it hurts |
|---|---|
| Widgets float in a void | No sense of place: nobody can tell this is a desktop platform and a phone app. |
| Dead-center for 35 s, no camera | The eye never travels; nothing to compose against; no thirds, no depth. |
| Same beat length, same snap, every time | No rhythm, so no build and no climax. Everything is equally important, so nothing is. |
| Pre-empt / Detect / Respond is a caption prefix | A list, not a story. There's no "when" and no stakes. |
| Keep | Spring snapping, cursor-caused changes and instant content swaps. They become the *transitions inside the UI* instead of the whole show. |

### Story: one day at Halyard, as a loop
| Act | Theme | What moves |
|---|---|---|
| **Day · Pre-empt** | Light | Ink drop → Ink → "Scan for gaps" → spinner flies into Ink's avatar as **the desktop assembles around it** (establishing shot). Camera eases in; the **coverage widget lifts out of the grid** to the right third (camera drifts left, dashboard dims), becomes the close-up 78 → 95%, morphs into Ink's suggestion, *Disable*, then **flies back into its slot and lands** with a squash, now showing 95%. |
| **Nightfall** | Light → dark | **Black ink blooms from Ink's avatar** with a thin lavender edge; the same dashboard is revealed in dark theme. "03:12 · Ink is on the night shift." |
| **Night · Detect** | Dark | Cursor opens **Alerts inside the desktop**; camera pushes in; 43 alerts pour in; a lavender sweep with Ink riding closes 41. **The surviving row lifts out** to the left third and becomes Ink's read (97%, evidence chips snap in), then the sign-in map. |
| **Night · Respond** | Dark | The map becomes a magenta **Revoke** pill; the desktop is pushed aside as **the phone springs in**; the pill **flies into the phone and lands as its button**; a thumb approves; toast with Undo. |
| **Dawn** | Dark → light | **White ink blooms from the approved button**; the dashboard returns in light theme. "07:40 · everything handled." |
| **Morning · Ask Ink** | Light | Cursor clicks the sidebar search; **Ask Ink unfolds out of the search box** into a chat; "what happened overnight?" → Ink answers in plain words. The chat collapses into Ink → *inkwell* → "Black Hat USA · Booth 2417" → gone; the loop restarts on the empty canvas. |

### Motion rules
- **Lift → transform → land.** A widget leaves its real slot, does its thing as a
  close-up, and returns (or travels to the next device). The UI always shows where
  it came from.
- **Composition on thirds.** The hero sits on one third, its caption on the other;
  the camera pans the desktop out of the way and dims it rather than hiding it.
- **Two ink moments only:** nightfall (black) and dawn (white), each starting from
  the thing that caused it: Ink's avatar and the approved button. Everything else is
  a spring morph or a camera move.
- **Captions belong to the UI:** under the window, aligned to its left edge, or
  beside the hero.
- **Rhythm:** a slow establishing shot, a fast alert flood, a held read, a quick
  phone approval, a calm morning.

**Still ~60 fps** in iPhone emulation, including the ink turns.

## Revision 5 · one object that morphs (current)

**Feedback (with a reference clip):** it read as random light/dark switching; the
step indicator competed with the bottom caption, which didn't line up with the UI;
UI zooming out of the indicator didn't look good. "Zoom" meant *a closer view of
the widgets*. Wanted: the reference's smooth morphing and snapping, no slow
fade-ins or screen wipes.

**What the reference does:** one black object, centered on a soft light canvas,
springs from Generate button → spinner → toggle → slider → search → chart card →
toast → back to the button. The shape snaps with a small overshoot, contents swap
almost instantly, a cursor drives every change, and a little motion blur sells the
fast collapses.

**Rebuilt to that language (`src/reel/morph.tsx`)**
- **One object, one canvas.** Black object (contents in the dark theme), light
  canvas, always. Magenta = your actions (buttons, progress, the toggle when on),
  lavender = Ink (confidence, "Ink suggests", evidence). No mode switching.
- **Spring-snapped shape:** every state change animates width, height and corner
  radius with a damped spring (~0.55 s, ~10% overshoot). Fill color crossfades in
  0.14 s (the toggle turning magenta, the "Revoke" pill).
- **Instant content swap:** old contents blur and shrink away in 0.12 s; new
  contents land in 0.2 s; small parts (chips, the "+107 laptops" tag, Lagos ping,
  buttons) *snap* in with overshoot.
- **Cursor-driven:** each change comes from a click with a press squish: Scan,
  Disable, the toggle, Revoke, the phone card, Approve.
- **No stepper, no bottom title.** One small caption sits just under the object,
  centered on it, and moves with it ("Pre-empt · gaps found and fixed").
- **Close-up:** the object is drawn at 1.12× so widgets read large.

**Sequence (35 s loop):** Ink → *Scan for gaps* → scanning spinner → coverage
78→95% (+107 laptops) → Ink suggestion → *Disable* → toggle "let Ink triage
overnight" → 43 alerts → 2 need you → Ink's read (97%) → sign-in map →
*Revoke all sessions* → spinner → check → "Sessions revoked · Undo" → ⌘K question →
plain answer → phone: notification, list, tap, approve → *inkwell* pill → Ink →
gone, and the loop restarts.

**PMM critique:** this is the format that gets filmed off the booth screen. One
thing to look at, always moving, every move caused by a click, so it reads as
"this is how the product feels" rather than "here are our screens". The Pre-empt →
Detect → Respond story now lives in the caption prefix, where it supports the
picture instead of competing with it. Runs at ~60 fps in iPhone emulation.

## Revision 4 · zoom and morph instead of sliding

**Feedback:** better, but coming in from the side every time is repetitive. Make it
feel zoomed in and out, with widgets coming in and out of the UI or morphing into
the next screen.

**Transition vocabulary** (each shot enters *out of* something in the previous one)

| Kind | What happens | Used for |
|---|---|---|
| **Morph** | The outgoing widget's shape interpolates into the next widget's shape; the next widget is revealed *through* that shape while both ride the same zoom. | Indicator word → coverage card · coverage → Ink suggestion · indicator → night-shift panel · panel → Ink's read · Ink's read → sign-in map · indicator → approve card · ⌘K box → phone screen |
| **Zoom-out reveal** | A close-up shrinks into its real slot and the rest of the UI pops in around it, staggered, with a little overshoot. | Ink suggestion → briefing card inside the full dashboard |
| **Dive** | The camera plunges into a point; the next screen settles in from slightly smaller. | Dashboard → "Detect" · loop → end card |
| **Depth** | The outgoing screen recedes, the next arrives from slightly larger. | Approve → Ask Ink |
| **Shrink into the indicator** | The whole screen is sucked into the next step's word, which then grows into the chapter title. | Sign-in map → "Respond" · phone → loop |
| **Ripple** | Thin primary + secondary wavy rings expand from the focus point on chapter changes. | Detect, Respond, Loop |

The dot grid scales with the zoom, so the canvas itself feels deeper or closer.
Nothing ever slides in sideways, and nothing fades the full frame.

**PMM critique:** the reel now has the "product as a living object" feel buyers
remember. The dashboard *assembles itself* around Ink's suggestion, and a dark
night-shift panel *becomes* Ink's explanation, which *becomes* the map. Fixed while
reviewing: morphs first read as empty slabs (content now fades in early and is
clipped to the morphing shape), and dark-to-light zooms washed gray (dark shapes
now morph into dark shapes). Still ~60 fps in iPhone emulation.

## Revision 3 · no more flashing: one canvas, camera glides, hand-offs

**Feedback:** lots of black fade transitions; the screen felt like it was flashing.

**Diagnosis**
1. Push cuts faded *both* frames to 50% over the player's black background, so
   every cut dipped toward black for ~0.2 s, every ~3 s.
2. Chapters flipped the whole frame light → black ink → dark → white ink → light.
3. Empty title cards between shots read as blank frames.

**Techniques now used**
| Technique | Where |
|---|---|
| **One continuous canvas.** A single light tone for the whole reel; nothing ever fades the full frame. | Everywhere |
| **Camera glide** with a slight zoom-out/in ("dip") and horizontal motion blur scaled to speed, over a parallax dot grid. | Every shot change (0.8 s) |
| **Typographic hand-off.** The intro's "Pre-empt → Detect → Respond" line flies up to become the step indicator; each chapter title grows out of its word in the indicator and shrinks back into it; at the end the three words fly down to become the loop diagram's labels. | Intro, chapter titles, loop |
| **Guide character.** The octopus leaves the intro, rides above the active step, swims to the next step at each chapter change, then moves to the center of the loop and the end card. | Whole reel |
| **Brush-stroke accent.** A thin primary + secondary wavy stroke sweeps across during chapter glides. No fills. | Chapter changes |
| **Mood by component, not by frame.** Detect's "night shift" is shown as dark-theme panels and cards on the light canvas. | Detect |
| **Seamless loop.** The end card exits upward to the empty canvas, which is the reel's first frame. | Loop point |

Black ink is kept for the one moment it means something: the opening drop and
splash that becomes Ink.

**PMM critique:** the reel now reads as one continuous move instead of a slideshow;
the step indicator plus the octopus make it obvious where you are in the story
without any extra words. Brightness stays constant, which also matters for
photosensitive viewers on a large booth screen. Still ~60 fps through glides with
motion blur in iPhone emulation.

## Revision 2 · tighter, faster, Pre-empt → Detect → Respond

Feedback on v1, and what changed:

| Feedback | Decision |
|---|---|
| Ink transitions too bright pink | Chapter transitions are now **black ink** (into dark chapters) and **white ink** (into light ones). Magenta (primary) and lavender (secondary) appear only as two thin edges on the ink front. |
| Callouts unreadable: lots of UI, then a label | No more leader lines across busy UI. Each shot isolates **one component** on a clean design-canvas grid. At most one **tag** per shot: a solid pill, 28px, ≤ 3 words, a 54px tick from its subject. |
| Keep focus tight; faster; don't stay on one screen | 15 shots in 46.5 s (avg ~3 s). Cuts inside a chapter are a 0.4 s push. The full desktop appears once, for 2.4 s. |
| A caption about AI UX being intuitive for security | One caption per shot, same place every time (bottom-left, 68px). The story is carried by: **"Security you can read at a glance." / "AI that shows its work." / "Ask in plain words." / "Ink proposes. You decide."** |
| Add a primary color to the system and UI | Primary magenta = actions you take; secondary lavender = Ink speaking. Added to tokens, product UI and reel. |
| Frame it as a linear loop: pre-empt, detect, respond | Three chapters with title cards, a persistent step indicator at the top, and a closing loop diagram that lights each step. The end card wipes to the opening frame, so the loop is literal. |

### Shot list v2

| Time | Chapter | Shot | On screen | Tag |
|---|---|---|---|---|
| 0.0 | Intro | Black drop splashes, octopus | "Meet Ink." · Pre-empt → Detect → Respond | |
| 4.2 | **Pre-empt** | Title card | "Close the gaps before anyone finds them." | |
| 5.8 | | Coverage goal close-up, 78 → 95% | "Ink finds the gaps." | +107 laptops |
| 8.3 | | Ink suggestion card, tap "Disable account" | "…and fixes them with you." | |
| 11.3 | | Desktop overview, slow push | "Security you can read at a glance." | |
| 13.7 | **Detect** | *Black ink* → title card | "Find the two alerts that matter." | |
| 15.9 | | 43 alerts; Ink sweeps (lavender edge); 43 → 2 | "Ink clears the noise." | |
| 20.7 | | Ink's read: types out, 97% ring, evidence chips | "AI that shows its work." | Confidence |
| 24.3 | | Sign-in map, Rotterdam → Lagos | "Context in one look." | |
| 26.7 | **Respond** | *White ink* → title card | "Contain it in one tap, from anywhere." | |
| 28.9 | | Approve card, press, Undo toast | "Ink proposes. You decide." | Always reversible |
| 32.1 | | ⌘K: question → plain answer | "Ask in plain words." | |
| 35.5 | | Phone: notification → detail → approve | "Respond from anywhere." | Thumb-zone actions |
| 39.3 | Loop | *Black ink* → loop diagram lights each step | "One loop. Always on." | |
| 42.9 | | End card, white ink wipes back to the opening frame | inkwell · Black Hat USA · Booth 2417 | |

### PMM critique of v2
- **Readable from the aisle:** one idea per 3 seconds, one caption, at most one tag. The
  step indicator was too small in the first v2 render (26px); now 32px.
- **The three-step frame does the selling.** Buyers map it straight onto their own
  process (it's the NIST-style lifecycle they already budget against), and
  "Pre-empt" leads, which moves the pitch beyond "yet another detection tool".
- **Color now means something:** magenta only when a human acts, lavender only when
  Ink speaks. The ink transitions stay black and white, so the brand colors never
  shout.
- **Fixed after the v2 render:** the phone collided with the step indicator; the
  desktop shot crowded it too. Both moved down.
- **Watch-outs:** "+107 laptops", "4,750 km" and the booth number are still
  placeholders.

> The v1 plan below is kept for the record.

---

## Step 1 · Script

### Draft v1
> Black screen. "Meet Ink, your AI security analyst." Feature tour: dashboard,
> alerts table, AI summaries, command palette, mobile app, design system.
> End card with logo.

### PMM critique
- **It's a feature tour.** Every booth on the floor shows a dashboard pan. Nobody
  stops walking for "and here's our table".
- **Black Hat is allergic to "AI magic".** The audience is practitioners who've
  been burned by black-box auto-remediation. "AI analyst" alone reads as hype.
  We have to show *receipts*: confidence, evidence, a human approving, an undo.
- **No story.** Give the viewer one incident to follow, start to finish.
- **Sound-off, 3 meters away.** Reels on the floor play muted on a big screen
  people glance at while walking. Words on screen must be few and huge; the first
  3 seconds must hook.
- **The brand is our edge.** Everyone else is neon-on-navy. A grayscale product
  where the *only* color is a magenta octopus is instantly recognizable from across
  the hall. Use the ink as the transition language so the brand *is* the motion.

### Script v2 (final)
One night at Halyard Freight, told in nine beats. On-screen words in quotes;
everything else is picture.

| # | Beat | On screen | Why it's there |
|---|---|---|---|
| 1 | **Drop** | A single drop of ink falls on black, ripples, blooms into the octopus. "Meet Ink." | Hook: motion in the first second, brand in the first three. |
| 2 | **Flood** | Alerts pour in; a counter races to "44 alerts since midnight". | The pain, without a word of explanation. |
| 3 | **Triage** | An ink wave sweeps across, Ink riding it. Rows dim, strike through, collapse. Counter falls 43 → 2. "Ink closed 41. 2 need you." | The core promise in one image. |
| 4 | **Morning** | Ink blooms open into the desktop overview. Camera visits the briefing, lifts the "Triaged by Ink" KPI out of the grid, rises the chart. "Your morning, already triaged." | Proof that the promise is measured. |
| 5 | **Receipts** | Briefing card expands into the critical alert. Ink's read types out, confidence ring fills to 97%, a sign-in arc draws Rotterdam → Lagos. Cursor approves "Revoke all sessions"; an Undo toast appears. "Shows its work." / "Waits for your yes." | The Black Hat-specific beat: transparency and human control. Longest scene. |
| 6 | **Ask** | ⌘K. "is the public bucket leaking?" Ink answers in plain words. "Just ask." | AI-first interaction, shown not told. |
| 7 | **Anywhere** | Ink drips down the screen into a phone. Push notification, tap, card expands to detail, thumb approves. "Approve from anywhere." | Mobile, and the same human-in-the-loop moment at 390px. |
| 8 | **Calm** | Desktop and phone side by side. A crisp circle flips dark → light. Severity glyphs: shape, not color. "One color. It's Ink." | The design story for the designers and buyers who care about fatigue. |
| 9 | **End card** | Magenta flood, black bloom, octopus, "inkwell", "Black Hat USA · Booth 2417". Loops. | Where to find us. Loops cleanly back to beat 1's black. |

**Critique of v2:** nine beats in a minute is tight, but beats 2–3 and 4–6 share
a frame, so it plays as four movements (pain → promise → proof → reach) with a
coda. Total on-screen copy is ~35 words. Keep it there.

---

## Step 2 · Focus areas

| Area | Product message | Design / interaction message |
|---|---|---|
| **Triage at scale** | 92% of alerts closed without a human, every close logged and reversible | List enter/exit, strike-through, collapse; severity as shape |
| **Transparency** | Evidence + confidence on every call | Ink's read card, confidence ring, geo arc widget |
| **Human in the loop** | Ink proposes, people approve, Undo always | Squish press, optimistic state flip, toast with Undo |
| **Ask Ink** | Natural-language questions answered from your data | ⌘K palette, streaming answer |
| **Anywhere** | Same workflow on a phone | Bottom tabs, card → detail shared element, thumb-zone actions |
| **Calm by design** | Less fatigue at 3 a.m. | Grayscale, one brand color, dark/light parity |

**PMM critique:** "Calm by design" is the one area buyers won't ask for at the
booth. Keep it, it's what makes the reel *look* different, but give it 4–5 s,
not a full scene of explanation, and keep design callouts as small annotations
on top of product moments rather than separate "design" scenes.

---

## Step 3 · Screens & widgets

| Shot | Source in the product | Framing |
|---|---|---|
| Alert column | `AlertRow` / queue | Stylized, full height, right two-thirds of frame |
| Counter | KPI number styling | Huge type, left third |
| Desktop overview | Prototype `/` at 1440 | Full window, then push-ins |
| Briefing card | `Briefing` widget | Close-up 1.7× |
| "Triaged by Ink" KPI | `Kpi` widget | **Cut-out**: lifted from the grid, rest of the UI dimmed |
| Alerts-closed chart | `ClosedChart` | 1.25×, bars rise, one tooltip |
| Alert detail | `/alerts/ALR-4821` | Full window, then 1.6× on Ink's read |
| Confidence ring + sign-in arc | New widgets, built for the reel | Close-ups, drawn on |
| Approve button + Undo toast | Detail actions + `Toast` | Cursor press, close-up |
| ⌘K palette | `Palette` with Ask Ink | Centered over dimmed detail |
| Phone: notification, list, detail | Prototype at 390 | One phone, large, right half; headline left |
| Desktop + phone, light/dark | Both themes | Side by side for the theme flip |

**PMM critique:** we nearly left out a "map moment". Security buyers love a
geography beat; Rotterdam → Lagos in 4 minutes is the entire alert in one
glance. Added the **sign-in arc** widget. We also cut the alerts *table*: it's
the least cinematic screen and the flood already says "lots of alerts".

---

## Step 4 · Pacing & transitions

Total **62.5 s**. Transitions alternate between *amorphous* (ink: bloom, wave,
drip, flood) for big chapter changes and *crisp* (card expand, cut, circle) for
moments inside the product. Ink never covers a product close-up; it only moves
us between places.

| Time | Scene | In | Camera / key moments |
|---|---|---|---|
| 0.0 – 5.0 | 1 Drop | Black | Drop 0.4 · ripples 1.1 · bloom → octopus 2.0 · "Meet Ink." 2.6 |
| 5.0 – 18.4 | 2–3 Flood & triage | Hard cut | Counter 0 → 43 · **ink wave** 10.4 with Ink riding · 43 → 2 · rows collapse · callout |
| 17.4 – 27.8 | 4 Morning | **Ink bloom** from the surviving critical row | Wide → briefing 1.7× → KPI cut-out → chart |
| 27.4 – 39.0 | 5 Receipts | **Card expand** (crisp) | Ink's read 1.6× → ring → arc → approve → Undo |
| 39.0 – 45.4 | 6 Ask | Cut to dimmed frame | ⌘K · typing · streamed answer |
| 44.4 – 53.4 | 7 Anywhere | **Ink drip** from the top | Notification → tap → expand → approve |
| 53.0 – 58.0 | 8 Calm | **Ink wave** | **Circle flip** dark → light · glyph legend |
| 57.4 – 62.5 | 9 End card | **Ink flood** | Octopus · wordmark · booth |

**PMM critique:**
- The receipts scene (5) is the money shot, so it gets the most time (11.6 s)
  and two headlines.
- 13 s on flood + triage felt long on paper, but the counter turning around
  (43 → 2) is the most screenshot-able moment in the reel. Kept, tightened the
  flood to 5.4 s.
- Every headline stays on screen ≥ 2.5 s, long enough to read at a glance.
- The loop point: end card fades to black, beat 1 starts on black. Seamless on a
  booth screen.

---

## Step 5 · Animation notes

- **One clock.** Every frame is a pure function of `t`, so scrubbing, chapters
  and pausing are exact.
- **Ink transitions** are SVG masks: blobs merged by a goo filter (blur + alpha
  threshold) and roughened with turbulence, with a magenta rim drawn just ahead of
  the reveal so the edge bleeds like ink in water.
- **Crisp moments** use plain geometry: rect interpolation for the card expand, a
  hard-edged circle for the theme flip, stroke-dashoffset for lines and arcs.
- **Camera** is a focus point + scale, eased between keyframes.
- **Reduced motion:** nothing autoplays. When the OS or the app asks for reduced
  motion, ink transitions become crossfades.
- **Accessibility:** controls are real buttons and a range input; Space plays and
  pauses, ← → seek 5 s; the current chapter's description is announced politely.

## Step 6 · Review of the rendered reel

Reviewed as a contact sheet of 22 frames at 1320px, then re-checked the fixes.

### PMM critique of render 1 → fixes
| Problem | Why it matters at the booth | Fix |
|---|---|---|
| Counter read "2 need you · Ink closed 42" (44 − 2) | Someone *will* do the math, and a security crowd will screenshot the mistake | Flood is 43 alerts: 41 closed by Ink, 2 for a human, matching the briefing card |
| Drip transition looked like teeth (16 even drips with offset rims) | Read as a glitch, not ink; cheapens the brand moment | 9 uneven drips, a wobbly merged front, tighter rims |
| Phone toast landed on the second button | Sloppy at exactly the moment we say "approve from anywhere" | Buttons moved up; toast sits in the free band above the tab bar |
| Play button covered every frame during review | n/a for viewers | `#review-t=…` deep link for frame-by-frame review |

### What works
- **The turn at 0:11.** Ink riding the wave and the counter falling from 43 to 2 is
  the clip people will film off the screen.
- **Ink is the only color**, so every transition is a brand moment and every
  product shot stays crisp and grayscale. Nothing else on the floor looks like it.
- **Receipts before claims.** Confidence ring, sign-in arc, timeline, then a person
  approves and gets an Undo. That's the answer to "what if the AI is wrong?"
  before anyone asks it.
- **Performance:** ~60 fps through every ink transition in iPhone 13 emulation.

### Still open
- **No sound.** Fine for the booth; the web version wants a 60s bed with a hit
  on the wave (0:11) and the approve click (0:34).
- **Placeholders to clear:** booth number (2417), the 4,750 km figure (illustrative), customer name.
- **Cut-downs:** a 15 s social cut (wave → receipts → end card) and a 6 s bumper
  (drop → octopus → wordmark) come straight off the same timeline.
- Tested in Chromium only; check Safari before the show (SVG filters on masks
  are the risk).

## Revision 9 — soundtrack

"Inky Octopus" (liquid drum & bass, 174 BPM, 40 s) is now the reel's soundtrack, with a mute
button in the player (also the **M** key; the choice is remembered on that device).

**Timing.** The song has one bar every 1.379 s: three 8-bar phrases at full energy, a lift at
bar 15 (20.7 s), then the drums drop out on bar 24 (33.1 s) and it rings out to silence by
37.5 s. The cuts were already close, so the story wasn't re-keyed; instead the player clock is
song time and a piecewise map (`SYNC` in `story.tsx`) pins four story beats to downbeats:

| Story beat | Bar | Song time | Rate change |
|---|---|---|---|
| Nightfall ink blooms | 8 | 11.03 s | Day ±0.3% |
| Respond: Ink's read hands off to the Revoke pill | 15, the lift | 20.69 s | Night +11.6% (falls out of the next pin) |
| Dawn ink blooms | 18 | 24.83 s | |
| 3D Ink pops out on the end card | 24, the last hit | 33.10 s | Morning −0.9% |
| Jet up and out, black plume covers the frame | n/a | ~37.4 s | 1:1, lands as the tail fades out |

Night is the only segment that noticeably speeds up. It's the busiest scene, and at
174 BPM the faster pace suits the alert flood. The reel is now 37.9 s.

**Sync.** While it plays, the audio element is the clock: the picture reads
`audio.currentTime` each frame, so it can't drift from the music. If the audio is buffering
or blocked, a frame clock carries on. Seeking, chapters, looping and the deep-link `#t=` all
use song time.

**Critique (motion editor):** cutting on downbeats is what makes the morphs feel *snapped*
rather than just smooth. The lift at bar 15 now coincides with the moment the reel turns from
understanding to action. Ending on the drum drop-out gives the end card room to breathe; the
pop is the last hit, and the jet and plume ride the reverb tail into black.

## Revision 10 — the story an MDR buyer believes

The principle: **AI-native means Ink acts, shows why, and lets you undo it. Nobody triages at 3am.**
Choreography, beat timing and the music sync are unchanged; only content changed.

**1. One consistent night.** The sign-ins are Rotterdam 03:06 and Lagos 03:10 (4 min apart, as Ink
says), the night caption is 03:10, and Ink contains it at 03:12. That's 2 minutes, the stat the
Respond caption now leads with. The counts agree everywhere: 43 alerts, 41 closed, 2 contained,
nothing needs you. The day briefing no longer describes the night before it happens, and the night
dashboard says "On watch", not "All quiet".

**2. Pre-empt is the coverage gap.** The scan finds 107 laptops without the endpoint agent (78% vs
a 95% goal). Ink suggests deploying through Intune ("undo anytime"); you approve it in daylight;
the card flies back to the dashboard *counting up* to 95%, so the fix is what moves the number.
The dormant-service-account story is gone, and with it the disabling of an account IT had just
re-enabled.

**3. Contained, not paged.** Ink presses its own Revoke button (a pre-approved containment
playbook), then **"Checked by Priya · Inkwell SOC"** snaps in: the *managed* part of MDR, a human
analyst co-signing. The done state ("✓ Revoked by Ink · 03:12") flies to Maya's phone, which is
on Do Not Disturb at 03:13. The phone shows a record, not a request: why (stale token, 97%
confidence, SOC confirmed) and a single **Undo**. The toast reads "Sent silently · nothing needs
you". The night cursor and the thumb tap are gone, and the alert count now says "to contain",
not "need a human".

Morning: the briefing reads "Nothing needs you. 2 contained overnight, both undoable", and
Ask Ink accounts for both criticals (m.chen at 03:12, the invoices bucket re-locked at 03:20, both
checked by the SOC) with **Open report** and **Undo…**.

## Revision 11 — the chat hands off to 3D Ink

Before, the chat shrank to nothing at the centre and a separate 3D Ink popped in. The two objects
weren't connected. Now the chat stays where it is and a wobbly goo mask, with a lavender edge clipped to
the card, closes into **Ink's own avatar beside its answer**, accelerating as it goes. As the
mask closes, the 2D avatar is swapped for the 3D sprite at the same size and spot, which springs
out to centre stage at full size as the finale's spin starts. Same beats: the mask runs m
7.75–8.25, the pop is still on the bar-24 hit (m 8.2), and the wordmark, jet and black plume are
unchanged.

## Revision 12

The end card is just the *inkwell* wordmark; the "Black Hat USA · Booth 2417" line is gone.

## Revision 13

The "Revoked by Ink" pill now glides to the phone (0.95 s ease-in-out on a slight arc, through the gap between the Ink box and Undo) instead of snapping there on the 0.55 s spring. It leaves 0.2 s earlier and lands 0.15 s later; the SOC chip fades as it departs. Other beats are unchanged.

## Timing lock

The overall timing is fixed to the music. Fixes are made *inside* existing beats only. Never move: the sync pins (bar 8, bar 15, bar 18, bar 24), the nightfall and dawn inks, the end-card pop on the bar-24 hit, or anything after it (the wordmark, the fierce pose, the jet, the black plume, the length).

## Revision 14

- **Scan → 3D Ink.** The spinner is gone. On press, the Scan pill folds into its own octo icon, small 3D Ink pops out of that spot, pulses like a jellyfish over the assembling desktop while it thinks, then swims into the briefing card (tracking the camera) and hands off to the 2D avatar there.
- **Ink clicks Alerts.** At night a lavender agent cursor tagged "Ink" clicks Alerts; the nav highlight springs down and the Overview slides out as Alerts slides in. It is Ink's pointer, not a person's, so nobody is awake at 3am.
- Both fit inside existing beats; timing lock respected.

## Revision 15

The 3D model gets a belly. When the arms flare in the fierce pose, the background showed through under the mouth between the front tentacle roots. A squashed bulb (magenta into the lavender underside) now drops out as the arms flare and tucks back into the head otherwise, so other poses are unchanged. The finale sprite sheet was re-rendered; timing is identical.

## Revision 16 — caustics backdrop

A faded PS2-era "Caustics" layer (picked from five variants: silk ribbons, anti-grav grid, ether,
scope lines, caustics) now sits behind every card: light rippling on a seabed in perspective,
filling the lower ~42% of the frame in magenta and lavender, and pulsing lightly on the 174 BPM kick.
It is drawn as a 640×360 framebuffer with ordered dither, 5-bit alpha and faint field lines, then
smeared up to 1080p, the way a PS2 put 480i on a TV.

- `src/reel/backdrop.tsx`: one off-screen WebGL2 shader with the stage colour baked in, snapshotted
  to a JPEG blob per frame and shown through an SVG `<image>` (a canvas in `<foreignObject>` is
  mispositioned by WebKit on phones). One frame in flight per palette; without WebGL2 the stage
  falls back to its plain colour.
- `<Backdrop dark? opacity?>` replaces each scene's stage rect and its veil, so UI that fades out
  fades into the water, and the end card keeps the water behind 3D Ink.
- Runs on song time (`SongT` context from `StoryStage`), so the kick stays on the beat. No timing changed.

## Exporting an MP4

`reel-render.html` (dev only, not in the build) draws a single 1920×1080 frame and exposes
`window.__reel.set(songT)`, which resolves once the frame is fully drawn (sprites decoded, caustics
frame on screen). `scripts/render-reel.cjs` steps it frame by frame in headless Chromium and pipes
the PNGs into ffmpeg together with the song:

    npx vite --port 5179 &
    node scripts/render-reel.cjs exports/inkwell-reel.mp4 30

Output: H.264 (yuv420p, CRF 17) + AAC 256k, `+faststart`, the reel's exact duration with a 0.6 s
audio fade at the end. `exports/` is git-ignored.
