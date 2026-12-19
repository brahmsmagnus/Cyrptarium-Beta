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

## v0.8 — Uncharted Realms
- Six original generated biome landscapes (512×512 WebP) for the World atlas, route banners and battle backgrounds. Existing 28 creature sprites and v0.7 combat are preserved.
- Each campaign-unlocked region now has an optional three-leg expedition: choose a native trail, an elite route or investigate a clue; enter the inner realm via native, elite or hidden passage; confront the world boss. An investigated clue guarantees the hidden passage and grants +12 starting mana for the remainder of that run. Trail or elite victories may reveal a clue. Special encounters can contain unusual creatures from the existing roster.
- Encounters, enemy levels, weather and route choices are saved and deterministic per run. A full page reload during an unfinished battle restarts that encounter in preparation (no battle rewards are granted). A completed battle's capture opportunity survives reload. One active realm run at a time; complete or abandon it to return to classic/endless hunts.
- Six world bosses use existing species with stronger stats and distinct regional mechanics: periodic burn, slow, mana drain, below-half-health fury, healing, and shielding. Their health is visible above the board. Boss captures retain the normal rarity-dependent binding chance.
- Successfully resolving the world boss's capture opportunity (capture, failure or release) grants a persistent realm crest, a completion bonus and, on the first clear, a region relic if not already owned. Hidden passage completion adds lore to the discovery journal. Completion never increments campaign stage, and prior earned Essence/captures persist if the rest of a route is abandoned.
- New `realms` save data is lazy-created only after the first expedition begins; all pre-existing fields and the localStorage key remain intact.

### v0.8 tests
- `node tests/realms-smoke.cjs` — six artwork paths, region locks, route choices, clue/boon, deterministic encounter and weather, pending capture reload, rewards/crests exactly once, all six boss affixes, abandon and classic campaign progression.
- `node tests/realms-balance.cjs` — 90 seeded first-realm runs with the starting roster. Safe, elite and hidden branches have different difficulty; these are simulated results rather than live win-rate guarantees.
- v0.7 state and balance tests still run. `tests/living.spec.cjs` includes a mobile-browser realm route/reload check; Chromium is unavailable in the development workspace, so that browser suite has not been run.

All six biome WebPs were cropped from a single original ImageGen 3×2 environment atlas (prompt: atmospheric, crisp, dark-fantasy pixel landscape scenes; no characters, labels or UI). This adds roughly 0.48 MB of artwork. No sprite artwork was changed.

## v0.9 — Ancient Bloodlines
- All 28 creatures now have distinct Awakened and Ascendant visuals (56 additional original transparent 160×160 WebP assets, about 2.2 MB total). Base sprites and biome art are unchanged. The existing level 3/6 manifestation requirements and 100/250 Essence costs remain; the battle board, Bestiary, Collection and habitats show each individual's actual form.
- Six genes affect HP (Vitality), attack (Strength), armor/resistance (Defense), action speed (Agility), ability/healing power (Mysticism) and crit/dodge (Luck). Previous HP/ATK genes remain as saved; legacy creatures and eggs use 100% for the four newly introduced genes, without rewriting old records. New captures roll the extra genes at 95–105%. Captured individuals receive one of six modest passives.
- Natural, Albino (2%), Gilded (1.4%), Spectral (0.9%), Voidborn (0.5%) and Bloodmoon (0.2%) are cosmetic variants; their rates total 5% non-natural. Wild variants are determined for an encounter and remain stable when changing formation; a victorious capture opportunity preserves them. Variants do not change base rarity or capture odds. Legacy anomalies remain independent and retain their appearance; a new creature can have both a variant and an anomaly.
- Breeding costs 120 Essence: same species are rated 100% compatible, same origin 80%, other origins and close relatives incompatible. These are compatibility ratings, not probabilities of producing an egg. Mutation chance is 8% for same species, 12% for shared origin; one gene receives an extra +8 within the 85–125% cap. Young inherit one parent's species (no hybrids), a personality, six blended genes, 70% chance of inheriting a passive if at least one parent has one, otherwise a 15% chance of a new passive. Rare variants inherit at 15% when one parent has a variant, 30% when both do, otherwise use normal wild rates. Eggs have a one-minute incubation, up to three at a time, visible timer, hatch reveal, parent identifiers and up to 30 earlier ancestor identifiers. Existing eggs remain hatchable.
- Individual bonds increase by 5 per victory, 3 per training and 10 per care (one care per individual every six hours). Each tier at 25/60/100 grants +2% max HP, +1% ATK, +2 starting mana per tier. Sanctuary includes creature care, a parental comparison, live incubator, illustrated habitats and existing relic forge. The old habitat income formula is unchanged.
- Same storage key and stable creature IDs; added data is optional. Variant coloration and idle animations use lightweight filters/transforms; new evolutionary shapes use original generated art.

### v0.9 tests
Run `node tests/bloodlines-smoke.cjs` for the new state and asset regression suite, plus the five previous dependency-free smoke/balance suites. The real mobile Playwright suite still requires an available Chromium binary; this environment has a launcher but not the browser executable. Test on the beta website before promoting to production.
