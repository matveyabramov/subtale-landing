# SUBTALE — local asset manifest
Verified from live Figma section 587:2801 on 2026-11-29. Read-only inspection. Image layer IDs are authoritative for source image selection; exact crops and original colors must be retained for later hover. Figma file: H4HI00uGY2UOxpcfHogUat.

| Proposed local file (assets/local/) | Figma image node | Image hash |
|---|---|---|
| hero-severance | 587:2804 | 38b54f9ed1fd4704259014521ae36f0b255d514d |
| hero-the-studio | 587:2805 | 7b9f92680806ba214601cab86f20197cce28d53a |
| hero-coda | 587:2806 | c2b3316b5d0291018d4e42c1c0479cbc64351d47 |
| hero-shrinking | 587:2807 | 265d8bf76d432afb7080941b1a4db9211d9b62ee |
| hero-fly-me-to-the-moon | 587:2808 | 6761e1ac59513b1a12aeeed00de648e08e210669 |
| hero-ted-lasso | 587:2839 | 3e2536af13f65096360308ce41f09b46e167e651 |
| hero-bad-sisters | 587:2840 | 22d1bb71cb6f3ab9e0fad8aa253d2a5d99a2b34e |
| hero-pachinko | 587:2841 | 472705f43c014ea393bb1f7e2aae3903265b4cd9 |
| scene-cake (reuse for Journey) | 587:2846, 587:3060, 587:3079 | 9639116634a659abde3a0fd3d13843abe6f3df2e |
| lifestyle-evening | 587:2873 | 743d4ff9af45203df4ca7ec9e600730871312336 |
| hse-logo | 587:3036 | d8a7a89e7551c059e8fb3f2ed5a74ce0b44ffc06 |

The local preview uses `hero-*-static.png` from the hero design context. These exports contain the exact Figma tonal treatment and opacity. Keep the eight matching `hero-*.jpg` source files in their original colors. The other preview paths are `scene-cake.jpg`, `lifestyle-evening.png` and `hse-logo.png`. The tracked SVGs in `assets/graphics/` contain original exports or square geometry from the visible Figma layers.

## Retrieval workflow for Codex
1. Use Figma MCP get_design_context on the seven target frames and download provided asset URLs immediately to local workspace. Use current Figma read-only session; do not persist short-lived asset URLs or secrets.
2. Use Figma MCP `download_assets` on the hero frame to retrieve its source JPEGs from `rawImages`. Verify each file against the image hash above. The scene, lifestyle and HSE files from design context already match their source hashes.
3. Keep the source JPEGs alongside the hero preview PNGs. Preserve the Figma crop for each placement and reuse the same `scene-cake.jpg` in all three scene placements.
4. If direct export fails, use local source assets already on the user's machine or request only the missing assets in a single batch; report exact missing IDs. Do not replace films with invented unrelated scenes without disclosure.
5. Repository is public per GitHub metadata, so keep original film stills and unreviewed media in ignored assets/local/ until rights and public distribution are explicitly agreed. Keep approved original icons/code in normal tracked assets if suitable. No publication or deployment in this sprint.

## Motion references (local-only full HTML; active sprint)
These six existing HTML files were verified in the chat workspace. They can be placed in ignored references/motion-prototypes/ on the user's machine. Full HTML contains embedded media and stays ignored. The tracked docs/motion-reference-code.md contains source excerpts and implementation notes for all six experiments; docs/motion-sprint.md is the active contract. Optional original archive may be extracted locally into the existing ignored directory. Do not require it to start.
- subtale-hero-dark-cinema-studies.html — variant A Blue Glass; temporary image substitutes, use Figma originals for final.
- subtale-scene-breakdown-v4.html — Silver Scratch.
- subtale-journey-pixel-v2.html — Pixel Language.
- subtale-comparison-pixel-motion-v2.html — Lifestyle/Comparison.
- subtale-faq-experiment.html — accordion and question mark.
- subtale-pixel-logo-footer.html — interactive wordmark; actual logo geometry in Figma overrides prototype.
