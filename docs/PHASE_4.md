# Phase 4 — technical polish and reliability

Date: December 4, 2026. Baseline: `18bba775d03ecf3fd3fadaf857b31b4dbb1dafb1`.

## Owner-confirmed direction

- Keep the existing free hosting plans and avoid new recurring costs while the products establish regular income.
- StormRoute uses Render Free; Tresanor uses free Firebase and Supabase services; CommonSlate uses free Firebase hosting. GoDaddy supplies the paid domain registrations, not a paid hosting plan.
- Prepare `stormroute.currentandcraft.net` for the existing StormRoute service. A separate future domain or subscription model remains a later decision.
- Keep StormRoute's South Florida audience, Tresanor's U.S. public-agency and engineering/design audience, and CommonSlate's family audience.
- Preserve existing GA4 use and CommonSlate's separate privacy limitations.
- Supply a separate prompt for StormRoute's report-package failure; do not repair application code in this marketing-site repository.
- Submit one clearly labeled test quote inquiry to verify the existing form.

## Website changes

### Initial image loading

The Engineering page requested the 2,938,113-byte water/sewer concept image before
visitors reached its section. Native lazy loading alone did not prevent the early
request. A small, scoped observer now assigns the original image source when its
preview approaches within 400 pixels of the viewport; opening the enlargement
loads it immediately. The placeholder reserves the original aspect ratio, a
no-JavaScript link displays/opens the original image, and browsers without the
observer API load it normally. Noncritical images decode asynchronously.

At both 1440- and 390-pixel viewports, controlled Chromium measurements showed
initial local asset body bytes falling from 3,608,365 to 670,252: 2,938,113 bytes,
or 81.4%, deferred until needed. This is an asset-load measurement, not a claim
about production page-load time or application startup. Original images and
report files are preserved byte for byte.

### Search and sharing

The six content pages now include consistent social-preview metadata. A 1200 × 566,
62,803-byte PNG captures the existing homepage header/introduction for the general
company preview. StormRoute and Tresanor use their actual example screenshots.
Privacy has its own description and matching sharing metadata.

Conservative JSON-LD identifies the company, website, content/category pages, and
the product-page breadcrumbs already represented by visible navigation. It adds
no testimonials, ratings, invented prices, availability promises, or solver claims.
The existing canonical URLs, sitemap, and robots rules remain the discovery basis.
Search engines decide whether and how they use this metadata; no ranking or rich
result is promised.

### Page titles and analytics

The previous analytics initialization replaced authored, descriptive HTML titles
with generic labels. Analytics now leaves the document title intact and uses the
authored title in its page-view event. Known-page and production-host restrictions,
URL/referrer sanitization, and visitor preference behavior remain in place.
`ANALYTICS-SETUP.md` separates account-side Enhanced Measurement/redaction checks
from source changes. CommonSlate's application tracking is not expanded.

### Missing-page recovery

`404.html` uses the site's existing navigation, typography, portfolio links, and
support route. Root-relative assets and links work even when the requested URL
has a nonexistent nested path. The page is marked `noindex, follow` and does not
load analytics, so arbitrary failed URL paths are not added to marketing events.

## Inquiry verification

One owner-authorized, clearly labeled test was submitted through the existing
Google Form on December 4, 2026. The browser displayed a recorded-response
confirmation, and an independent read of the connected response spreadsheet found
the exact matching test record. This verifies submission and storage, not email
notification. No second inquiry or customer follow-up was sent. Private response
sheet identifiers and response contents are not needed in this public repository.

## Hosting, domains, and account checks

The repository is public, and the recent observed workflow runs are GitHub Pages'
managed deployments. The existing publication workflow remains enabled. This phase
adds no custom or scheduled Actions job, keep-alive task, paid service, or dependency.

The requested subdomain is **prepared but not activated**. Render, GoDaddy, GA4,
and Search Console presented sign-in screens in the available browser. Therefore
the remaining included-domain allowance, active DNS records, Google account
configuration, and Search Console state could not be inspected. The working
application URL remains in public links until the new hostname passes DNS, HTTPS,
and real-application checks. See [hosting and domain reference](PHASE_4_HOSTING.md)
for the exact proposed record and validation sequence.

The owner confirms GA4 use. That is distinct from this phase independently
verifying account-side custom dimensions, Enhanced Measurement, data redaction,
or Search Console verification. Continue those checks in the existing accounts
after sign-in; keep product properties and their separate privacy choices intact.

## Separate StormRoute repair

[STORMROUTE_ZIP_REPAIR_PROMPT.md](STORMROUTE_ZIP_REPAIR_PROMPT.md) supplies the exact
observed controls/error, known successful outputs, diagnostic steps, and required
validation. The combined request included a storage/water-quality PDF that was not
independently verified. An HTTP 500 establishes a server-side failure, but it does
not establish whether a component generator or archive assembly caused it. The
prompt requires the actual application code and traceback before choosing a fix.

## Verification and publication

Focused real-Chromium tests reproduce the old title overwrite, then verify the fix
across all seven marketing pages. They check accurate single page views, stripped
queries/fragments/referrer paths, opt-out across reloads and the www/apex hosts,
explicit resumption, and the preview-host guard. All 29 checks pass with external
telemetry blocked.

An additional 108 browser checks cover metadata, cold initial asset requests,
diagram enlargement and keyboard behavior, and nested-path 404 recovery at
1440, 390, and 320 pixels. Another 13 checks cover the no-JavaScript and unavailable-
observer fallbacks, the direct section bookmark, and identical reserved image
dimensions before/after loading. All pass. Three error-page and two dialog captures
were visually inspected. Published-site results are recorded in the release pull
request. No new test workflow is installed; the checks run on demand.

CSS/JavaScript links use the actual first 12 SHA-256 characters of each asset.
All seven analytics references now use `feaa38c9be8d`. Source syntax and whitespace
checks pass. Publishing is complete only when the matching Pages deployment
succeeds and the changed public routes/assets have been verified. Account setup
remains separately pending until its authenticated checks pass.
