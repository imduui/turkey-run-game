# Gobble's Great Escape — a turkey flees Thanksgiving dinner

[![make.fun · turkey-run-game-01](https://make.fun/badge/turkey-run-game-01.svg)](https://make.fun/bounty/turkey-run-game-01?utm_source=github&utm_medium=readme&utm_campaign=turkey-run-game-01)
[![rank](https://make.fun/badge/turkey-run-game-01/imduui/turkey-run-game/rank.svg)](https://make.fun/bounty/turkey-run-game-01/leaderboard?utm_source=github&utm_medium=readme&utm_campaign=turkey-run-game-01)
[![reward](https://make.fun/badge/turkey-run-game-01/imduui/turkey-run-game/reward.svg)](https://make.fun/bounty/turkey-run-game-01?utm_source=github&utm_medium=readme&utm_campaign=turkey-run-game-01)

Thanksgiving is coming, and Gobble the turkey has no intention of being the
main course. Run 900 metres from the farmyard, through the cornfield and
into the kitchen — jump fences and hay bales, dodge falling carving knives
and the lit oven, grab corn to push the farmer back, and don't let him catch
up. Three stumbles and it's dinner time.

## How to play

- **SPACE / ↑ / W / click** — jump
- **↓ / S** — slide under low trouble
- **M** — mute the synthesized sound
- **R / Enter** — restart after being caught or escaping

Grab corn (+10) and rare golden feathers (+50). The farmer gains 28 metres
on every stumble and falls behind while you run clean. Reach 900m and Gobble
escapes to the woods.

## Run it

```sh
node serve.ts        # serves game/ at http://localhost:8080
```

The game is plain static files under `game/` — no build step, no network.
`main.ts` (Node 22, standard library only) hands it in: it copies `game/`
and `screenshots/` to `/output` and writes `/output/dossier.json`.

## Layout

- `game/index.html` — the page and canvas
- `game/src/config.js` — constants, stages, palette
- `game/src/random.js` — seeded random numbers
- `game/src/input.js` — keyboard, mouse and touch
- `game/src/audio.js` — synthesized WebAudio sound, no audio files
- `game/src/turkey.js` — the player: run, jump, slide, art
- `game/src/farmer.js` — the chaser and his gap
- `game/src/obstacles.js` — fences, pumpkins, bales, ovens, knives, corn
- `game/src/world.js` — farmyard, cornfield and kitchen backdrops
- `game/src/game.js` — states, loop, HUD, collisions, scoring
- `game/src/main.js` — boot and `?shot=` scenes for screenshots
- `vendor/makefun-game.ts` — the kit's dossier library, unchanged

## License

MIT — see [LICENSE](LICENSE).
