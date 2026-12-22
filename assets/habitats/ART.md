# Totem valleys

The four habitat IDs stay in their original order for save compatibility. The internal temple key now identifies Sunfall Canyon. Each map has a wild clearing and five visually distinct totem stages. Full maps are 1280 × 1280 and previews are 640 × 640.

Run `node scripts/build_valleys.cjs` from the repository root with `@napi-rs/canvas` available. The deterministic compiler reads the VALLEYS layout and sprite rectangles from game.js and uses the original generated valley-atlas.webp game sprites. Each row contains a tree, obstacle, totem and resting shelter. Rectangles use a 1254-unit source grid and are normalized to the packaged texture width. The terrain compiler stamps only fixed peripheral scenery. The live game draws nearby props in depth order with the residents.

Use `?preview=habitats&totems=1` for a no-save preview with fully upgraded totems and occupied stations. Use the preview selector for lower levels. Check walking paths, forefoot occlusion, the woodland bridge, lagoon swimmers, dummy recoil and the sleeping pose. The preview never writes game progress.

## v0.58

The compiler draws the 1280px terrain and full-resolution scenery directly, then makes the 640px menu preview. The 1254px valley atlas supplies the foreground. The training-grounds atlas uses a 2×2 grid in habitat order. Load it only after building a training station. Dummy parts and hit sparks animate separately. The live stage uses 600 logical units with a 1200–1920px backing store, preserving the same path, creature and touch dimensions.

Run `node tests/valley-render-native.cjs --preview` to regenerate both the habitat overview and the training ground close-ups in docs.
