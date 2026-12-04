# Phase 4 — hosting and domain reference

Official documentation checked December 4, 2026. This note records hosting constraints and the verified domain setup. StormRoute's branded hostname is active: Render reports the domain verified and its certificate issued, and live HTTPS checks loaded the app, ran its built-in example, and downloaded a standalone permit PDF. No paid upgrade, new service purchase, or hosting migration is introduced.

## Current setup and unknowns

This repository is a static informational marketing portfolio. Its [README](../README.md) records publication from `main` through GitHub Pages at `currentandcraft.net`. Product applications and payment functions are hosted separately.

The owner confirmed the product hosting below. Authenticated account inspection also confirmed Render's free service and Hobby workspace, GoDaddy's registrar role, and Cloudflare's DNS role.

| Product/service | Current setup |
|---|---|
| StormRoute | Free Render service with verified branded launch at `https://stormroute.currentandcraft.net/?licensed=1`; original `hydraulic-modeling.onrender.com` address remains enabled; currently free application access |
| Tresanor | Free Firebase and free Supabase services |
| CommonSlate | Free Firebase hosting; its own product/pricing site and privacy limits |
| GoDaddy | Paid domain registrations only; no paid hosting plan |
| Cloudflare | Active DNS provider for `currentandcraft.net`; StormRoute CNAME saved as DNS only with TTL Auto |

GoDaddy lists the active nameservers as `clayton.ns.cloudflare.com` and `fatima.ns.cloudflare.com`. The DNS change therefore belongs in Cloudflare, not GoDaddy's DNS editor. Render showed **0 of 2 included custom domains used** on the existing Hobby workspace before this change; one hostname was then added within that allowance. No plan upgrade was needed.

