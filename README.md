# Twinlight Atelier — Spot the Difference

[![make.fun competition](https://make.fun/badge/best-spot-the-difference-game-20261215-0400.svg)](https://make.fun/bounty/best-spot-the-difference-game-20261215-0400)
[![rank](https://make.fun/badge/best-spot-the-difference-game-20261215-0400/valdodamanik12-blip/twinlight-atelier-spot-difference/rank.svg)](https://make.fun/bounty/best-spot-the-difference-game-20261215-0400)
[![reward](https://make.fun/badge/best-spot-the-difference-game-20261215-0400/valdodamanik12-blip/twinlight-atelier-spot-difference/reward.svg)](https://make.fun/bounty/best-spot-the-difference-game-20261215-0400)

Every painting in the Twinlight Atelier has a twin — and **seven sneaky
differences** hide between them. Find them all across five hand-painted
scenes: a harbor at dusk, a market morning, a garden tea party, a snowy
mountain cabin, and a desert oasis caravan. Every picture is drawn from
code on canvas; there are no image or audio assets and no network requests.

## How to play

- **Click** a difference on *either* picture — a gold ring with a check
  marks it on both, and the counter shows how many remain.
- Wrong clicks cost 25 points and reset your streak; finds pay
  100 × streak, plus a time bonus at the end of each level.
- **Hold M** (or the Magnifier button) for a brass magnifier lens that
  zooms the painting under your cursor.
- **H** spends one of 3 hints (−50) to pulse a remaining difference.
- **Keyboard play:** arrow keys move the ring cursor, **Tab** switches
  picture, **Enter** guesses, **P** pauses.
- Finish a level to earn 1–3 stars and unlock the next painting;
  stars and best scores persist in `localStorage`.
- All sound effects are synthesized with WebAudio — chimes rise with
  your streak.

## Run it

Static files, no build step: serve `game/` with any static server, or

```sh
node serve.ts        # then open http://localhost:8080
```

Hand-in (Node 22): `mkdir -p out && MAKEFUN_OUTPUT_DIR=out node main.ts`
copies `game/` + `screenshots/` to the output and writes `dossier.json`
via the vendored `vendor/makefun-game.ts`.

## Layout

- `game/index.html`, `game/style.css` — gallery frame, HUD counter, cards
- `game/src/scenes.js` — the five painted picture pairs + their differences
- `game/src/main.js` — engine: markers, counter, hints, lens, score, stars
- `game/src/audio.js` — generated WebAudio sound effects
- `main.ts` / `serve.ts` — hand-in program / local static server
- `screenshots/` — real renders of the game (`?shot=cover|play|levels|win`)

MIT licensed. Built for the make.fun
[best spot the difference game](https://make.fun/bounty/best-spot-the-difference-game-20261215-0400)
competition.
