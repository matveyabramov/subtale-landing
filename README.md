# SUBTALE — Landing
Single repository for the approved landing and its historical HTML wireframe.

## Current sprint
Static, export-ready responsive layouts. Read [AGENTS.md](AGENTS.md), [CODEX_TASK.md](CODEX_TASK.md), [static sprint](docs/static-sprint.md) and [asset manifest](docs/asset-manifest.md).
- Desktop M 1440×900 → Desktop S 1280×800 → Tablet 768×1024 → Mobile 390×844.
- Seven approved high-fidelity frames: https://www.figma.com/design/H4HI00uGY2UOxpcfHogUat/Subtale?node-id=587-2801
- Root `index.html` contains all seven approved sections in one page, with layouts for Desktop M, Desktop S, Tablet and Mobile. The historical prototype is available at `/wireframe/`.
- Motion, signup backend and publishing are deferred.

## Local preview
Run from the root:
```bash
python3 -m http.server 8000 --bind 127.0.0.1
```
Open http://127.0.0.1:8000/ and use one of the four viewport sizes above for capture.
The page uses the Inter font under `wireframe/fonts/` and requires no build step. A fresh checkout needs the local-only media listed in the [asset manifest](docs/asset-manifest.md) for the images to appear.

The responsive layouts use the [spacing and capture specifications](docs/static-sprint.md#responsive-polish). Full-page QA captures are stored locally under `screenshots/final-responsive/`.

## Publication
The project is an educational product concept, not a released product. GitHub currently reports the repository as public. Do not commit unreviewed source media, private reference exports or secrets, and do not deploy without explicit approval. Keep the claim distinctions and do not invent functionality.
