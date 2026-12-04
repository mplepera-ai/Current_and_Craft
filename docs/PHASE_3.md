# Phase 3 — product marketing and authentic examples

Date: December 4, 2026.
Baseline: `385a9737095608600f2fbf9e24241de2333dd268` (completed Phase 2).
Scope: the public Current & Craft marketing website and authorized product examples.

## Owner-confirmed decisions

- CommonSlate already has a dedicated product site and domain. Use
  `https://commonslate.net/` and its verified `#plans` section for current pricing;
  do not create a duplicate local product page or copy prices into this site.
- Create a dedicated StormRoute product page. StormRoute is currently free to
  use; a possible future subscription is not a published pricing commitment.
- Address both practitioners and the people evaluating software for a firm or
  public agency.
- The owner authorizes opening the live products, capturing appropriate example
  screens and reports, and publishing those examples on the marketing pages.
- No testimonials are available. Use product evidence and the already published
  founder background and licensing acknowledgment.
- Keep the free Tresanor quote form, product-specific support email links, and
  email follow-up. Publish no unconfirmed response-time promise.

The newer permission to capture real demo imagery replaces the earlier need to
leave a Tresanor screenshot placeholder. Only public demonstration data or a
product's built-in fictional example is used; no customer account or real agency
data is introduced into the website.

## Implementation

`stormroute.html` gives StormRoute a dedicated page within Engineering, with its
workflow, example inputs/results, current access model, audience guidance, launch
link, and a product-specific inquiry. It retains the original licensed launch URL
and the existing engineering license acknowledgment. The homepage and engineering
catalog link to it; the sitemap and page-view classification include the new page.

Tresanor's homepage and product-page placeholder are replaced with an actual
public-demo program overview. The product page explains how project teams and
agency leaders use the same program information, and what happens after a quote
request. Full-size image links allow a closer view without adding a custom viewer.

CommonSlate's homepage and catalog actions lead to its own site and plans section.
The official illustrative phone previews are retained with an accurate caption;
they are not described as newly captured application screenshots. The public app
entry requires a family account, so no account was created for this work.

The engineering catalog now offers discreet product-specific email inquiries.
Tresanor's pricing section and direct quote-form links are classified as inquiries,
and example-image/report links have a separate resource event. These are link-click
measurements, not confirmed submissions, downloads, application use, or purchases.
Analytics opt-out, host restrictions, and URL/email sanitization remain in place.

## Evidence and source handling

Source screens are captured from the real public applications. Image files retain
the original capture bytes; layout sizing is handled in CSS. Captions identify
fictional projects or agencies and distinguish a screen preview from a downloadable
report. Numbers visible inside a demonstration screen are not business performance
claims, customer totals, or testimonials.

CommonSlate's official `https://commonslate.net/app-screens.webp` was retrieved
during the live review and matches the existing
`assets/commonslate-product-preview.webp` byte for byte (SHA-256 prefix
`54fdae0ff853`). The public plans anchor was verified by navigating its page.
Numerical prices are intentionally maintained on the official product site.

The Tresanor overview is captured from `https://tresanor.com/?demo`, which identifies
City of Harborview as an invented sample agency and states that changes are not
saved. The screenshot shows the program summary, status distribution, attention
list, and trend, with the public-demo banner and viewer context visible.

StormRoute's example uses the built-in **Example Commercial Site**, loaded with
the application's **Example project** control, rather than a customer project file.
Sample calculations are run through the live application's
existing engine; no calculation formulas are changed by this website work.

### Published StormRoute evidence

Source: `https://hydraulic-modeling.onrender.com/?licensed=1`, captured December 4,
2026. The built-in example's six scenarios were run without modifying calculation
inputs. The displayed scenario in the hydrographs is PR-100Y-3D, proposed,
100-year/72-hour, basin SITE.

| File | Type and provenance |
|---|---|
| `assets/stormroute-example-hydrographs.jpg` | Unchanged live-browser capture, 1348 × 926; complete flow and stage charts with units |
| `assets/stormroute-example-project-inputs.jpg` | Unchanged live-browser capture, 1348 × 926; example project and rainfall/model settings |
| `assets/stormroute-example-permit-checks.jpg` | Unchanged live-browser capture, 1348 × 926; completed scenarios and evaluated checks |
| `assets/stormroute/example-permit-report.pdf` | Native single-report export, 15 pages, 617,896 bytes |
| `assets/stormroute/example-hydrographs.csv` | Native CSV export, 3,846 data rows, 12 columns, six scenarios |

