# The Clockmaker's Vault — escape room game (make.fun)

[![Competition](https://make.fun/badge/best-escape-room-game-20261221-1600.svg)](https://make.fun/bounty/best-escape-room-game-20261221-1600)
[![Rank](https://make.fun/badge/best-escape-room-game-20261221-1600/ovokai/escape-room-20261222/rank.svg)](https://make.fun/bounty/best-escape-room-game-20261221-1600/leaderboard)
[![Reward](https://make.fun/badge/best-escape-room-game-20261221-1600/ovokai/escape-room-20261222/reward.svg)](https://make.fun/bounty/best-escape-room-game-20261221-1600)

A complete, original escape room in a single frame: you wake in a
clockmaker's vault whose door has **three locks** — a brass key, a
four-digit **keypad**, and a three-symbol **star dial**. Every clue is
hidden in plain sight in the one room: the grandfather clock stopped at
**7:14**, the stained-glass window reads **moon · comet · star**, and the
same symbols are worn into the rug and picked out on the book spines.

## How to play

Open `game/index.html` in a desktop browser (or serve `game/` with any
static server). No network, no build step, no dependencies.

- **Click** objects in the room to examine and search them.
- **Inventory bar** (bottom): click an item — or press `1`–`5` — to hold
  it, then click where to use it.
- **Hint** button or `H` if you stall (hints are counted), `Esc` closes
  close-ups, digits type into the keypad.
- Chain: plant pot → small key → desk drawer → screwdriver + torn note →
  wall vent → brass crank → wind the clock → brass key; keypad and dial
  answer to the clock and the window. Open all three locks and walk out.

Synthesized WebAudio sound (clicks, unlocks, clock chime, fanfare),
timer, click/hint scoring, win screen and restart included.

## Layout

- `game/index.html` + `game/style.css` — page shell and styling
- `game/src/state.js` — items, locks, solutions, hint logic
- `game/src/room.js` — the hand-drawn SVG room and its hotspots
- `game/src/puzzles.js` — keypad, star dial and clue close-ups
- `game/src/audio.js` — synthesized sound kit
- `game/src/main.js` — game logic and puzzle chain
- `screenshots/` — 4 real browser renders (cover, keypad, dial, escape)
- `main.ts` — hands `game/` + `screenshots/` + `dossier.json` to the
  grader output directory (`MAKEFUN_OUTPUT_DIR` locally, `/output` there)
- `vendor/makefun-game.ts` — the kit's dossier library, unchanged

MIT licensed.
