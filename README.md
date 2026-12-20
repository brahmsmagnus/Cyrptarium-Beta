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

## v0.10 — Infinite Bloodlines
- All 378 unordered pairs of the 28 original species are fully breedable, with permanent unique IDs 28–405, distinct names, parent lineage, rarity, blended stats and a paired signature. Parent order does not change the resulting species. Combined total: 406 species. Same-species breeding produces the same species, including two unrelated individuals of one hybrid; cross-hybrid/hybrid-original recipes are intentionally locked to avoid recursive combination explosion.
- Hybrids inherit genes, personality, passives, variants, anomaly and ancestry through the existing 120 Essence, one-minute incubation flow. Cross-origin originals are now compatible (65 rating); same-origin originals 80; same species 100. These are ratings, not hatch probabilities. Close ancestry remains incompatible. Mutation remains 8% for identical species and 12% for distinct species.
- Hybrids blend parent stats (96% of averaged HP/ATK, averaged defenses/speed/crit/dodge), use one inherited role, and contribute once to each of their distinct parent origins. Their Twin Legacy alternates the two existing parental signatures at 100 mana, falling back to the other if a valid target is unavailable. It is a distinct ability combination for every pair, not 378 independently scripted spell effects. Species-specific intrinsic effects such as Phoenix's resurrection are not inherited. Hybrids never appear in wild campaign/expedition/endless pools.
- Hybrid journal offers All, Collected, Ready to breed, Illustrated filters plus parent-species filtering and 24-entry pagination. Select an accessible recipe to open the nursery with its parents preselected. The nursery shows expected offspring, artwork status, origin and rarity. Collected hybrids can train, evolve, equip relics, bond and fight through ordinary systems. Base Bestiary remains limited to the original 28.
- The first 12 have 36 original transparent 160×160 WebP sprites (Emergent, Awakened and Ascendant). The other 366 are playable using explicitly labeled parent-lineage crests until dedicated artwork is produced. Existing original sprites/evolutions/biomes and save key are unchanged.

| Hybrid | Original parents | Art asset prefix |
| --- | --- | --- |
| Mothfoot | Bigfoot × Mothman | 00 |
| Feralhide | Bigfoot × Chupacabra | 01 |
| Duskdrinker | Mothman × Chupacabra | 02 |
| Thornhare | Chupacabra × Jackalope | 03 |
| Antlerfang | Jackalope × Black Shuck | 04 |
| Moonveil | Mothman × Kitsune | 05 |
| Stonefoot | Bigfoot × Gargoyle | 06 |
| Abysshydra | Hydra × Kraken | 07 |
| Hellkitsune | Kitsune × Cerberus | 08 |
| Dreadwing | Mothman × Black Shuck | 09 |
| Stormfire | Phoenix × Thunderbird | 10 |
| Abyssmare | Kelpie × Leviathan | 11 |

Art was created with the built-in ImageGen tool using the existing parent sprites as reference: original dark folklore mobile-game pixel art, four hybrid columns and three evolutionary rows, transparent background, crisp readable silhouettes, full bodies, no text or borders. Each atlas was separated at transparent gutters, cropped and resized proportionally into `assets/hybrids/00-0.webp` through `assets/hybrids/11-2.webp`. No base atlas was overwritten.

### v0.10 tests
- `node tests/infinite-smoke.cjs` exercises all 378 reciprocal registry combinations through actual breeding and hatching, 406 unique names, all 36 new asset paths, legacy/hybrid saves, pure-species offspring, restriction on recursive hybrids, pagination/filtering, dual origin, 756 hybrid signature casts, manifestation and wild pool validity.
- All six previous Node smoke/balance suites remain in use, including 300 strategic and realm simulations. Legacy tests intentionally target the 28 original creatures and the bloodlines test now expects the Bigfoot/Mothman hybrid. Browser testing still requires a working Chromium executable; test the beta site on a phone.

## v0.11 — Keeper's Codex
- Rebuilt the app shell with a dark forest / antique-brass theme, compact currency and collection counters, biome-led campaign dashboard, five-tab fixed bottom navigation, and a three-tab Codex for original Bestiary, Hybrids, and individual Collection. Mobile safe-area insets, larger touch targets, responsive grids, keyboard focus indicators and reduced-motion support are built in. Presentation styling is separated into `ui.css`; the static page uses versioned CSS/script references.
- Creature cards now prioritize artwork, rarity, level, form, quick HP/ATK and training actions, while full combat details, genealogy and relics are available on demand. Bestiary and Collection are searchable; Collection supports active, reserve and hybrid filters and 24-entry pagination. Hybrid journal now searches species and parent names as well as its existing recipe filters. Typing in search updates only the matching results, preserving the input.
- Sanctuary has quick links for care, nursery, habitats and relics; detailed parental genes are collapsible. Nursery shortcuts open the expected offspring preview. The battle editor uses a compact scrollable deployed formation strip, remove controls and a native creature selector instead of rendering hundreds of deployment buttons. Hex placement, capture odds, progression and combat mechanics remain unchanged.
- Added 12 fully illustrated hybrids (36 transparent 160×160 WebP forms), raising the number of illustrated hybrid species to 24 / 378. All 406 existing species IDs and names, previous hybrid artwork, base sprites, variants, saved individuals, eggs and relics are unchanged. Remaining 354 hybrids use labeled lineage previews.

| New illustrated hybrid | Parents | Art asset prefix |
| --- | --- | --- |
| Sasquahart | Bigfoot × Jackalope | 12 |
| Sasquahound | Bigfoot × Black Shuck | 13 |
| Omendevil | Mothman × Jersey Devil | 14 |
| Spinehound | Chupacabra × Black Shuck | 15 |
| Hellveil | Jersey Devil × Banshee | 16 |
| Tidefin | Kelpie × Nessie | 17 |
| Waillight | Banshee × Will-o’-the-Wisp | 18 |
| Lochkraken | Nessie × Kraken | 19 |
| Kitsutengu | Kitsune × Tengu | 20 |
| Gatecoil | Cerberus × Hydra | 21 |
| Emberclaw | Phoenix × Griffin | 22 |
| Crownogre | Basilisk × Oni | 23 |

Art prompts used built-in ImageGen with the original parents as references: crisp 32-bit clustered dark-folklore pixel sprites, four columns × three evolutionary rows, a recognizable fusion of both parents at every level, full-body transparent sprites, no backgrounds, labels or clipping. Atlases were cropped at transparent gutters and resized proportionally to 160×160 assets in `assets/hybrids/12-0.webp` through `assets/hybrids/23-2.webp`.

### v0.11 testing
- `node tests/codex-smoke.cjs` verifies navigation, save preservation, home dashboard, searches, roster filtering/pagination, hybrid art lookup, sanctuary shortcuts, formation removal and capture UI.
- Previous seven Node smoke/balance suites, including all 378 breed-and-hatch paths, 756 hybrid signature casts and 300 combat/realm simulation runs, remain in use. Updated only art-count expectations to 72 hybrid form assets.
- Added real-browser responsive assertions (320, 390, 430 and 768px viewports), navigation hit targets/fixed position and preserved focus during search to `tests/living.spec.cjs`. Playwright launch was attempted, but Chromium's underlying binary is missing in this workspace. Actual browser rendering and physical-device touch testing remain outstanding.

## v0.12 — Living Battlefields
- The Hunt canvas now depicts a continuous illustrated 2.5D arena: six region-specific terrain textures with distant scenery, moss, roots, stone, wet surfaces, shrines, rubble and reef detail. Old opaque hex tiles are gone. During preparation only, open ground guides and friendly placement markers indicate the original 7×8 tactical grid; they disappear during actual combat. The projected coordinates still use the exact same logical row/column IDs, range and pathfinding. Tap selection uses the corresponding projected geometry; tapping (rather than pointer-down) allows players to scroll on mobile without immediately moving a creature.
- Creatures sort back-to-front, scale with depth and cast soft contact shadows; the selected allied creature and bosses receive subtle ground rings. The existing movement, abilities, hit animations, health/mana bars and status indicators are retained. Each biome has deterministic ambient particles; existing weather can add rain, fog or gentle color tints. Visual effects never consume gameplay RNG, respect reduced-motion preference and pause when hidden. Arena assets load lazily with a procedural gradient fallback, and CSS/JS cache versions are bumped.
- Another 12 hybrid species now have fully illustrated Base, Awakened and Ascendant forms: 36 new alpha WebP assets, bringing the illustrated total to 36 of 378 hybrids (108 hybrid form images). 342 hybrids remain playable with labeled lineage previews. All 406 species, existing names and IDs, breeding/evolution mechanics, save key, saved eggs, formations and other progress are unchanged.

| New illustrated hybrid | Parents | Asset prefix |
| --- | --- | --- |
| Antlerpooka | Jackalope × Púca | 24 |
| Hellflame | Jersey Devil × Phoenix | 25 |
| Dreadgoyle | Black Shuck × Gargoyle | 26 |
| Tideseal | Kelpie × Selkie | 27 |
| Wailfox | Banshee × Kitsune | 28 |
| Lochserpent | Nessie × Leviathan | 29 |
| Signalwalker | Flatwoods Monster × Nightcrawler | 30 |
| Signalbolt | Flatwoods Monster × Thunderbird | 31 |
| Gatesphinx | Cerberus × Sphinx | 32 |
| Hydracrest | Hydra × Basilisk | 33 |
| Owltengu | Owlman × Tengu | 34 |
| Griffsphinx | Griffin × Sphinx | 35 |

