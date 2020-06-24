# 2048

did the 2048 project in CS61B and kept thinking — what would this look like
if it actually ran in a browser? finally had time to find out.

**[play it →](https://ruihanchen.github.io/2048)**

---

been stuck at home since March (thanks COVID) so I picked up React. already
knew the game logic from CS61B so I could focus on the frontend side of things
without having to figure out what to build.

ended up going deeper than expected. spent way too long on the milestone
messages — turns out there's actual probability research on 2048 variants.
expert mode (3×3, target 1024) has about a 1% win rate at optimal play.
it's rough.

## features

- 4 difficulty modes: Easy (5×5), Normal (4×4), Hard (same board, target 4096),
  Expert (3×3, genuinely brutal)
- undo system: not free, you earn one every 512 points
- milestone messages per difficulty, based on actual tile probability data
- game history with timestamps, persists across sessions
- best score saved locally

## some decisions worth noting

no external UI libraries — CSS Grid handles the board layout, keyframe
animations for the tiles. wanted to keep the dependency list short.

game logic lives entirely in `gameLogic.js` as pure functions with no React
imports. makes it easy to reason about independently of the UI.

started with `useState` for everything, switched to `useReducer` midway through
when undo + win/lose + continue all needed to change state at the same time.
the Dan Abramov talk on hooks finally clicked.

tile animations work by putting the tile value in the React key —
forces a remount on change, which re-triggers the CSS animation.
took embarassingly long to figure out.

## run locally

npm install
npm start

node 12+ required.