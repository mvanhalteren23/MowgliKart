# Mowgli Kart 3

Lap-based kart racing for 1-4 players in the browser, always with ten karts on the track. Ten pages and as many as you care to draw, sixteen drivers. Nothing to install: it runs on computers, phones and
the Xbox's Microsoft Edge browser, with keyboard, touch or controllers.

**This is the `v3` branch**, a new version that began as a copy of `web` (3ecb128). Read `V3.md` first: it has the direction and the rules. Version 2 lives on `web` and must not be changed from here.
Pushes to `v3` build in the Vercel project `mowgli-kart-v3`.

## Phone, TV and computer
The game works out which screen it is on. The buttons on the title page (or Settings > Screen, or `?screen=phone|tv|desk`) overrule it.
- **Phone**: the kart drives itself forward. Slide the left thumb to steer (or tilt, in Settings); DRIFT, ITEM, BRAKE and BACK on the right. Lighter graphics. On an iPhone use *Add to Home Screen* for full screen.
  The thumb controls show only while `body` has the class `driving`, which `page()` sets for the race and clears for every other screen.
- **TV**: bigger display, clearer menus, controllers for 1-4 players. A plain TV remote works too: arrows steer, up drifts, OK uses items, Back pauses.

## The pages and their chapters (`src/sim/pages.js`)
A course is a page of the book, told in three laps. The page turns for everybody when the leader starts a new lap (`turnPage` in `src/sim/race.js`).
| Page | Lap 1 | Lap 2 | Lap 3 |
| --- | --- | --- | --- |
| Origami Harbour | the bridge is down | storm: bridge gone, big waves, wind | the crane unfolds; fly across behind her |
| Sea to Sky | up the switchbacks, glide home | in the clouds, side wind | the gondola line opens |
| The Shadow Theatre | silhouettes on a lit screen | puppets snap across the road | blackout: footlights, and a way backstage |
| Blueprint City | the first draft's side road | that road is crossed out, a red one is drawn | both open, windows lit |
| Cut-Out Carnival | paper wheels turn across the road | they turn faster | the coaster opens |
| Glow-Worm Mine | into the hill and out on wings | glow-worms light up | a crystal seam cuts the corner |
| Ribbon Gorge | gaps in the road, two flights | dust storm | a ledge along the cliff |
| The Whispering Wood | through hollow logs | mist | a road in the treetops |
| Snowflake Pass | ice cave, long glide | blizzard | an ice bridge under paper northern lights |
| The Unfinished Page | grey pencil, coloured in behind the leader | the bridge is rubbed out: fly | full colour, painted side road |

- `make()` takes the loop and the special pieces by hand; `furnish()` in `sketch.js` places jumps, boost pads, parcels and coins. `beside()` draws a side road next to the lap.
- `wheels`: a wheel of three blades across the road. A blade spins you round, a gap gives a boost and a coin. `spin` in a chapter sets the pace.
- `caves`: the lap goes through a hill (`high`, and `deep` where you fly through). `World.caves` builds the walls, `field()` raises the hill and `hollow()` cuts the hole; the light dims per camera (`mood`) and sounds echo.
- `gaps`: no road after a big jump. Too slow and a net throws you on, so nobody can fall. `furnish(..., leaps)` finds places for them.
- `wind`: makes a stretch of the lap snake. `tune: [track, rate]` borrows another page's music.
- `lift`: how much faster a longer side road is, so that it is worth taking.
- `folds`: stretches of road where every kart becomes a boat or a plane. Boats slide a little and are pushed down the front of waves. Planes climb while DRIFT is held (slower) and glide when it is let go (faster); they can't fall.
- `in: [..]` on side roads, hazards and hoops: the chapters they exist in. Someone already on a road that closes may finish it.
- `over: true`: a side road that crosses water on card legs, so no land is raised under it.
- The ten courses of version 2 live in `tests/fixtures/` only, to test the driving against roads we know.

## Draw your own course (`src/sim/draw.js`)
A finger's loop on squared paper becomes a course: tight bends are opened up, roads that touch are pushed apart, a crossing becomes a bridge, then a lake, a gap to fly over, jumps, parcels and coins are added, and a computer driver test-drives it before it is offered. The drawing (48 points and a name) is the only thing stored, as 130 letters, so it fits in a link: `?draw=<code>`, or `?draw=<code>&go` to start racing at once. Names come from a list, so a link can't carry anybody's text. Up to twelve are kept on the device. *Surprise me* makes one up, for TVs and controllers.

## Story mode, bosses and stickers
- `src/sim/tale.js`: nine stops on a folded map, each with two or three comic panels. A race lets you on once you have finished it; a boss has to be beaten, and gets slower with every loss (`ease`), so nobody gets stuck.
- `src/sim/boss.js`: Captain Inkling (octopus), Old Flutterwick (dragon kite), Miss Quillfeather (heron librarian). A boss runs the lap at a pace that stretches with the players, and strikes at the road; a red ring shows where, more than a second ahead. Side roads, planes and a hop are safe. Items and bananas daze a boss. Win = a player is home first.
- `src/view/bosses.js`: how they look. They turn to face whoever is nearest, and fade when they would block the view.
- `src/sim/stickers.js`: 32 stickers. They open papers for the boat and plane (`folds.js`) and hats (`src/view/hats.js`), chosen in the kart workshop.
- Tests: `tests/tale.test.mjs` plays every boss at every speed. Test links: `?track=harbour&boss=octopus`, `?track=x&mode=tale&stop=0..8`.