### Art generation
Built-in ImageGen created a six-panel battlefield atlas with open flat walkable surfaces, a raised 3/4 camera, richly textured pixel-cluster painting, directional shadows, distant scenery and margin-only props; no creatures, UI, labels, tiles or separated platforms. Panels: moonlit moss forest, flooded highland stone, cracked red anomaly frontier, moonlit cherry-blossom shrine courtyard, warm sandstone pantheon, bioluminescent abyssal reef. Saved individually as `assets/arenas/mosswood.webp`, `drowned-stone.webp`, `red-frontier.webp`, `spirit-court.webp`, `oracle-ruins.webp` and `abyssal-reef.webp` (627×418, compressed WebP).

Built-in ImageGen produced three transparent 4-column × 3-row hybrid atlases using reference images of each pair of original parent sprites. Prompts specified original dark-fantasy pixel clusters, coherent traits from both parents at every stage, base/awakened/ascendant progression, complete silhouettes, no text, backgrounds or borders. Atlas cuts used measured transparent gutters instead of fixed equal rows; the individual forms were proportionally resized and bottom-aligned in 160×160 alpha WebP canvases. Saved to `assets/hybrids/24-0.webp` through `assets/hybrids/35-2.webp`. Existing art remains untouched.

### Verification
- Run `node tests/battlefields-smoke.cjs` for 56 projected tap centers, six arena assets and all six weather states, placement boundary checks, depth scaling, save preservation and deterministic visual RNG isolation; reduced motion is also covered.
- Previous eight Node suites pass, including all 378 breed/hatch combinations, 756 hybrid ability casts, 300 seeded combat/expedition simulations, and old save roundtrips.
- Inspected 12 real raster canvas frames (preparation and combat across the six regions) using predecoded WebP assets and a native Canvas renderer; also checked all atlas gutters and output dimensions/alpha. This does not replace a real browser test. Playwright launch was attempted but the local Chromium executable is unavailable; actual phone/browser testing remains outstanding.

## v0.13 — Cinematic Battlefields
- Reillustrated all six arenas at native **1402×1122** resolution (1,573,044 pixels, about six times the original 627×418 artwork). Full-resolution WebP images are `assets/arenas/hd-{mosswood,drowned-stone,red-frontier,spirit-court,oracle-ruins,abyssal-reef}.webp`; original smaller files remain quick-loading previews and failure fallbacks. High-resolution textures are lazy-loaded; the three most recently visited arenas are kept in the image cache.
- Built a separate static high-DPI terrain canvas and transparent moving effects/creatures canvas. Ground art, guides and tint only repaint when region, weather, phase, asset readiness or size changes. Caches reusable shadows, glows and variant filters, avoids repeated canvas layout measurements, and reuses battle HUD nodes instead of rebuilding them every round. Mobile rendering adapts the effects canvas to sustained frame pressure with recovery hysteresis while preserving the terrain quality. The animation scheduler targets up to 60 FPS (not the previous ~30 FPS) without changing simulation speed; actual throughput depends on device/browser.
- Created six individually illustrated transparent environmental props in `assets/arena-props/`: fern, reeds, shard, blossom, flame, kelp. The props sway, hover or flicker around the edges of their own arenas. Additional environment-specific effects include drifting light, floating leaves, water ripples, shrine lantern light, braziers, abyssal caustic lighting, fog and rain. The effects are deterministic, decorative and reduced-motion compatible.
- Visual motion is separate from the unchanged round-based combat state: queued movement and attack timelines smoothly interpolate consecutive actions, stagger actions within a round, animate strides and recoil, display travelling projectiles and impacts, ease health/mana bars and fade defeated creatures. Switching 1×/2×/3× speed retimes queued animations without jumping positions; final attacks have a short presentation grace period while the victory/capture data is saved immediately. Optimized movement search uses precomputed neighbor lists and occupied cells while preserving previous BFS ordering. No save schema, creature IDs, breeding rules or combat values changed.

### Art generation
Built-in ImageGen reillustrated each of the six v0.12 arena images individually with original scene references: high-resolution 5:4 dark-folklore painterly pixel-cluster art, detailed continuous terrain, the same regional theme and elevated perspective, uncluttered walkable center, distant scenery outside the tactical field, no characters, labels or grid. All six native 1402×1122 scenes were saved as high-quality WebP without upscaling. Built-in ImageGen also generated a transparent 3×2 props atlas using arena art as style reference (moonlit fern, wet reeds, hovering red crystal shard, blossom branch, orange flame, luminous sea kelp); props were cut at measured transparent gutters, resized proportionally, padded and exported as alpha WebP.

### Verification
- New `node tests/cinematic-smoke.cjs` tests simulated 60 Hz frame scheduling, a single cached static ground across animation frames, layer sizing and adaptive quality, six HD arenas and props, consecutive queued moves/attacks and speed changes, preserved pending victory before final reveal, reduced motion and RNG isolation.
- All ten Node smoke/balance suites pass, including the original 56 tactical tap targets, 378 breeding combinations, 756 hybrid signature casts, 300 seeded simulations and save roundtrips. All six new texture files and prop alpha channels were checked; 12 native Canvas frames visually inspected, and separate layer buffers verified to remain static vs. change across frames.
- A 150-frame software Canvas sample at 550×435 measured 1.42 ms median draw time and 4.36 ms 95th percentile (not a mobile/browser FPS benchmark). Playwright launch was attempted but the local Chromium binary is missing; game feel, sustained mobile FPS and actual browser compositor performance still need device testing.

## v0.13.1 — Visible Motion
- The live v0.13 beta showed moving frames, but the subtle effects could be hard to notice. Auto also follows an operating-system reduced-motion preference, which can intentionally stop rendering animations.
- Battle animations now has three modes on the Hunt screen: Auto (system), Full motion, and Reduced motion. Only an explicit Full motion choice overrides system reduction inside the battlefield. The preference uses a separate localStorage key and does not modify existing creature or account progress.
- A status shows Motion on, Live with observed FPS, Reduced by system, Reduced motion, or Paused with a Restart button. Returning to a visible page restarts the render loop. Animated scenery has stronger wind, anchored flexible foliage, floating crystals, ripples, petals, drifting mist and brighter moving particles. Creature movement and attacks have clearer motion while retaining the same combat simulation, cached ground, and adaptive effects overlay.
- Verification: all 11 dependency-free Node smoke/balance suites passed. The optional native canvas regression (`node tests/native-motion.cjs`, requires `@napi-rs/canvas`) confirmed visible frame changes in all six realms (approximately 15–49% of overlay pixels changed in 600 ms), while reduced mode remained still. This verifies raster changes, not physical-device FPS. The Playwright check was extended to exercise the new controls and compare real canvas frames, but could not launch the installed Chromium wrapper because its browser executable is missing. Test the merged beta on a phone to confirm the device-specific result.

## v0.13.2 — Formation Controls
- Replaced the Hunt species dropdown with touch-friendly deployed creature cards, empty team slots, a searchable/paginated bench, names, levels and roles. Bench lists active species not currently deployed; duplicate individuals still use Collection's existing activation system.
- Tap a friendly creature's sprite (or its formation card) to select it; the battlefield highlights valid destinations. Tap an empty friendly marker to move/deploy, or another friendly creature to swap/replace. Tapping the selected creature cancels without removing it. Explicit Bench and Deploy actions are available on cards and directly above the field for selected creatures. A full team can replace an existing creature without losing it; quick deploy chooses a free frontline/rear position based on range.
- Formation edits update only the team, preview units, status and synergies; the stage, creatures, bloodlines, currency, save key, capture records and combat rules remain unchanged. Cards use 44px action targets and selecting a portrait brings the field into view if needed. Controls are locked during combat and unresolved captures; empty teams cannot start a battle.
- Verified via all 12 Node smoke/balance suites, including the new formation regression, plus six native renderer checks. Expanded the mobile browser regression to cover real pointer taps, direct bench/deploy and 320–430px widths; local Chromium is missing, so actual mobile interaction should be confirmed after beta merge.

## v0.13.3 — Keeper's Release & Synergy Sigils
- Collection cards can release an individual creature for Essence after a dedicated confirmation dialog. Base payouts are Common 20, Rare 35, Epic 60, Legendary 90, plus 5 per level above the first (up to 25) and 10 per evolution (up to 20). Freshly bred creatures always release for less than the breeding cost, avoiding a direct breed/release exploit. Special, high-rarity, evolved, bonded and hybrid individuals get a prominent warning.
- Releasing a reserve leaves the active individual unchanged. Releasing an active individual automatically promotes the highest-level same-species reserve (then most evolved and oldest UID for ties); without a reserve, its deployed slot is cleared. The final owned individual cannot be released, and release is disabled during combat/unresolved captures. Relics remain owned, incubating eggs are undisturbed, and an archived identity is retained if a released individual appears in a surviving family tree or egg. Discovery totals and released species cards retain historical discoveries. Optional release metadata is created only when needed; existing saves otherwise round-trip unchanged.
- Small colored synergy sigils in the battlefield's top-right corner show the active origin/role tiers only. Tap a sigil for its exact combat-rule bonus, tier, affected members, and next threshold (where applicable); tap again or close to dismiss. Changes to the deployed lineup update sigils immediately; bonuses continue through battle casualties as before. Touch targets are 44px, and the overlay does not alter canvas projection or combat.
- Verification: 13 Node regression/balance suites pass, including new release/synergy transaction and tier coverage, and native raster motion checks pass for all six arenas. The mobile browser test has additional modal and glyph assertions; local Chromium executable is unavailable, so physical phone/browser verification remains outstanding.

