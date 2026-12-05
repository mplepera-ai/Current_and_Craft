
# Current & Craft — GA4 Product Analytics Setup

Tracking code: assets/analytics.js. Measurement ID: G-64ZL6JMETJ.

The site uses a country check for new visits with no saved choice. U.S. visits start GA4
automatically. Other visits wait for **Allow analytics**. A failed check leaves GA4 off.
**Analytics preferences** in the footer leads to both choices. A previous opt-out and the
browser’s Global Privacy Control both take precedence.

The eligibility endpoint runs separately from GitHub Pages. Deploy
[the Cloudflare Worker](deploy/analytics-region/wrangler.toml) on the Workers Free plan
and verify the new subdomain before publishing this site update. It returns the default
for the current request without writing cookies, identifiers, or visitor logs in the Worker.

## What is measured
This tracks activity ONLY on the public company website (currentandcraft.net or www.currentandcraft.net).
It does not instrument the separately hosted apps or count direct app visits. A click on an app link is
a **launch attempt**, not proof that the application finished loading.

| Event | Meaning | Main parameters |
|---|---|---|
| page_view | Public page loaded | site_section, page_title |
| product_impression | A product card is at least 20% visible in the viewport | product_name, product_category, placement |
| product_launch_click | A known software link is clicked | product_name, product_category, placement, destination_domain |
| product_detail_click | A product information link is clicked | product_name, product_category, placement, destination_domain |
| product_inquiry_click | A product email, pricing-section, or direct quote-form link is clicked | product_name, product_category, placement, destination_domain when available |
| product_resource_click | A product example image or report link is clicked | product_name, product_category, placement, destination_domain |
| navigation_click | Header or footer navigation link clicked | navigation_target |
| section_navigation_click | Engineering-discipline or games/app-purpose jump link clicked | target_section |
| category_click | Homepage product category card clicked | target_section |
| cta_click | Explore-products CTA clicked | cta_name |
| scroll_depth | Scroll milestone: 25%, 50%, 75%, 90% | scroll_milestone |
| page_section_view | A named marketing section's heading entered the viewport | target_section |
| inquiry_draft_open | A valid contact draft was handed to the visitor's mail app | site_section |
| inquiry_draft_copy | A valid contact draft was copied locally | site_section |

All site events include site_section and page_location without query strings, and page_referrer
reduced to the source origin only. The destination_domain contains no URL path or query.
When campaign links use the predefined source, medium, or campaign names in
`assets/analytics.js`, the tag passes those labels to GA4 for acquisition reporting.
Other query values, including campaign content and search terms, are excluded.

Products: CommonSlate, Curious Cove, CODEBREAK, Incident Lab, StormRoute, Reamwright, Copestone,
Tiedown, SiteConnect, LiftWorks, Mainline, Tresanor, Stagewick.

Placements include homepage_flagship, games_listing, engineering_listing, water_sewer_suite,
project_management_listing, project_management_demo, and the Tresanor hero, overview, demo,
and resources links.

Phase 2 gives StormRoute, Tresanor, and CommonSlate separate homepage flagship
cards. Each card reports its own impression once per page load. Its primary
product-information button sends `product_detail_click`; the launch or demo link
sends `product_launch_click`. CommonSlate’s official-site and pricing links are
product details, since they lead to its existing product website. Discipline/purpose jump links send
`section_navigation_click`, separately from header and footer navigation.

As of December 4, 2026, Tresanor and Stagewick use the **Project Management** category.
Engineering products retain **Engineering**. Games and everyday apps retain the existing
**Entertainment** analytics category for reporting continuity; their public category name
is **Games & Everyday Apps**. New events do not recategorize historical GA4 records.

Links with `data-product-action="details"` send product_detail_click. Product mailto links
and links marked `data-product-action="inquiry"` send product_inquiry_click; these
events contain no email address, subject, or message body. Links marked
`data-product-action="resource"` send product_resource_click. Resource events
indicate interest in an example image or report, not a confirmed download or read.
These events do not count as a software launch or a completed inquiry.

The dedicated StormRoute page uses the `stormroute` site section. Its product
links use the Engineering category and placements for the hero, examples,
resources, and contact section. Screenshot and report contents are never sent
as analytics parameters.

## One-time GA4 configuration

1. Open https://analytics.google.com/ and select the Current & Craft property.
2. Go to **Admin → Data display → Custom definitions → Create custom dimension**.
3. Create the following EVENT-scoped custom dimensions, using these exact parameter names:

| Dimension name | Event parameter |
|---|---|
| Product name | product_name |
| Product category | product_category |
| Placement | placement |
| Site section | site_section |
| Destination domain | destination_domain |
| Scroll milestone | scroll_milestone |
| Navigation target | navigation_target |
| Target section | target_section |
| CTA name | cta_name |