## The paper look (`src/view/paper.js`)
One material for all card: grain, chapter colours and the pop-up folding are done on the graphics chip. `Paper` cuts and folds shapes; `World.pops` puts up many copies in one draw call. `themes.js` holds colours, chapters and scenery per page; `folds.js` the boat and plane. Version 3 needs about a third fewer draw calls than version 2. `World.cull` passes on only the pop-ups some camera can see, and `tiles()` cuts big meshes into squares for the same reason; the sky and sea are painted last. `LOOK.fine` switches off paper fibres, cloud shadows and light through card on phones.

## Grand Prix upgrades (`src/sim/gadgets.js`)
After every Grand Prix race each player, and each computer driver, picks a gadget. It charges by itself during the next races. Picking it again raises its level (three at most), two can be carried, and a swap keeps the level. Turn it off on the Grand Prix page.
| Gadget | Does | Beaten by |
| --- | --- | --- |
| Sticky Hand | yanks back the racer in front | a hop, a bubble, the bin lid |
| Bin Lid Shield | bounces shots back at whoever fired them | oil, waiting it out |
| Oil Slick | takes away grip for a few seconds | a hop, pogo springs |
| Pogo Springs | leaps over trouble, lands with a boost | bad timing before a bend |
| Super Vacuum | takes the nearest racer's item and coins | the bin lid, a bubble |

`node art/balance.mjs [races] [level]` races them all against each other; `node art/balance.mjs 500 sets` compares ways to spend four picks. Aim: average places within about half a place. `?track=harbour&gear=hook2,oil` tries gadgets in a single race.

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

## Modes
**Knockout** (`src/sim/knockout.js`): one drive through five pages, a lap of each in a chosen chapter. Ten karts become 8, 6, 4, 2, then a duel (two to a kart: 8, 6, 4, 3, 2). `Race` takes `cut` (how many go through) and `roll` (no countdown: karts arrive in finishing order with their coins and items). Split screen shrinks as players drop out. **Two in a Kart** (`src/sim/pair.js`): players 1+2 share a kart, 3+4 another; `pair()` merges their controls, `Race.sidecar()` runs the second item, aiming, leaning and the computer partner that lone players get. Holding look back together swaps seats. The sidecar is built in `models.js`; in a boat or plane the partner sits beside the driver. Test links: `&mode=ko&route=0..3`, `&duo`. Tests: `tests/pair.test.mjs`.
Every race has ten racers: one to four people, the rest driven by the computer. Grand Prix (six cups of three to six races, a sticker for each), Race, Watch a Race (all ten are computer drivers; left/right picks who to follow, A hands the camera back to the director), Time Trial with a ghost of your best run. Speeds: Chill, Zippy, Wild. Mirror mode. On a phone the kart drives itself, so press DRIFT just before GO for the rocket start.

## Work on it
```
npm install
npm run dev      # also reachable from other devices on the same Wi-Fi
npm run check    # tests + production build into dist/
```
- `src/sim/` all rules and driving, no graphics. `roster.js` holds kart stats, drivers, item odds; `pages.js` holds the courses (`branches` are second routes).
- `src/view/` the 3D world, models and cameras. `src/hud.js`, `src/main.js`, `src/style.css` the display and menus.
- `src/input.js` controllers and the Xbox-specific handling. `src/audio.js` music, effects and voices (files in `public/audio`, made with ElevenLabs; `cast.mp3`, `cast2.mp3`, `gear.mp3` and `say-*.mp3` (one per driver) hold the drivers' voices, item and gadget sounds; `soundbank.js` maps the clips).
- `art/` holds the drivers and karts as Blender scripts (`kit.py` tools, `drivers.py`, `karts.py`). `pip install bpy`, then `python3 art/build.py` (or `python3 art/build.py mowgli truck` for some of them, keeping the rest) rebuilds `src/assets/models.bin`. Each model has named parts with colour, finish and contact shade baked in, and a light far-away version.
- `src/view/scenery.js` lays the finer things over every page: block prints on the land (`printed`), flowers, animals, streams, windmills, balloons, arrow boards on sharp bends and the far horizon. `PAGE` says what each page gets. `World.footing()` draws the soft dark patch under each piece.
- `src/view/models3d.js` loads those parts; `src/view/characters.js` rigs and animates the sixteen drivers.
- `tests/` runs full ten-kart races on every course and speed, plus the assists, items, start timing and lap counting.
- Test links: `?track=harbour&players=2`, `&mode=trial`, `&mode=watch`, `&cls=0..2`, `&laps=1`, `&parts=donut,kettle,duck`.