## v0.14 — Triumphs & Trials
- After the final battle animation, victory opens a full result screen with the credited Essence (base/boss and endless bonus), +70 XP per deployed creature, bond gain, survivors, level-ups and a detailed per-creature damage/healing/cast recap. Existing capture odds, trap costs, one-attempt capture and continue flow remain unchanged. The capture result shows any binding cost. A realm-boss completion bonus is shown separately until the existing route-completion step awards it. Old unresolved captures show a safe legacy receipt rather than inventing reward amounts.
- Defeat has a separate persistent result screen with encounter/round details, survivors and defeated enemies, zero reward, and direct actions to adjust formation and retry, train, or return home. Defeats preserve collection, currency and stage. Both result types survive reload; victory receipt is part of pending capture, and a defeat receipt is cleared on retry or switching encounters. No combat reward or stat rebalance.
- A new Achievements menu reached from Home has 27 permanent milestones across combat, discovery, bloodlines and exploration, with progress meters, filters and one-time Essence claims or Claim all. Existing recorded progression unlocks eligible milestones immediately; level/evolution/bond/anomaly achievements remain earned if their creature is later released. Optional save metadata appears only upon claims, actual releases or new battle results. No automatic reward claim or guessed old progression.
- Evolutions are visually 1×, 1.10× and 1.21× (each tier is 10% larger) for all creatures including hybrid lineage previews. Canvas health bars follow sprite height and display high-contrast, color-coded Roman numerals I, II and III. The expanded body hit target and clamped HP/badge layout accommodate grown sprites without modifying logical cells, stats or combat ranges. Text badges are also in the battle status and result recap.
- Verification: 14 dependency-free Node regression/balance suites pass, including victory/defeat receipts, reload, legacy achievement unlocks, claim idempotency, preserved released milestones, endless and realm rewards, evolution size ratios, and Roman numeral drawing. Native Canvas renders for six environments and all three evolution tiers were verified. Expanded Playwright mobile screen tests, but the local Chromium executable remains unavailable; physical phone verification is outstanding.

## v0.15 — Living Sanctuary
- Sanctuary opens with four tappable habitat entrances. Each full map uses the existing high-resolution biome-specific arena illustration as terrain, with original creature sprites roaming independently; tapping a resident or choosing it from the searchable-by-selection list displays its identity, variant, evolution and bond. Every active or reserve individual occupies exactly one habitat based on its primary origin, including hybrids. Large populations are paginated into groups of up to 12 to keep mobile rendering responsive. Unbuilt maps can be previewed for free.
- Build any habitat for 100 Essence. Levels 2–5 cost 150, 250, 400 and 650 Essence, respectively; each level adds illustrated flora, crystals or shrine flames and changes its stage name. Built habitats earn 2 Essence per resident per level per minute and bank up to 240 Essence per level, including offline. Collecting retains fractional earnings; upgrades, captures, hatches and releases settle the existing bank before changing the rate. Older timestamp-only habitat saves migrate in place using their previous whole-minute species-based earnings up to the original cap. The save key and creature IDs are unchanged.
- Bestiary, Collection and Hybrids now share collectible frames: outer rarity color, origin sigils and colors, class sigils, a dual-tone hybrid ribbon, variant-colored animated glow and sheen, and Roman evolution badges I–III for owned individuals. Motion honors reduced-motion settings. Existing variant sprite effects remain intact.
- Hybrid recipes conceal names until a compatible parent pair is deliberately selected/mixed in the nursery or via Mix this pair in the Codex. Mixing is free, does not create an egg and saves the name discovery; breeding also records the name. Unhatched hybrids remain silhouetted even if illustrated, available, or incubating, and undiscovered names are excluded from name search. Hatching reveals the original illustration or the existing ancestry preview for unillustrated hybrids. Previously hatched/released species retain their artwork and name. All 378 recipes and 36 existing illustrated hybrid lines remain intact.
- Verification: new deterministic Sanctuary/Codex regression plus updated Codex and exhaustive hybrid tests cover legacy earnings, save round-tripping, resident placement/paging, level caps, release/collect/upgrade accounting, name-only discovery and hatch-only artwork, variants and evolution cards. The Playwright mobile checks were extended, but the local Chromium executable is unavailable; actual phone layout and animation should be confirmed after beta merge.

## v0.16 — Habitat Wilds
- Replaced reused battle arenas with 24 original, dedicated isometric sanctuary maps: four coherent six-stage biome atlases (wild/unbuilt plus levels I–V), optimized individually as 508 × 508 WebP images. Every upgrade transforms its actual structure. Woodland learns dens, caves and a Heartroot Temple; Spirit Hollow grows from a well and cursed willow to the Temple of the Veil; Moonlit Lagoon gains reef grottos, pearl caverns and Moonwater Temple; Ancient Temple restores its ruins through an observatory to the Astral Ritual Temple. Art-generation prompts and asset details are in assets/habitats/ART.md.
- Each map has independent animated atmosphere (forest fireflies and ripples, ghost wisps and drifting fog, underwater bubbles/ripples and light, temple embers and ritual glow). Residents are roughly 60% smaller than before and up to 30 appear per page, following individually paced, bounded wandering lanes with resting, turning and distinct walking/flying/hovering/swimming sprite motion. Names appear only when selected/focused; the resident selector continues to expose all creatures, including those on other pages. Touch hit targets remain at least 44px even for miniature sprites.
- A separate Pause/Resume motion control honors system reduced motion by default and can explicitly resume the habitat without changing battle motion preferences. Animations use transform and opacity and exist only while a habitat is on-screen. Levels, upgrade prices, Essence generation/bank, roster, discovery, saved state and combat are unchanged.
- Verification: all 24 unique assets, themed motion markup, bounds and uniqueness of 30 resident lanes, max-tier temples, independent motion preference and save isolation are covered by the new Habitat Wilds regression. Updated the Playwright phone test to measure actual sprite and atmosphere movement, pause/resume, miniature size, and 30-resident pagination; browser execution is pending because the local Chromium binary is missing.

## v0.17 — Living Cards
- All 28 original species now have individual illustrated environments behind their sprites; 4 additional bloodline landscapes support concealed hybrid cards, while revealed hybrids blend their two parents' backgrounds. Original, variant, collection, hybrid, capture and formation portraits share the scenery system. The 32 original ImageGen illustrations are exported as optimized WebP files (approximately 1.8 MB total); prompts and processing details are in assets/card-scenes/ART.md. Existing sprites remain intact.
- Albino, gilded, spectral, voidborn and bloodmoon variants receive distinct animated particles, glints, mist, rings or embers, in addition to the animated frame and their variant identity. Anomalies retain their own teal accent. The Codex has an independent Pause/Resume card effects control, honoring system reduced motion by default. Collection supports variant searches and filtering. Existing evolution, rarity, origin and hybrid badges remain.
- A shared pixel-level recoloring cache gives portraits and battle sprites the same variant palette, including evolved creatures, with a CSS fallback when canvas readback is unavailable. Combat additionally displays a variant-colored aura and name badge. The variant identity continues to appear in formation, capture reveals and results.
- When a captured named variant duplicates an owned species, it becomes the active individual for that species immediately; the former individual is preserved in reserve with its stats and relic. The capture result provides a reversible selection, persisted through save reload. Anomaly-only duplicates can be activated explicitly. Existing saved reserves are not automatically reassigned. When an encounter contains duplicate members of one species, its rarest variant is the offered capture candidate rather than whichever was listed last. Capture odds formulas, battle simulation and save key are unchanged.
- Verification: all 17 dependency-free Node smoke/balance suites passed, including the new Living Cards regression for all five named variants through duplicate capture, activation, persistence and deployment; the optional native Canvas regression also confirmed distinct variant palettes, alpha preservation and battle overlays. Playwright mobile coverage was updated, but real-browser and physical-phone animation testing remains outstanding because the local Chromium executable is missing.

## v0.18 — Emblem & Menus
- Imported the supplied 1536 × 1024 emblem unchanged into `assets/brand/cryptarium-emblem.webp`, displaying it prominently on Home. The circular tome badge and the browser/iOS Home Screen icon are crops of the original supplied image. No replacement logo was generated.
- A dedicated `emblem.css` layer matches the emblem: obsidian page and recessed surfaces, deep violet illuminated panels, antique-gold headings/trim and metallic primary actions. Revamped Home into a responsive emblem/campaign hub, illustrated Collection, Hybrids, Nursery and Achievements shortcuts using existing game artwork, compact resource/header styling, fixed safe-area navigation, and consistent section headers, tabs, inputs, cards and result menus across the game. Smaller phones use a two-column shortcut grid; wide devices show the emblem and active campaign side by side.
- Themes all menu chrome, including Sanctuary, Codex controls, world routes, battle formation and reward/failure dialogs, without repainting creature rarity frames, type symbols, variant effects, habitat artwork, battle terrain or health bar semantics. All menu destinations and actions remain the same; the save key, stored data and game mechanics are unchanged.
- Verification: the new Emblem & Menus smoke test validates the exact user-supplied image hash, icon/art paths, core palette contrast, menu routes, save preservation, variant cards and battle deployment. The Playwright mobile regression now also covers the logo, Home campaign action visibility, every main menu at five widths, real card rarity-border color and the Home screenshot. Local Chromium launch is blocked by the missing executable, so actual screen rendering and phone review are pending.

