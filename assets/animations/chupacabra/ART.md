# Chupacabra — directional animation atlases

Original animation poses drawn using the existing Cryptarium creature and its two evolved portraits as design references, in three independent directions and all three forms. Nine transparent 768×768 WebP atlases per creature, each a 4×4 grid of 192×192 cels. The renderer mirrors the right profile for left-facing movement. Source sheets contain sixteen individually illustrated full-body poses; the extraction script preserves meaningful detached details such as a lunar crest, centers the sprite and anchors the foot/body baseline. WebP color quality 95 with transparent alpha.

| Cels (0-based) | Action |
|---|---|
| 0, 1 | Idle |
| 2, 3 | Hurt recoil and recovery |
| 4–7 | Locomotion cycle |
| 8, 9, 11 | Basic strike wind-up, impact and recovery |
| 8, 10, 11 | Signature cast anticipation, impact and recovery |
| 12–15 | Stagger/fall/collapse/fallen |

Original static collection/care/habitat portraits and the prior Bigfoot atlas files remain unchanged. Actual battle rendering uses the existing visual timeline and nearest-neighbor sampling. No damage or environment effects are embedded in the art.
