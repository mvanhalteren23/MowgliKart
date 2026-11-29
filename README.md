# Mowgli Kart — Red Bull-style Soapbox Downhill Racer

A browser 3D arcade downhill kart racer (Three.js r187 + Rapier3D WASM physics + Vite) built from [`SPEC.md`](SPEC.md):
a **4-race roguelite Draft Cup**, Mario Kart-style hop-drift mini-turbos and jump tricks, Soapbox push-starts judged by a
celebrity panel, cosmetic part shedding with duct-tape repair, janky elevated shortcuts, slipstream drafting, and local
**1–4 player split-screen** against up to 7 AI (8 racers total).

```bash
npm install
npm run dev          # http://localhost:5173
npm run build        # production bundle in dist/
npm run sim          # headless 8-AI race (node scripts/sim.mjs [track_id|cup])
npm run validate-assets && npm run gen-pipeline   # AI-asset tooling, see ASSET_PIPELINE.md
```
Add `?auto=1&players=N` to the URL for an attract/test mode where human karts drive themselves (add `&stay=1` to stop after race 1).



## ✈ Sky Canyon — plane racing + dogfights (second game, `/planes/`)

Mario-Kart-style plane racing built for the Pico G2 4K first: 8 planes, up to 4 pilots on their own headsets (AI fills the rest). Open `/planes/`; rooms work like the kart game (host shows a 4-digit code, others join).

**Courses** (lobby → Course) — every race course has forks (rock dividers: take either channel), rock bridges (tunnel under or fly over), timed obstacles and extra S-bends / dips:
| Course | What makes it hard |
| --- | --- |
| Red Rock Canyon (3 laps) | The warm-up: one fork, one bridge, swinging boulders, a geyser, two wall cannons, a crosswind |
| Glacier Gorge (2 laps) | Tight S-bends (36 m radius), two forks, an ice cave, three windmills, three wall cannons, two crosswinds |
| Jungle Cavern (3 laps) | A long glowing cave, two bridges, two forks, geysers, windmill, swinging boulders, three wall cannons, updrafts |
| ⚔ Thunder Mesa Arena (dogfight) | Ring canyon, fly either way. 100 HP each, 3 minutes or first to 12 knock-outs, respawn after 3 s with 2.5 s invulnerability |

**💣 Wall cannons:** cannons set into the canyon walls fire cannonballs straight across the canyon. Each one glows and blinks red for a second before it fires, and its shots take turns going low, middle and high, so read the height and fly above or below it, or barrel-roll through. A hit stuns you for about a second (14 damage in the arena, which has two). Firing is driven by race time, so every headset in a room sees exactly the same shots.

**Speed classes:** 50cc (×0.8), 100cc, 150cc (×1.22 speed). Turning is not scaled, so bends get genuinely harder at 150cc.

**🏆 Grand Prix (lobby → Event):** the Canyon Cup — Red Rock, Glacier Gorge, Jungle Cavern, Red Rock Mirror (the same canyon flipped, every bend the other way). Points 15-12-10-8-6-4-2-1, the cup leader starts each race at the back of the grid, standings after every race and a podium at the end. Works in rooms too (the host drives the cup).

**Shortcuts:** a glowing doorway in the right-hand canyon wall leads into a narrow tunnel through the rock on the inside of a bend: 14–37% shorter than the canyon it skips, two boost rings inside, but only 12 m wide and dark. One each on Red Rock and Glacier, two on Jungle. On Glacier the fork's right channel leads to the tunnel. AI pilots take them about half the time.

**Barrel roll:** flick the remote sharply left or right (keyboard Z / X, gamepad d-pad). For 0.6 s rockets, flak, mines and grapples miss you (guns do a third of their damage), you sidestep a few metres; 2.6 s cooldown. AI pilots roll out of about half the rockets aimed at them.

