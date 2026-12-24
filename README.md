# Mowgli Kart (web edition)

Lap-based kart racing for 1-4 players in the browser, always with ten karts on the track. Ten courses, fifteen drivers, three cups. Nothing to install: it runs on computers, phones and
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
- `src/input.js` controllers and the Xbox-specific handling. `src/audio.js` music, effects and voices (files in `public/audio`, made with ElevenLabs; `cast.mp3` and `cast2.mp3` hold the drivers' voices and item sounds; `soundbank.js` maps the clips).
- `art/` holds the drivers and karts as Blender scripts (`kit.py` tools, `drivers.py`, `karts.py`). `pip install bpy`, then `python3 art/build.py` (or `python3 art/build.py mowgli truck` for some of them, keeping the rest) rebuilds `src/assets/models.bin`. Each model has named parts with colour, finish and contact shade baked in, and a light far-away version.
- `src/view/models3d.js` loads those parts; `src/view/characters.js` rigs and animates the fifteen drivers.
- `tests/` runs full ten-kart races on every course and speed, plus the assists, items, start timing and lap counting.
- Test links: `?track=surf&players=2`, `&mode=trial`, `&mode=watch`, `&cls=0..2`, `&laps=1`.
