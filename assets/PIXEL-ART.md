# v0.34 art direction

Original images are redrawn using ImageGen, with the existing game art as a scene/subject reference and the original creature and biome art as pixel-art style references. The visual direction is dark fantasy: distinct silhouettes, clustered pixels, legible textures, rich regional palettes and selective gold/violet accents. Atlases are intentionally separated into existing WebP paths. Environments use optimized lossy WebP; transparent inventory and creature artwork uses lossless WebP where size allows, preserving opacity. The normal and HD battlefield images are derived from the same source per arena.

| Asset folder | Updated images |
|---|---:|
| habitats | 24 |
| care/enclosures and care/food | 16 |
| shop (caravan, aid icons and cards) | 13 |
| nursery | 13 |
| card-scenes | 32 |
| relics | 9 |
| arenas | 12 |
| arena-props | 6 |
| hybrids (36–38, three forms each) | 9 |
| fabled (Wendigo and arena) | 2 |
| **Total** | **136** |

The original brand emblem, original and evolved species sprites, other illustrated hybrids, six travel-region images, and atmospheric mist texture are intentionally retained. Existing per-folder ART.md files document earlier art versions. No art IDs, data attributes, collision/formation cells, economy, incubation, save fields, or animation loops changed. Sprite atlas borders were checked and stray neighboring pixels removed. Existing previews can exercise the art without saving progress.

## v0.35 follow-up: high-definition habitat and arena art

Repainted all 24 habitat stages in 12 paired native 1774×887 ImageGen panels (887 square pixels per stage versus 512 before), maintaining distinct restoration landmarks and foreground paths. Cropped each square and exported 1280×1280 high-quality WebP. Separately exported 640×640 thumbnails at lower size from the same sources, for overview and upgrade menus. All seven battle scenes have separately generated single approximately 1400×1120 native images, exported as matching 1440×1139 WebPs. The six normal battle regions include 576×456 quick-load previews. The visual details are newly illustrated rather than simply nearest-neighbor enlargements; output dimensions are resampled from the actual native sources.

Full scene art loads only as needed; the existing battle LRU, animated overlay and static layer remain unchanged except for high-quality texture sampling and explicit preview/HD invalidation. Existing creature imagery and effects are unmodified.

### v0.36 — Rune interface
The twelve egg shells were redrawn in three transparent four-egg sheets, each 1254×1254, with roughly 555–562px tall native shell artwork. The individually centered 640×640 exports use transparency and quality WebP compression; their size and shell placement support the existing split animation. New UI art in `ui/` comprises sixteen unique, transparent 64×64 icon sprites, an original nine-slice 32×32 gilded frame, and a local original pixel display WOFF font. See `ui/ART.md` for details. All changed display assets are cache-versioned as `036rune`; environment and creature art is unchanged.