4. Custom dimensions begin reporting after registration and processing, not retroactively. Realtime
and DebugView may show events sooner.
5. Select the **company website's web data stream**, then check **Admin → Data streams → Web → Enhanced measurement**.
Turn off automatic **Outbound clicks** and **File downloads** for this stream unless their full URL,
file-name, and link-text collection has been separately reviewed against the website notice. The site's
custom product events already measure those actions with a limited set of parameters. Keep automatic
**Form interactions** and **Site search** off when they are not needed; the company website does not
have a search form and its Google quote form is on a separate origin. Review the stream's email/query
data-redaction settings as an additional safeguard. These are account-side settings, not changes made
by deploying this repository. Do not apply them indiscriminately to other product streams or change
CommonSlate's separate privacy limits. The standard Google 90% scroll event can coexist with the custom
scroll_depth milestones, but do not combine them into the same totals.
6. Review property Data retention settings and the website's privacy disclosures when the
tracking scope or provider changes.

## Report: which products are most popular?

Create a GA4 **Explore → Blank → Free form** exploration:

- Dimensions: Product name, Product category, Placement, Event name
- Metrics: Event count, Total users (or Active users)
- Rows: Product name
- Values: Event count
- Filter: Event name exactly matches product_launch_click
- Sort: descending Event count; date range: last 30 or 90 days

This ranks **clicks to open products from the company website**.

After Phase 3, CommonSlate's official product-site and pricing links count as
`product_detail_click`, since the application is entered from its own website.
Use a separate `product_detail_click` view to compare product discovery across
the portfolio. Launch counts alone do not represent CommonSlate interest, and
the classification change does not rewrite historical events.

For product-card exposure, change the filter to product_impression.
For interest by site placement, put Placement below Product name in rows.
For directional click-through, compare product_launch_click vs product_impression by product.
This is not a verified conversion rate (users can click repeatedly, and impressions are card-level).

Other GA4 reports:
- Most popular company pages: Event count for page_view, segmented by Site section.
- Acquisitions: Reports → Acquisition → Traffic acquisition. Referral URLs are intentionally sanitized.
- Navigation interest: navigation_click, segmented by Navigation target.
- Interest within a catalog: section_navigation_click, segmented by Target section.
- Scrolling: scroll_depth, segmented by Site section and Scroll milestone.
- Basic site behavior: Active users, sessions, engagement rate, average engagement time, devices.

## Test before deployment

- [ ] Main pages and privacy page load with no JavaScript errors.
- [ ] A confirmed U.S. visit starts GA4. Other locations and lookup failures wait for a choice.
- [ ] Opt-outs and Global Privacy Control prevent Google tag and Analytics requests.
- [ ] With measurement on, one page_view is sent per full page load to the intended GA4 property.
- [ ] Opening a product button sends product_launch_click with the proper name and placement.
- [ ] Product details and email inquiry links send their distinct events, not launch events.
- [ ] Opening the button still goes to exactly the same app URL.
- [ ] A product card entering the viewport sends one product_impression per page view.
- [ ] All three homepage flagships report their own impression and correct detail/launch events.
- [ ] Navigation, category clicks and scroll milestones send their expected events.
- [ ] Discipline/purpose jump links send section_navigation_click with the intended target.
- [ ] Website Privacy Notice → Turn analytics off stops further marketing-site tracking;
      refreshing does not load the Google tag.
- [ ] Allow analytics resumes measurement, including after switching the preference off.
- [ ] Localhost or non-company-host preview does not send events.
- [ ] Test production on currentandcraft.net and www.currentandcraft.net.
- [ ] Verify Enhanced Measurement settings, including outbound link URL handling.

The preference uses first-party browser storage. The public www address redirects to the canonical
hostname. Consent changes apply to other open tabs on the same origin. Visits with JavaScript
disabled have analytics off.

## Future phase: confirmed app opens / usage

To measure successful application loads, each app needs its own privacy-reviewed app_ready
instrumentation. The company website cannot observe app readiness on another origin.
Any app instrumentation requires its own disclosure and cross-domain preference design.
Do not install GA4 on authenticated CommonSlate/child accounts or engineering customer workspaces
without separate privacy and data minimization review. Never transmit account data, family details,
project data, engineering inputs, uploaded files, or arbitrary text as event parameters.

## Page titles and Phase 4 verification

Page views use each page's authored HTML title. The analytics script must not replace that title;
otherwise search/browser metadata and accessibility context can be reduced to a generic page label.
The source now accepts eight public marketing page names, including the contact page added after the Phase 4 account checks. A missing-page response
does not load the marketing tag, so an arbitrary mistyped URL is not collected by this implementation.

## Account checks during Phase 4

Authenticated inspection of the **Current And Craft** property and **Current & Craft** web stream
confirmed the stream URL `https://currentandcraft.net` and measurement ID `G-64ZL6JMETJ`.
Google reports data collection active during the past 48 hours. All nine event-scoped custom
dimensions listed above were already registered; no duplicate definitions were created.

