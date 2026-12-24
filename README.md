# Mowgli Kart (Xbox edition)

Lap-based kart racing for 1-4 players on one TV, always with ten karts on the track, built from scratch for the Xbox Series X. It runs in the console's
Microsoft Edge browser, so there is nothing to install. It also runs on any computer or phone browser.
(The earlier VR / downhill version lives on its own branch and is not used here.)

## Play it on the Xbox
1. Open **Microsoft Edge** on the console and go to the game's web address.
2. Press **A**. The game asks for full screen and for raw controller input by itself.
3. If you see a mouse pointer instead: hold **Menu**, choose **Use game controls**.
4. For best speed turn off Edge's border: Xbox Settings > General > TV & display options, or Edge's own border setting.

| Button | Does |
| --- | --- |
| RT (or A) | Go |
| LT | Brake, reverse |
| RB / LB | Hop; hold while steering to drift, release for a boost; tap in the air for a trick |
| X | Use item |
| Y | Look behind (Y + X shoots backwards; stick up + X lobs a banana ahead) |
| Menu | Pause |

Keyboard: W A S D + Space + E, or arrows + right Shift + Enter.

**Driving help** is set per player in the garage: *Off*, *Helper* (nudges you away from edges) or *Little Driver*
(the kart goes by itself, steering is optional, any button uses items).

## The native Xbox app (`native/`)
The same game as a real Xbox app: C++ on Diligent Engine (DirectX 12) in place of the browser. The rules in `src/sim/` are shared, so both versions race the same way.

**What only the native version has**
- *Living courses*: Jolt physics moves about 230 loose things per course; crates, pots and snowmen smash; big hits tumble karts. Boulders, barrels and a falling tree come down as the pack arrives.
- *Weather and time of day*: rain, storms, snow, fog and (in Robot Works) power cuts, with a moving sun. Wet and snowy roads slide, and storms shut a side road.
- *Open land*: gaps in the barrier lead to coins, items and one hidden star per course. Stay out too long and that course's giant throws you back, three coins lighter.
- *Battle* (three arenas), *Boss Hunt* (five giants), and a *Sticker Book* whose 34 stickers unlock hats, boost trails and two karts.

Little Driver karts ignore slippery weather and spin rather than tumble. Time Trial is always dry daylight (night on Lantern Wall) with nothing in the way, so times stay fair.

**Install it** (needs the console in Developer Mode, see Microsoft's "Xbox Developer Mode activation" page)
1. In Dev Home on the console, turn on *Treat UWP apps as games by default* before installing. Without it the game gets less memory and graphics power.
2. In Dev Home turn on Remote Access and open the address it shows in a browser on the same Wi-Fi.
3. Choose **Add**, give it `MowgliKart_….msix`, and `Microsoft.VCLibs.x64.14.00.appx` as the dependency. Start it from Dev Home.
4. If it does not start, fetch `boot.log` from the app's LocalState folder in the same browser page.

**Build it**: every push to `xbox-native` runs `.github/workflows/xbox.yml`, which makes the package (`MowgliKart-Xbox`), installs and starts it on Windows, and plays the script in `native/tools/ci.txt` on DirectX 12 (`shots`). The package is signed with a throwaway certificate made for each build.

**Work on it**: `node native/tools/bundle.mjs` bundles `native/js` into `native/assets/game.js`; `native/tools/bake.py` exports the courses from the web version; the `karttest` target runs scripts without a window on Linux or Windows. `src/sim/live.js` holds the living-course rules, `src/sim/modes.js` battles, bosses and arenas, `native/src/core/phys.cpp` the Jolt side, `native/js/{sky,giants,physics,rewards}.js` the rest. `art/extras.py` models the giants, props, hats and prize karts; `art/stickers.py` photographs them for the book. `art/scenery.py` models every tree, rock, building, mountain, barrier and fan (near and far versions) into `scenery.bin`; `native/js/scenery.js` stands them where the course files say. Surface bumps are not shipped as pictures: `psDetail` in `kart.hlsl` works them out from noise at start-up.

## Modes
Every race has ten racers: one to four people, the rest driven by the computer. Grand Prix (five races, trophies per speed), Quick Race, Watch a Race (all ten are computer drivers; left/right picks who to follow, A hands the camera back to the director), Time Trial with a ghost of your best run. Speeds: Chill, Zippy, Wild. Mirror mode.

## Work on it
```
npm install
npm run dev      # also reachable from other devices on the same Wi-Fi
npm run check    # tests + production build into dist/
```
- `src/sim/` all rules and driving, no graphics. `roster.js` holds kart stats, drivers, item odds; `tracks.js` holds the courses (`branches` are shortcuts and second routes).
- `src/view/` the 3D world, models and cameras. `src/hud.js`, `src/main.js`, `src/style.css` the display and menus.
- `src/input.js` controllers and the Xbox-specific handling. `src/audio.js` music, effects and voices (files in `public/audio`, made with ElevenLabs; `cast.mp3` holds the drivers' voices and item sounds; `soundbank.js` maps the clips).
- `art/` holds the drivers and karts as Blender scripts (`kit.py` tools, `drivers.py`, `karts.py`). `pip install bpy`, then `python3 art/build.py` (or `python3 art/build.py mowgli truck` for some of them) rebuilds `src/assets/models.bin`. Each model has named parts with colour, finish and contact shade baked in, and a light far-away version.
- `src/view/models3d.js` loads those parts; `src/view/characters.js` rigs and animates the eleven drivers.
- `tests/` runs full ten-kart races on every course and speed, plus the assists, items, start timing and lap counting.
- Test links: `?track=surf&players=2`, `&mode=trial`, `&mode=watch`, `&cls=0..2`, `&laps=1`.
