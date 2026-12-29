# Current & Craft, LLC — company website

Static company website for engineering software, project management, and games and everyday apps. The existing Ink & Brass visual identity uses shared HTML, CSS, and JavaScript; no package installation, compilation, database, or paid form service is required.

## Pages and assets

- `index.html` — company homepage, three-category software portfolio, and equal flagship features for StormRoute, Tresanor, and CommonSlate.
- `engineering.html` — StormRoute, Reamwright, Copestone, SiteConnect, LiftWorks, Mainline, and Tiedown.
- `stormroute.html` — dedicated StormRoute product page, example workflow and outputs, current free access, and product inquiries.
- `project-management.html` — Tresanor and Stagewick.
- `games.html` — CommonSlate, Curious Cove, CODEBREAK, and Incident Lab.
- `tresanor.html` — product information, captured public-demo imagery, public demo links, and the existing Google pricing form.
- `contact.html` — accessible, product-prefilled email draft with an independent copy fallback; the website does not send messages.
- `privacy.html` — website privacy notice and analytics preferences.
- `plowline/privacy.html`, `culvertquest/privacy.html`, `circuitpicnic/privacy.html`, `snapsprout/privacy.html`, `swipesilo/privacy.html` — game privacy policies, served at `https://currentandcraft.net/plowline/privacy` and `https://currentandcraft.net/culvertquest/privacy`, built from one shared template in `scripts/app_privacy/`. See "App and game privacy policies" below.
- `assets/app-privacy.css` — shared layout for app and game privacy policies.
- `app-ads.txt` — AdMob seller authorization file for the games' ads, served at `https://currentandcraft.net/app-ads.txt`. See "app-ads.txt" below.
- `404.html` — branded missing-page recovery with root-relative links for nested invalid URLs.
- `assets/styles.css` — shared Ink & Brass design tokens, layout, components, and responsive rules.
- `assets/catalog.css` — engineering and games/everyday-app catalog layouts.
- `assets/products.css` — project-management and Tresanor product-page layouts.
- `assets/stormroute.css` — StormRoute product-page layout.
- `assets/product-detail.css` — Copestone, Reamwright, and Stagewick product-detail layouts.
- `assets/site.js` — progressively enhanced mobile navigation.
- `assets/contact.js` — local inquiry composer; no storage or submission endpoint.
- `assets/analytics.js` — public-site analytics and visitor preferences.
- Other files in `assets/` — existing vector brand assets and product imagery.
- `codebreak/` — existing development build of CODEBREAK.
- `employee/` — independent employee entry linking to Jarvis Hub.
- `sitemap.xml`, `robots.txt`, `CNAME`, and `.nojekyll` — discovery and GitHub Pages configuration.

## Preview and publishing

The website files are in the **repository root**. For a safe, no-submission contact test, open `contact.html?product=StormRoute`: the page prepares an email, but **the visitor must send it from an email app**, or copy and paste the message. It does not have a general-purpose form backend.

From this directory, run:

```sh
python -m http.server 8000
```

Then open `http://localhost:8000/` in a browser. No build step is needed.

The repository publishes through GitHub Pages. Changes merged into `main` trigger the **pages build and deployment** workflow; check that it succeeds and then verify `https://currentandcraft.net/`. The root `CNAME` is `currentandcraft.net`. GoDaddy is the registrar; Cloudflare operates the active DNS zone. Routine website edits do not require domain or DNS changes.

