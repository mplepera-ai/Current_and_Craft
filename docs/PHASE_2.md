# Phase 2 — refine the Current & Craft brand and public website

Date: December 4, 2026.
Scope: the six public marketing pages and their shared presentation and navigation.
The accepted product facts and release statuses remain documented in `PHASE_1.md`.

## Owner-approved direction

- Refine the existing cream, navy, and brass identity.
- Use “Software for work, life, and play.” as the main homepage message, with
  “Thoughtful software. Room to play.” as the supporting tagline.
- Give StormRoute, Tresanor, and CommonSlate equal flagship prominence.
- Organize products by their purpose and discipline. Rainfall hydrology, pool
  design, directional drilling, and the other applications address different
  needs; they are not interchangeable products for a feature-comparison table.
- Use restrained motion, consistent hierarchy, and responsive layouts.
- Preserve the free Google pricing form, support mailbox, Tresanor demo, and
  intentional screenshot placeholders. Introduce no paid services.

The UI/UX Design Studio workflow informed the design system, website structure,
mobile behavior, engineering product presentation, motion, and quality review.
Application dashboards and calculations are outside this marketing-site change.

## Visual system

| Role | Decision |
|---|---|
| Page background | Warm cream, `#f7f5ef` |
| Content surfaces | Soft white, `#fffdf8` |
| Primary text and buttons | Navy, `#26344c` |
| Secondary text | Slate, `#536075` |
| Text accent | Dark brass, `#806a3d` |
| Decorative brass | `#b69a62`; not used as small body text |
| Headings | Georgia serif, regular weight |
| Body and controls | System sans-serif, no remote font dependency |
| Layout | Maximum 1240px container; responsive gutters and consistent spacing |
| Corners | Restrained 8px panels and 5px buttons |
| Motion | 160ms hover/menu-icon feedback; reduced-motion override |
| Focus | Visible 3px outline, with a lighter treatment in the dark footer |

Shared tokens and components live in `assets/styles.css`. Catalog and product-page
rules live in `assets/catalog.css` and `assets/products.css`. Keep layout rules in
these stylesheets instead of reintroducing page-specific inline styling.

The existing `assets/current-and-craft.svg` logo was already vector artwork.
It is retained, with improved header proportions, spacing, and intrinsic image
dimensions. No new logo design or raster upscale is claimed.

## Page and component changes

1. **Homepage:** a concise two-column introduction, a clear portfolio action,
   compact navigation to the three software categories, and three equal flagship
   cards. Each flagship has a consistent media area, release label, description,
   product-information button, and launch/demo link. Desktop actions align even
   when descriptions differ in length.
2. **Engineering:** jump links for rainfall/stormwater, pools, directional
   drilling, water/wastewater, and wind loads. Individual product sections retain
   discipline-specific details and existing application links. The water/sewer
   suite remains a connected group, with its enlargeable concept illustration.
3. **Games & Everyday Apps:** purpose-based sections for family organization,
   learning, coding mysteries, and professional training. Product status and
   preview actions remain explicit.
4. **Project Management:** distinct Tresanor and Stagewick presentations with
   audience and capability summaries. Planned Stagewick functionality remains
   labeled as in development.
5. **Tresanor:** a focused introduction, six concise capability descriptions,
   public demo information, one product-page screenshot placeholder, consolidated
   resources, and a centered quote area. Direct-form and email fallback links
   appear before the iframe. The homepage uses its own clearly labeled text
   placeholder until approved product imagery is supplied.
6. **Shared navigation and footer:** consistent active states, a native mobile
   Menu button, a keyboard skip link, support contact, software links, company
   links, privacy access, and the existing employee entry.

## Interaction and accessibility

`assets/site.js` enhances navigation at viewport widths of 960px and below.
The Menu button exposes its expanded state. Escape closes an open menu and returns
focus to the button. Following a link, clicking outside the header, or changing
between desktop and mobile layouts closes the menu appropriately. Links remain
visible when JavaScript is unavailable.

Primary buttons have a minimum height of 46px; navigation targets use at least
44px. Product statuses include readable text, not color alone. Heading structure,
landmarks, image alternatives, dialog labels, focus styles, and reduced-motion
behavior are retained or improved. Product imagery keeps its aspect ratio.

## Existing behavior and maintenance

All original application destinations, StormRoute's licensed query parameter,
the engineering license acknowledgment, legacy product anchors, the diagram
dialog, CODEBREAK files, employee portal, and quote iframe remain intact.
This change does not alter application calculations, accounts, customer data,
DNS, hosting configuration, or subscription costs.

Marketing analytics now recognize all three flagship cards and report catalog
jump links as `section_navigation_click`. Existing host restrictions, preference
controls, URL sanitization, and the separation of details, inquiries, and launches
remain. See `ANALYTICS-SETUP.md` for event definitions.

CSS and JavaScript references use the first 12 SHA-256 characters as a `?v=` query.
Refresh the corresponding query on every referencing page whenever an asset
changes, so returning browsers receive the matching release.

## Validation

Actual Chromium 158 browser checks covered all six marketing pages at 1440, 1024,
780, 390, and 320 pixel widths. The matrix covered overflow, local images and
assets, site-script errors, navigation and active states, product statuses,
original anchors and application destinations, equal flagship widths, and aligned
flagship and water/sewer-suite actions. Desktop and mobile screenshots were
reviewed across all six pages.

Interaction checks covered keyboard navigation, the mobile menu and Escape,
outside-click and resize behavior, skip-link focus, the engineering dialog and
focus return, analytics preference persistence, reduced motion, and navigation
and demo links without JavaScript. A low-contrast placeholder subtitle found in
review was changed to the secondary-text color; category-page eyebrow sizing was
also made consistent. Separate production-origin fixtures with external telemetry
blocked check flagship impressions and catalog navigation events.

Public deployment verification checks the six live pages, versioned assets,
Tresanor's public demo, and the visible Google Form. Opening the demo and form is
a read-only interface check. No inquiry is submitted; response delivery and
application database permissions are not inferred from those checks.

Follow the GitHub pull request and Pages deployment run for the published commit.
