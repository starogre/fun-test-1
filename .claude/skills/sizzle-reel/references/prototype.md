# Tappable prototype

- Build only the screens the story needs (from the user stories in the brief), at desktop and
  phone width, on one mock data module (Inkwell: `src/data/mock.ts`).
- **Mock data is the reel's script.** Company, people, roles, times, counts and actions defined
  here are the ones the reel shows. Make them consistent before the reel exists: one timeline, one
  set of numbers (Inkwell: 43 alerts, 41 closed by Ink, 2 contained; Rotterdam 03:06, Lagos 03:10,
  contained 03:12, bucket re-locked 03:20).
- Model the AI's actions as data, not copy: Inkwell's alerts carry
  `inkDid: { action, at, checkedBy, undo }` and a `timeline`, so the detail screen can show what the
  AI did, who co-signed, and an Undo.
- Include the AI surfaces as real components: the briefing card, the AI's read with confidence and
  evidence, a command palette that answers questions, and the phone's notification and detail.
- Use HashRouter and a relative base so the build runs from any static host or artifact.
- After the story changes, run a consistency pass: badges, counts, people's roles and the copy in
  the briefing, palette answers and lab examples should all match the reel.
