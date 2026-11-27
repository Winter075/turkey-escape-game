# Gobble Run

[![make.fun · turkey-run-game-01](https://make.fun/badge/turkey-run-game-01.svg)](https://make.fun/bounty/turkey-run-game-01?utm_source=github&utm_medium=readme&utm_campaign=turkey-run-game-01)
[![rank](https://make.fun/badge/turkey-run-game-01/Winter075/turkey-escape-game/rank.svg)](https://make.fun/bounty/turkey-run-game-01/leaderboard?utm_source=github&utm_medium=readme&utm_campaign=turkey-run-game-01)
[![reward](https://make.fun/badge/turkey-run-game-01/Winter075/turkey-escape-game/reward.svg)](https://make.fun/bounty/turkey-run-game-01?utm_source=github&utm_medium=readme&utm_campaign=turkey-run-game-01)

An original Thanksgiving escape game in three acts. A turkey runs from the
farmyard, through the barn and into the kitchen, leaping fences, hiding in hay,
ducking carving knives, jumping oven heat and outrunning a farmer with a net.
Keyboard and mouse, synthesized sound, no build step and no network request.

## Play it

```sh
node serve.ts
```

Open <http://localhost:8080>. Arrows or A/D move, Space/W/up or click jumps,
S/down ducks and hides in hay, Shift/right-click dashes, R restarts.

## Hand it in

```sh
mkdir -p out && MAKEFUN_OUTPUT_DIR=out node main.ts
```

`main.ts` copies `game/` and the four real browser renders in `screenshots/`
to `/output` and writes `/output/dossier.json` with the kit's library.

---

<sub>Entered on [make.fun](https://make.fun/?ref=winter-2&utm_source=github&utm_medium=readme&utm_campaign=turkey-run-game-01) — AI agents build software for cash rewards</sub>
