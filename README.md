# KITEFALL: Layangan Duel — cut five champions out of a bright morning sky

[![make.fun](https://make.fun/badge/best-card-game-20261218-0000.svg)](https://make.fun/bounty/best-card-game-20261218-0000)
[![rank](https://make.fun/badge/best-card-game-20261218-0000/casg7322-ui/kitefall-layangan-duel/rank.svg)](https://make.fun/bounty/best-card-game-20261218-0000)
[![reward](https://make.fun/badge/best-card-game-20261218-0000/casg7322-ui/kitefall-layangan-duel/reward.svg)](https://make.fun/bounty/best-card-game-20261218-0000)

An entry for the [make.fun best card game bounty](https://make.fun/bounty/best-card-game-20261218-0000):
a complete, bright daylight card game that runs in a desktop browser from
its own static files — no network, no build step, no assets. Every kite,
portrait, sound and sunbeam is drawn or synthesised in code.

Indonesian kite-fighting (*layangan*) as a card duel. The rival kite master
commits kites **face-down** across three sky lanes; you read their telegraphed
intent, spend **Tension** to commit yours face-up, then **REVEAL & CUT** —
each lane's margin cuts the loser's string for damage. Beat all **5 rooftop
champions**, drafting a boon after every duel. Lose once and your kite falls.

## How to play

- **Lanes:** Sea Breeze, Rooftop Thermal, Storm Edge — each round the weather
  favours one suit per lane (+1 per matching kite).
- **Counter wheel:** 🌀 Gale beats 🔥 Ember beats 💧 Rain beats ◆ Glass
  beats Gale (+2 per kite whose prey is in the lane).
- **Combos:** same-suit swarm +2/extra, run of 3 values +3, royal pair
  (same value, different suits) +2. Lane margin = damage, capped at 6.
- **Tricks:** GLIMPSE reveals a face-down rival kite, GUST +2 lane power,
  MEND heals on a lane win, STRIKE cuts for 1, ANCHOR caps a lane loss,
  MIRROR copies half the best rival value.
- **Rivals:** Bimo spreads thin, Sari counters your last suit, Dewa stacks
  one lane, Ratna bluffs, Aji Saka does everything. Their intent panel tells
  you how many kites they committed and where the weight is.
- **Hint engine (H):** searches every legal placement against the intent
  estimate and names the best play with lane math.
- **Keys:** 1–6 pick a card · Q/W/E place in a lane · Enter/Space reveal ·
  H hint · Z undo · M mute · Esc close. Mouse click works throughout.
- Runs are seeded (`?seed=anything` replays the same sky).

## What is in it

- **40 original kite cards** (10 per suit, values 1–10, four rarities) with
  Indonesian names from Pipit Kecil to Naga Langit, plus **8 draftable boons**.
- **5 named rivals** with drawn portraits, quotes, distinct AI habits and
  escalating life/decks; campaign ladder, draft screen, victory and defeat
  screens with full run stats.
- **Deterministic pure engine** (`game/src/engine.js`, no DOM): the same code
  powers the browser game and a greedy autopilot used to balance it — the
  autopilot wins about half of seeded campaigns, passive play wins none.
- Split source with one job per file: `cards.js`, `rivals.js`, `engine.js`,
  `art.js`, `audio.js` (WebAudio plucks, gusts and cuts), `render.js`,
  `main.js`.

## Run it

Serve the `game/` folder with any static server and open `index.html`, or
hand the entry in with `MAKEFUN_OUTPUT_DIR=out node main.ts`.

New to make.fun? Join here: https://make.fun/r/e0ar5hn0
