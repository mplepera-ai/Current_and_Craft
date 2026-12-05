# Post-Phase 5 — Product details and accessible navigation

Date: December 4, 2026. Starting point: Current & Craft marketing-site main
commit `abeedb974e6b148c782c8bda5859e8fc9a6e0fb4` (successfully deployed
following PR #34). Changes are limited to the marketing repository.

## Purpose and implementation

The earlier assessment identified thin or absent dedicated product presentations
for Copestone, Reamwright, and Stagewick. Added canonical product-detail pages
for all three, with breadcrumb navigation, a single main heading, real status
labels, clear primary/secondary actions, useful descriptions, and honest
availability boundaries. This is an incremental content and accessibility change,
not a new visual system or an application behavior change.

- **Copestone** (`copestone.html`): availability labeled **Available**; the
  external launch link and existing pool-design illustration are preserved.
  The illustration is explicitly not represented as a calculation screenshot.
- **Reamwright** (`reamwright.html`): labeled **In development** throughout.
  Retains its existing external preview and captured path/pull-load screen,
  with no statement of engineering readiness or production availability.
- **Stagewick** (`stagewick.html`): labeled **In development**. There is no
  fabricated public launch, screenshot, price, or release date. Its page
  describes previously published planned capabilities and routes interest to
  the existing contact page.
- Engineering and project-management catalogs now link to those details
  while retaining original application launch URLs and contact paths.
- Product pages use the existing Ink & Brass tokens and a shared, lightweight
  `assets/product-detail.css` file. No paid service or third-party library.
- Enhanced forced-color focus/selected-navigation borders across the marketing
  site, reusing system Highlight and CanvasText colors rather than relying
  solely on the navy/brass palette.
- Added the three product URLs to `sitemap.xml`, the analytics page-title
  allowlist, and the existing integrity checker. The site now has 11 canonical
  marketing pages and one `noindex` 404 page. Existing user privacy settings
  and tracking events are unchanged.

## Verification

- `python scripts/check_marketing_site.py`: 12 HTML pages, 85 local resource
  references, 272 internal link references, 10 JSON-LD documents; zero errors.
- Actual headless Chromium, the real repository HTML/CSS/JS inlined with
  outside requests blocked: **12 routes × 6 widths = 72 page/viewport runs**
  (320, 360, 390, 768, 1024, and 1440 CSS pixels), no horizontal document
  overflow, main-heading/landmark omissions, or uncaught page JS exceptions.
- Mobile navigation: tested visible/toggle/expanded/Escape/focus-return at
  390px on all 12 routes.
- New detail pages: checked displayed status, action destination class,
  and that Stagewick has no public-launch CTA. Tested no-JavaScript navigation
  availability.
- Forced-colors emulation: verified visible selected-navigation outlines on
  Engineering, Copestone, and Stagewick at 390px.
- Image QA: real locally sourced Copestone illustration and Reamwright
  screenshot loaded in Chromium; confirmed nonzero natural image dimensions
  on desktop/mobile.
- Inspected real desktop/mobile renderings and preserved the small-screen
  two-action hierarchy without adding a sticky overlay.

## Remaining limits

The test browser here blocks HTTP/file navigation even to a local server, so
fixtures used `set_content` and local asset inlining. They validate real
Chromium layout and scripted interactions, **not** the live domain's network
responses. Live external application startup, Tresanor Google Form completion,
full WCAG 2.2 AA and real screen-reader assessments, regional analytics
consent/legal requirements, `www` HTTPS behavior, production LCP/CLS/INP,
actual Google indexing, and the separate StormRoute ZIP exporter are **not
claimed fixed**. No live inquiries were submitted.

Remaining visual optimizations include the optional large Incident Lab and
water/sewer artwork; they were not replaced without a verified image-quality
comparison and safe binary publication. Preserve the original illustrations,
not guesses or generated product screenshots. The business owner should
review licensing/availability copy if those facts change.
