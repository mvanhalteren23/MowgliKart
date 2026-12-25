# Emberwake

Original action game. Never add names, characters, plot, art or music from an existing game.

- `npm run dev` · `npm test` · `npm run build` · `npm run balance` (prints bot win rates)
- **It must cost nothing:** no runtime dependencies, servers, paid services or outside requests. A test enforces this.
- `src/sim` is pure: no DOM, timers, `Math.random` or `Date`. Randomness goes through `rng.ts`.
- Every enemy attack is telegraphed at least 0.43 s ahead. A test enforces this.
- After changing numbers in `content.ts` or `world.ts`, run `npm run balance`.
- Art: edit `art/src` or `shared_pipeline/output`, then `python3 art/build.py`. Reuse existing art; do not buy or generate paid assets.
- Touch targets at least 44 px. Must play in portrait and landscape.
- The previous RPG version is in git history at `803f5d9`.
