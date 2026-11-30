# Music and sync

## Analyse the track

- BPM (ask, or estimate from onsets) → one bar = 240 / BPM seconds (174 BPM → 1.379 s).
- Find the structure in bars: phrases, the lift, the drop-out, the last hit, the tail. To find
  hits: `ffmpeg -i song.mp3 -af "showvolume" …`, or an onset/energy plot with Python, then confirm
  by ear with the user.
- Note the length; the reel should end as the tail fades.

## Sync without re-keying the story

Keep the story authored in **story time**. The player clock is **song time**. A piecewise-linear map
pins chosen story beats to downbeats:

```ts
export const BAR = 240 / 174
const SYNC: [number, number][] = [   // [song time, story time]
  [0, 0], [8 * BAR, N0], [18 * BAR, M0], [24 * BAR, M0 + 8.2], [24 * BAR + (END - M0 - 8.2), END],
]
export const storyT = (song) => mapT(song, 0)   // interpolate col 0 → col 1
export const songT = (story) => mapT(story, 1)
export const DURATION = songT(END)
```

Chapter starts are authored in story time and converted with `songT` for the player. Keep segment
rate changes small (±1–12%); a busy scene can take a faster rate.

## Playback

- While playing, `audio.currentTime` is the master clock (when `!paused && !seeking &&
  readyState >= 3`); otherwise a requestAnimationFrame clock carries on. Seeking, loop, chapters and
  deep links all use song time.
- Mute button (and the M key), persisted in localStorage with try/catch; sound only starts after a
  tap.
- Anything that pulses on the beat reads song time (`beat = song / (60 / BPM)`, `kick =
  exp(−fract(beat)·5)`).

## Timing lock

When the user is happy with how the end lands on the music, add a "Timing lock" section to
`REEL.md`: the pins, the beats on them, and everything after the final hit never move. All later
changes happen inside existing beats.