**Incoming-rocket warning:** when a rocket or flak shell homes on you, fighter-jet style lock symbology flashes semi-transparently over the centre of the view (flat screen and headset): a flashing MISSILE LOCK (or FLAK LOCK) box, a diamond with four brackets that spin and close in as it nears, a range arc, the distance and clock bearing ("45 m · 7 O'CLOCK") with a chevron pointing where it comes from, and "ROLL TO BREAK LOCK". It flashes faster and turns redder as it closes. Also a red pulse at the edge of the view and beeps that speed up as it closes (and the remote buzzes).

**🔥 Daredevil meter:** fills while you skim the walls, floor or ceiling without touching, fly under a rock bridge or through a shortcut tunnel, and on near misses past pillars, boulders and windmill blades. Full = a big boost plus an instant weapon recharge. A scrape costs 40% of it.

**Weapons** — each pilot picks one in the lobby; it recharges. Shields block any hit once. Balanced with `node scripts/balance-planes.mjs` (hundreds of 8-AI races with the weapons rotated through every grid slot; mean finishing place 4.5 = average):

| Weapon | Race effect | Recharge | Mean place 50 / 100 / 150cc | Dogfight KOs/match |
| --- | --- | --- | --- | --- |
| 🎯 Homing Rocket | locks on ahead, 1.3 s stun (can be rolled out of) | 7.5 s | 4.40 / 4.47 / 4.71 | 3.45 |
| 💥 Flak Cannon | short-range airburst, hits everyone nearby | 6 s | 4.91 / 4.56 / 4.34 | 3.00 |
| 🌩 Storm Mine | dropped behind, 1.6 s stun | 6 s | 4.38 / 4.53 / 4.68 | 3.02 |
| ⚡ EMP Pulse | jams everyone within 25 m, cancels boosts | 12 s | 4.94 / 4.72 / 4.23 | 3.38 |
| 🪝 Grapple Hook | tows you toward the plane ahead, slows them | 13 s | 4.33 / 4.46 / 4.38 | 3.62 |
| 💨 Smoke Bomb | smoke trail: blinds + slows chasers; guns can't lock through it | 7 s | 4.03 / 4.25 / 4.66 | 3.17 |

Measured after the barrel roll was added (AI pilots roll out of about half the rockets and flak aimed at them). Best-minus-worst spread: 0.47 places at 100cc, 0.48 at 150cc, 0.91 at 50cc (smaller sample); random noise at this sample size is about 0.45. The best weapon changes with the class (Smoke at 50/100cc, EMP at 150cc). Dogfight spread 0.62 knock-outs per match over 64 matches (noise about 0.5). Every number lives in `WEAPONS` at the top of `src/planes/sim.js`.

**Balloons** take effect instantly: boost, shield, instant weapon recharge (and repair in dogfights).

**Flying with the Pico remote — hold it like a toy plane**

| Input | Action |
| --- | --- |
| Roll the remote left / right | Bank and turn |
| Tip the remote up / down | Climb / dive (the angle you hold during the countdown becomes "level") |
| Trigger (hold) | Sharp turn: tighter, slightly slower, charges a 3-tier mini-boost released when you let go. Squeeze just before GO = rocket start |
| Touchpad **tap** | Fire your weapon |
| Touchpad **press and hold** | Rear-view camera while held (look back at rivals) |
| **Flick** the remote sharply left / right | Barrel roll (dodge) |

Keyboard: arrows/WASD, Space = sharp turn, Shift/E = fire, hold R = rear view, Z/X = roll. HUD size: Small (default) / Medium / Large in the lobby. Gamepad: stick, RT/A, X/LB, hold B, d-pad = roll. Touch: stick, SHARP, FIRE, 👀 (hold), ⟲ ⟳.
Dogfight guns fire by themselves while a rival is in the green gunsight (9° cone, 120 m, overheat after 3.2 s); a radar on the dash shows everyone around you.

