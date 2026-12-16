# Kembar Senja

[![make.fun · best-spot-the-difference-game-20261216-0400](https://make.fun/badge/best-spot-the-difference-game-20261216-0400.svg)](https://make.fun/bounty/best-spot-the-difference-game-20261216-0400?utm_source=github&utm_medium=readme&utm_campaign=best-spot-the-difference-game-20261216-0400) [![rank](https://make.fun/badge/best-spot-the-difference-game-20261216-0400/logs-id/kembar-senja-spot-difference/rank.svg)](https://make.fun/bounty/best-spot-the-difference-game-20261216-0400/leaderboard?utm_source=github&utm_medium=readme&utm_campaign=best-spot-the-difference-game-20261216-0400) [![reward](https://make.fun/badge/best-spot-the-difference-game-20261216-0400/logs-id/kembar-senja-spot-difference/reward.svg)](https://make.fun/bounty/best-spot-the-difference-game-20261216-0400?utm_source=github&utm_medium=readme&utm_campaign=best-spot-the-difference-game-20261216-0400)

**Kembar Senja** ("Twin Dusk") is a spot-the-difference game: two twin
pictures sit side by side, and a handful of sneaky differences hide
between them — an object removed, recoloured, moved, resized, flipped,
or added out of nowhere. Click a difference in **either** picture before
the clock runs out.

![Kembar Senja](screenshots/1-observatory.jpg)

## How to play

- 🖱️ **Click / tap** a difference in Gambar A or Gambar B. Found
  differences get a coral ring and a ✓ badge on **both** twins, and the
  big counter tracks how many are left.
- ✗ A wrong click costs **−5 seconds and −50 points** and breaks your
  streak.
- 🔥 Consecutive finds build a **combo multiplier** (up to ×3).
- 💡 **Hint** (−150 pts) pulses a golden ring around one unfound
  difference.
- ⏱️ Finishing with time to spare earns a time bonus and up to
  **★★★ stars** per level. Progress and best score persist in
  `localStorage`.

Keyboard: `H` hint · `R` restart · `P` pause · `M` mute ·
`1`–`6` jump to an unlocked level · `N` next level after a win.

## Levels

Six hand-painted scenes, all drawn procedurally on canvas (no image
assets), in a deep-teal midnight palette with coral and amber accents:

1. **Observatorium Malam** — Night Observatory (5 differences)
2. **Toko Roti Senja** — The Little Bakery (6)
3. **Akuarium Raksasa** — The Great Aquarium (7)
4. **Perpustakaan Tua** — The Old Library (7)
5. **Perkemahan Bintang** — Starlight Campsite (8)
6. **Trem Kota Hujan** — Rainy Tram Street (9)

Layouts are generated from a deterministic seeded RNG, so every level
is stable and reproducible. Sounds are synthesized with WebAudio — no
audio files.

## Run it

Static files, no build step, no network. Serve the `game/` folder with
any static server and open it in a desktop or mobile browser:

```sh
cd game && python3 -m http.server 8080
# then open http://localhost:8080
```

Screenshot staging (plays the real rules forward, timer frozen):
`?shot=cover`, `?shot=play`, `?shot=scene`, `?shot=win`.

## Layout

- `game/index.html` — page, HUD, styling
- `game/src/main.js` — game loop, input, scoring, overlays, staging
- `game/src/scenes.js` — six scene backgrounds + difference generation
- `game/src/painters.js` — procedural flat-shape object painters
- `game/src/audio.js` — WebAudio synth sound effects
- `game/src/rng.js` — seeded RNG helpers
- `main.ts` — hands the entry in (copies `game/` + `screenshots/`,
  writes `dossier.json` via `vendor/makefun-game.ts`)
- `screenshots/` — real browser renders of the game

## License

MIT — see [LICENSE](LICENSE).