GitHub Pages' **Enforce HTTPS** setting is enabled. Opening the HTTP apex address
was observed resolving to HTTPS. The qualified `www` live-test result and the
earlier direct-browser error are recorded in
[the hosting reference](docs/PHASE_4_HOSTING.md#existing-apex-and-www-observations).

## Editing and product facts

Edit each page’s HTML and use the appropriate stylesheet listed above. Keep the header and footer consistent across all eleven marketing pages. Contact links use `support@currentandcraft.net`. The mobile menu is a JavaScript enhancement; navigation links remain visible when JavaScript is unavailable.

The eleven marketing pages version their CSS and JavaScript URLs with a `?v=` query
containing the first 12 characters of the file’s SHA-256 hash. After changing
`styles.css`, `catalog.css`, `products.css`, `stormroute.css`, `product-detail.css`, `site.js`, `contact.js`, or `analytics.js`, update
that asset’s version everywhere it is referenced. This makes returning visitors
receive the matching release instead of a cached copy. The query does not change
the asset filename on disk.

The owner-confirmed product organization and release statuses are recorded in `docs/PHASE_1.md`. Use **Available**, **Beta**, **Prototype**, and **In development** consistently; keep pricing separate. A development preview remains labeled as in development even when a public build can be opened.

Phase 2’s visual system, navigation behavior, and validation are documented in
`docs/PHASE_2.md`. Products serve distinct purposes and disciplines; preserve that
organization when adding content instead of implying that unrelated products are
alternatives in a comparison table. The original logo is already an SVG vector;
adjust its display size in CSS rather than replacing it with a raster export.

Keep incomplete product descriptions concise and provide an honest next step.
Phase 3 replaces Tresanor’s placeholders with authorized captures of its public
demo. Screenshots and example outputs must use clearly identified fictional data;
retain the original source and capture details in `docs/PHASE_3.md`. Publish
downloadable resources only when the actual files exist; see
`docs/TRESANOR_SECTION.md` for product-specific maintenance.

CommonSlate has its own product site at `https://commonslate.net/` and its current
plans at `https://commonslate.net/#plans`. Link there instead of duplicating a
CommonSlate landing page or copying prices into this repository. StormRoute is
currently free to use; this is its present access model, not a permanent pricing
commitment.

Phase 4's technical changes and verification boundaries are documented in
`docs/PHASE_4.md`: deferred diagram loading, authored page titles, social/search
metadata, missing-page recovery, and the verified quote-form test. The actual
homepage capture in `assets/current-and-craft-social-preview.png` is the general
sharing image. Keep its declared image dimensions aligned with the file when it
is replaced.

Search Console sign-in and inspection are complete. On December 4, 2026, Google
successfully processed the resubmitted seven-page sitemap and accepted one
indexing request each for the Engineering and StormRoute marketing pages.
Discovery and accepted requests do not establish indexing; see
[the account notes](ANALYTICS-SETUP.md#search-console-completion--december-4-2026)
for the observed results and Google's processing guidance.

Phase 5's final marketing-site audit and its explicit limits are recorded in
`docs/PHASE_5.md`. The follow-up usability changes, contact flow, and validation are recorded in `docs/UX_REMEDIATION.md`. Run `python scripts/check_marketing_site.py` before publishing
HTML, CSS, or JavaScript edits. This offline, standard-library check validates
public routes, internal destinations, metadata, sitemap, and asset fingerprints;
it does not replace live-browser accessibility or performance measurements.

The StormRoute subdomain configuration and its verification status are documented
in `docs/PHASE_4_HOSTING.md`. The verified launch destination is
`https://stormroute.currentandcraft.net/?licensed=1`; Render reports **Verified**
and **Certificate Issued**. A live HTTPS check loaded the app, ran the built-in
six-scenario example, and downloaded its standalone permit PDF. Preserve the
query parameter in launch links. Use `docs/STORMROUTE_ZIP_REPAIR_PROMPT.md` for the
separate application export repair; no application server code is in this site.

## Existing integrations to preserve

This repository primarily contains the marketing website. Most applications are hosted separately. Preserve existing application URLs, including StormRoute’s `?licensed=1`, the ChatGPT-hosted Curious Cove and Incident Lab destinations, and CommonSlate at `commonslate.net`.

Tresanor’s demo opens `https://tresanor.com/?demo`. The existing Google pricing quote form remains embedded on desktop, with a prominent direct-form link instead of the iframe on mobile; a contact/email-draft fallback is provided. `employee/` continues to link to the independently hosted Jarvis Hub; do not copy private application code or data into this website.

GA4 measurement ID: `G-64ZL6JMETJ`. Tracking runs only on `currentandcraft.net` and `www.currentandcraft.net`; local previews do not transmit events. Product categories include Project Management for Tresanor and Stagewick. Details, inquiries, and example-resource clicks have separate events from application launches. Existing analytics preferences and data sanitization remain in place; see `ANALYTICS-SETUP.md`.

Copyright © 2026 Current & Craft, LLC. All rights reserved.

## Engineering and project product detail pages

Copestone, Reamwright, and Stagewick now have dedicated, clearly labeled product pages
(`copestone.html`, `reamwright.html`, and `stagewick.html`). Their wording is based
on previously published catalog descriptions; the Stagewick page explicitly says
that it is not publicly available. Screenshots and illustrative artwork are
labeled as such. These pages use no new hosting or tracking services.

Before publishing related content or links, run
`python scripts/check_marketing_site.py` and visually inspect the marketing pages
in a browser, including keyboard focus, forced colors, and the mobile menu.
Details and verification boundaries are in `docs/PRODUCT_PAGE_COMPLETION.md`.

## app-ads.txt

`app-ads.txt` sits in the repository root so GitHub Pages serves it at
`https://currentandcraft.net/app-ads.txt`. AdMob reads it from the developer website named in a
game's Google Play listing, so that listing's website must be `https://currentandcraft.net`. It holds one
line per ad seller, in the form `domain, publisher id, DIRECT or RESELLER, certification id`; today it
has only Google AdMob (publisher `pub-4433661663415971`). Keep it plain ASCII, one record per line, and
do not add it to `sitemap.xml`. Add a line only when a new ad network or mediation partner is set up,
using the exact line that network publishes. `python scripts/check_marketing_site.py` checks the file.
AdMob shows the verification status per app in its console after the game is published; that can take a
day or more.

## App and game privacy policies

Each app or game gets a privacy policy at `https://currentandcraft.net/<app>/privacy` (GitHub
Pages serves `<app>/privacy.html` at that extensionless address). That is the address to give
Google Play and to put in the game's descriptor, so its Settings screen links to it.

The pages are **built, not hand-edited**. One shared template holds the common text, and each
game has a small data file with its own details and overrides:

- `scripts/app_privacy/policy-template.html` — the shared policy, with `{{field}}` placeholders
  and sections marked `<!-- section: id -->` ... `<!-- /section -->`.
- `scripts/app_privacy/shared.json` — values every game uses unless it sets its own.
- `scripts/app_privacy/games/<app>.json` — one game: `slug` (its address), `name`, `package_id`,
  `effective_date`, `description`, `meta_description`, `status` (`final` or `provisional`),
  `internal_notes`, game-specific `fields`, and optional `section_overrides` / `omit_sections`.
- `scripts/build_app_privacy.py` — writes `<app>/privacy.html` for every game file
  (`--check` changes nothing and fails if a page is out of date).

Game-specific overrides: change a placeholder under `fields` (for example what the game saves,
its ad formats or its audience sentence), replace a whole section with `section_overrides`
(sections: summary, on-device, no-accounts, advertising, ad-choices, purchases, statistics,
permissions, sharing, retention, children, security, contact, changes), or drop one with
`omit_sections`. A game with no ads or no purchase must also override the summary, sharing and
permissions sections, which mention them. The contents list is built from the sections kept.

`"status": "provisional"` is internal only: it adds an HTML comment to the page source and never
shows on the page. Use it for a game still in development, and set it to `final` after checking
the policy against the release build. `internal_notes` are never published on the page.

To add a game: copy `scripts/app_privacy/games/culvertquest.json` to `<new-slug>.json`, rewrite
its values from that game's own code and SDK settings, run `python scripts/build_app_privacy.py`,
add the address to `sitemap.xml`, then run `python scripts/check_marketing_site.py`. The checker
finds the game files by itself and fails if a page is out of date with its template. To change
text shared by every game, edit the template and rebuild; every page updates together. These
pages use root-relative links (`/assets/...`), load no analytics, and need no sign-in.

The Plowline policy was written from the game's source in `mplepera-ai/casual-puzzle-games`
(AdMob and consent setup, Google Play Billing, the switched-off statistics feature, local
saves and Android permissions). Update it, and its effective date, whenever the game adds an
ad network, turns statistics on, or changes what it stores or sends. The Culvert Quest policy is
provisional: the game is in development, so check it against its final build before Google Play.
