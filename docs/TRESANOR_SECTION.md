# Tresanor product page

Updated December 4, 2026 for Phase 3 of the company website improvements.

## Confirmed product information

The owner confirmed that Tresanor is **Available**, its public demo is at
`https://tresanor.com/?demo`. In Phase 3 the owner authorized capturing live
product examples for publication, so the earlier screenshot placeholder has been
replaced with a real public-demo capture. Tresanor belongs to the
**Project Management** section alongside Stagewick.

| Item | Current implementation |
|---|---|
| Product page | `tresanor.html` |
| Category page | `project-management.html` |
| Product status | `Available`, using `.pill[data-status="available"]` |
| Demo | Static links to `https://tresanor.com/?demo` |
| Screenshot | Actual public-demo overview in `[data-slot="overview-screenshot"]`, also used on the homepage |
| Example report | Captured Financial Status sample in HTML and PDF, with a real report-view screenshot |
| Pricing inquiries | Existing embedded Google Form, direct form link, and email fallback |
| Contact | `support@currentandcraft.net` |

The demo links work without JavaScript. The previous `window.TRESANOR` settings
and dynamic `data-fill` slots have been removed; future edits should update the
HTML directly. Product links retain `data-product="Tresanor"` and individual
`data-placement` attributes for the existing marketing analytics.

## Maintaining screenshots

The current `assets/tresanor-program-overview.jpg` capture is 1348 × 926 pixels,
from the live `https://tresanor.com/?demo` interface on December 4, 2026. It shows
the explicitly fictional City of Harborview sample agency, its public-demo banner,
and viewer context. The website uses the original capture bytes with responsive
CSS sizing and a full-size image link.

Use this sample agency or another authorized fictional example for replacements.
Keep the example-data disclosure; do not publish private agency information.

1. Add the approved image to `assets/` using a descriptive filename.
2. In the existing `<figure class="tr-shot" data-slot="overview-screenshot">`,
   replace the `<img>` with useful alt text and its real width and height.
3. Update the caption with a concise explanation of the screen and
   a disclosure that the shown agency and projects are examples.
4. Update the homepage Tresanor flagship's image if the overview changes. Preserve the
   example-data disclosure and equal media height across the three flagships.
5. Check the image and caption at desktop and mobile widths. Refresh the
   content-version query if an affected CSS or JavaScript file changes.

## Example report and future resources

The Financial Status sample is captured from the real public demo's **Reports →
Financial status** view. Its source context and fictional agency are identified
in the resource itself. Published files are
`assets/tresanor/financial-status-sample.html` and
`assets/tresanor/financial-status-sample.pdf`, alongside the unchanged screenshot
`assets/tresanor-financial-status.jpg` (1348 × 926).

The HTML preserves the captured report and application stylesheet with no scripts
or remote dependencies. The PDF is a five-page landscape print of that snapshot;
it is described as a captured report sample rather than a native Tresanor PDF
export. All 95 table rows and 282 currency strings were compared with the captured
source, and the original pre-print notices remain present. Local font fallback,
repeated headers, and grouping rules keep the printed table readable.

Additional overview guides, getting-started guides, and monthly report examples
can be added when actual files are available. The page does not show unavailable
download buttons.

As files become ready, place them under `assets/tresanor/` and replace the
resources note with descriptive links to the files that actually exist. State
the format and, when useful, file size. Verify each PDF opens, prints correctly,
and contains only authorized example information before linking it publicly.

## Pricing form

The existing Google Form remains embedded at:

`https://docs.google.com/forms/d/e/1FAIpQLScBwSeAIS_IXDrfAEbyWwCA46WY4fnMRp6IFMAESRqiq7lsaA/viewform?embedded=true`

A direct link opens the same form without `?embedded=true`. Email remains an
alternative when the embedded form cannot be displayed. In Phase 2 both fallback
links appear above the iframe, inside a centered form area. The form title and
existing privacy-notice link are preserved. No replacement form service or new
subscription is introduced.

The quote copy explains that Current & Craft follows up by email about agency
needs and pricing. No fixed response time is promised. Quote anchors, the direct
form link, and quote email links use `data-product-action="inquiry"` so they are
not counted as application launches.

Previously documented response delivery is the Google Sheet “Tresanor pricing
quote requests” with a notification to the form owner. Phase 1 changes the
marketing page only; form submissions, response delivery, and notification
settings require their own verification. Do not submit test inquiries to the
live form without authorization.

## Domain and application boundary

`https://tresanor.com/` is the application address supplied by the owner; the
company's marketing page remains at `https://currentandcraft.net/tresanor.html`.
Keep the `?demo` query on demo links. The older proposal to forward
`tresanor.com` to the marketing page is no longer the intended setup.

The existing application documentation identifies Firebase Hosting project
`capitalpulse-78a4c` and a separate Supabase-backed sample agency. Those
application and account settings are outside this website change.

The live demo opens without visitors entering account information, identifies its
agency and projects as fictional, and states that changes are not saved. Marketing
copy follows that observed wording. Opening the interface does not independently
verify database restrictions or account isolation.

## Validation when editing this page

- Confirm the availability label, Project Management link, demo links, and
  quote destination remain consistent with the owner-approved product facts.
- Verify demo links are present and usable with JavaScript disabled.
- Check desktop and mobile layout, keyboard focus, screenshot readability,
  and the embedded form's fallback links.
- Confirm the form iframe still uses the original URL and accessible title.
- Independently exercise the public demo when access permits, without changing
  application data. Report external access or form-delivery checks separately
  from marketing-page validation.