**Graphics:** the distant world (sky with sun glow, cloud banks, three mountain / mesa ranges fading into haze, distant plain) is rendered once into a 360° cube map at race start and used as the background (the skybox trick), so it costs nothing per frame. Near the plane: canyon walls with ledges and overhangs and rock strata, rivers, themed scenery (cacti / snow pines and ice spikes / palms, ferns and vines), crystal-lit caves with stalactites, birds, contrails, animated boulders, windmills, geysers and wall cannons. About 85–140k triangles and 65–100 draw calls per view (the kart game's headset tier is ~150k / ~115). "Light scenery" in the lobby roughly halves the scenery and the skybox resolution.

**How it is built**
- `src/planes/sim.js` — all rules and flight physics, pure logic, no rendering; `TUNE` + `WEAPONS` tables at the top. The canyon is described in track coordinates (distance, sideways, height), so collisions are a few comparisons (8 planes with weapons step in < 0.3 ms).
- `src/planes/course.js` — the courses (centre line, width/ceiling, forks, bridges, caves, thermals, winds, moving obstacles, shortcut tunnels, rings, balloons), mirrored courses, cups and speed classes. Add a course by adding an entry.
- `src/planes/grandprix.js` — cup points, standings and grid order (pure data).
- `src/planes/skin/canyon.js` — **every visual**, incl. the skybox bake. To upgrade the graphics, copy it, change what the functions return (or load models), and set `SKIN` in `main.js`.
- `src/planes/view.js` (scene sync, rear camera), `hud.js`, `input.js`, `netrace.js` (multiplayer: shots replayed, hits decided by the victim's device, gun damage forwarded to the victim's owner), `main.js` (menus + loop).
- Tests: `scripts/test-planes.mjs` (courses, forks/bridges/caves/winds/obstacles/wall cannons, every weapon, speed classes, dogfight, rear-view control, two-device sync, skin budget). Balance: `node scripts/balance-planes.mjs [races] [cc]`. Test URLs: `/planes/?auto=1&course=arena&cls=150&weapon=flak` (autopilot), `&vr=sim` (stereo view).

## 🥽 Pico G2 4K — first-person VR

The game is played from the driver's seat and runs as a WebXR app in the headset's browser. There is one build (this site); the headset, phones and computers all open the same URL.

**Target device:** Pico G2 4K only (3DoF headset, Snapdragon 835, 3840×2160 panel, one 3DoF remote with trigger + clickable touchpad).

**Start it**
1. In the G2 4K, open the site in a WebXR-capable browser (Firefox Reality for Pico; Wolvic if it installs on your firmware). The stock 2D browser can show the game as a flat panel but cannot enter VR.
2. Point the remote at **🥽 Enter VR** (top right) and pull the trigger. Menus then appear on a floating panel: point + trigger.
3. `Headset` row in the lobby picks the steering style; `VR detail` (Low / Medium / High) sets render resolution — lower it if the picture stutters.

**Remote**

| Input | Racing | Countdown |
| --- | --- | --- |
| Tilt remote (roll) | Steer (alternatives: touchpad left/right, head tilt) | — |
| Trigger | Hold = hop + drift, release = mini-turbo; tap at a ramp lip = trick | Hold on **DROP!** for the launch |
| Touchpad click | Use item, else fire weapon; click the lower third = shield | Pump in the green zone |
| Touch lower edge of pad | Brake / reverse (gas is automatic) | — |
| App / Back, Home | Browser / system (Back leaves VR) | |

Shields also auto-trigger in VR. Haptics pulse on hits, boosts and menu hover where the browser exposes them.

**Comfort:** the view is horizon-locked (no roll), pitch follows the road smoothly, the heading freezes while you are spun or thrown by the yeti, and the edges of the view darken during hard turns and boosts.

**Headset graphics tier (`vr`, chosen automatically in VR)** — mobile-budget assets from the same models:
- Skybox trick (`src/core/SkyBake.js`): sky, three mountain ranges and a 5,000-tree forest carpet (~157k triangles) are rendered once into a 360° cube map and drawn as the background; nothing distant is drawn per frame. To use your own 360° picture instead, put an equirectangular JPEG at `public/assets/skyboxes/<trackId>.jpg`.
- Lite geometry (`src/core/Lod.js`): every kart, kid, obstacle and item is rebuilt with half the curve segments (karts ≈ 24k → 11k triangles), no outline hulls, coarser mesh merging.
- Track and scenery are split into 220 m chunks that are frustum- and distance-culled; karts beyond 32 m become 100-triangle stand-ins; no shadow pass or post-processing; contact-shadow decals remain.
- Measured in the stereo test mode: ~1.1 M → ~185k triangles per eye on the start grid (worst case). **Not yet measured on a real G2 4K.**

**Without a headset:** add `?vr=sim` to the URL for a side-by-side stereo view (Cardboard-style on a phone; this is also what the automated checks drive).

## 🌐 Multiplayer rooms

Lobby → **Host a room** shows a 4-digit code; other devices choose **Join a room** and enter it (or open `/?join=1234`). Every device is one racer (the host can also run 1–4 split-screen players, or 0 = big-screen spectator that follows the leader). AI fills the grid to 8. Drafts happen on each player's own screen.

- Peer-to-peer over WebRTC (PeerJS public broker) — no game server, works from the static Vercel site.
- Each device simulates its own kart locally (no steering lag in the headset) and streams it 15×/s; other karts are interpolated. The host owns the AI and referees the finishing order. If a player drops, the AI takes over their kart.
- `?transport=bc` uses BroadcastChannel between tabs of one browser for local testing.

## How to play
1. **Lobby** — pick 1–4 players, a kart (Rocket Grocery Kart / Motorized Chicken Coop) and a kid for each.
2. **Pre-race draft** — each race you pick **one of three** dealt cards: a stacking *Stat Boost*, a rechargeable *Weapon*, or a rechargeable *Shield*
   (picking a weapon/shield you already own levels it up). AI racers draft by persona (Balanced Hybrid, Defensive Sprinter, Offensive Brawler, Adaptive Counter).
3. **Summit push-start** — during `3… 2… 1…` tap **Hop/Trick** inside the green zone to raise the Judges' Scorecard (6.0 → 10.0); hold **Throttle only in the last 0.35 s** for a Rocket Start
   (≥ 9.0 = 1.40× for 1.6 s, ≥ 7.5 = 1.20× for 1.0 s). Holding throttle from before 3.0 s = *Blown Gasket* stall.
4. **Race** — drift (hop, then hold) to charge blue/orange/pink mini-turbos, hit ramps and tap Trick right at the lip, slipstream rivals for a slingshot, grab Mystery Boxes,
   take the risky **elevated shortcuts** (hairpins only; need ≈ top speed or a trick/nitro boost to clear the gap — miss and you drop onto the road with 0.65× mud drag).
5. **Standings** — points 15/12/10/8/6/4/2/1 per race, four races, best total wins the Cup.

| | P1 | P2 | Gamepad |
|---|---|---|---|
| Steer / Throttle / Brake | A D / W / S | ← → / ↑ / ↓ | L-stick / R2·A / L2 |
| Hop · Drift · Trick · Push-start | Space | Enter | R1 |
| Mystery item | Left Shift | Right Shift | L1 |
| Circuit weapon | E | / | X |
| Circuit shield | Q | . | B / Y |

Draft: P1 `1/2/3`, P2 `8/9/0`, or mouse / pad (◀ ▶ + A). `M` mute, `P` pause.

## Architecture (matches the spec's module layout)
```
src/core/        GameLoop (60 Hz fixed step), CircuitManager (4-race cup + draft), StartSequence (judges/push-start),
                 SplitScreenRenderer (+HUD), InputManager, AssetManager, AudioManager, RaceSession (one race), UI, FX
src/physics/     PhysicsWorld (Rapier, collision groups, event queue), RaycastSuspension (4-wheel spring/damper + tyre friction)
src/controllers/ KartController (engine, slope assist, hop/drift FSM, tricks, slipstream), DamageModel, KartVisual, AIController
src/track/       TrackSpline (Catmull-Rom, Frenet+banking, arc-length LUT, kickers, shortcut branches), ObstacleManager
src/items/       ItemManager (weapon + shield + pickup slots, projectiles, hazards)
src/registries/  Karts, Characters, Tracks (+obstacles), Items, CircuitDraft (stats/weapons/shields): pure data + procedural fallbacks
```
Content is data-driven: every registry entry carries a `proceduralFallback(THREE)` builder, so the game is fully playable with **no external assets**.
Drop `.glb` files in `public/assets/models/` (see [ASSET_PIPELINE.md](ASSET_PIPELINE.md)) and `npm run validate-assets` to swap them in.

## Art direction
Styled after the supplied reference shots: 4-band cel shading with black inverted-hull outlines on karts/kids, soft ground shadows, dense snow-capped firs,
distant mountain ring, chalets, wooden kicker ramps, rainbow "?" mystery boxes, iridescent oil puddles and soap-bubble shields. Per-track dressing:
Whistler (snow/ski tracks), San Diego (palms + pastel buildings), Great Wall (crenellated battlements + watchtowers), Zoo (baobabs + wooden fences).
HUD: rainbow arc speedometer, circular minimap (shortcuts in yellow), bold rank, colour-framed Item/Weapon/Shield slots, P-badges in split-screen.
Draft: a 3D garage backdrop showing each drafting player's kart + kid, glowing colour-coded stat/weapon/shield cards with rating bars, and the 4-race progress tracker.
Everything is procedural; swap in AI-generated `.glb` models via ASSET_PIPELINE.md for the fully illustrated look.

## Open-slope Whistler + graphics layer
- **Whistler is now an open slope**: a 44 m corridor with an 18 m groomed groove (fast) and moguly **powder** either side (≈20 % slower, less grip), bounded by snowbanks.
  ~300 individually **collidable trees** sit in the powder (≥ 9 m apart so there's always a gap, kept clear of ramps and shortcut decks); hitting one stops/bounces you and sheds parts.
  The other three tracks keep the curbed road. (`def.open`, `TrackSpline._buildOpenMeshes`, `PhysicsWorld.addTree`, surface tag `powder`.)
- **Graphics (Lobby → Graphics High/Low)**: real-time sun shadows that follow the player, bloom + colour grade + vignette + **speed blur on boosts** (single-player),
  procedural sky with sun glow and drifting clouds, falling snow, wind-swaying trees, soft snow/dust spray off the wheels, cinematic orbit camera during the countdown,
  camera that never clips trunks or crowns. Multiplayer uses shadows but not the post-processing chain (it renders each viewport directly).
- **Animation**: kids lean and look into corners, bob with speed and celebrate at the finish; chassis rolls into turns and drifts; trees sway.
- Tuned for desktop GPUs; "Low" disables shadows and post-processing.

## Yeti & graphics upgrade
- **Out of bounds (Whistler)**: the terrain beyond the snowbanks is drivable, with trees. Go > 35 m from the centre line and a **yeti** bursts out of the forest, chases (12 -> 26 m/s),
  grabs you, hurls you back near the groomed groove and you take the same hit as an obstacle (stun, knock, part shed). Get back in time and it wanders off.
- **Graphics**: Ultra tier adds ambient occlusion + 4K shadows; snow normal-maps, ski-carving trails, animated gondola lift, richer trees, soft spray (all disabled on Low).
- See [ROADMAP.md](ROADMAP.md) for the path from MVP to a full game.

## Detail, tracks & controllers (latest)
- **Yeti** now throws on a scripted arc and always lands you on the groomed groove on the first throw, then applies the obstacle penalty once.
- **Tracks** are windier and hillier: rolling crests/dips (pitch -2.5 deg .. +17 deg), extra medium bends between the hairpins, jump kickers nudged onto straights, and a geometry check (no road crosses another).
- **Detailed models** (procedural, until real `.glb` assets arrive): kids with faces/helmets/goggles/hair, wire-basket grocery cart with twin firework rockets, plank-built coop with a hen, tread-block tyres, shaggier yeti, limbed critters.
- **Controllers**: up to 4 pads (Xbox/PlayStation/Switch Pro/generic) on PC, Mac, Android and iOS; hot-plug, auto-adds players, A/d-pad in menus, rumble + phone haptics, touch controls hide when a pad is connected.

## Status vs. the spec
Implemented: everything in spec §3–§6 as a vertical slice — all four tracks (procedural seeded splines with sweepers, banking, 8 jump kickers and 3 shortcuts each), 4-race circuit & draft,
push-start/judges, hop/drift/mini-turbo FSM, trick boost, slipstream, piecemeal shedding + duct-tape snap-back, 4 weapons (with level upgrades), 3 shields, 4 stat boosts with γ diminishing returns, 3 mystery items,
12 kids, 12 karts registered (2 playable), 12 region obstacles, 8-racer AI with whiskers/shortcut/slipstream/combat/draft personas, split-screen with the 91°→108° FOV and (0, 3.4, 7.8) chase camera.

Decisions & deviations (so nothing is a surprise):
- **Rapier is pinned to 0.14.0.** 0.21 changes trimesh/CCD behaviour enough to wedge karts on the shortcut kicker; retune before upgrading. Three is r187.
- **Arcade gravity 14 m/s²** (suspension constants are as specified: k = 18 000, c = 2 400, L_rest 0.45, R 0.25). The damper impulse is capped per step and rays reach 0.18 m past the spring range (grounded-detection margin) — both needed for stable landings at 60 Hz.
- **Jump kickers** are 18° wedges on a downhill road, so the net launch angle is ≈ 11°. Shortcut kickers are 25°. Trick window is exactly −0.20 s / +0.12 s around the lip (+ Pogo-Shock bonus).
- **Janky shortcuts** (spec §3.1.4): inside lane of each hairpin; solid kicker → 24 m gap → 4.2 m elevated plank. The speed gate is *physical* (≈ 0.93 v_top clears it; nitro/trick also work) rather than a scripted check. Chord savings are 18–27 % of the arc (spec: ~28 %). Missing the plank lands you on the road below with the 0.65× / 2 s mud drag.
- **Stat "+0.38 m/s equivalents"** are converted against a 23.5 m/s reference (jump +1.6 %; drift charge +5 % rate).
- **Camera FOV**: 91°/108° is applied as the *16:9-reference* FOV; wide 2-player strips keep the same horizontal FOV instead of fisheyeing.
- **3-player 4th quadrant** is a live 2-D minimap + standings (canvas), not a separate 3-D camera.
- **Not modelled**: pit-crew meshes pushing the kart (the judges, scorecards, gauge and launch are), kart-specific voice barks (ids are registered; audio is synthesised placeholders), the 10 expansion karts are data-only (`playable: false`).
- **Balance**: constants follow the spec; I did *not* re-run its Monte Carlo. Headless sims (`npm run sim`) give ≈ 180 s solo laps and 200–250 s in an 8-kart pack (collisions + weapon hits), vs. the spec's 177 s average.

## Verification done
`npm run build` clean; Node simulations (full 8-AI races on all tracks, the 4-race Cup with drafting); headless-Chromium runs of the real UI (lobby → draft → 1/2/3/4-player races) with zero console errors,
real keyboard control, and a GLB hot-swap round-trip. Physics regression helpers live in `scripts/sim.mjs`.

## Visual pass & tests
- `src/core/TextureFactory.js`: procedural canvas textures (asphalt/snow road with dashed centreline, rumble strips on curves, checkered banner, wood-plank decks, neon boost chevrons, kart wood/metal/stripes/number decals, cockpit dash).
- `src/core/Toon.js`: 3-step nearest-filtered toon ramp, inverted-hull ink outlines (`#14141f`), per-unit mesh baking (big draw-call cut), soft drop-shadow decals.
- Compound meshes in `src/registries/_detail.js`; roadside flags/banners/crowds/guardrails via `InstancedMesh` in `Scenery.js`.
- First-person cockpit camera: `V` key / gamepad R3 / 👁 touch button.
- `npm test` runs `scripts/test.mjs` (node:test: asset contracts, track geometry, AI sessions on all tracks, yeti, trees, powder, cup rules, headset tier, skybox bake, two-device multiplayer sync); `npm run check` = test + build.
