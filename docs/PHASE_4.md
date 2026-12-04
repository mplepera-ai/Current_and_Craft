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

The branded hostname `stormroute.currentandcraft.net` is configured and verified.
GoDaddy is the registrar; Cloudflare is the active DNS provider. A DNS-only CNAME
with TTL Auto points `stormroute` to `hydraulic-modeling.onrender.com`. The Render
workspace had two included custom-domain slots available before this one was added;
the existing Free web service and Hobby workspace remain in use.

Render reports **Verified** and **Certificate Issued**. The branded HTTPS launch
URL preserves `?licensed=1`. A live check observed the normal free-service wake-up,
the working application, six completed built-in example scenarios, and a successful
standalone permit PDF download. The homepage, Engineering listing, and both
StormRoute-page launch links now use the branded address. The original Render
address remains enabled. See [hosting and domain reference](PHASE_4_HOSTING.md).

Cloudflare's existing `www` CNAME points to `mplepera-ai.github.io` with DNS-only
routing; the apex and `www` DNS records were not changed. GitHub Pages'
**Enforce HTTPS** setting is enabled and remained enabled after reloading its
settings page. Opening the HTTP apex address resolved to `https://currentandcraft.net/`.
An earlier direct-browser request to the HTTPS `www` address returned
`ERR_HTTP2_PROTOCOL_ERROR`. A subsequent Google live test fetched content
successfully, allowed crawling and indexing, and reported the apex homepage as
the user-declared canonical. Google's live test follows redirects, so this does
not establish the exact redirect chain or prove that the earlier direct-browser
issue is resolved. See the [hosting and domain reference](PHASE_4_HOSTING.md#existing-apex-and-www-observations)
and [Google's URL Inspection documentation](https://support.google.com/webmasters/answer/9012289?hl=en).

Authenticated GA4 inspection confirmed that the Current & Craft web stream uses
the website's measurement ID and is receiving data. All nine documented event-
scoped custom dimensions already exist. Automatic outbound clicks were already
off. Automatic site search, form interactions, file downloads, and browser-history
page views were turned off and saved for this company stream, consistent with its
limited custom events and static-page navigation. Standard page loads, scrolls,
and video engagement retain their existing settings. Email redaction is active;
URL-query-key redaction is unconfigured, while the site's custom tracking removes
query strings in source. Retention settings were inspected and left unchanged.
CommonSlate and the other application properties were not edited.

Google sign-in and direct inspection of the `currentandcraft.net` Search Console
domain property are complete; the property showed verified ownership. With the
owner's approval, the existing HTTPS sitemap was resubmitted once on December 4,
2026. Google confirmed
**Sitemap submitted successfully**; its table then showed that date for submission
and last read, **Success**, and **7 discovered pages**. Successful live tests of
`engineering.html` and `stormroute.html` confirmed fetching, crawling, indexing
permission, and matching self-canonicals. Each received one indexing request;
Google confirmed **Indexing requested** and addition to its priority crawl queue.
These confirmations establish sitemap discovery and accepted requests, not that
the pages are indexed. Google's processing may take days to weeks and inclusion
is not guaranteed. [Google's recrawl guidance](https://developers.google.com/search/docs/crawling-indexing/ask-google-to-recrawl).

The Manual Actions and Security Issues reports each showed **No issues detected**.
No Search Console/Analytics link was created. The original quote-form test was
not repeated during these account checks.
See [analytics account notes](../ANALYTICS-SETUP.md#account-checks-during-phase-4).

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
were visually inspected. The technical-polish release and its published-site
verification are recorded in [PR #30](https://github.com/mplepera-ai/Current_and_Craft/pull/30).
No new test workflow is installed; the checks run on demand.

CSS/JavaScript links use the actual first 12 SHA-256 characters of each asset.
All seven analytics references now use `feaa38c9be8d`. Source syntax and whitespace
checks pass. The matching Pages deployment succeeded and the changed public
routes/assets were verified. The authenticated hosting, analytics, and Search
Console work is recorded above; accepted Google requests remain distinct from
Google's subsequent indexing decisions.

## Branded-domain follow-up validation

Twelve focused Chromium checks passed for the four updated launch links: the
query parameter and existing attributes are preserved, each click emits one
`product_launch_click` with the correct placement and branded destination domain,
and no script exception occurs. These local production-origin fixtures intercept
all requests and stub the Google tag; no telemetry leaves the test. They establish
source behavior, separately from the live HTTPS/application/PDF verification above.
[PR #31](https://github.com/mplepera-ai/Current_and_Craft/pull/31) records the completed
follow-up publication, matching successful Pages deployment, and public-link
checks. The combined ZIP export remains a separate application repair.