## v0.19 — Relic Arsenal
- A new **Relics** Codex tab and Sanctuary Relic Forge provide the same nine illustrated collectible item cards, owned-only filter in the Codex, five rarity colors (Common, Uncommon, Rare, Epic, Legendary), actual bonus values, passive descriptions, item lore, cost, unlock stage and current bearer. Nine original 192 × 192 WebP relic icons (approximately 108 KB total) were generated as a 3×3 atlas; art prompts and mapping are documented in `assets/relics/ART.md`.
- The first five relic IDs, prices, ownership, old effects and existing realm reward mappings are retained. New items are appended: Ironroot Bark (110 Essence, stage 1), Wispglass (240, stage 5), Thorn Crown (420, stage 9), Starfall Prism (700, stage 13). They are available through the Forge/Codex after their stage thresholds; no new randomized loot table was introduced.
- Actual stat bonuses and effects:
  - **Cursed Fang** (Common): +20% ATK.
  - **Silver Talisman** (Uncommon): +25% HP, +6 armor.
  - **Witch’s Lantern** (Rare): +8% ability power; Witchlight adds 12 mana per basic attack.
  - **Moonstone** (Rare): +5 percentage points crit chance; Lunar Strike deals 25% additional basic-attack damage.
  - **Philosopher’s Stone** (Epic): +10 resistance; Eternal Alchemy heals 3% maximum HP per round, subject to existing healing modifiers.
  - **Ironroot Bark** (Common): +12% HP, +10 armor.
  - **Wispglass** (Rare): +8% speed, +5 percentage points dodge; Ghoststep grants 20 mana on the first successful dodge each battle.
  - **Thorn Crown** (Epic): +10% HP, +10 armor; Briar Ward grants an 18%-max-HP shield for three rounds once per battle when surviving damage at or below 40% HP.
  - **Starfall Prism** (Legendary): +12% ability power, +8 resistance; Astral Echo refunds 30 mana after the first successful signature cast each battle.
- Every active and reserve individual has a visible equipment slot in the Bestiary/Collection and every formation creature has a compact slot. From a creature pick an owned item, or from an item choose its wearer. Review stats before confirming a transfer or replacement; unequipped/replaced items return to inventory, and equipment remains attached to the specific individual through activation/reserve swaps. One copy per owned relic and one slot per creature are preserved. Changes are locked during combat and pending capture; localStorage key and persistent inventory/UID schema are unchanged.
- Battle HP bars are reduced from 44 to 32 logical units and height from 4 to 3, and Roman evolution badges are smaller (roughly 13 units wide), without changing evolution sprite scale. Equipped creatures have an illustrated, rarity-bordered icon above the health bar. The icon's tap region tracks the actual interpolated painted position; the battle tap target is at least 44 CSS pixels, with tighter preparation hit areas so formation selection still works. The read-only relic description dialog does not stop combat, and the Battle status list provides a keyboard/touch-accessible inspection alternative. Variant badge and aura remain independent. New battle recaps retain equipped relic identity.
- Verification: all 19 dependency-free smoke/balance suites passed, including new deterministic checks of all nine item stat bonuses, six actual special effects, once-per-battle triggers, stage gates, legacy save data, deliberate per-UID transfer/unequip, and painted hit targets. Native Canvas raster tests verify the smaller Roman badge, real relic icon pixels and variants; an actual native battle frame was inspected. New Playwright mobile coverage exercises purchase, transfer review at five viewport widths, reload, field tap and unequip, but the local Chromium executable remains unavailable. Physical-phone interaction and tuning balance across all gear/team combinations require beta testing.

## v0.20 — Economy & Soulbonds
This release makes resources more meaningful and adds long-term creature investment. The existing save key and all collected individuals, levels, claims, equipment, recipes, eggs and habitat levels remain intact. Economy migration is versioned and idempotent: existing uncollected habitat Essence is credited once under the old caps/rates, existing fractional bank remains, and the previous care cooldown's remaining time is preserved. Fresh and migrating keepers receive three Soulshards once. A legacy pending realm completion still honors its original Essence receipt.

### Economy and progression
- Campaign victory: 40 + 4 × stage Essence, +50 for a boss. Classic victory: 28 + 3 × the region's starting stage. Realm victory: 60% of the old reward, rounded; first realm crest completion bonus 115–190 Essence depending on realm, subsequent completions 70–145. Endless: 30 + 2 × depth (depth capped at 30 for base rewards), plus up to 60 Essence for depth.
- XP: campaign 50/60 (boss), classic 30, realm 50/55 (boss), endless 40. Training costs 60 Essence for 35 XP. Awakening/ascension cost 175/400; level requirements unchanged.
- Daily quests now award 45/55/35 Essence for 3 wins, 2 captures, 2 training sessions. Release base payout by rarity is 10/20/35/55, with smaller level/evolution additions. Lifetime achievement rewards and relic purchase prices are intentionally unchanged. No Essence is removed from existing wallets.
- Habitat production is hourly, and its single uncollected storage pool caps online **and** offline accumulation. Residents above the production limit still live in the habitat. Collection frees storage; upgrades and population changes settle earnings at the previous rate first.

| Habitat level | Storage cap | Productive residents | Essence per resident/hour | Build / upgrade |
|---|---:|---:|---:|---:|
| I | 30 | 3 | 4 | 100 |
| II | 80 | 5 | 5 | 180 |
| III | 160 | 8 | 6 | 320 |
| IV | 280 | 12 | 7 | 520 |
| V | 450 | 16 | 8 | 800 |

### Soulshards
Rare, non-passive currency: earn one at the fifth, tenth and fifteenth hunt wins each local day; one for each new campaign boss and every five depths when achieving a new endless record; two for each first realm crest. No conversion or passive accrual. Breeding uses both currencies (same species 150 Essence + 1 Soulshard; distinct original species 200 + 2); new incubation lasts 15 minutes, existing eggs unchanged. Mixing for recipe names remains free. Spend one Soulshard to reset a currently cooling-down creature's care timer after confirmation. Reset doesn't itself award bond.

### Bonds
Care now grants +5 every 12 hours, training +1, campaign/realm/endless wins +2 and classic wins +1. Six cumulative milestones:

| Tier | Points | HP | ATK | Starting mana | Armor/resist | Speed | Crit/dodge |
|---|---:|---:|---:|---:|---:|---:|---:|
| New bond | 0 | — | — | — | — | — | — |
| Trusted | 25 | +2% | +1% | +2 | — | — | — |
| Devoted | 60 | +4% | +2% | +4 | +3 each | — | — |
| Soulbound | 100 | +6% | +3% | +6 | +5 each | +2% | — |
| Kindred | 150 | +9% | +5% | +8 | +7 each | +4% | — |
| Eternal | 220 | +12% | +7% | +10 | +10 each | +6% | +2 percentage points each |

The mobile resource header includes the Soulshard wallet; Home shows the daily milestones and sources, Nursery shows both costs, habitats show hourly production and storage cap, and the Sanctuary care panel shows current/next bond benefits with a tier guide and live timer. Rewards show actual XP, bond and Soulshards. All balance figures are initial playtest tuning; long-term economy and real device layout require playtesting. This is still a local-save game, not an authoritative server economy.

### Tests
Run `node tests/economy-bonding-smoke.cjs` for migration, cap, tier, dual-wallet, timer, and exactly-once reward checks; run all existing smoke and balance scripts for regression coverage. The 90 seeded starter realm routes remain accessible. The mobile browser suite was attempted, but the Chromium binary is missing in this workspace.

## v0.21 — Battlecraft & Spell Effects
- All 28 signature abilities now have individually drawn, impact-timed Canvas effects. Bigfoot's Earthshaker raises and slams the sprite into expanding shockwaves, ground fractures and debris; Thunderbird chains lightning; Basilisk petrifies with a beam and stone shards; Kraken raises tentacles; Phoenix erupts in fire. The other signatures have their own themed attack, support, healing or control visuals. Hybrids display the effect and pose of the parental signature they actually cast. The six realm boss affixes get themed cast effects as well.
- Existing creature artwork is animated with windups, lunges, jumps, squash/stretch, recoil and fades; this release does not replace the original sprites with frame-by-frame animation art. Effects follow the actual targets and respect battle speed and reduced motion.
- A compact HP gauge shows damage on impact, with a short amber lost-health trail, a hit flash, and healing feedback. Damage, critical hits, evasion, shields and healing have visible feedback. Status icons show all existing conditions: stun/freeze, fear, poison, burn, bleed, curse, slow, mark, armor shred, healing block, taunt, shield, dodge, fury, haste, and guard. Stunned units have a rotating swirl and orbiting stars; damage-over-time effects have themed particles. On crowded units up to five badges and a count are shown, with the complete named effects and an icon legend in the battle HUD.
- A separate **Sound on/off** toggle adds quiet, procedural spell, hit and status sounds through Web Audio when supported. Audio is off by default, remembered separately from saves and capped to avoid excessive simultaneous sounds. No external audio assets are loaded.
- Combat calculations, the previously balanced economy, creature/relic ownership, and save schema are unchanged. This is a presentation update; actual phone audio and performance still need player testing.
- Tests: `node tests/battle-vfx-smoke.cjs` tests all 28 effects, targeting, hybrid alternation, six affixes, timed damage, all status icons, settings and audio scheduling using a mock audio context. Optional `node tests/battle-vfx-native.cjs` uses @napi-rs/canvas to check actual rendered visual diversity, font-independent status symbols, and Earthshaker's impact/chip pixels.

