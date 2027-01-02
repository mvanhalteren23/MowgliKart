# Handover: carrying on with Mowgli Kart in another Claude account

Give a new Claude session this repository and say: *"Read HANDOVER.md, then README.md, then carry on with …"*. Everything needed to build the game is here. This file says how the work is done; the README says how the game works.

This repository is public. Keep ages, addresses, account names, keys and private conversations out of it. That goes for this file too.

## What the new account needs
| For | What |
|---|---|
| Changing the game | Write access to this repository on GitHub (Settings > Collaborators, or connect the owner's GitHub to the new Claude account) |
| Building the Xbox package | Nothing more: GitHub Actions does it on every push |
| New voices, music, sounds | An ElevenLabs account connected to Claude. Everything recorded so far is already in `public/audio`. The voices themselves live in the account that made them, so new lines for an old character need that account, or a new voice for all of that character's lines |
| Installing | The Xbox in Developer Mode, and a browser on the same Wi-Fi (README, "Install it") |

## Branches
- `xbox-native` is the game. Work here.
- `web`, `xbox-v2`, `v3` and `main` are older versions kept as they were. Do not push to them.
- A push to `xbox-native` starts a build of about an hour and **cancels one that is still running**, so do not push while waiting for a package.

## Setting up a fresh machine (Linux)
```
npm ci
pip install bpy pillow numpy playwright          # bpy is Blender, for the models
cmake -S native -B out/kart -G Ninja -DCMAKE_BUILD_TYPE=Release && ninja -C out/kart karttest     # needs Vulkan (Mesa's software driver will do). The first time takes long
```
`karttest <assets/> <out/> <script.txt>` is the real game without a window or a console: it runs a script of commands and takes pictures. Both folders end in a slash. `native/tools/ci.txt` is a long example. `T` in a `js` line is the test handle: `T.quick("yeti",{players:4,mode:"knock",time:"night"})` starts a race, `T.skip(20)` plays 20 seconds at once.

## The daily round
1. Change something in `src/sim` (rules), `src/view` or `native/js` (what you see), `native/src` (the engine) or `art` (models).
2. `node native/tools/bundle.mjs` makes `native/assets/game.js`. **Always**, or the change is not in the game.
3. If a course's road, boosts, barriers or scenery changed: `npx vite --port 5190` in one window, then `python3 native/tools/bake.py <id> <id>_m` (`_m` is the mirrored one). About a second each.
4. New models: `python3 art/scenery.py <piece.name> …` for scenery. For people: `python3 art/build.py <name>` and then `python3 native/tools/dev/people.py <name>`. Never `art/build.py native`.
5. New course, or one that looks different: `python3 native/tools/thumbs.py shoot …`, choose a frame in `native/tools/thumbs.json`, then `thumbs.py pack …`. Adding a row of icons moves the photos too, so pack again (`tests/sheets.test.mjs` checks).
6. `sh native/tools/dev/suite.sh`, then `node native/tools/dev/whole.mjs <ids>` for whole races, `sh native/tools/dev/four.sh` for four screens, and **look at the pictures** (`native/tools/dev/sheet.py`).
7. Commit, push, wait for the build to be green, look at its `shots`, and only then hand over the package from `MowgliKart-Xbox` together with the VCLibs file beside it.

## New courses without a new install
The game looks in its own storage for a folder called `mods` before using what it came with.
```
node native/tools/pack.mjs <commit of the version on the Xbox> mowgli.pack
```
Then, in the Xbox's browser page (Dev Home > Remote Access): **File explorer > LocalAppData > Mowgli Kart > LocalState > mods**, upload `mowgli.pack`, and restart the game. (The exact names on that page can differ a little with the console's version.)
- Works for anything in `native/assets` except shaders: scripts, courses, models, sounds, pictures. If `native/src` or the shaders changed, the tool says so, and it has to be a proper install.
- Files older than the installed game are left out, so an old pack never spoils a new version.
- If the game cannot start with a pack, or stops while starting, it goes back to its own files and leaves that pack alone until a newer one arrives. `boot.log` says what happened (lines beginning `mods:`).
- When scripts start calling something new in `native/src`, raise `ENGINE` in `native/src/core/mods.h`.

## Adding a course
1. Copy a course in `src/sim/tracks-six.js`: `loop` is the road seen from above with heights, `marks` are places by name, `plan` puts things at them.
2. Give it a landmark or two (`art/six.py` for the model, `native/js/six.js` to stand it there) and its own dressing row in `native/js/dress.js`.
3. Add its id to `native/tools/bake.py` and bake it. It joins the "Reworked" collection by itself.
4. To give a course that is already there something new, add it to `src/sim/more.js` (what and where) and `native/js/more.js` (how it looks); pages of the storybook are drawn in `native/js/book-stunts.js`. `python3 native/tools/dev/look.py` takes pictures from any spot, `node native/tools/dev/strip.mjs` shows how a character moves.
5. It has to pass `tests/tests.test.mjs`, `rework.test.mjs` and `air.test.mjs`: ten computer drivers, three speeds, both ways round, Little Driver and Helper with nobody steering, no long empty stretch, nothing hanging in the air.

## What the owner wants, always
- **Every course and mode works with Little Driver** (goes by itself, for the smallest) **and Helper**.
- Mistakes are funny and quick to get over.
- Four players on one screen stay smooth.
- Computer drivers can handle everything.
- Never loosen a test to make it pass. Fix the cause, or ask.
- Characters keep their catchphrases, and features stay unless asked to go.
- Everything is original: no real logos or brands, no characters that look like somebody else's.
- Every course is either three laps or one long run from top to bottom.
- Any big trick is on three courses at most. Banked walls to ride on: only Moon Base, the bath in the storybook, and Whistler's half-pipes.
- Things he tried and did not like, so do not bring them back: loop-the-loops, gambles at the last corner, karts hanging in the air after a hit, drifting that bites at once.
- With each package: pictures, a short list of what changed, what was only tested on the build machine, and what to try on the Xbox. Plain words.

## Good to know
- Nothing here can run on an Xbox before you install it. "Tested" means rules, pictures and whole races on a PC.
- The Performance log (Settings) turns into QR codes; `node native/tools/report.mjs photo.jpg` reads them.
- Best times belong to the road they were driven on. If a road changes, raise `save.roads` in `src/save.js` so old times go.
- A course's id is used in saved games. Never reuse one for a different road.

## What a real Series X log showed (2 Jan 2027, version 1.0.51)
- The jitter was the picture size changing: every change rebuilt all buffers and cost 45-55 ms. Since 1.0.54 a change of size costs nothing.
- The processor is not the limit (script about 9-12 ms, on its own core); the graphics chip is. Shadows cost about 3 ms per player whatever was on screen, because three 4096 x 4096 sheets were copied for every player in every picture. Now each player has their own sheets and only the patches moving things covered are put back (`Sheet`, `spot`, `vsMend` / `psMend`). `KART_COPY=1` brings the copying back, to compare.
- boot.log now times nine steps (`graphics chip ... shadows, mirror, depth, shade, fog, surfaces, clear, finishing, other players`) averaged over 30 seconds, with the worst picture. Look there first.
