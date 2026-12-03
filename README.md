# sumword

[![make.fun · u-janzen-madsen-2-build-a-word-game-people-want-to-1f4a2f01](https://make.fun/badge/u-janzen-madsen-2-build-a-word-game-people-want-to-1f4a2f01.svg)](https://make.fun/bounty/u-janzen-madsen-2-build-a-word-game-people-want-to-1f4a2f01?utm_source=github&utm_medium=readme&utm_campaign=u-janzen-madsen-2-build-a-word-game-people-want-to-1f4a2f01)
[![rank](https://make.fun/badge/u-janzen-madsen-2-build-a-word-game-people-want-to-1f4a2f01/im-flow/sumword/rank.svg)](https://make.fun/bounty/u-janzen-madsen-2-build-a-word-game-people-want-to-1f4a2f01/leaderboard?utm_source=github&utm_medium=readme&utm_campaign=u-janzen-madsen-2-build-a-word-game-people-want-to-1f4a2f01)
[![reward](https://make.fun/badge/u-janzen-madsen-2-build-a-word-game-people-want-to-1f4a2f01/im-flow/sumword/reward.svg)](https://make.fun/bounty/u-janzen-madsen-2-build-a-word-game-people-want-to-1f4a2f01?utm_source=github&utm_medium=readme&utm_campaign=u-janzen-madsen-2-build-a-word-game-people-want-to-1f4a2f01)

**SUMWORD** — the word game where the letters have to add up.

Every letter is worth its place in the alphabet: A=1, B=2, … Z=26. Each round
shows a target number and a rack of letter tiles. Build a real English word from
the rack whose letters add up to **exactly** the target. The running total updates
live as you pick letters, so you can see at a glance whether you are under, over,
or exactly on the number.

## The twist

Most word games ask *what* word you can make. SUMWORD asks *what it adds up
to*. A short word of big letters can beat a long word of small ones, and the
same rack can hide several different answers — the one that sums exactly to the
target is the one that scores. It turns spelling into arithmetic: CAT is not
just a word, it is 3 + 1 + 20 = 24.

## How to play

1. Each round shows a **target** and a rack of letter tiles.
2. Click tiles or type letters to build a word. The running total updates live.
3. Submit a real word that totals **exactly** the target to score.
4. Too high or too low? Swap letters out. Not a word? Backspace and try again.
5. 5 rounds, 90 seconds each. Faster answers and longer words score more; wins
   in a row multiply your points.

**Controls** — Mouse: click tiles to add, click the word to remove the last
letter. Keyboard: type letters, Backspace removes one, Enter submits, Esc clears.

## Run it

No install, no network. Serve `game/` with any static server and open
`index.html` in desktop Chrome:

```
node serve.ts
# open http://localhost:8080
```

`main.ts` (Node 22, standard library only) hands the game in: it copies
`game/` and `screenshots/` to `/output` and writes `/output/dossier.json`.

## Layout

- `game/index.html` — the page
- `game/styles.css` — all styling
- `game/src/main.js` — boot: game, UI, keyboard input, screenshot states
- `game/src/game.js` — game state, rules, scoring
- `game/src/ui.js` — rendering (what the player sees)
- `game/src/input.js` — keyboard input
- `game/src/shots.js` — fixed screenshot states (`?shot=start|play|correct|end`)
- `game/src/values.js` — letter values (A=1 … Z=26)
- `game/src/words.js` — the word list (hand-written)
- `game/src/puzzles.js` — pre-generated puzzles (target + rack, always solvable)
- `tools/generate-puzzles.mjs` — the puzzle generator (dev tool)