## v0.22 — Keeper Profiles
- Open the keeper profile through the circular portrait in the masthead or the profile banner on Home. Edit the name (up to 24 characters), equip a portrait and title, and display a favorite companion. The profile uses the same antique-gold, obsidian and violet visual identity as the game's emblem; the existing five navigation tabs remain intact.
- The tome and the three starter species are available immediately. Every discovered species unlocks its own portrait permanently: 28 originals and 378 possible hybrids, in addition to the default tome (407 total choices). Capture success or hatching unlocks the appropriate species; encounters, failed capture, name-only hybrid previews and incubating eggs do not. Previously released species remain unlocked. Undiscovered hybrid names remain hidden until the existing mix/name discovery milestone, and art remains hidden until hatch. Portraits reuse the base species art; hybrids without dedicated illustrations use their existing two-parent lineage previews. Portraits are unlocked per species, not separately for every individual, variant or evolution.
- 29 achievement milestones award cosmetic titles automatically when their conditions are met, plus the default Wanderer of the Veil title. Titles have their own complete/unlocked/locked filter and progress bars. Selecting a title never consumes currency or claims the corresponding Essence reward. Existing achievement claims, progress and lifetime peaks unlock titles retroactively, with release retention.
- The favorite showcase references an individual UID rather than a species. It reflects that individual's nickname, level, Roman evolution tier, rarity, types, current variant and bond, even when it moves between active and reserve. Releasing the favorite clears its display slot (with a warning in release review), but not the unlocked species portrait. Favorite and cosmetic selection cost nothing and have no combat effect.
- Explicit profile changes are stored in an optional `P.profile` object under the unchanged localStorage save key. Opening the profile does not alter or migrate existing saves. This is a local player identity, not an account or cloud-synced/social system.
- Verification: all 22 dependency-free smoke/balance suites passed. `node tests/keeper-profile-smoke.cjs` verifies legacy saves, successful/failed captures, hybrid preview/egg/hatch gates, 30 titles and separate achievement receipts, escaped and length-limited names, favorite UID/variant/evolution, activation, release and reload. The Playwright profile suite additionally covers the full interaction flow and six viewport widths; its execution was attempted but blocked by the missing Chromium binary. Physical-device layout remains to be playtested.

## v0.23 — Fabled: The Eternal Hunger
- Added Fabled as the fifth creature rarity, above Legendary. **The Wendigo — THE ETERNAL HUNGER** is the first Fabled (stable species ID 406, after the 28 originals and 378 hybrids). Its original illustrated 448 × 448 transparent sprite and 1450 × 1150 ghostly woodland arena are in `assets/fabled/`; the Fabled card has animated aura rings, drifting fog, embers, luminous rim and breathing sprite. Card and battle reduced-motion settings remain supported.
- Every eligible actual hunt start in Hollow Woods (campaign/classic, realm encounters, or endless when visiting those woods) has an independent **0.05%** chance (1 in 2,000) to trigger a Fabled side encounter. It does not roll on menu navigation, formation editing, or reload; random generation uses browser crypto RNG independent of combat RNG. The event interrupts the original hunt without consuming or advancing its campaign stage, realm leg, boss crest or endless depth. The black-screen cinematic types the supplied sentence and lets the player enter the fog.
- The rare event survives reload. Defeat allows training and retrying that same encounter; explicitly leaving it requires confirmation. Victory awards 180 Essence, 75 XP, the usual +2 bond and one Soulshard (plus any normal daily-win milestone). Then the standard **one capture attempt** uses a 5% base chance and existing weakening, condition and binding bonuses. Once capture is resolved, the event closes and the original hunt resumes.
- Base level-I Wendigo stats before normal individual modifiers: 1,050 HP; 86 ATK; 46 armor; 40 resistance; .90 actions/round; 14% crit; 6% dodge; melee reach one. The solo wild boss's level grows with campaign stage. **STALKING DREAD:** while alive, every combat round reduces each opponent's armor and resistance by 4, up to 40, for the battle. This is a separate real defense debuff, with status pictogram, values in battle HUD and ground aura. **Ravenous Maw** at 100 mana claws up to two opponents within two hexes for 1.8× physical damage, fears them for three rounds and heals for 25% of damage dealt; bespoke VFX and cast pose are included.
- Fabled deployment costs two of the existing team slots and occupies its anchor hex and the adjacent hex immediately to the right. Both cells are recognized in targeting, occupation, range, movement/pathfinding, swaps, pulls and placement validation. The large sprite is centered over the pair. Fabled creatures count as one synergy member; they cannot breed. Their training/evolution, relic, habitations, collection, favorite profile and lifetime species portrait all use the existing systems. Evolution scales the same Fabled art instead of generating three unrelated illustrations. Fabled portraits are now included in the 408 possible avatar choices.
- The **Fabled** Codex tab contains the exact supplied lore, title, rarity, passive and event chance. The fifth rarity is independent of existing origins and legendary achievement conditions. Existing character IDs, hybrid pair IDs, battle formulas for ordinary creatures, and save key are unchanged.
- Optional testing URL: append `?preview=fabled` to the game URL. This opens the intro immediately, provides a test-owned Wendigo in a cloned in-memory collection, and suppresses all writes to the main game save. The preview is labeled; exiting it returns to the real game. No rare spawn, currency, capture or collection progress from the preview carries into the normal game.
- Verification: all 23 dependency-free smoke/balance suites passed, including real event creation/threshold, save/reload/retry, side-encounter isolation, 378 unchanged hybrid IDs, two-hex geometry and capacity, Dread stacking, healing, capture, release, and preview write isolation. Native Canvas tests decoded both new assets and confirmed moving fog, Fabled signature and status rendering. Ten seeded untrained starter teams lost the event; ten trained stage-9 teams and ten stage-21 teams won in initial tuning, so retrying a rare event after training is intentional. Actual mobile browser execution was attempted but Chromium was unavailable; phone layout/performance and extended balance are outstanding.


## v0.24 — Fabled: Veil of Mist

- Redesigned Fabled collectible frame with silver/rose-gold detailing, larger portrait, spectral halo and four animated mist layers, including wisps flowing over the card edges. Shared artwork appears in unlocked Fabled Codex, Collection, profile favorite and capture result. Card motion remains pausable; system-reduced motion defaults to still.
- Fabled Codex tab, cards and portrait filter are concealed until the first successful Fabled capture. Failed capture uses an encounter portrait, not the collectible card. Discovered Fabled stay in the Codex even after release. The non-saving `?preview=fabled` sandbox contains a test-owned Wendigo.
- Fabled have one permanent form, with training, normal level XP, bond, relics and two-slot/two-hex rules retained. Removed evolution controls, card badges and combat evolution numerals for Fabled only. Existing Fabled active and reserve records with old evolution ranks are reset to base form and refunded the corresponding Essence costs once; other save progress and prior achievement claims remain.
- Corrected The Wendigo's lore spelling and grammar, including Hollow Woods.
- Regression: `node tests/fabled-card-smoke.cjs`; optional browser spec checks live computed fog transforms, pausing, concealed tab and viewport overflow.

## v0.25 — The Wandering Caravan

- Sixth mobile navigation tab, **Shop**, opens an originally illustrated traveling magical caravan with lantern glow, permanent capture-aid shelves and a four-card daily variant market.
- The free Basic binding remains unlimited. Iron snare (25 Essence), Silver seal (30), Spirit trap (50), Arcane seal (70) keep their previous bonuses. Purchase these into an inventory rather than paying during capture. One purchased aid is consumed when binding succeeds or fails; releasing or changing selection consumes nothing. Eternal covenant (50 Soulshards) guarantees a 100% capture, including Fabled; regular aids retain the 95% cap.
- Purchased aid inventory, selected capture aid, outcome and used aid are saved. Legacy unpurchased pending selections fall back to Basic binding. Real outcomes and inventory decrement are persisted before cosmetic CSS animations; reload shows the receipt without rerolling.
- The daily market uses a local calendar day, with four distinct original species and four distinct named non-natural variants, date-seeded and stored on first opening. Each individual costs 25 Soulshards, one purchase per offer per day. Duplicates join reserves without displacing trained individuals; purchased species unlock their Codex/portrait discovery but do not count as hunt captures. Fabled and hybrids are excluded. An earlier device date cannot refresh prior stock; the game is local-only and does not enforce server time.
- Variant market purchases are disabled while a fight/capture is pending; supplies can be stocked during pending capture. Capture bag shows item icons, stock, odds, and direct shop access. Unique rope/snare/seal/spirit/arcane/covenant effects, with separate bonded/escaped animation and reduced motion.
- Test the entire shop without spending progress using `?preview=shop`. Test sandbox starts with at least 1,000 Essence and 250 Soulshards, fresh stock, and a test encounter shortcut. Both preview modes avoid saving game progress or motion/audio preference changes.
- Run `node tests/caravan-shop-smoke.cjs`. Optional browser spec `tests/caravan-shop.spec.cjs` checks animated transforms, purchases, viewport overflow and preview isolation.

