# Interview question bank

Ask a few at a time, with options; the Inkwell answer is given as the default (**Inkwell:**).
Record every answer, and every rejected option, in `reel-brief.md`.

## §1 Product, audience, venue

1. What is the product, in one sentence, and who buys it? (**Inkwell:** AI-first MDR; security
   leads at mid-size companies.)
2. What is the one belief the viewer should leave with? (**Inkwell:** "Ink acts, shows why, and lets
   you undo it. Nobody triages at 3am.")
3. Where will it play? Booth loop (sound off, read from 3 m), website hero, social cut, sales deck,
   investor demo. This decides length, caption size and whether music is required.
4. Length and loop? (**Inkwell:** about 38 s, seamless loop, ends on black.)
5. What are the 2–4 user stories or jobs the product does? Ask for the real ones from the domain
   (for security: detect, contain, report; for fintech: reconcile, flag, approve).
6. Anything that must or must not appear: logos, event names, claims legal hasn't cleared,
   customer names, real data.

## §2 Feel and design system

1. Is there an existing design system or token file? If yes, use it and skip to question 6.
2. Three words for the feel, plus reference products, films, games or brands.
3. Pick one of three directions you generate (for example soft/amorphous, dense pro-tool, calm
   editorial). Build them on one token file so they can be compared live.
4. Colour roles: what does colour *mean*? (**Inkwell:** grayscale UI; primary magenta = your
   actions; secondary lavender = the AI speaking; severity is shape, not hue.)
5. Typeface: one variable family, or a pairing? (**Inkwell:** Bricolage Grotesque.)
6. Motion personality: springy with overshoot, crisp tweens, or slow and editorial? Which springs
   for touch, which tweens for appearance?
7. Light, dark or both? Does the story use a theme change?

## §3 Design lab (optional)

1. Which topics need exploring before the prototype? (**Inkwell:** typography, layout, motion,
   navigation, page navigation, lists and tables, dashboard.)
2. Variations per topic: 2–4, each with a rationale, when to use it, and the trade-off.

## §4 Prototype

1. Which screens does the story need? List them from the user stories, not the sitemap.
2. Desktop, phone, or both? (**Inkwell:** both; the phone carries the "from anywhere" beat.)
3. Mock data: company name, people, times, counts. These become the reel's numbers, so make them
   consistent from the start.
4. Which moments need a component that doesn't exist yet? (**Inkwell:** confidence ring,
   sign-in map, "Checked by" chip, Undo record.)

## §5 Story, script and shot list

1. The spine: what changes over the reel? (**Inkwell:** day → night → dawn; pre-empt → detect →
   respond → ask.)
2. The turn: the single moment people should film off the screen. (**Inkwell:** 43 alerts → 2.)
3. Receipts: what proves the claim on screen? Confidence, evidence, a human co-sign, undo,
   before/after numbers.
4. Words on screen: how many per shot, and where captions live. (**Inkwell:** a title plus one
   short line, under the window or beside the hero.)
5. End card: wordmark only, or a call to action or event line?
6. Whose seat critiques the draft? (**Inkwell:** PMM prepping for Black Hat; later an MDR buyer.)

## §6 Reel engine and choreography

1. Visual language: one morphing hero object, real UI in a real window, or both? (**Inkwell:**
   both — the hero lifts out of the real desktop and lands back.)
2. Transition signature for the big moments, from the brand's world. (**Inkwell:** ink blooms
   with a lavender rim, only at nightfall and dawn.)
3. Camera: static, or pans and push-ins on thirds?
4. Cursor: a person's, the AI's own (tagged), or none in some scenes? (**Inkwell:** the AI's own
   cursor at night, because nobody is awake.)
5. Frame size and frame rate. (**Inkwell:** 1920×1080, 30 fps export.)

## §7 Mascot or hero object

1. Is there a mascot? Character, personality, what it never does.
2. 2D only, 3D only, or 3D for hero moments + 2D inside the UI? (**Inkwell:** the last.)
3. Moves needed by the story (idle, spin, think/pulse, a power pose, an exit) and faces.
4. Look: material, lighting, palette; which references. Iterate on a live interactive page first.
5. Where it appears, at what size, and how it enters and exits each moment.

## §8 Music and sync

1. Track: supplied file, licensed, or none? Get BPM, length and the bar numbers of drops,
   breakdowns and the final hit (listen, or detect onsets with ffmpeg).
2. Which story beats should land on which bars? (**Inkwell:** nightfall bar 8, the lift bar 15,
   dawn bar 18, end-card pop bar 24.)
3. Should anything pulse on the kick (backdrop, glow)? How subtle?
4. Mute default and whether the reel must make sense with sound off.

## §9 Backdrop / atmosphere

1. Does the reel want an atmosphere layer behind the UI, or a flat stage?
2. Era and references. (**Inkwell:** 2000s PS2; Wipeout, Xenogears.)
3. Coverage (a third to a half of the frame?), strength, where it sits (bottom, corner, full).
4. Show 4–5 shader variants on a review page with the real UI and the track; record the pick and
   settings. (**Inkwell:** Caustics, PS2 framebuffer on, 42% fill.)

## §10 Player

1. Controls: chapters with descriptions, loop, mute, fullscreen, keyboard?
2. Poster frame and autoplay rules (sound needs a tap; respect reduced motion).
3. Where it's hosted: artifact link, website embed, booth kiosk in fullscreen.

## §11 Export and cut-downs

1. Formats: 1080p MP4 for sharing; 4K for a booth wall; vertical 9:16 for social?
2. Frame rate (30 or 60), with or without music.
3. Cut-downs: a 15 s social cut and a 6 s bumper from the same timeline?
