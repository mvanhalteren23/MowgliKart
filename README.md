# Mowgli Kart (web edition)

Lap-based kart racing for 1-4 players in the browser, always with ten karts on the track. Ten courses, sixteen drivers, three cups. Nothing to install: it runs on computers, phones and
the Xbox's Microsoft Edge browser, with keyboard, touch or controllers.

**This is the `web` branch.** It started as a copy of `xbox-v2` (commit d4d1074) and is developed on its own from here.
The Xbox app lives on `xbox-native`; do not merge that branch in here. To bring over a single change, cherry-pick it.
Pushes to `web` build in the Vercel project `mowgli-kart-web`; pushes to the other branches are skipped there.

## Phone, TV and computer
The game works out which screen it is on. The buttons on the title page (or Settings > Screen, or `?screen=phone|tv|desk`) overrule it.
- **Phone**: the kart drives itself forward. Slide the left thumb to steer (or tilt, in Settings); DRIFT, ITEM, BRAKE and BACK on the right. Lighter graphics. On an iPhone use *Add to Home Screen* for full screen.
- **TV**: bigger display, clearer menus, controllers for 1-4 players. A plain TV remote works too: arrows steer, up drifts, OK uses items, Back pauses.

## Courses with a trick of their own (`src/sim/tracks-wild.js`)
| Course | Trick |
| --- | --- |
| Ember Island | rows of lava jets that fire in turn; one lane is always safe |
| Sugar Rush | jelly to bounce on, sticky syrup behind it |
| Moon Base | low gravity |
| Witching Wood | drifting portals that skip you ahead |
| Rattler Canyon | a train that crosses the road |

The loops are sketched in `art/courses.mjs`; `node art/courses.mjs [id]` turns a sketch into a full course and test-drives its side roads. `src/view/wild.js` holds their scenery and moving parts. Gold rings hang over every jump on all ten courses.

## Grand Prix upgrades (`src/sim/gadgets.js`)
After every Grand Prix race each player, and each computer driver, picks a gadget. It charges by itself during the next races. Picking it again raises its level (three at most), two can be carried, and a swap keeps the level. Turn it off on the Grand Prix page.
| Gadget | Does | Beaten by |
| --- | --- | --- |
| Sticky Hand | yanks back the racer in front | a hop, a bubble, the bin lid |
| Bin Lid Shield | bounces shots back at whoever fired them | oil, waiting it out |
| Oil Slick | takes away grip for a few seconds | a hop, pogo springs |
| Pogo Springs | leaps over trouble, lands with a boost | bad timing before a bend |
| Super Vacuum | takes the nearest racer's item and coins | the bin lid, a bubble |

`node art/balance.mjs [races] [level]` races them all against each other; `node art/balance.mjs 500 sets` compares ways to spend four picks. Aim: average places within about half a place. `?track=surf&gear=hook2,oil` tries gadgets in a single race.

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
| LB (Grand Prix with upgrades) | Fire your gadget; Y + LB fires the second one |
| Y | Look behind (Y + X shoots backwards; stick up + X lobs a banana ahead) |
| Menu | Pause |

Keyboard: W A S D + Space + E, gadgets R and F; or arrows + right Shift + Enter, gadgets `.` and `,`.

## Racers and karts
Choosing a racer shows them on their feet with their own move and catchphrase (`src/view/moves.js`; bodies in `src/assets/stand.bin`, built with `python3 art/build.py stand [names]`). Then you build the kart: ten bodies, six sets of wheels, six engines, six extras (`PARTS` in `src/sim/roster.js`, models in `art/parts.py`, rebuilt with `python3 art/build.py parts`).

Speed, Pickup, Corners, Grip and Weight always add up to 60. Karts start at 60; every driver and part only moves points about, and a test checks all 34,560 combinations. `node art/balance.mjs 600 stats` checks that a point is worth about the same in each stat, `parts` and `builds` check parts and the most lopsided karts.

**Phone drifting** is gentler: the slide waits for the thumb to settle on a side, builds up over half a second, and early on can be steered the other way (`soft` in `src/sim/race.js`).

**Driving help** is set per player in the garage: *Off*, *Helper* (nudges you away from edges) or *Little Driver*
(the kart goes by itself, steering is optional, any button uses items).

## The native Xbox app (`native/`)
The same game as a real Xbox app: C++ on Diligent Engine (DirectX 12) in place of the browser. The rules in `src/sim/` are shared, so both versions race the same way.