## v0.26 — Artifacts of the Caravan
- Reworked six capture-aid shop cards into illustrated artifact folios with 512 × 512 original full-bleed scenes, distinct rarity-toned metal frames, accessible lore text, separate capture effects, visible stock and explicit currency prices.
- Two-column mobile card grid, single-column compact layout at very narrow widths, three columns at desktop widths. Added no new economy or save fields. All capture aid prices, bonuses, inventory and animations are unchanged; the small transparent inventory/ritual icons remain intact.
- Run the same non-saving `?preview=shop` sandbox. Regression checks verify six unique lore descriptions, art paths, effect text and unchanged prices as well as the existing shop/capture flows.

## v0.27 — Voices of the Veil

- Each of the 28 original species and The Wendigo has its own handcrafted procedural voice recipe: a layered forest giant roar, Mothman chitter, Banshee lament, Basilisk hiss, Owlman hoots, Thunderbird storm cry, etc. The 378 hybrids each have a deterministic, distinct recording-length waveform built by blending the two parent voices with pair-specific pitch, balance and overlap. All 407 species are covered; evolutions and variants retain their species voice.
- Tap a revealed creature card or its speaker button, select a creature in the formation or bench (including tapping a deployed creature on the board), or select a creature for binding, care, breeding, habitat inspection or profile display. Revealed shop specimens can also be auditioned. Locked silhouettes stay silent. Sounds are short, synthesized on demand, normalized and cached; no audio downloads, game randomness or new save fields.
- Creature voices are enabled by default, but only play on direct selection. A persistent speaker switch next to the version/profile controls can mute them without changing combat SFX. The voice channel replaces the previous cry, limits repeated taps and stops at combat start or when the page is hidden. The existing preview modes never persist this setting.
- Run `node tests/creature-voices-smoke.cjs` for all 407 distinct PCM signatures, signal level, determinism, selection integration, mute, hidden cards and save isolation. The optional `tests/creature-voices.spec.cjs` exercises real mobile taps and Web Audio when a Chromium executable is available.


## v0.28 — Keeper Settings
- Open the Keeper Profile from its portrait, then **Settings**. Creature voices and battle sound effects each have their own on/off switch and 0–100% volume slider, which retains its chosen level while muted. Existing audio on/off preferences are preserved; new sliders start at 100% of the previous audio level. Both channels can be set to zero without changing the enable switch.
- Removed creature speaker buttons from the header and all cards. All revealed creature cards retain tap-to-hear; a focused card also responds to Enter/Space. Formation, bench, habitat, profile, capture and breeding selection audio remain.
- Centralized all animation preferences in Settings: Battle animations (Automatic/System, Full, Reduced), Card animations and Habitat animations (Automatic/System, Full, Paused). Existing preference keys and system accessibility behavior are preserved. The battlefield retains only its motion status and an emergency restart if its renderer fails; the Codex and Sanctuary no longer display separate animation switches.
- Preferences apply independently, save automatically on-device and remain non-persistent in both preview sandboxes. No changes to the collection or economy save schema. Run `node tests/keeper-settings-smoke.cjs` and `node tests/creature-voices-smoke.cjs` for settings, gain, playback, controls, persistence and all 407 distinct voices; `tests/creature-voices.spec.cjs` exercises actual touch and audio when a browser is available.

## v0.29 — The Living World

- **World → Field journal** for every unlocked region. Six independent regional mastery tracks (40 / 120 / 260 / 460 / 720 XP) give permanent +1–5 percentage points to binding native creatures, one-time Essence/Soulshard claims and a themed existing relic gift at rank V (120 Essence instead if that relic is already owned). Earn 8 XP per regular victory, 10 for elite/secret or tracked encounters, 12 for a phenomenon, 14 for a regional boss, and 4 for a successful original-species capture. XP caps at 720. Old campaign records are preserved; mastery/research starts with new activity rather than inferring retroactive stats.
- Regular regional victories also yield one clue, to a maximum of nine per region. Spend three clues to track a selected native species, guaranteeing that species appears in a separate wild hunt (capture odds remain unchanged except for mastery). Tracking and phenomenon victories do not generate entry clues. These optional hunts do not progress the campaign; their deterministic lineup, weather and wild variants survive reloads and retries. Abandoning does not refund spent clues or a used event entry.
- A rotating rare phenomenon is featured daily in one unlocked region. Six region-specific names, lore, themed weather and a rare-prioritized lineup. During the event, an original wild creature has a 12.5% named-variant chance instead of 5% (scaled existing thresholds, independently determined per creature); Fabled and natural anomaly probabilities are unchanged. One total phenomenon entry per device-local calendar day; a backward clock cannot refresh a previous entry. A late unlock may change today's featured region if it has not been entered.
- Species research is shared across regions: observe each species in three victorious hunts, successfully capture two, and capture a named variant or anomaly. One-time rewards of 25/40/65 Essence; the rare milestone also earns one Soulshard. The first milestone reveals a unique original field note. Three new achievements/profile titles recognize research and mastery. Endless and Fabled encounters are excluded from the new regional progress, and existing expedition/campaign boss and relic rewards are unchanged.
- Added nine original transparent 256×256 WebP hybrid sprites for Omenveil (Mothman × Banshee), Tidecrest (Kelpie × Basilisk), and Kitsuflame (Kitsune × Phoenix) across Emergent, Awakened and Ascendant. The illustrated roster now contains 39 of 378 hybrids; all established species IDs, pair names and unlock rules are unchanged.
- Safe test URL: `?preview=world` opens Hollow Woods' field journal with six clues, 30 mastery XP, partially completed Bigfoot research, stronger test formation and a featured phenomenon. Preview never writes progress or preferences. Exit returns to the real game.
- Run `node tests/living-world-smoke.cjs` for deterministic side hunts, reward claims, Fabled interruption, reload and older-save isolation, variant/capture balance, achievements, and the new nine sprites. Optional `tests/living-world.spec.cjs` checks mobile layout, interactions and actual sprite decoding in Chromium.

## v0.30 — Sanctuary Reborn

- Repainted every wild territory and five restoration stages across Woodland Grove, Spirit Hollow, Moonlit Lagoon and Ancient Temple with higher-resolution, original environmental art. Existing 508px maps are replaced with individual square crops from higher-resolution two-stage paintings (see `assets/habitats/ART.md`).
- More detailed habitat covers, subtle dimensional resident shadows and a visual preview of the next restoration. Maximum-level temples remain distinct.
- Each location has its own atmospheric motion: forest light shafts and falling leaves, layered spectral haze, tidal caustics and water glints, and drifting golden dust and ember light. Existing Settings → Habitat animation mode pauses all of these layers.
- No changes to habitat costs, storage, hourly income, resident assignment, creature collection or save format.
- Review all 24 stages immediately at `?preview=habitats`. This opens an isolated, unsaved Sanctuary with sample residents, funds and a restoration-level selector. Leave via Exit preview; your normal collection, currency, habitats and preferences remain unchanged.

Run the regression suite with `node tests/habitat-restoration-smoke.cjs`, plus `node tests/habitat-wilds-smoke.cjs` and `node tests/economy-bonding-smoke.cjs`.

### v0.30.1 — Habitat lighting hotfix

Steady painted lighting and temple glows are now a separate, non-animated overlay. Removed overlapping brightness pulses, screen blends, animated masks and large filtered mist surfaces. Fog, water glints, leaves, particles and residents still move, with softer continuous animation loops and fewer simultaneous particles. The habitat income clock updates only changed values rather than rewriting neighboring DOM each second. All artwork, level progression, prices, saves and animation preferences are unchanged. Review with `?preview=habitats` after deployment. Run `node tests/habitat-lighting-smoke.cjs` for regression coverage.

## v0.31 — Creature Care: The Keeper's Table

Creature Care in Sanctuary now has four freshly illustrated care enclosures, where the selected specimen idles, walks, floats or swims in an origin-themed pen. Select any original, reserve, hybrid or Fabled creature. The existing Habitat animation preference also applies to its care enclosure.

**Provisions:** 12 illustrated food items, nine Rare origin-specific provisions (+4 bond), plus three Epic delicacies (+7 bond) that each match three origins. A hybrid may eat food compatible with either of its actual origins; a rare variant still follows its species' origins. Other food is displayed but cannot be fed. Each individual may eat two servings per local calendar day; the count and inventory are saved. Feeding consumes one item and shows the creature walking to its plate, nibbling, hearts, and actual bond gained. Feeding is blocked during battle or unresolved capture, and at maximum bond. The existing 12-hour care ritual (+5 bond) and Soulshard timer reset remain separate and do not reset the food limit. No food is sold or awarded passively.

