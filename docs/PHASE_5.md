# Phase 5 — Website QA and commercial readiness

Date: December 4, 2026. Baseline: GitHub Pages build from `main` commit `27f7fede44979179c2ccb35d9e9b6329696eade5` (successful deployment run `47437499536`).

## Scope and decisions

A final targeted review of the public Current & Craft marketing website, not a redesign of the separately hosted software. Preserve the existing Ink & Brass identity, genuine product imagery, product statuses, public quote form, and free hosting plans. Avoid fabricated testimonials, paid analytics/CRM, unverified technical claims, new subscriptions, or repeat test inquiries.

### Findings and repairs

**Fixed:** In a no-JavaScript browser the privacy page displayed inert analytics preference buttons and a misleading initial status of “on”. The site's GA4 script is not executed without JavaScript. The page now explains that fact in a native `<noscript>` message and hides the nonfunctioning status/buttons only in no-JavaScript mode. When JavaScript is active the existing controls, status updates and saved preference behavior remain intact. No analytics configuration, cookies, transmissions, or consent defaults were changed.

**Prevention:** Added `scripts/check_marketing_site.py` as a dependency-free, on-demand integrity check. Run it before publishing marketing pages. It checks eight public HTML routes (seven canonical marketing pages plus 404), internal asset and page destinations, in-page anchors, image alternatives and dimensions, new-tab link protection, key SEO/social metadata, structured-data JSON syntax, robots/sitemap coverage and cache-busting CSS/JS hash versions. It makes no external requests and does not submit forms. Do not mistake this for external URL or assistive-technology validation.

### Verification performed

- Source snapshot: extracted the exact GitHub Pages artifact from successful deployment `47437499536` into an isolated local directory. No customer or production application data was copied.
- Offline integrity check: **8 pages, 157 internal link references, 59 local resource references and 6 JSON-LD blocks checked; zero errors**. The 404 page intentionally has no canonical; the privacy notice does not require structured product data.
- Actual headless **Chromium** rendering of the static release with inline existing CSS/JS and inert local image placeholders (the sandbox blocks even local HTTP/file navigations): **8 routes × 6 viewport widths (320, 360, 390, 768, 1024, 1440 CSS px)**; no detected horizontal page overflow or uncaught JavaScript exceptions.
- Sampled computed foreground/background text contrast at 390 and 1440 CSS px on all eight pages produced **zero flagged failures**. This is a sample rather than a complete WCAG 2.2 AA manual audit; it does not establish full compliance.
- All eight mobile navigation menus: closed by default, open on click, announce expanded state, close with Escape and restore focus to the toggle. The enlarged engineering illustration opened as a native dialog, closed with Escape and restored focus.
- Eight routes kept their navigation available when JavaScript was disabled.
- The privacy-page repair was retested in actual Chromium: with JavaScript disabled the noscript explanation was visible and the inactive controls hidden; with JavaScript active the explanation was absent and controls remained present. No form was submitted.
- Controlled browser tests did not send analytics events or contact-form responses. External application links and live GA4 delivery were not retested in Phase 5; see Phase 4 documentation for prior checks.

### Remaining gaps and boundary conditions

- **`www` HTTPS:** The earlier direct-browser `ERR_HTTP2_PROTOCOL_ERROR` is not independently confirmed resolved. DNS and Google live fetch looked correct in Phase 4, but neither proves a successful browser connection. Do not change DNS or Cloudflare settings without reproducing and isolating a current failure.
- **Google indexing:** Sitemap success and indexing-request acknowledgments are documented in Phase 4; actual inclusion/rank is Google's decision and was not confirmed here. Re-requesting the same URL offers no speed advantage.
- **Production Core Web Vitals:** No current field/Lighthouse report was available in this restricted runtime; page-speed scores and LCP/CLS/INP are **not measured**. Previous Phase 4 image-byte improvements are controlled browser observations, not live CWV scores. The asset inventory still includes large lazy/on-demand PNGs (~1.8 MB Incident Lab and ~2.9 MB water/sewer concept art). Optimize with visual comparison when asset-publishing tooling and production performance traces are available; avoid untested image swaps.
- **Accessibility:** Keyboard/reflow/contrast sampling passed, but manual screen-reader evaluation, forced-colors, all interactive control states and full WCAG 2.2 AA criteria were not certified. A future independent audit should include assistive technology and real external form behavior.
- **External domains:** The integrity check verifies internal paths only. Live responses for CommonSlate, Tresanor, Aule Engineering, Google Forms and ChatGPT-hosted prototypes are not independently established by the sandbox tests. The existing authorized Tresanor quote-form submission/storage check was already completed in Phase 4 and was not repeated.
- **Application fixes:** StormRoute combined ZIP export HTTP 500 remains separate from the marketing-site repository; see `docs/STORMROUTE_ZIP_REPAIR_PROMPT.md`.
- **Product-specific pages:** Copestone, Reamwright and Stagewick do not yet have full dedicated marketing pages. Do not invent screenshots, capabilities, or prices; build these from actual applications and approved evidence when ready.
- **Privacy policy:** GA4 remains default-on with an opt-out. Phase 5 did not independently establish regional consent compliance or change the existing policy; obtaining a legal/privacy review before active marketing in prior-consent jurisdictions remains advisable.

## Operational handoff

Run `python scripts/check_marketing_site.py` after HTML/CSS/JS edits, then validate changed routes in a real browser and verify GitHub Pages deployment. When editing CSS or JS, refresh the 12-character SHA-256 fingerprint (`?v=...`) everywhere the asset is used. Inspect GA4 interest and Search Console index coverage on a sensible reporting cadence; do not install paid or background monitoring for this static site. For acquisition decisions, treat launches as click attempts rather than proof of application use, and treat quote-form link clicks as interest rather than completed inquiries.
