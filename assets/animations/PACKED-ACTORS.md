# Reusable directional actor workflow

The compact format combines three independently illustrated evolution forms
into a single sprite sheet for each of three views (front, rear, right).
This uses **3 artwork sheets per species instead of 9**, while retaining
individual evolution anatomy and markings. Left is mirrored from right.
Bigfoot, Mothman, and Chupacabra continue using their full 16-cel atlases.

## Artwork brief

Use the existing evolution portraits as a visual reference. Request original
detailed pixel art on a completely transparent sheet, 4 columns × 6 rows.
Every pose must be isolated, with ample transparent gutters, no labels or
separators. Specify one consistent camera: front three-quarter, rear
three-quarter, or right-facing side. Keep proportions, palette, distinctive
features and ground contact consistent within each evolution. Changes in
body anatomy between evolutions must follow their own reference portraits.

| Rows | Column 1 | Column 2 | Column 3 | Column 4 |
| --- | --- | --- | --- | --- |
| 1 / 3 / 5 | Idle | Breathing / ready | Stride A | Stride B |
| 2 / 4 / 6 | Basic attack impact | Signature impact | Hurt recoil | Defeat / grounded |

Rows 1–2 = Emergent (I), 3–4 = Awakened (II), 5–6 = Ascendant (III).
Ask for a creature-specific gait and attack: e.g. winged leap, four-legged
prowl, swimming undulation. Make defeat a visibly flattened, grounded pose.

## Build and integrate

1. Inspect each of three PNGs for 24 poses, correct direction and consistency.
2. Run `node scripts/build_actor_batch.cjs creature-slug front.png back.png right.png`
   (requires Node and ImageMagick 7). The extractor finds foreground regions,
   preserves their aspect and per-form scale, aligns ground contacts and
   packs each direction to 768 × 1152 transparent WebP. For an irregular grid,
   separately run `node scripts/build_packed_actor.cjs input.png output.webp rectangles.json`
   with 24 explicit [x,y,width,height] crop regions.
3. Add the species ID and a `packedActor(...)` entry to ACTOR_PROFILES in game.js,
   choosing winged, quadruped, aquatic or another appropriately implemented
   motion template. Use the actual ability's impact key and label; the visual
   template never changes damage, RNG or save data.
4. Run the compact smoke/native raster tests and the existing animation and
   battle tests. Inspect the animation workshop on a phone before merging.
5. Use `?preview=animations` for the workshop. Add species aliases to the preview
   matcher as needed (the generic workshop includes all registered profiles).

Eight individually illustrated key poses per view/form are sequenced into
idle, walk, strike, signature, hurt and defeat with motion interpolation and
reused ready/recovery frames. This is a deliberate tradeoff against the older
16-pose sheets. Use a full custom atlas for unusual creatures when distinct
extra transition poses are important. Do not replace detailed creature
art with tinting or procedural distortion; variants use the existing palette
system. Confirm new species meet the visual quality bar before adding more.

The runtime shares a decoded image between all three evolution forms and
uses bounded weighted caches to account for larger atlases.

## Directional quality gate (v0.40)

A full cell is not proof of correct anatomy. Inspect every pose in each
evolution, especially the rear stance and side signature impacts. A rear
pose must turn the whole body (back, heel, shoulder/wing overlap), not
simply erase the eyes from a front pose. Right-facing cast/strike poses
must still look right: no front-facing chest, paired frontal eyes or head
hidden by wing/weapon. Check the actual workshop at peak lift, plus battle
health, relic and status indicators. Use the targeted 3-pose strip tool
`scripts/replace_actor_cels.cjs` for isolated legacy cel corrections, rather
than regenerating otherwise-approved sheets.

Run `node tests/actor-art-qa-smoke.cjs` and
`node tests/actor-art-qa-native.cjs` alongside the existing pose checks.
