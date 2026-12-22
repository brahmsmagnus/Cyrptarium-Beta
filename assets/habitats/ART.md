# Totem valleys

The four habitat IDs stay in their original order for save compatibility. The internal temple key now identifies Sunfall Canyon. Each map has a wild clearing and five visually distinct totem stages. Full maps are 1280 × 1280 and previews are 640 × 640.

Run `node scripts/build_valleys.cjs` from the repository root with `@napi-rs/canvas` available. The deterministic compiler reads the VALLEYS layout and sprite rectangles from game.js and uses the original generated valley-atlas.webp game sprites. Each row contains a tree, obstacle, totem and resting shelter. Rectangles use a 1254-unit source grid and are normalized to the packaged texture width. The terrain compiler stamps only fixed peripheral scenery. The live game draws nearby props in depth order with the residents.

Use `?preview=habitats&totems=1` for a no-save preview with fully upgraded totems and occupied stations. Use the preview selector for lower levels. Check walking paths, forefoot occlusion, the woodland bridge, lagoon swimmers, dummy recoil and the sleeping pose. The preview never writes game progress.
