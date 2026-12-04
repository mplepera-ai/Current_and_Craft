# Design Studio follow-up — marketing-site usability repairs

Date: December 4, 2026. Baseline: successfully deployed Phase 5 GitHub Pages release,
`f05aa026251ccf9adb3ea0b3ca7e47dd1ee14e22` (run `47446492294`).

## Scope and why

Scoped implementation after the owner's requested Design Studio reassessment. Focused on
inquiry completion without a backend, Tresanor pricing access on mobile, navigation of long
pages, engineering license/access clarity, external-link affordances and touch targets.
Preserve the Ink & Brass design, actual application launch destinations and status labels,
GA4 opt-out/parameter sanitization, pricing quote form, zero-cost static hosting and
existing product-license terms. This is not a full visual redesign or app-specific repair.

## Improvements delivered

1. **Email inquiry resilience.** Added `contact.html` and `assets/contact.js`: a semantic,
   labeled, locally generated email draft with product/topic selection, optional name/reply
   email, required question, live preview, Open email app and Copy complete message actions.
   Product inquiry links preselect a known product through a URL parameter; arbitrary input
   is not interpreted as HTML. No form data is saved, sent to a server, or included in the
   site's custom analytics parameters. The page explicitly says no message has been sent;
   copy/select and direct-address fallbacks work when mailto integration is unavailable.
   The privacy notice describes the distinction. **This is not a server-backed contact form**
   and cannot guarantee delivery or provide a confirmation receipt. Formal Tresanor quote
   requests still use the existing Google Form.
2. **Quote request on phones.** Tresanor now promotes the original Google Form's direct link
   as the primary call to action. The existing third-party iframe remains available on wider
   screens; at <=640 CSS px, it is hidden to avoid a long embedded widget and nested mobile
   scrolling. Direct email drafting and privacy notice links remain available. No new
   Google Form submissions were made.
3. **Access transparency.** Engineering and StormRoute distinguish current free access from
   professional-use authorization and restate the existing Aule Engineering Consultants,
   LLC licensing fact. Wording directs other firms to inquire before professional reliance
   and asks engineers to review project-specific assumptions/results; it does not grant a
   new license or change application access controls.
4. **External links.** Text links opening new tabs now show a restrained outward arrow and
   include a screen-reader explanation; image-only links with an aria-label announce their
   new-tab behavior in the accessible name. Existing `target`, `rel=noopener`, href, product
   attribution and launch query parameters are preserved.
5. **Wayfinding and touch.** Engineering and games pages now offer return links for the
   discipline/category navigation. Tresanor has optional section shortcuts and a return
   path near pricing. Standalone example-image text links gained a usable hit height.
   Paragraph-inline references (license/notice links) remain inline, consistent with WCAG's
   target-spacing exceptions; a screen-reader/touch-device audit is still recommended.
6. **Discovery and continuity.** Added the canonical Contact page to the site sitemap,
   metadata and approved GA4 page-section allowlist. Retained the prior homepage #contact
   anchor for old bookmarks; updated site header/footer navigation to the new contact route.
   Updated the existing offline integrity checker to include the new page and verify new-tab
   announcements. No GA4 account change, paid service, third-party script, or new storage.

## Verification and acceptance matrix

Test environment: local copy of the released GitHub Pages artifact plus the changes above;
actual headless Chromium with existing CSS/JS inlined and resource fetching blocked because
this environment disallows even local/file browser navigation. Test fixture used inert
images for viewport sweeps, actual marketing assets for visual captures, no customer data,
no quote submission, and no outbound analytics calls.

| Check | Expected | Result |
|---|---|---|
| 9 routes x 6 viewports (320, 360, 390, 768, 1024, 1440 px) | No page overflow or uncaught JS errors | Pass, 54 combinations |
| 9 mobile menu states | Hidden, opens, Escape closes, focus returns | Pass |
| Engineering illustration dialog | Opens, Escape closes, restores focus | Pass |
| Contact composer at 390/1440 | Fields and preview work; copy feedback; invalid input blocked | Pass |
| No-JavaScript contact flow | Explanatory fallback, email link visible, inert draft hidden | Pass |
| Tresanor quote at 390/1440 | Direct form CTA visible; mobile embed hidden; desktop embed retained | Pass |
| Link semantics | All target=_blank links announce new tab, rel=noopener retained | Pass in DOM |
| Internal links, metadata, sitemaps, hashes | Local source checker returns 0 errors | Pass |
| Computed text-color samples at 390/1440 (all nine pages) | No contrast failures in sample | Pass, 18 sample runs |

Run from repository root: `python scripts/check_marketing_site.py` and review the changed
pages manually in a real browser before future releases. The isolated Chromium tests are
stronger than a static screenshot review but **do not replace live network navigation,
actual external-service responses or assistive-technology testing**. The marketing site
still does not have a general-purpose inquiry submission service or delivery status.

## Known limitations / deferred work

- Public `www.currentandcraft.net` HTTPS behavior remains unresolved without a new direct
  browser/network check; do not change Cloudflare DNS based on prior transient errors.
- Formal production LCP, CLS, INP and actual external-app availability remain unmeasured.
  The optional Incident Lab and water/sewer artwork files can be optimized after visual
  comparison and supported binary publication; this release does not alter those assets.
- A full WCAG 2.2 AA evaluation needs manual keyboard, screen-reader, forced-colors and
  real phone testing, including Google Form's own accessibility.
- The free-versus-license clarification should receive normal owner/legal review if
  the licensing agreement changes. No claim of professional-use permission is made.
- The Contact page adds an eighth canonical sitemap entry; search engines may take time
  to process/index it. Do not confuse discovery, crawl requests and actual indexing.
- The existing GA4 setting for opt-out-by-default analytics is unchanged. Consent/legal
  compliance in prior-consent jurisdictions remains a separate decision.
- StormRoute's combined ZIP export remains a separate application repair.

## Publishing

Merge a focused PR only after the source checker and browser QA succeed. Verify the matching
GitHub Pages deployment, then check canonical routes and inquiry paths on the public site
when a production browser becomes available. Retain the original Render fallback URL and
existing live application links throughout.