| Origin | Rare food |
| --- | --- |
| Cryptid | Wildwood Forage |
| Spectral | Veil Essence |
| Abyssal | Tidal Roe |
| Fae | Moondew Blossom |
| Yokai | Shrine Offering |
| Anomalous | Riftfruit |
| Mythic | Golden Ambrosia |
| Celestial | Astral Starfruit |
| Infernal | Cinderpod |

Epic: Heartroot Honey (Cryptid / Fae / Yokai); Veilmilk Crescent (Spectral / Anomalous / Abyssal); Sunforge Fruit (Celestial / Mythic / Infernal).

**Rare battle loot:** Victorious hunts and field hunts have a 12% food drop chance; endless encounters 17%; normal expedition encounters 20%; elite/secret encounters 24%; expedition boss or Fabled encounter 30%. A successful roll awards one compatible provision drawn from the defeated creatures' origins, with 15% of successful drops preferring Epic food where available. Losses and route discovery without combat do not award food. Food is credited and recorded on the victory receipt before capture resolution; reloading and continuing cannot duplicate the reward. Existing saves start with an empty pouch and retain all creatures, bonds, currency, habitat levels and care timers.

Test all diets and animations immediately at `?preview=care`: the unsaved preview supplies five of each food and representative creatures for every origin. Use Exit preview to return to normal progress. Regression: `node tests/creature-care-smoke.cjs`.

### v0.31.1 — Care movement hotfix

Creature Care now has a slow 34-second stroll around a bounded loop, resting at each end and turning only while stationary. The motion plane translates in percentages of the actual enclosure instead of size-dependent container units. Explicit full habitat animation is protected from the global reduced-motion duration override (which could previously speed infinitely looping motion up to near-zero duration); Auto and Paused still honor the user's Settings. Feeding starts from the visible creature position, takes 4.8 seconds with a gentler approach and eating beat, and ends at the normal stroll's starting position. Nursery/care timers skip unchanged DOM writes. Food costs, drops, bond gains, feeding limits, and saves are unchanged. Test with `?preview=care`; automated regression `node tests/care-motion-smoke.cjs`, optional real browser test `node tests/care-motion.spec.cjs`.

## v0.32 — Bloodline Chamber

The Sanctuary nursery now uses an illustrated ritual chamber and twelve distinct, textured egg shells. Nine natural shells follow origin: Wildheart (Cryptid), Moonbloom (Fae), Veilbound (Spectral), Shrinebound (Yokai), Tideglass (Abyssal), Riftglass (Anomalous), Runestone (Mythic), Starforged (Celestial), and Cinder (Infernal). Confluence identifies natural hybrids; Resonant identifies non-Natural variants without revealing the exact variant; Aberrant identifies specimens with the anomaly flag, overriding other shell types. The Anomalous origin and the separate anomaly flag are not the same thing.

**New incubation times** are locked when an egg is laid, using the offspring's species rarity (hybrids are at least Rare). Albino and Gilded raise the floor to Rare; Spectral variants and anomalies raise it to Epic; Voidborn and Bloodmoon raise it to Legendary. The longest applicable time wins. Normal mutation of a gene does not itself increase rarity.

| Egg rarity | Incubation |
| --- | --- |
| Common | 30 minutes |
| Rare | 2 hours |
| Epic | 6 hours |
| Legendary | 12 hours |

Existing eggs keep their exact stored timestamps, even if today's incubation rules would give a longer wait. Incubation continues while the game is closed. Costs, the three incubator slots, kinship, name discovery, inheritance, mutation, passives, and Fabled breeding restrictions are unchanged. The parent preview shows the expected natural shell and minimum incubation; the incubator shows actual shell, rarity, progress, and real time remaining.

Tap **Hatch egg** to reveal a creature in a gold-and-violet altar chamber: the shell rocks, cracks and splits, motes drift upward, and the actual creature's portrait appears. This is a one-shot 4.6-second sequence, with Skip and the existing habitat-motion/reduced-motion preference supported. No large flashing lighting effects. Hatching grants and saves the offspring before playback (the visual is transient), so reloading, leaving Sanctuary or skipping cannot lose or duplicate it.

**Preview:** `?preview=nursery` opens an isolated, in-memory nursery with three ready sample eggs and all original creatures available to pair. After hatching, choose any of the twelve shell types and add another ready sample. Exit preview to return to the unchanged real save. An ordinary game cannot use the sample egg controls.

Run `node tests/nursery-eggs-smoke.cjs` for asset, inheritance, rarity, old-save, incubation, hatch/skip/reload, reduced-motion, and preview regression checks.

## v0.33 — Twelve New Bloodlines

Twelve previously unillustrated breeding recipes now have individually designed names, folklore lore, and original Emergent, Awakened and Ascended sprites in the original game’s detailed retro pixel-art creature style. All 36 sprites use visible pixel clusters and crisp outlines, exported as transparent lossless 160×160 WebP assets matching the early creature sprites. The total is now 51 fully illustrated hybrids (153 form assets), out of 378 existing recipes. The rest continue to use ancestry previews until individually illustrated.

| Hybrid | Parents | Rarity |
| --- | --- | --- |
| Riftback | Bigfoot × Flatwoods Monster | Epic |
| Venomspine | Chupacabra × Basilisk | Epic |
| Lanternhart | Jackalope × Will-o’-the-Wisp | Rare |
| Hellgale | Jersey Devil × Tengu | Epic |
| Gravewarden | Black Shuck × Cerberus | Legendary |
| Brinewraith | Kelpie × Kraken | Legendary |
| Mournstone | Banshee × Gargoyle | Epic |
| Stormloch | Nessie × Thunderbird | Legendary |
| Riftpooka | Flatwoods Monster × Púca | Epic |
| Lumistrider | Nightcrawler × Will-o’-the-Wisp | Rare |
| Moonclaw | Owlman × Griffin | Epic |
| Pearltide | Selkie × Leviathan | Legendary |

The **Latest illustrated** filter in Codex → Hybrids shows these twelve recipes; names and silhouettes still follow existing mix/hatch discovery rules. Existing hybrid IDs, battle statistics, signature abilities, genes, stored eggs, save keys and incubation times are unchanged. If you had already bred one of these pairs, its existing individual now uses the newly authored name and art.

**Test preview:** `?preview=hybrids` opens the twelve in an isolated level-6 collection, with sufficient Essence to manifest all three forms. Switch between tabs to try them in combat or care. Changes in the preview are never saved; use Exit preview to return to your normal collection.

Verify with `node tests/new-hybrids-smoke.cjs`, `node tests/infinite-smoke.cjs`, and `node tests/living-world-smoke.cjs`.

## v0.34 — Pixel Art Unification

A cohesive dark-fantasy pixel-art presentation throughout the game, retaining the supplied gold-and-violet Cryptarium emblem and the original creature style.

- **Sanctuary:** all 24 habitat restoration scenes (four distinct themes, six stages each) and all four care enclosures use crisp pixel textures, distinct landmarks and open space for the existing resident paths. Keep the existing income, restoration, feeding and motion behavior.
- **Merchant and supplies:** redrawn Wandering Caravan, six capture-aid illustrations and matching inventory icons, twelve foods and nine relics. Transparent icons retain distinctive silhouettes even at small sizes.
- **Breeding and collection:** a pixel-art ritual chamber, twelve individual egg shells, 28 species card backgrounds and four lineage backgrounds. The three older illustrated hybrid families (art indices 36–38, all nine forms) and the Wendigo now match the pixel style of the original creatures.
- **Combat:** six HD arena paintings with matching lightweight loading previews, six foreground props and the Wendigo's dedicated arena are redrawn. Existing weather, status effects, movement, fog, and combat logic remain intact.
- **Presentation:** 136 unique optimized WebP images, with cache-versioned display URLs and targeted pixel sampling. Existing original creatures, evolved sprites, previously consistent hybrids, world-region art and exact logo are preserved. Current art files are smaller in total than the corresponding previous set.

Use `?preview=habitats`, `?preview=care`, `?preview=shop` and `?preview=nursery` after deployment for isolated examples. Review the animated scenes and battles on a phone before publishing. All dependency-free smoke and balance tests, including `node tests/pixel-art-smoke.cjs`, passed; no native browser/device rendering test was available in the development environment. No save migration, roster, prices, progression or gameplay changes.

## v0.35 — High-Definition Environments

Following mobile playtest feedback, all 24 habitat restoration maps and seven battlefield backgrounds (six regions plus the Wendigo encounter) were redrawn with finer native pixel-painted details, less visual noise, sharper outlines and consistent terrain composition. The new habitat art is drawn in two-square panels (887×887 native pixels per scene, previously 512×512) and exported as 1280×1280 WebP using high-quality resampling; normal arenas use individual roughly 1400×1120 native paintings (previously roughly 572×458 per arena) exported at 1440×1139. The Wendigo arena receives a refined redraw at the same export size. Original creature sprites are untouched.