The report was generated using the application's own option to omit the unused
engineer signature/seal block. Calculation inputs, results, report findings,
missing-source-data notices, and numerical precision were preserved. The PDF
SHA-256 is `0ac84d8f399569df8b4d3dcc9ecd349269c62b203fb8517fc0e0a85010be2b98`.
The CSV SHA-256 is `bc7d416252ad95f591279a284611ec689eadb7aaa78381588f9530c2a6a810a3`.
The CSV's proposed 100-year peak agrees with the screenshot and rounded PDF table:
5.93 feet at 61.0 hours. This is an output-consistency check, not solver validation.

The combined ZIP export returned HTTP 500 during collection. Individual PDF and
CSV exports succeeded and are the files published here. This separate application
export defect was not changed as part of the marketing-site implementation.

### Published Tresanor evidence

Source: `https://tresanor.com/?demo` (the public sample agency then renders at the
root application URL), captured December 4, 2026. Both screenshots retain the
visible fictional-demo banner.

| File | Type and provenance |
|---|---|
| `assets/tresanor-program-overview.jpg` | Unchanged live-browser capture, 1348 × 926; program overview for City of Harborview |
| `assets/tresanor-financial-status.jpg` | Unchanged live-browser capture, 1348 × 926; Reports → Financial status, including the original pre-print notices |
| `assets/tresanor/financial-status-sample.html` | Printable snapshot of the actual report DOM and application CSS, with a source/date/fictional-data notice |
| `assets/tresanor/financial-status-sample.pdf` | Five-page landscape PDF printed from the captured HTML; explicitly a captured sample, not an application-native PDF export |

The captured report retains all 95 table rows and 282 currency strings from its
source, including totals and accounting notes. Original pre-print data-completeness
notices are visible. Print layout adds repeated table headers and keeps project
headings with their first row. Fonts use the available local fallback, and no
scripts, forms, frames, or remotely loaded assets are included. All five printed
pages were visually inspected. These checks establish capture fidelity and
legibility, not accounting validation of the fictional demo data.

## Design and engineering boundaries

The UI/UX Design Studio website, engineering-software, reports/documents, and
quality-assurance guidance informs the page and evidence review. Existing Phase 2
tokens, mobile navigation, focus styles, and reduced-motion behavior are retained.
The new StormRoute-specific rules live in `assets/stormroute.css`.

Application calculations, account settings, permissions, production records,
domain/DNS settings, and subscriptions are outside the implementation scope.
Generating a built-in example output does not independently validate the solver,
regulatory compliance, tenant isolation, or report completeness for customer work.
No contact form is submitted and no testimonial or unsupported outcome is added.

## Maintenance

- Use `README.md` for the static preview and GitHub Pages publication workflow.
- Update all references when a CSS/JavaScript content hash changes; seven marketing
  pages now share navigation and analytics.
- Follow `docs/TRESANOR_SECTION.md` when replacing images or adding resources.
- Keep source URLs, sample identity, dimensions, capture date, and output type
  documented when replacing example assets.
- Publish a report download only when the actual corresponding file is present
  and inspected; an image of a report remains labeled as a report preview.
- Keep StormRoute's current free-access wording and CommonSlate's external pricing
  links aligned with the owner's future product decisions.

## Website validation

Actual Chromium 158 checks cover all seven marketing pages at 1440, 1024, 780,
390, and 320 pixel widths (35 route/viewport combinations). The 613 automated
checks passed with no failures. Coverage includes layout overflow, headings,
navigation/current section, all 13 release statuses, original product anchors,
application destinations, local assets and site-script errors, new detail links,
keyboard and no-JavaScript paths, and the actual example-resource links/downloads.
Desktop and mobile screenshots were reviewed for the integrated presentation.

Production-origin fixtures with external telemetry blocked verify that product
details, quote/email inquiries, example resources, and launches remain distinct
events. Existing preference controls and data sanitization are exercised without
sending customer information or opening authenticated product accounts.

PDFs are opened/rendered and inspected separately from webpage checks. The
StormRoute native PDF and CSV retain exact source hashes. Tresanor's captured
report preserves its source rows, values, and notices in HTML and printed form.

After the GitHub Pages run succeeds, verify the new StormRoute route, updated
homepage/catalog/Tresanor content, CommonSlate's official pricing link, and the
published resource files in a returning public browser. Record the live result
in the pull request. Form checks cover rendering and destinations, not delivery;
no inquiry is submitted during this release.
