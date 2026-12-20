# Bigfoot — directional animation atlases

New original pixel-art poses derived from Cryptarium's three existing Bigfoot form designs. Each 768×768 transparent WebP has a fixed 4×4 grid of 192×192 cels, zero gutters; the sprites have transparent outer padding and a common baseline. Source art was illustrated in nine individual 1254×1254 four-by-four sheets. The extraction script crops actual opaque character bounds, normalizes scale and the foot baseline, and packs the individual frames with high-quality WebP compression and transparent alpha.

Filename: `{form}-{view}.webp`, forms 0/1/2 (Emergent/Awakened/Ascendant), views front/back/right. The renderer horizontally mirrors right for left, retaining the same cel and scale.

| Grid row (0-based) | Cels | Action |
| --- | --- | --- |
| 0 | 0, 1 | Idle, breathing |
| 0 | 2, 3 | Hurt recoil, recovery |
| 1 | 4, 5, 6, 7 | Walk cycle |
| 2 | 8, 9, 11 | Wind-up, punch, recover |
| 2 | 8, 10, 11 | Earthshaker anticipation, smash, recover |
| 3 | 12, 13, 14, 15 | Stagger, kneel, collapse, fallen |

All sprites are drawn with nearest-neighbor sampling. The three orientations are separately drawn, rather than rotating the same front portrait. The legacy portrait assets remain intact and serve as a loading/error fallback. No combat effects or scenery are embedded in the atlas.
