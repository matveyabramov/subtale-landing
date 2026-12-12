# SUBTALE Landing V2 — Developer Handoff
12 декабря 2026 · Matvey Abramov · redesign-v2

This package contains the agreed landing concept, copy, compositions, UX requirements, art direction, motion specification, reference frames and working HTML wireframe. Documentation is mostly Russian; instructions for Codex are explicit. Foundation, Hero and Scratch-off have preliminary approval at `77b516f`. Stage 3 covers sections 03–05. The next visual gate precedes 06–09.

## Read order / precedence
1. Root `AGENTS.md`, `CODEX_TASK.md` — current task, scope and constraints.
2. `landing-specification.md` and `prototype-feedback.md` — approved content/UX; feedback overrides prototype bugs.
3. `art-direction.md`, `motion-specification.md` — visual rules and motion; Wealthcore / Meridial is the primary component/style reference for 01–08, with explicit design freedom. Exact footer 09 remains unchanged; values are implementation starting points, not unchangeable pixel-perfect requirements. The latest Lifestyle Pixel Dissolve decision is incorporated.
4. `product-concept.md`, `reference-map.md`, `acceptance.md`.
5. Local HTML prototype and clips — exact composition reference and interaction examples, not visual polish standard.
6. Latest Figma section 744:1020 — identity/assets and exact footer; V1 root code and historical docs — reusable implementation only.

## Local-only references (paths from repository root)
`references/motion-prototypes/v2/prototype/` — approved HTML prototype and overview JPEG.
`references/motion-prototypes/v2/motion-sites/` — six original clips, individual timestamped JPEG frames and contact sheets. See `reference-map.md`.
`references/motion-prototypes/v2/feedback/` — five UI feedback screenshots and approved footer screenshot.
`references/motion-prototypes/v2/previous-design/` — V1 full-page capture (provided PDF) and original candidate lifestyle photo.
These are intentionally inside an existing ignored path: the repository is public. Do not commit or publish. Local Codex can read ignored files from the workspace. If Codex uses a remote/cloud-only checkout, it will not automatically see local references; attach the ZIP or provide a private workspace explicitly. Do not change repo visibility without approval.

## Setup
From the existing local repo, ensure no conflicting changes, `git fetch origin`, `git switch redesign-v2`. Extract ZIP contents into repo root. This intentionally replaces old root `AGENTS.md` and `CODEX_TASK.md` with V2 versions; newer V2 docs may also be replaced when updating an earlier handoff; no production code is overwritten. Existing history is preserved in main. Confirm `git check-ignore references/motion-prototypes/v2/prototype/SUBTALE-prototype.html` succeeds. See `START-HERE.md` in ZIP root for launch prompt. Existing launch command: `python3 -m http.server 8000 --bind 127.0.0.1` then http://127.0.0.1:8000/ .

## Source limitations
The actual six videos were available and sampled directly. Original full text of the Nuvo/Prisma prompts was not recovered; reference-map contains only a clearly labeled summary of their known design ideas, not a fabricated original prompt. No claim that V2 functionality is unique or already implemented. Some movie examples in the wireframe are illustrative, not verified quotes; clean assets and correct dialogue are required before publication. No rights clearance is implied by inclusion of references.

## Latest addendum
Read `visual-system-and-prompting.md` alongside art-direction and before Foundation. It records Wealthcore shape hierarchy, chart/widget design, source provenance and the adapted MotionSites prompting and visual review workflow. It supersedes earlier generic radius guidance where inconsistent, without modifying approved sections or implementation scope.