- 24 smaller 640×640 habitat previews are used for Sanctuary overview tiles, restoration previews and relevant home tiles; detailed scenes load only the currently opened full-size map. Six battlefield loading previews remain separate, matching the new HD artwork.
- Background-only smooth sampling preserves fine details at fractional/mobile sizes, independently of the crisp pixel-sampled creature sprites. Static battle terrain uses high-quality canvas resampling and retains the existing high-DPI cache and adaptive animation overlay. Source-identity invalidation ensures decoded HD images replace their previews.
- Higher detail increases total environment downloads if every full-size scene is visited. Individual habitat detail files are limited to 550 KB and arena HD files to 500 KB; previews are limited to 150 KB/110 KB. The menu preview assets keep overview loads smaller than loading the full-size maps.
- No changes to movement paths, map progression, currency, creature stats, breeding, combat rules, saved data, fog or weather animation.

Use `?preview=habitats` after deployment to review all 24 levels without saving changes; normal hunts and the existing `?preview=fabled` sandbox demonstrate the HD arenas. Automated regression includes `node tests/hd-environments-smoke.cjs` and the previous suites. Actual device/browser playback remains to be reviewed.

## v0.36 — Rune Interface & High-Definition Eggs

All twelve incubator shell types are freshly illustrated from larger native pixel-painted originals (approximately 450–494 × 555–562 px of artwork per egg) and exported to centered transparent 640×640 WebPs. Their original elemental, lineage and variant motifs remain distinct. The larger shells appear throughout breeding, incubation and the existing crack/split/reveal sequence; high-quality sampling retains shell details at small and large sizes.

The menus now use a locally bundled, original pixel display font for titles, controls, names and counters; compact lore, editing fields and dense descriptions retain a legible system typeface. Sixteen individual illustrated 64×64 UI symbols replace decorative menu glyphs, with text labels and a fallback if an icon fails to load. Gold nine-slice pixel frames, beveled controls, squared inventory panels and mobile navigation are styled to complement the existing violet-and-gold emblem. Creature art, variant color frames, Fabled aura, habitat/arena art, animation settings and existing saved data remain intact.

**Review:** open Home, World, Hunt, Codex, Sanctuary, the merchant and Profile → Settings on a phone. Use `?preview=nursery` to inspect and hatch different eggs without changing your collection; the existing gameplay and save rules are unchanged. Run `node tests/pixel-interface-smoke.cjs` for new assets, local font, responsive CSS, navigation, save isolation and nursery markup.

## v0.37 — Bigfoot: Living Strides

The first fully directional combat animation pilot covers Bigfoot's Emergent, Awakened and Ascendant forms. Each form has newly illustrated front, rear and right-profile sprite atlases; the left profile is mirrored at draw time. Nine transparent 768×768 atlases contain 144 distinct 192×192 cels (sixteen per view), packed to roughly 2.5 MiB in total. Original collection portraits and existing evolution designs remain unchanged.

- Allied Bigfoot starts facing away from the camera toward the wild team; enemy Bigfoot faces toward the player. Walk and attack directions follow the projected hex path or target. The last facing is retained when the creature stops.
- Two-cel breathing idle, four-cel walk cycle, wind-up/punch/recovery, separate Earthshaker wind-up/ground impact/recovery, two-cel damage recoil, and four-cel stagger/kneel/collapse/fallen animations. Basic and signature impact cels line up with the existing combat visual clock; motion interpolates between hexes as before.
- Actual damage reactions only play when HP is damaged. Defeat freezes the actor at its impact location, displays the collapse, then fades; the result screen waits for the sequence. Damage, round order, capture, rewards and save timing are unchanged.
- Variant pixel coloration is applied to the complete animated atlas, with bounded caching. Motion-reduction settings, evolving size and Roman numerals are retained. Only the current battle forms are preloaded; other species continue using the previous sprite motion system. A missing atlas gracefully falls back to the original portrait.

**Animation workshop:** after deployment, open the game with `?preview=bigfoot`. The Hunt screen contains a larger live animation preview below the battlefield. Choose any of the three evolution forms, front/back/left/right, idle/walk/strike/Earthshaker/hurt/defeat, and Replay. Begin hunt to test actual pathfinding and combat using the selected form. The workshop clones the save in memory and does not change progression or settings outside the preview. If motion is reduced, the workshop shows the directional idle pose; Settings → Animations can enable full battle motion for the preview.

Run `node tests/directional-actor-smoke.cjs` for state, timeline, loading, save and preview regression checks, and `node tests/directional-actor-native.cjs` with `@napi-rs/canvas` for actual pixels, mirroring, variant coloration and all 144 cel bounds. Review real device playback before expanding the system to the rest of the roster.

## v0.38 — Wings & Fangs

Mothman and Chupacabra join Bigfoot's directional animation pilot. All three evolution forms per new creature retain their established art direction, including Mothman's wing patterns and Ascendant lunar crest and Chupacabra's jagged dorsal spines and Ascendant crimson markings. Eighteen new 768×768 directional atlases contain 288 distinct 192×192 cels. Each form has separate front, rear and right profiles; the right profile is mirrored for left-facing motion.

- **Mothman:** breathing/wing idle, wingbeat flight, claw/wing strike, Omen of Ruin wing-spread cast, hurt recoil and a falling/collapse sequence. The slight hover lift is visual only; the actor settles to the ground during defeat. The ranged strike and signature impact cels align with the existing spell timeline.
- **Chupacabra:** low alert idle, four-cel stalking gait with articulated claws and legs, biting lunge, Blood Feast bite/bracing cast, hurt recoil and a stagger/crouch/collapse sequence.
- Both creatures automatically face their direction of locomotion or target, start with their backs toward the player when allied, retain their last direction at rest, and use the existing variant color ramps and reduced-motion settings.

The workshop at `?preview=animations` now includes Bigfoot, Mothman and Chupacabra with all nine evolution forms, four directions and creature-specific actions; `?preview=bigfoot`, `?preview=mothman` and `?preview=chupacabra` open the same workshop with that creature selected. The preview is isolated from progression. The ordinary hunt uses the same atlas rendering automatically. The original portraits, Bigfoot atlases, gameplay statistics, RNG, spells, audio, captures, saved data and all other creature art remain intact.

Only deployed/enemy forms are preloaded; the decoded atlas cache is bounded to 24 natural atlases and 12 styled variants. Missing or not-yet-decoded art uses the existing static sprite fallback. Run `node tests/cryptid-actors-smoke.cjs`, `node tests/directional-actor-smoke.cjs`, and `node tests/directional-actor-native.cjs` for the extended render and state checks. Review true mobile animation playback before extending to further species.

## v0.39 — Animation Engine

Jersey Devil, Black Shuck, and Nessie join the directional battle animation
workshop. Three independently illustrated evolution forms per direction
are packed into each new 768 × 1152 atlas. Nine sheets contain 216 distinct
key poses; this replaces the previous 27-sheet workflow for three species.
Eight poses per form/direction are sequenced into six actions, using motion
interpolation and shared anticipation/recovery poses. Existing full 16-cel
Bigfoot, Mothman and Chupacabra atlases remain unchanged.

The reusable profiles support winged leaps and Hellfire Dive, four-legged
stalking and Dread Howl, and aquatic motion and Ancient Tide. Each has front,
rear, mirrored left and right views, idle, walk, basic attack, signature,
hurt and grounded defeat, with the original combat timing, variants and
reduced-motion behavior. The shared atlases reduce image loads when switching
evolution forms and the decoded caches account for their larger dimensions.

Review via `?preview=animations` or `?preview=jersey-devil`,
`?preview=black-shuck`, `?preview=nessie`; workshop progress remains isolated
from the real save. See [the reusable art workflow](assets/animations/PACKED-ACTORS.md).
Run `node tests/packed-actors-smoke.cjs` and
`node tests/packed-actors-native.cjs` (requires @napi-rs/canvas).

## v0.40 — Directional Art QA

A targeted consistency pass over all six animated creatures. Mothman's
three new rear atlases make the entire anatomy face away from the player:
rear wing drape, nape, shoulders and back-facing limbs. Its three side
Omen of Ruin impact poses now keep their correct right-facing profile
and visible eye, mirrored for left. The existing collection portraits
and all other approved illustrations are retained.

The workshop fits the whole sprite tile even at maximum flight lift; battle
indicators follow upward and horizontal attack motion, with a top-edge
clearance guard preventing a health bar or tier marker from covering a
creature's head. These are visual-only changes; stats, moves, capture,
progression, saved data and reduced-motion behavior remain intact.
The QA tests exercise the full board and real raster margins, including
the previously missed side cast. Review on a phone using
`?preview=animations` or `?preview=mothman`.

## v0.41 — Nessie Anatomy & Visual Review Gate

Nessie's rear atlases now use a true elevated dorsal view in all three
evolutions, with a recognizable attached head, projecting snout, fin and
antler anatomy. The Awakened rear breathing/stride poses that looked like
a shortened, featureless head are corrected. Each evolution's original
portrait and all 96 directional poses (including mirrored left) were
reviewed at native and battle scale. Approved front/right sheets remain
byte-for-byte unchanged. The rear Ascendant stride B cel is mirrored to
keep the rear-quarter head direction consistent.

Future compact actor artwork is staged before installation. The
`review_actor_art.cjs` script generates comparative pose sheets and a
per-pose approval manifest. `build_actor_batch.cjs` refuses promotion of
unchecked or modified assets, records original reference and atlas
hashes, and stores approved visual review notes with the artwork. See
[the updated production workflow](assets/animations/PACKED-ACTORS.md).
Automated raster checks supplement, but never substitute for, visual
inspection. No combat, progression, save data or original portrait changes.
