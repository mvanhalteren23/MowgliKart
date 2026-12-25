# Emberwake

The night came and did not leave. Carry the last flame out, and bring the morning back.

A fast action game for phone, tablet and computer. Take two heroes, swap between them mid-fight, and set off
their elements: soak then shock, soak then freeze and shatter, sap then ignite. A run is three regions and
three bosses; every ember you gather relights the village, win or lose.

An original game: its own world, characters, story, art and sound.

```
npm install
npm run dev      # play at the printed address
npm test         # rules, saves, and bots that play whole runs
npm run build    # static files in dist/ (about 400 KB), host anywhere
```

| | Touch | Keyboard + mouse | Gamepad |
| --- | --- | --- | --- |
| Move | drag on the left | WASD / arrows | left stick |
| Attack | big button (aims itself) | left mouse / J | X |
| Skill | element button | right mouse / R / K | Y |
| Dash | arrows button | Space | A |
| Swap hero | portrait | Q | B |
| Wake the drake | when it glows | E | stick click |

## Costs nothing
No server, account, database, API key, ads, purchases, trackers or runtime libraries. Sound and music are
synthesised in the browser. Progress is saved on the player's device (Settings has a backup). A test fails the
build if a runtime dependency or outside address is ever added.

## Layout
| Path | What |
| --- | --- |
| `src/sim` | The whole game as plain data and pure rules. Seeded, no DOM, replays exactly. |
| `src/sim/content.ts` | Heroes, foes, boons, village, feats, story. Tune here. |
| `src/view` | Canvas renderer, audio, input, icons |
| `src/main.ts` | Screens, HUD, first fight, game loop |
| `test` | Rules tests, and `balance.test.ts` where bots of three skill levels play full runs |
| `art` | Source sprites and `build.py`, which packs them into `public/atlas.png` |
| `shared_pipeline` | Art delivered by the external art agent, kept as source |