| Setting | Observed result / action |
|---|---|
| Automatic outbound clicks | Already off; retained |
| Automatic site search | Turned off and saved |
| Automatic form interactions | Turned off and saved |
| Automatic file downloads | Turned off and saved |
| Page views from browser-history changes | Turned off and saved; the static site's custom page views remain the intended measurement |
| Standard page-load measurement | Existing setting retained; source configuration suppresses automatic page views before sending its sanitized custom view |
| Automatic scrolls and video engagement | Existing enabled settings retained |
| Email redaction | Active; retained |
| URL-query-key redaction | Unconfigured; retained. Custom source events remove query strings independently |
| Event data retention | Existing 2 months; retained |
| User data retention | Existing 14 months, reset on new activity enabled; retained |

These changes apply to the company website's stream. CommonSlate's separate property/privacy
limitations and the other application properties were not edited. No additional tag, cross-domain
tracking, API secret, data-sharing integration, or paid service was introduced.

### Search Console completion — December 4, 2026

Google sign-in is complete, and the selected `currentandcraft.net` domain property showed verified
ownership. No Search Console/GA4 link was created.

With the owner's approval, `https://currentandcraft.net/sitemap.xml` was resubmitted once. Google
displayed **Sitemap submitted successfully**. The sitemap table then showed **Submitted: December 4,
2026**, **Last read: December 4, 2026**, **Success**, **7 discovered pages**, and **0 discovered videos**.
This confirms processing of the current seven-URL sitemap. Discovered pages are sitemap entries,
not a count of indexed pages. [Google Sitemaps report](https://support.google.com/webmasters/answer/7451001?hl=en).

Both of the following live URL tests reported successful fetching, crawling allowed, and indexing
allowed. Each reported its exact inspected URL as the user-declared canonical:

| Marketing page | Live test time, Eastern | Additional observed result |
|---|---|---|
| `https://currentandcraft.net/engineering.html` | December 4, 2026, 5:08:08 p.m. | Matching self-canonical |
| `https://currentandcraft.net/stormroute.html` | December 4, 2026, 5:09:05 p.m. | Matching self-canonical and one valid breadcrumb item |

After the successful live tests, **Request Indexing** was selected once for each page with the
owner's approval. Each displayed **Indexing requested** and confirmation that the URL was added
to Google's priority crawl queue. The **Indexing requested** label remained visible after each
confirmation was dismissed. This verifies accepted requests; it does not establish that either
page is indexed or that Google selected the declared canonical. A successful live test is an
availability check, not an indexing guarantee. [Google URL Inspection tool](https://support.google.com/webmasters/answer/9012289?hl=en).

The Manual Actions and Security Issues reports each showed **No issues detected**. These are the
observed Search Console report results, not a separate security audit. The existing quote-form
test was not repeated.

Google advises that crawling can take days to weeks, that a request does not guarantee inclusion,
and that repeating a request for the same URL does not make crawling faster. Allow processing
time before assessing the outcome in URL Inspection and the indexing report.
[Google recrawl guidance](https://developers.google.com/search/docs/crawling-indexing/ask-google-to-recrawl).

### Source checks and account boundaries

The focused branded-domain source checks confirm all four StormRoute clicks emit
`product_launch_click` with `destination_domain: stormroute.currentandcraft.net` while preserving
`?licensed=1` in navigation. Their Google tag was stubbed and all network requests intercepted;
they do not establish delivery of a particular event into Google's reporting UI. Keep account-side
observations distinct from local tests and live application availability checks.

Official references checked December 4, 2026:

- [Enhanced measurement events and collected parameters](https://support.google.com/analytics/answer/9216061)
- [GA4 data redaction](https://support.google.com/analytics/answer/13544947)

Website source changes do not configure the GA4 property on Google's servers.

### Follow-up contact flow — December 4, 2026

The marketing site now includes `contact.html`. `site_section=contact` is a new allowed page name in
its existing GA4 source; no new tracking identity, tag, event definition, or account setting was created.
Tracked product inquiry links now point to the local draft composer with a product-only query
parameter. These `product_inquiry_click` events represent **interest in contacting the company**,
not successful email transmission or a completed quote request. The contact page's name,
email, and message field contents are never read by the marketing analytics script or included
in custom event parameters. The composer does not send a message until the visitor chooses
and sends from their own mail application. The Tresanor quote request uses the original
Google Form URL and existing tracking attributes.

The originally confirmed seven-page Search Console sitemap result above is historical. The
published source sitemap now includes the new eighth canonical marketing page; Google has
not yet been independently observed processing that new entry. Do not claim eight indexed
pages or resubmit the earlier indexing requests merely because source changed.

### Product page expansion — December 4, 2026

Three additional canonical marketing pages have been added: `copestone.html`,
`reamwright.html`, and `stagewick.html`. The `titles` allowlist in
`assets/analytics.js` includes their site_section values. Existing product
classification and event types are reused; no free-text user input, application
calculations, or form content is transmitted through these metadata changes.

The source sitemap now lists **11 canonical marketing pages**. This supersedes
the prior eight-page source inventory, but does **not** revise the historical
Google Search Console result of seven discovered pages reported on December 4.
Indexing of the new routes has not been independently confirmed.
