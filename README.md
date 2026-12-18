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