**What only the native version has**
- *Living courses*: Jolt physics moves about 230 loose things per course; crates, pots and snowmen smash; big hits tumble karts. Boulders, barrels and a falling tree come down as the pack arrives.
- *Weather and time of day*: rain, storms, snow, fog and (in Robot Works) power cuts, with a moving sun. Wet and snowy roads slide, and storms shut a side road.
- *Open land*: gaps in the barrier lead to coins, items and one hidden star per course. Stay out too long and that course's giant throws you back, three coins lighter.
- *Battle* (three arenas), *Boss Hunt* (five giants), and a *Sticker Book* whose 48 stickers unlock hats, boost trails and two karts.
- *Everything from the browser game*: ten courses with their lava jets, jellies, portals and trains, sixteen drivers who stand up to be chosen, the kart workshop, three cups and an upgrade after every Grand Prix race (LB fires a gadget, Y + LB the second). The five wild worlds are modelled in `art/wild.py`; `native/js/things.js` moves their parts and draws the gadgets.
- *Emissive bloom*: the picture's alpha channel remembers how much of every spot is its own light (`psMain` in `kart.hlsl`), so lava, neon, lamps and portals glow in their own colour while snow and white walls stay crisp (`psGlow`).

Little Driver karts ignore slippery weather and spin rather than tumble. Time Trial is always dry daylight (night on Lantern Wall) with nothing in the way, so times stay fair.

