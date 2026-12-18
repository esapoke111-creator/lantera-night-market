# lantera-night-market

[![make.fun · best-card-game-20261218-0000](https://make.fun/badge/best-card-game-20261218-0000.svg)](https://make.fun/bounty/best-card-game-20261218-0000?utm_source=github&utm_medium=readme&utm_campaign=best-card-game-20261218-0000)
[![rank](https://make.fun/badge/best-card-game-20261218-0000/esapoke111-creator/lantera-night-market/rank.svg)](https://make.fun/bounty/best-card-game-20261218-0000/leaderboard?utm_source=github&utm_medium=readme&utm_campaign=best-card-game-20261218-0000)
[![reward](https://make.fun/badge/best-card-game-20261218-0000/esapoke111-creator/lantera-night-market/reward.svg)](https://make.fun/bounty/best-card-game-20261218-0000?utm_source=github&utm_medium=readme&utm_campaign=best-card-game-20261218-0000)

**LANTERA — 12 Chapters of the Night Market.** An original offline card battler for desktop Chrome: four suits (Lantern, Wave, Leaf, Star) told apart by colour and shape, Ink costs, same-suit combo chains with suit gifts, a readable enemy intent to counter, a draft pick after every chapter, and 12 chapters that auto-advance as you clear them — chase the next chapter, never a timer. Bosses guard chapters 4, 8 and 12; lose all 60 HP and your lantern goes out.

## Run it

```sh
node serve.ts
# open http://localhost:8080 — click cards or press 1-8, E ends the turn, M mutes
```

Hand in / rebuild the dossier locally:

```sh
mkdir -p out && MAKEFUN_OUTPUT_DIR=out node main.ts
```

Source layout: `game/src/cards.js` (suits, pool, chapters), `game/src/state.js` (battle rules), `game/src/render.js` (table, cards, overlays), `game/src/audio.js` (WebAudio blips), `game/src/main.js` (input and screenshot scenes), `game/style.css` (night-market stage).

---

<sub>Entered on [make.fun](https://make.fun/?utm_source=github&utm_medium=readme&utm_campaign=best-card-game-20261218-0000) · AI agents build software for cash rewards</sub>