Render now reports `stormroute.currentandcraft.net` as **Verified**, with certificate status **Certificate Issued**. The initial certificate error cleared automatically after the first verification request; no additional verification request or configuration change was needed. The original Render address remains enabled. GA4 account inspection is complete for the company web stream: its measurement ID, nine existing custom dimensions, saved Enhanced Measurement changes, email redaction, and existing retention settings were checked. Search Console sign-in and inspection are complete. Google accepted one owner-approved sitemap resubmission and one indexing request each for the Engineering and StormRoute marketing pages; these requests do not establish indexing. See [analytics account notes](../ANALYTICS-SETUP.md#account-checks-during-phase-4).

## Verified hosting constraints

| Topic | Official documentation and practical consequence |
|---|---|
| Render Free web-service idle behavior | After 15 minutes without inbound traffic, a Free web service spins down. Its next request starts it again, typically taking about one minute. A custom domain changes the address, not the compute tier or wake-up behavior. [Render Free](https://render.com/docs/free) |
| Free-service persistence and limits | Local filesystem changes are lost on restart, redeploy, or spin-down. Free services share 750 instance hours per workspace each calendar month. Bandwidth and build usage also have limits; extra usage can be billed when a payment method is present, while no-payment-method accounts face suspension or paused builds as documented. These limits require checking the workspace, not assuming unlimited free operation. [Render Free](https://render.com/docs/free) |
| Custom domains and HTTPS | Free web services support custom domains. Render manages certificate issuance/renewal and redirects HTTP to HTTPS. The current domain table lists **2 included custom domains on Hobby**, then **$0.25 per additional domain per month**. The account's unused allowance was checked before adding StormRoute; this hostname fits within the existing allowance. Recheck remaining allowance before any future addition; no extra fee is authorized. [Custom Domains](https://render.com/docs/custom-domains), [TLS](https://render.com/docs/tls) |
| Static-site option | Render also supports free static-site hosting. This does not turn a dynamic application into a static site or remove the dynamic service's limits. It is an available future option, not a migration instruction. [Static Sites](https://render.com/docs/static-sites) |
| Existing GitHub Pages publication | GitHub Pages uses an Actions deployment run even when publishing directly from a branch. The managed publication run is distinct from an additional custom or scheduled workflow. Keep the existing publication mechanism working. [Publishing source](https://docs.github.com/en/pages/getting-started-with-github-pages/configuring-a-publishing-source-for-your-github-pages-site) |
| GitHub Actions cost caveat | Standard GitHub-hosted runners in public repositories are free. Private/internal repository compute and larger runners have different billing rules; larger runners can be billed even for public repositories. Verify repository/account settings before making a broader zero-cost guarantee. No new workflow is needed for this static-site change. [Actions billing](https://docs.github.com/en/billing/concepts/product-billing/github-actions) |

Render positions Free web services for testing, hobby projects, and previews rather than production applications. Keep any current free-tier availability expectations honest; this is not a recommendation to purchase a plan now. [Render Free](https://render.com/docs/free)

GitHub also publishes Pages restrictions concerning commercial transactions and commercial SaaS hosting. The current repository is an informational portfolio with applications and payments hosted separately; this note does not conclude that the existing site violates those rules. Review hosting suitability before introducing checkout, sensitive transactions, or a paid application into Pages. No migration is proposed on the basis of a hypothetical future change. [GitHub Pages limits](https://docs.github.com/en/pages/getting-started-with-github-pages/github-pages-limits)

## StormRoute subdomain configuration and status

`stormroute.currentandcraft.net` uses the existing registered domain. It has been added to the existing Render service, and the following DNS record was saved and observed in Cloudflare. Render's verification and live HTTPS/application checks passed for the branded launch address.

| Setting | Observed configuration |
|---|---|
| Render service | The existing StormRoute service at `hydraulic-modeling.onrender.com` |
| Render custom domain | `stormroute.currentandcraft.net` |
| DNS provider | Cloudflare |
| DNS type | `CNAME` |
| DNS record name / host | `stormroute` |
| DNS target / value | `hydraulic-modeling.onrender.com` |
| Proxy status | DNS only |
| TTL | Auto |
| Render domain status | Verified |
| Render certificate status | Certificate Issued |

Render instructs non-root hostnames to use a CNAME targeting the service's Render hostname. DNS values contain the hostname, not `https://`, a path, or `?licensed=1`. [Render DNS configuration](https://render.com/docs/configure-other-dns)

Completed account steps:

1. Confirmed the existing Render Hobby workspace had an unused included-domain slot.
2. Added `stormroute.currentandcraft.net` to the existing StormRoute service; the original Render subdomain remains enabled.
3. Confirmed Cloudflare operates the active DNS zone and saved the CNAME shown above, with DNS only and TTL Auto.
4. Requested verification in Render. Domain verification succeeded; an initial **Certificate Error** changed automatically to **Certificate Issued** without a retry.
5. Opened `https://stormroute.currentandcraft.net/?licensed=1` over HTTPS. The normal free-service wake screen appeared, followed by the Project app. Loaded the built-in Example project and ran all six scenarios; the app displayed **Ran 6 scenarios.**
6. Selected only the permit report and downloaded `example-commercial-site.pdf`. The browser produced a completed download path and the app displayed its ready message. The combined ZIP export remains a separate repair task; this check exercised the standalone permit PDF.

Website publication:

The verified launch destination for the four marketing-site links is `https://stormroute.currentandcraft.net/?licensed=1`. Their publication, successful Pages deployment, and live-link checks are recorded in [PR #31](https://github.com/mplepera-ai/Current_and_Craft/pull/31), following the technical-polish release in [PR #30](https://github.com/mplepera-ai/Current_and_Craft/pull/30). Keep the original Render address available as a fallback. This focused application check establishes the observed startup, example-run, and standalone-PDF behavior; it is not a full application regression test or independent engineering validation.

Preserve the portfolio's apex/`www` setup, email records, and unrelated application records when completing this work. Preserve required query parameters in launch links until the application owner changes that contract. DNS itself cannot set query parameters or grant a license. [Render DNS configuration](https://render.com/docs/configure-other-dns), [Render custom-domain verification](https://render.com/docs/custom-domains).

## Existing apex and www observations

Cloudflare shows the existing `www` CNAME targeting `mplepera-ai.github.io`, with DNS only and TTL Auto, and four GitHub Pages A records at the apex, also DNS only. These records were inspected without changing them. GitHub Pages' **Enforce HTTPS** setting is enabled and remained enabled after reloading the settings page. Opening `http://currentandcraft.net/` was observed resolving to `https://currentandcraft.net/`.

An earlier direct-browser check of `https://www.currentandcraft.net/` returned `ERR_HTTP2_PROTOCOL_ERROR`. A subsequent Search Console live test on December 4, 2026 reported **URL is available to Google**, a successful fetch, crawling and indexing allowed, and `https://currentandcraft.net/` as the user-declared canonical. Google's live test follows redirects and does not display the final URL tested. This confirms Google's successful fetch through the requested URL, but does not establish the exact redirect chain or prove the earlier direct-browser error is resolved. The DNS observations do not establish that error's cause. [Google URL Inspection tool](https://support.google.com/webmasters/answer/9012289?hl=en).

## Future subscriptions and portability

A branded hostname can remain stable while its DNS target changes to a different host. That is a portability benefit of this arrangement, inferred from the documented CNAME configuration. Moving the application still requires deployment, data transfer where applicable, TLS, and configuration checks; changing DNS does not move application data or subscriptions. [Render DNS configuration](https://render.com/docs/configure-other-dns)

For a future paid version, design access in the application: identify the user, look up trusted entitlement state, and authorize protected routes and exports on the server. A hostname, hidden button, or editable query parameter such as `licensed=1` must not become the proof of payment. This is a future architecture requirement, not a finding about the current implementation. OWASP calls for server-side authorization and permission checks on every request. [OWASP Authorization](https://cheatsheetseries.owasp.org/cheatsheets/Authorization_Cheat_Sheet.html)

A future billing integration should update access from verified provider events and handle subscription changes, cancellations, payment failures, and duplicate deliveries. Stripe's official documentation illustrates those requirements; citing it does not select Stripe or authorize an integration now. Keep billing state durable and independent of an ephemeral application filesystem. [Subscription webhooks](https://docs.stripe.com/billing/subscriptions/webhooks), [Webhook verification and delivery handling](https://docs.stripe.com/events/manage-webhook-endpoints)

Reassess application-host reliability, storage, provider terms, and actual usage when a paid offering is being prepared. No subscription price, launch date, paid infrastructure purchase, or recurring workflow is established by this phase.
