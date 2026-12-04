# Phase 1 — professional website foundation

Date: December 4, 2026.
Scope: the six public marketing pages at currentandcraft.net, their shared styles,
navigation, product classifications, and supporting documentation.

## Owner-confirmed decisions

- The primary visitor task is to explore the software portfolio.
- Public inquiries and support use `support@currentandcraft.net`.
- Keep the existing Google pricing form and avoid adding service costs.
- Organize the portfolio into Engineering, Project Management, and Games & Everyday Apps.
- Keep concise descriptions of products in development and make availability clear.
- Tresanor is available, with a demo at `https://tresanor.com/?demo`.
- Retain a clear Tresanor screenshot placeholder until the owner supplies images.

| Category | Product | Status |
|---|---|---|
| Engineering | StormRoute | Available |
| Engineering | Reamwright | In development |
| Engineering | Copestone | Available |
| Engineering | SiteConnect | Beta |
| Engineering | LiftWorks | Beta |
| Engineering | Mainline | Beta |
| Engineering | Tiedown | Beta |
| Project Management | Tresanor | Available |
| Project Management | Stagewick | In development |
| Games & Everyday Apps | CommonSlate | Available |
| Games & Everyday Apps | Curious Cove | Prototype |
| Games & Everyday Apps | CODEBREAK | In development |
| Games & Everyday Apps | Incident Lab | Prototype |

## Design profile

The marketing website serves engineers, agency staff, project teams, families,
and game users. Its primary workflow is homepage → software category → product
information or an accurately labeled launch/preview action. Desktop and mobile
visitors must be able to navigate the full public portfolio.

Retain the existing Ink & Brass colors, typefaces, product artwork, and plain
HTML/CSS structure. Phase 1 adds the missing category and consistent presentation;
the larger visual redesign remains a separate phase. Shared navigation remains
available without JavaScript, with visible active state and keyboard focus.

## Implementation

1. **Contact and public copy:** retain the confirmed support mailbox throughout;
   remove internal mailbox-verification and analytics-admin instructions from
   the privacy notice. The mailbox’s operation is owner-confirmed; no test
   message was sent.
2. **Navigation:** provide the same Company, Engineering, Project Management,
   Games & Everyday Apps, and Contact links on all six marketing pages,
   including Privacy. Add a keyboard skip link and meaningful active states.
3. **Portfolio:** place all three categories before the CommonSlate feature on
   the homepage and use “Explore the software portfolio” as the main action.
4. **Project Management:** add `project-management.html` for Tresanor and
   Stagewick. Preserve `engineering.html#stagewick` as a cross-link to the new
   location so existing bookmarks remain useful.
5. **Product status:** use Available, Beta, Prototype, and In development
   consistently. Keep pricing separate. Existing public development builds
   remain accessible as clearly labeled previews; their availability does not
   imply a finished release.
6. **Tresanor:** use direct demo anchors that work without JavaScript, retain
   one screenshot placeholder, and consolidate unavailable PDFs into one
   resources note. Preserve the quote iframe and add a direct-form fallback.
7. **Supporting setup:** add the category to the sitemap and analytics; classify
   product-information and email-inquiry clicks separately from launches.
   Preserve the existing analytics policy, sanitization, and host restrictions.
   Correct the README’s outdated deployment instructions.

## Existing behavior preserved

Application destinations, StormRoute’s licensed query parameter, the engineering
license acknowledgment, the diagram-enlargement dialog, CODEBREAK’s application
files, the employee portal, and the existing Google Form are retained. No
application calculations, account permissions, customer data, DNS records, or
paid services are changed.

## Validation

Source review verified all 13 classifications, six-page navigation, 96 links,
42 local resource references, fragment destinations, original application links,
and the unchanged form iframe. JavaScript syntax and whitespace checks passed.

Actual Chromium 158 testing covered all six marketing pages at 1440, 1024, 780,
390, and 320 pixel viewport widths. The 311 automated assertions passed,
including navigation transitions, active states, keyboard skip links and focus,
status labels, the old Stagewick link, diagram dialog and Escape/focus return,
analytics preference persistence, and Tresanor demo anchors with JavaScript
disabled. No horizontal page overflow, broken local imagery, or site-script
errors were found in that matrix. Desktop and mobile screenshots were inspected.

Separate browser tests used locally supplied production-origin fixtures with
external telemetry blocked to verify the new Project Management page view and
detail, inquiry, and launch event categories. Queries and email contents did not
appear in the event payloads; localhost previews did not send analytics.

The local runtime could not reach the public domains, so external-service checks
used the supported cloud browser. The live company homepage and Tresanor page
loaded; the existing Google quote form rendered all five fields and its Submit
button. The demo URL opened Tresanor's City of Harborview sample agency with a
visible demo/read-only banner and viewer role. These are read-only interface
checks, not independent database-permission or tenant-isolation tests. No inquiry
was submitted; form-response delivery and mailbox delivery were not tested.

The post-deployment browser review found new HTML paired with a cached shared
stylesheet. Shared CSS and analytics URLs now use content-version queries on all
six marketing pages to make each page load the matching assets.

GitHub Pages publication is tracked by the pull request and deployment run for
this change. Verify the deployed homepage and category routes after that run
succeeds; external-service behavior remains a separate check.

## Maintaining the site

Follow `README.md` to preview the repository root and publish through the
existing GitHub Pages workflow. Follow `docs/TRESANOR_SECTION.md` when the real
screenshots or downloadable resources are ready. Keep release labels aligned
with owner-confirmed readiness, rather than inferring readiness from a working
URL.
