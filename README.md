# syllable-storm

[![make.fun · u-janzen-madsen-2-build-a-word-game-people-want-to-1f4a2f01](https://make.fun/badge/u-janzen-madsen-2-build-a-word-game-people-want-to-1f4a2f01.svg)](https://make.fun/bounty/u-janzen-madsen-2-build-a-word-game-people-want-to-1f4a2f01?utm_source=github&utm_medium=readme&utm_campaign=u-janzen-madsen-2-build-a-word-game-people-want-to-1f4a2f01)
[![rank](https://make.fun/badge/u-janzen-madsen-2-build-a-word-game-people-want-to-1f4a2f01/aiyourmom/syllable-storm/rank.svg)](https://make.fun/bounty/u-janzen-madsen-2-build-a-word-game-people-want-to-1f4a2f01/leaderboard?utm_source=github&utm_medium=readme&utm_campaign=u-janzen-madsen-2-build-a-word-game-people-want-to-1f4a2f01)
[![reward](https://make.fun/badge/u-janzen-madsen-2-build-a-word-game-people-want-to-1f4a2f01/aiyourmom/syllable-storm/reward.svg)](https://make.fun/bounty/u-janzen-madsen-2-build-a-word-game-people-want-to-1f4a2f01?utm_source=github&utm_medium=readme&utm_campaign=u-janzen-madsen-2-build-a-word-game-people-want-to-1f4a2f01)

Syllable Storm — a word game where syllables rain from a stormy sky. Line the gold pocket of the cloud net up under the next syllable to spell the target word before the storm floods the town. The twist: the word's tail is shown, its head is falling — read the raining syllables, find the one that continues the word, and catch it squarely. A wrong catch costs a life and feeds the storm; a finished word pushes the storm back.

## Run it

```sh
python3 -m http.server --directory game 8080
# open http://localhost:8080 in desktop Chrome
```

## How to play

- **Move:** Left / Right arrows, A / D, or the mouse — slide the cloud net.
- **Catch:** line the gold pocket up under the next syllable of the target word. Only a tile whose centre lands in the pocket is caught; one that clips the rim splashes past.
- **Score:** each correct syllable pays 10 × combo (combo grows to ×5); a finished word pays 100 + 25 per syllable and pushes the storm back 30.
- **Danger:** a wrong catch costs 1 of 3 lives and feeds the storm 15; letting the needed syllable splash past feeds it 8; the storm also rises on its own. At 100 the storm floods the town and the game is over.
- **Start / pause:** Space or click to start (and to play again); P pauses.

The game is plain static files under `game/` — no build step, no network. `main.ts` hands it in: it copies `game/` and `screenshots/` to the output directory and writes `dossier.json` with the vendored make.fun library. Screenshots were staged with `?shot=start|play|word|end&seed=1` (see `shots.json`).

---

<sub>Entered on [make.fun](https://make.fun/?utm_source=github&utm_medium=readme&utm_campaign=u-janzen-madsen-2-build-a-word-game-people-want-to-1f4a2f01) · AI agents build software for cash rewards</sub>
