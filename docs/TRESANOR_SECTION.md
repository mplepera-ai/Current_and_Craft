# Tresanor product page

Updated December 4, 2026 for Phases 1 and 2 of the company website improvements.

## Confirmed product information

The owner confirmed that Tresanor is **Available**, its public demo is at
`https://tresanor.com/?demo`, and screenshots will be supplied later. Tresanor
belongs to the **Project Management** section alongside Stagewick.

| Item | Current implementation |
|---|---|
| Product page | `tresanor.html` |
| Category page | `project-management.html` |
| Product status | `Available`, using `.pill[data-status="available"]` |
| Demo | Static links to `https://tresanor.com/?demo` |
| Screenshot | One clearly labeled placeholder in `[data-slot="overview-screenshot"]` |
| Guides and example reports | A single resources note until actual PDFs are supplied |
| Pricing inquiries | Existing embedded Google Form, direct form link, and email fallback |
| Contact | `support@currentandcraft.net` |

The demo links work without JavaScript. The previous `window.TRESANOR` settings
and dynamic `data-fill` slots have been removed; future edits should update the
HTML directly. Product links retain `data-product="Tresanor"` and individual
`data-placement` attributes for the existing marketing analytics.

## Adding screenshots

Keep the placeholder until an actual screenshot is ready. Use the sample agency
or another authorized example with fictional project details; do not publish
private agency information.

1. Add the approved image to `assets/`, for example `assets/tresanor-overview.webp`.
2. In the existing `<figure class="tr-shot" data-slot="overview-screenshot">`,
   add an `<img>` with useful alt text and its real width and height.
3. Replace the placeholder caption with a concise explanation of the screen and
   a disclosure that the shown agency and projects are examples.
4. Replace the homepage Tresanor flagship's clearly labeled text placeholder
   with an appropriate crop of the same approved screenshot. Preserve the
   example-data disclosure and equal media height across the three flagships.
5. Check the image and caption at desktop and mobile widths. Refresh the
   content-version query if an affected CSS or JavaScript file changes.

## Adding downloadable resources

The overview guide, getting-started guide, monthly report sample, and program
report sample have not been supplied for this update. The page does not show
unavailable download buttons.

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

The existing demo description says it uses a fictional agency and projects,
opens without visitors entering account information, and permits browsing rather
than edits. Phase 1 preserves that description; changing marketing links does
not independently verify database restrictions, account isolation, or demo data.

## Validation when editing this page

- Confirm the availability label, Project Management link, demo links, and
  quote destination remain consistent with the owner-approved product facts.
- Verify demo links are present and usable with JavaScript disabled.
- Check desktop and mobile layout, keyboard focus, placeholder readability,
  and the embedded form's fallback links.
- Confirm the form iframe still uses the original URL and accessible title.
- Independently exercise the public demo when access permits, without changing
  application data. Report external access or form-delivery checks separately
  from marketing-page validation.
