# The Twin Ateliers

[![make.fun bounty](https://make.fun/badge/best-spot-the-difference-game-20261215-0400.svg)](https://make.fun/bounty/best-spot-the-difference-game-20261215-0400)
[![rank](https://make.fun/badge/best-spot-the-difference-game-20261215-0400/hopeteex-boop/twin-ateliers-spot-the-difference/rank.svg)](https://make.fun/bounty/best-spot-the-difference-game-20261215-0400)
[![reward](https://make.fun/badge/best-spot-the-difference-game-20261215-0400/hopeteex-boop/twin-ateliers-spot-the-difference/reward.svg)](https://make.fun/bounty/best-spot-the-difference-game-20261215-0400)

A cozy spot-the-difference game. Two painters share three scenes — a harbor at
dawn, a night market, and an observatory garden — but their pictures quietly
disagree in seven, eight, and nine places. Ring every disagreement on either
panel before your streak cools.

## How to play

- Pick a scene card, then click either picture where the twins differ. A coral
  ring pops onto **both** panels, the counter (`3 of 7 found · 4 remain`) and
  its progress pips update, and a toast names what changed.
- A wrong click costs 30 points and adds **+5s** to the clock, and breaks your
  streak. Consecutive finds pay 100, 125, 150, … points.
- Clear a scene for a time bonus and up to three stars (fast, careful, and
  hint-free earns all three). Clear all three for the final tally.

## Controls

| Input | Action |
| --- | --- |
| Mouse click | Guess on either panel |
| Hold Shift, or the Lens button | Magnifying lens follows the mouse |
| Arrow keys + Tab | Move the crosshair, switch panels |
| Enter / Space | Guess at the crosshair |
| H | Hint (3 per scene, −75 pts, pulses over one hiding place) |
| R | Restart scene |
| P / Esc | Pause |
| M | Mute |

Buttons along the bottom mirror every key: Hint, Lens, Pause, Restart,
Reveal (rings the rest in grey, no stars), Mute, and Scenes.

## Scenes

1. **Harbor at Dawn** — 7 differences among the lighthouse (its flag flips
   direction), gulls, bunting, cottages, sails and barrels.
2. **Night Market** — 8 differences among lanterns, string lights, an awning
   that loses two stripes, spice jars, a parasol and one cat.
3. **Observatory Garden** — 9 differences among the dome, telescope, an apple
   tree that loses three apples, the gate, fireflies and flower beds.

## Tech notes

- Plain static files under `game/`, no build step, no network, no libraries,
  no image or audio assets. Open `game/index.html` in desktop Chrome, or run
  `node serve.ts` and visit `http://localhost:8080`.
- Both panels are painted every frame from the same Canvas 2D vector code
  (`game/src/harbor.js`, `market.js`, `garden.js`); the right panel flips the
  data-driven elements listed in `game/src/data.js`, so animation (drifting
  clouds, twinkling stars, swaying lanterns, fireflies) is identical on both
  sides and can never fake a difference.
- Sounds are procedural WebAudio (`game/src/audio.js`): a pentatonic chime
  ladder that rises with your streak, a wrong-click thud, a hint shimmer and
  clear/victory fanfares.
- Screenshots are staged deterministically with `?shot=cover|harbor|garden|victory&seed=7`
  (the cover is the Night Market mid-hunt, then the harbor, the garden at
  eight of nine, and the victory tally — one consistent campaign story)
  (`game/src/shots.js`) through the same renderer and state as real play.
- `main.ts` (Node 22) copies `game/` and `screenshots/` to the output
  directory and writes `dossier.json` with the vendored make.fun library.