**Install it** (needs the console in Developer Mode, see Microsoft's "Xbox Developer Mode activation" page)
1. In Dev Home on the console, turn on *Treat UWP apps as games by default* before installing. Without it the game gets less memory and graphics power.
2. In Dev Home turn on Remote Access and open the address it shows in a browser on the same Wi-Fi.
3. Choose **Add**, give it `MowgliKart_….msix`, and `Microsoft.VCLibs.x64.14.00.appx` as the dependency. Start it from Dev Home.
4. In Dev Home check that Mowgli Kart > View details > App type says **Game**. As an *App* it gets 1 GB of memory instead of 5, and draws a simpler picture.
5. The first start after an update takes longer, because the console turns the shaders into its own code; the result is kept in `graphics.cache` beside the saved game. The loading bar shows how far it is.
6. If it does not start, the screen says why. For more, fetch `boot.log` from the app's LocalState folder in the same browser page.

**New courses without installing**: put `mowgli.pack` in the `mods` folder of the app's LocalState and start the game again. `node native/tools/pack.mjs <commit>` makes one. How it works and what it can carry: [HANDOVER.md](HANDOVER.md), which is also the place to start for anybody new to this project.

**Build it**: every push to `xbox-native` runs `.github/workflows/xbox.yml`, which makes the package (`MowgliKart-Xbox`), installs and starts it on Windows, and plays the script in `native/tools/ci.txt` on DirectX 12 (`shots`). The package is signed with a throwaway certificate made for each build.

**Shaders**: the console needs minutes to digest one huge shader and seconds for several small ones, so `kart.hlsl` builds one surface shader per family of things (`FAMILY`, `CLEAR`; `familyOf` in `gfx.cpp` must agree). Keep loops real (`[loop]`) and watch the sizes in `boot.log`. `native/tools/shaders.ps1` compiles them all into the package.

**Characters in the way**: `art/foes.py` models them in pieces, `native/js/foes.js` hangs the pieces together and moves them. Where they go is decided in `src/sim/track.js` (`drive`, a figure of eight across the road), so what you see is what you hit and computer drivers can predict it. Drivers and karts: `python3 art/build.py <names>` then `python3 native/tools/dev/people.py <names>`.

**Big moments**: `src/sim/moments.js` decides where and when each course has its one big event on the last lap, and what it does to karts (ramp, boosters, falling rocks, slow ground). `native/js/moments.js` shows it with the models from `art/moments.py`. The ramp you see and the ramp you drive on use the same formula (`prof` in the art, `hump` in `track.js`).

**Weather**: `PLANS` in `src/sim/live.js` lists how the weather can change during a race. In the storybook it follows the chapter instead (`page`). `sky.js` and `book.js` turn it into light.

**Lamps**: anything modelled as glowing lights up what is around it. That is worked out once when a course loads (`bakeGlow` in `gfx.cpp`) and kept as a block of about 40 MB, so a thousand lamps cost the graphics chip no more than one. Scripts can add more with `N.lamp`.

**Storybook characters**: `native/js/cast.js` hangs together the otter captain and the elephant from `art/paper.py`.

**Where the time goes**: every half minute `boot.log` gets a line with how long the graphics chip spends on shadows, depth, surfaces and finishing. Shadows of still things are kept in memory (about 400 MB on a Series X) and only redrawn when the camera or the sun has moved enough.

**Work on it**: `node native/tools/bundle.mjs` bundles `native/js` into `native/assets/game.js`; `native/tools/bake.py` exports the courses from the web version; the `karttest` target runs scripts without a window on Linux or Windows. `src/sim/live.js` holds the living-course rules, `src/sim/modes.js` battles, bosses and arenas, `native/src/core/phys.cpp` the Jolt side, `native/js/{sky,giants,physics,rewards}.js` the rest. `art/extras.py` models the giants, props, hats and prize karts; `art/stickers.py` photographs them for the book. `art/scenery.py` models every tree, rock, building, mountain, barrier and fan (near and far versions) into `scenery.bin`; `native/js/scenery.js` stands them where the course files say. Surface bumps are not shipped as pictures: `psDetail` in `kart.hlsl` works them out from noise at start-up.

### Performance and problem log (`native/js/log.js`, `native/js/report.js`)
Every race measures itself: time per picture, graphics chip, processor, sharpness, stutters, memory and the heaviest part of the lap, filed by course and mode. Script and drawing errors, sudden stops, computer drivers who get stuck and anything a player marks with the View button go in the same log. It stays on the console; nothing is sent anywhere.

* **Settings > Performance log > Run the check-up** drives every course and mode by itself at full quality.
* **Code for Claude** turns the log into QR codes. `node native/tools/report.mjs photo.jpg` (or the copied text, or `log.json`) prints what it means; add `--before old.txt` to compare two versions.
* `karttest native/assets/ out/ native/tools/checkup.txt` does the same without a screen. The Windows build runs it every time and fails on any script error, drawing error or stuck driver.

### Items (`src/sim/race.js`, `src/sim/tricks.js`, `native/js/items.js`, `art/items.py`)
Eighteen items. The five in `tricks.js` change the race instead of just hitting somebody: Hot Potato (a ticking bomb passed on by bumping), Stampede (four sheep in five lanes), Bee Buddies (guards that sting and stop shots), Time Bubble (a dome of slow time) and Switcheroo (change places). `items.js` draws everything thrown, dropped or blown up; blasts, rings and the bubble are one shader kind, `K_BLAST`.

### Set pieces and obstacles (`art/land.py`, `native/js/life.js`)
Waterfalls, landmarks and everything in the way on the road are Blender models. `life.js` finds room for them from the shape of the ground, keeps the view from the road clear, and moves them.

## Modes
Every race has ten racers: one to four people, the rest driven by the computer. Grand Prix (Family Cup, Wild Cup or the ten-race Grand Tour, trophies per speed), Quick Race, Watch a Race (all ten are computer drivers; left/right picks who to follow, A hands the camera back to the director), Time Trial with a ghost of your best run. Speeds: Chill, Zippy, Wild. Mirror mode.

## Work on it
```
npm install
npm run dev      # also reachable from other devices on the same Wi-Fi
npm run check    # tests + production build into dist/
```
- `src/sim/` all rules and driving, no graphics. `roster.js` holds kart stats, drivers, item odds; `tracks.js` holds the courses (`branches` are shortcuts and second routes).
- `src/view/` the 3D world, models and cameras. `src/hud.js`, `src/main.js`, `src/style.css` the display and menus.
- `src/input.js` controllers and the Xbox-specific handling. `src/audio.js` music, effects and voices (files in `public/audio`, made with ElevenLabs; `cast.mp3`, `cast2.mp3`, `gear.mp3` and `say-*.mp3` (one per driver) hold the drivers' voices, item and gadget sounds; `soundbank.js` maps the clips).
- `art/` holds the drivers and karts as Blender scripts (`kit.py` tools, `drivers.py`, `karts.py`). `pip install bpy`, then `python3 art/build.py` (or `python3 art/build.py mowgli truck` for some of them, keeping the rest) rebuilds `src/assets/models.bin`. Each model has named parts with colour, finish and contact shade baked in, and a light far-away version.
- `src/view/models3d.js` loads those parts; `src/view/characters.js` rigs and animates the sixteen drivers.
- `tests/` runs full ten-kart races on every course and speed, plus the assists, items, start timing and lap counting.
- Test links: `?track=surf&players=2`, `&mode=trial`, `&mode=watch`, `&cls=0..2`, `&laps=1`, `&parts=donut,kettle,duck`.
