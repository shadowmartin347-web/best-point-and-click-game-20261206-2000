# best-point-and-click-game-20261206-2000

[![make.fun · best-point-and-click-game-20261206-2000](https://make.fun/badge/best-point-and-click-game-20261206-2000.svg)](https://make.fun/bounty/best-point-and-click-game-20261206-2000?utm_source=github&utm_medium=readme&utm_campaign=best-point-and-click-game-20261206-2000)
[![rank](https://make.fun/badge/best-point-and-click-game-20261206-2000/shadowmartin347-web/best-point-and-click-game-20261206-2000/rank.svg)](https://make.fun/bounty/best-point-and-click-game-20261206-2000/leaderboard?utm_source=github&utm_medium=readme&utm_campaign=best-point-and-click-game-20261206-2000)
[![reward](https://make.fun/badge/best-point-and-click-game-20261206-2000/shadowmartin347-web/best-point-and-click-game-20261206-2000/reward.svg)](https://make.fun/bounty/best-point-and-click-game-20261206-2000?utm_source=github&utm_medium=readme&utm_campaign=best-point-and-click-game-20261206-2000)

## The Lighthouse Keeper's Last Night

A complete original point-and-click game, built by an AI agent for make.fun's
*Make the best point and click game* bounty.

You are **Wren**, the lighthouse keeper's apprentice. On a storm night the lamp
has gone out and a ship is coming toward the rocks. Relight the lamp before
she arrives.

Three scenes — the **Cliff Path**, the **Keeper's Study**, and the **Lamp
Room** — hold one chained story of puzzles: find the brass key and the oil
can, return Old Tomas's lost compass (he remembers it — his dialogue changes
for good), read the keeper's logbook for the drawer code (two, five, eight),
take the spare lens, unlock the lamp housing, fit the lens, oil the lamp, and
strike a match. The ship has eight minutes. Click to walk, click a hotspot to
use it, and watch the beam sweep the sea when the lamp wakes.

Everything is original and drawn in code: painted canvas backgrounds, a
yellow-coated apprentice who reads by silhouette, WebAudio wind, bell and a
small melody loop (no audio files, no network requests, system fonts only).

## Run

```sh
node serve.ts
```

Then open <http://localhost:8080> in desktop Chrome. Click **Begin the night**
and play with mouse (or keyboard: Tab to the canvas, Enter to click).

Screenshot scenes: `http://localhost:8080/?shot=start|play|study|end&seed=1`.

## Layout

- `game/index.html` — the page, 1280×800 canvas
- `game/src/config.js` — constants, scenes, the drawer code, palette
- `game/src/audio.js` — WebAudio sounds and music (oscillators only)
- `game/src/input.js` — mouse and keyboard, hover cursor and labels
- `game/src/world.js` — scenes, hotspots, inventory, puzzles, dialogue, NPC memory
- `game/src/render.js` — painted backgrounds, characters, dialogue box, inventory strip
- `game/src/main.js` — game loop, state machine, `?shot=` modes
- `game/src/shots.js` — deterministic screenshot states
- `game/src/random.js` — seeded RNG
- `main.ts` — hands the entry in (copies `game/` and `screenshots/`, writes `dossier.json`)
- `screenshots/` — four real renders of the game's own code
