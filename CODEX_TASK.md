# SUBTALE Landing V2 — implementation roadmap

Sections 01–09, the visual system and compact navigation are approved. See docs/v2/README.md for the current QA record and docs/v2/motion-specification.md for motion details.

## M6 · Publication and registration

- M6.2 · The frontend is deployed to Timeweb from redesign-v2. GitHub Pages remains a separate static demo.
- M6.3.1 · MySQL schema, consent timestamps and version, independent contact uniqueness, deletion and backup restore tested locally. Timeweb MySQL 8.4 created. Owner confirmed schema, private config and PHP 8.3/8.5 connectivity.
- M6.3.2 · PHP API and form integration tested locally. Collection stays closed. Consent v1.0 required. Participation is 18+ without collecting age.
- M6.3.3 · Telegram API acknowledged one synthetic notification. Transaction rolled back, three tables empty. Crontab unavailable on trial. Run manually on trial, verify cron after payment.
- M6.3.4 · SMTP deferred until corporate mail is available. Email enqueueing and delivery are disabled by default. Keep the public contact matt.abramov@yandex.ru separate from notifications.
- M6.3.5 · [Closed production deployment](docs/v2/waitlist.md) verified in 0025495. Old repository secrets retained.
- M6.4 · Documents published with M6.5.3. Verify [publication conditions](docs/v2/waitlist.md#до-публикации-документов), confirm revision dates and obtain owner approval before push. DDL requires separate approval.
- M6.5.1 · Cookie consent implemented for local review only. Use `?cookies=preview` on loopback. No analytics, public prompt or deployment. Preview choices are isolated.
- M6.5.2 · [Issue #2](https://github.com/matveyabramov/subtale-landing/issues/2) Analytics and Webvisor OFF on the landing. Owner created all eight goals manually and verified matching IDs. Event tests used stubs. Before activation follow [review gates](docs/v2/README.md#m652), obtain separate approvals for controlled testing, publication and collection. Keep registration closed.
- M6.5.3 · [Deployed and verified](docs/v2/README.md#m653) at b4b6f3c on Timeweb and Pages. All 4 production and 5 demo HTML pages return noindex. Yandex verification tag live, ownership confirmed and Metrika counter 115145809 linked in Webmaster per owner. Google Search Console deferred. No sitemap submission or indexing requests before separate approval. Registration and analytics remain off.
- Final Pre-launch · Local review only. Updated contact and closed UI, removed age field throughout. Schema matches 0025495. No migration. [Trial operations](docs/v2/waitlist.md) cover manual Telegram delivery, protected MySQL backup, restoration and deletion. No push until approval.
- M6.6.3 · [Timeweb smoke test, 17 Dec 2026](docs/v2/waitlist.md#m663). Closed CLI signup, duplicate handling, consent, manual Telegram delivery, SSH dump and isolated restore passed. Erasure verified with a session-only journal on Timeweb and a persistent journal in the isolated copy. All three live tables empty. SSH forwarding denied and no longer needed.
- M6.6 · [Owner decision and operations](docs/v2/waitlist.md#m66--решение-владельца-от-17-декабря), 17 Dec 2026. No permanent SQL journal, additional DB or new users. Manually archive the destruction act and event export outside the application. Keep anonymous Telegram counts, manual worker and SSH dumps. Cron after payment.
- M7 · 17 Dec 2026. Owner confirmed submission of the regulator notice and authorized registration, Metrika and Webvisor. Confirmation is owner-reported, not an independent legal review. Production registration uses consent 1.0. Deployment checks no longer drain the queue or require empty tables. All four canonical production pages allow indexing. All five Pages HTML files remain noindex, with registration and tracking disabled by origin.
- M7 analytics · Metrika 115145809 and Webvisor enabled only after separate opt-in v2.0. Existing masks retained. Isolated Chrome sessions with the real tag and mock form API showed no synthetic contact markers in inspected requests. Webvisor upload and playback not confirmed. Owner waived further replay verification before activation. Historical closed-state notes above describe earlier releases.

- M7 production · Verified subtale.ru serves the released registration and analytics modules, index/follow and the sitemap directive. Pages homepage remains noindex. Foreign-origin POST returns 403 origin before any write. No public test signup.

Earlier stage instructions below are historical.

## First task: Foundation and first visual gate
1. Verify branch `redesign-v2`, read `AGENTS.md` and `docs/v2/README.md`. Inspect V1 code and run it using `python3 -m http.server 8000 --bind 127.0.0.1`. Record working local asset availability and reusable modules (especially scratch-off). Do not alter V1 history or wireframe.
2. Read current Figma section 744:1020 through Figma MCP (read-only). Locate original logo, exact footer, clean images, scratch foil, type/color styles. If MCP/assets unavailable, use provided footer screenshot and local originals; list missing asset IDs. Do not silently substitute unrelated imagery.
3. Open `references/motion-prototypes/v2/prototype/SUBTALE-prototype.html`, inspect reference contact sheets and clips, and read approved copy, art direction, motion and feedback docs. Use screenshots as evidence of techniques, not as assets to paste into the final site.
4. Establish a genuinely new V2 design system, using Wealthcore / Meridial as primary visual reference (see AGENTS and art-direction). Redesign buttons, navigation and product surfaces instead of copying V1/Figma styles; show a compact component preview with primary/secondary CTA, cards, type and states at the first gate. Establish V2 design tokens, grid, responsive breakpoints and accessible component primitives. Preserve approved copy. Implement **only blocks 01 Hero and 02 Scratch-off** to production-quality visual standard. Remaining sections may remain clearly historical during this gate or be temporarily staged without destructive edits; report choice. Do not polish all nine in one pass. Hero: all content including nav and three benefits visible within a standard desktop viewport where feasible; avoid clipped typography and forced fitting on small screens. Scratch: real gesture, one-time affordance, keyboard/touch fallback.
5. Test using local server and browser. Provide screenshots for required desktop/mobile sizes (local, ignored), list tests and asset blockers. Stop for Matvey's approval of art direction before Stage 3. Follow AGENTS.md for automatic commits and pushes to redesign-v2. Deployment is excluded.

## Subsequent stages (require user approval to begin)
- Stage 3 — Product Experience: blocks 03–05, all four journey demos, all three personal memory scenarios, spoiler-safe fixtures, progress bento. Validate state transitions and data consistency before motion polish.
- Stage 4 — Brand Experience: blocks 06–09, Lifestyle photo Pixel Dissolve, C.1.3 collage, open FAQ, exact Figma footer.
- Stage 5 — Motion & Final Polish: full-page rhythm, transition quality, responsive behavior, reduced motion, static export, performance, accessibility and screenshot comparison. No unnecessary dependency or motion effects. Audit claims/media rights and final CTA behavior. Push verified changes to redesign-v2 automatically. No merge or deployment.

## Definition of done for full V2
Nine approved sections, exact copy (except explicitly authorized edits), no legacy technical labels, working local interactions, consistent identity, correct scene matching or clear illustrative labeling, no fake signup, no static decorative pixel cutouts, functional without motion, no console errors or overflow at tested sizes, documented asset provenance and QA results. Visual approval is required at milestones. Use `docs/v2/acceptance.md` for detailed checklist.

## Additional Foundation deliverable (latest)
Apply `docs/v2/visual-system-and-prompting.md`: establish role-based shape tokens (near-rectangular actions, softer large widgets, selective circular controls), demonstrate an original SUBTALE chart/widget specimen in the component preview, and use the concrete implementation brief + screenshot review protocol. The chart specimen is a design-system test, not permission to implement block 05. Review actual desktop/mobile screenshots, correct all blockers and the two weakest visual areas, then stop for the existing approval gate. Do not install external skills or migrate stack solely for this method.
