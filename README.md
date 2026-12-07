# bounty-soccer-kickoff

[![make.fun · best-soccer-game-20261207-1600](https://make.fun/badge/best-soccer-game-20261207-1600.svg)](https://make.fun/bounty/best-soccer-game-20261207-1600)
[![rank](https://make.fun/badge/best-soccer-game-20261207-1600/xpingan407-pixel/bounty-soccer-kickoff/rank.svg)](https://make.fun/bounty/best-soccer-game-20261207-1600/leaderboard)
[![reward](https://make.fun/badge/best-soccer-game-20261207-1600/xpingan407-pixel/bounty-soccer-kickoff/reward.svg)](https://make.fun/bounty/best-soccer-game-20261207-1600/leaderboard)

**Ninety Seconds FC** — an arcade 3-v-3 soccer match that ends: Hilltop Rovers against Dockyard Blue on a striped pitch with two goals, a ball, a live scoreboard and an elapsed clock, 90 seconds a match.

Play with `node serve.ts` and open http://localhost:8080 (or serve `game/` with any static server). WASD moves, Shift sprints, the mouse aims and click or Space kicks; R starts a rematch after full time.

`node main.ts` hands the entry in: it copies `game/` and `screenshots/` to the output directory and writes `dossier.json` with the vendored `vendor/makefun-game.ts` library. `MAKEFUN_OUTPUT_DIR` stands in for `/output` outside the grader.
