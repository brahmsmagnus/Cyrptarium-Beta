# Cryptarium Beta
Official Cryptarium test environment.

## v0.6.4 — Living Legends
- Replaces all 28 generated 24-pixel portraits with original, reference-inspired, transparent 160×160 lossless WebP sprites. Creature IDs are unchanged.
- Uses sprite artwork in Bestiary, Collection, the capture panel, deployment controls, and the battle board. Undiscovered creatures remain hidden.
- Distinct procedural idle motions (grounded, winged, floating, swimming), interpolated battle movement, attack lunges, projectile/magic effects, hit and heal feedback, and capture reveals. These are lightweight sprite transforms, not individually drawn animation frames.
- Supports reduced-motion preference and pauses the animation loop when the battle board is hidden.
- Reuses the existing localStorage key and save format; capture results optionally record the chosen creature for their reveal.

### Test
Serve this directory over HTTP. Run `node tests/living-smoke.cjs` for the dependency-free state/render-call regression test. `tests/living.spec.cjs` is an optional Playwright mobile browser test (requires Playwright and a working Chromium executable). The headless browser executable was unavailable in the build environment, so the Playwright test was not executed there.

The 28 artwork assets in `assets/living/` are generated from the user's reference sheets using the built-in image generation tool, then cut from the 4×2 atlases and resized proportionally with nearest-neighbor sampling and transparency. The source sprite prompts requested distinctive folklore silhouettes, bold outlines, hand-clustered 48–64-pixel-style detail, upper-left lighting, and a consistent dark-fantasy chibi aesthetic.

## v0.7 — Strategic Encounters
- Every creature (all 28 stable IDs) has a distinct signature ability, a 100-mana gauge, physical/magic damage, armor, resistance, speed, critical-hit chance, and dodge. Basic attacks grant mana (24), damage taken grants 7, and combat time is independent of animation speed.
- Formation bonuses have visible origin and role thresholds; they apply to matching creatures at battle start and persist through defeat of a teammate. Creature card stats omit these formation/weather modifiers.
- Negative effects include poison, burn, bleed, freeze, fear, curse, slow, mark, sunder and healing block. Buffs include shields, mirage evasion, fury, haste, stoneform and taunt. Phoenix revives once per battle. Damage, mana, status chips and victory recap are visible.
- Capture keeps base odds at 85/55/30/12% by rarity. A creature that survived below 40% HP adds 10 points (below 20% adds 15 instead), and being feared, frozen, cursed or marked during combat adds 5. Binding methods include free basic, iron snare, silver seal, spirit trap and arcane seal; final odds cap at 95%. There is still only one attempt per won encounter. Old pending encounters retain base odds and remain resolvable. The chosen target/selected binding method and outcome persist across reload.
- Existing save key, species IDs, appearance assets, reserves, personalities, relics, breeding, habitat records, and expedition progression are preserved. All new combat fields are transient, except optional capture evidence and selection fields.

### Regression and balance tests
- `node tests/living-smoke.cjs` — legacy save exact round trip, art references and combat/capture flow.
- `node tests/strategic-smoke.cjs` — executes all 28 abilities and checks combat stats, effects, synergies, capture arithmetic, one attempt and reload persistence.
- `node tests/strategic-balance.cjs` — 210 seeded scenarios, including boss and endless encounters. For the seeded stage-8 boss at creature level 4, starter + Jackalope won 3/30 versus Bigfoot + Black Shuck + Banshee + Will-o’-the-Wisp at 24/30; this is a simulation and not a guarantee of live outcomes.
- Optional `node tests/living.spec.cjs` — actual mobile Chromium on a local HTTP server. Browser executable is unavailable in the build workspace; real mobile visual and interaction testing remains outstanding. Further balance/playtesting is recommended before production.
