# Mothman — directional animation atlases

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

## v0.40 — facing correction

All sixteen rear poses were reillustrated for every form, not just the head.
They show the dorsal/outer wing surfaces overlapping the back, the nape,
rear-facing limbs and heel silhouette. The evolved tiers use a slight
rear three-quarter view to make the orientation unmistakable. The side
Omen of Ruin impact cel (10) was reillustrated in every tier as an actual
right-facing cast with one visible eye; left is mirrored. All other
front/side poses retain their previous illustrations.

The corrected side poses were packed from one three-character strip with
`scripts/replace_actor_cels.cjs`. The runtime uses the `040artqa` cache
revision for this family. Runtime HUD and workshop clearance guards keep
high wing, horn and antenna poses within view.
