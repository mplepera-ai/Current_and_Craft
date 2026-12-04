# Phase 4 — hosting and domain reference

Verified against official documentation on December 4, 2026. This note records constraints and a possible domain configuration; account-specific settings still require inspection. It recommends no paid upgrade, new service purchase, or hosting migration.

## Current setup and unknowns

This repository is a static informational marketing portfolio. Its [README](../README.md) records publication from `main` through GitHub Pages at `currentandcraft.net`. Product applications and payment functions are hosted separately.

The owner confirmed the following setup for Phase 4:

| Product/service | Current setup |
|---|---|
| StormRoute | Free Render service at `hydraulic-modeling.onrender.com`; currently free application access |
| Tresanor | Free Firebase and free Supabase services |
| CommonSlate | Free Firebase hosting; its own product/pricing site and privacy limits |
| GoDaddy | Paid domain registrations only; no paid hosting plan |

The available browser presented sign-in screens for Render, GoDaddy, GA4, and Search Console. The requested StormRoute hostname is therefore prepared, not activated. Render's workspace plan, unused custom-domain allowance, billing/usage settings, active DNS nameservers, and existing `stormroute` record remain unverified account details. GA4 use is owner-confirmed; account-side measurement settings and Search Console state still require inspection after sign-in.

## Verified hosting constraints

| Topic | Official documentation and practical consequence |
|---|---|
| Render Free web-service idle behavior | After 15 minutes without inbound traffic, a Free web service spins down. Its next request starts it again, typically taking about one minute. A custom domain changes the address, not the compute tier or wake-up behavior. [Render Free](https://render.com/docs/free) |
| Free-service persistence and limits | Local filesystem changes are lost on restart, redeploy, or spin-down. Free services share 750 instance hours per workspace each calendar month. Bandwidth and build usage also have limits; extra usage can be billed when a payment method is present, while no-payment-method accounts face suspension or paused builds as documented. These limits require checking the workspace, not assuming unlimited free operation. [Render Free](https://render.com/docs/free) |
| Custom domains and HTTPS | Free web services support custom domains. Render manages certificate issuance/renewal and redirects HTTP to HTTPS. The current domain table lists **2 included custom domains on Hobby**, then **$0.25 per additional domain per month**. Check the actual workspace's remaining allowance before adding a hostname; no extra fee is authorized. [Custom Domains](https://render.com/docs/custom-domains), [TLS](https://render.com/docs/tls) |
| Static-site option | Render also supports free static-site hosting. This does not turn a dynamic application into a static site or remove the dynamic service's limits. It is an available future option, not a migration instruction. [Static Sites](https://render.com/docs/static-sites) |
| Existing GitHub Pages publication | GitHub Pages uses an Actions deployment run even when publishing directly from a branch. The managed publication run is distinct from an additional custom or scheduled workflow. Keep the existing publication mechanism working. [Publishing source](https://docs.github.com/en/pages/getting-started-with-github-pages/configuring-a-publishing-source-for-your-github-pages-site) |
| GitHub Actions cost caveat | Standard GitHub-hosted runners in public repositories are free. Private/internal repository compute and larger runners have different billing rules; larger runners can be billed even for public repositories. Verify repository/account settings before making a broader zero-cost guarantee. No new workflow is needed for this static-site change. [Actions billing](https://docs.github.com/en/billing/concepts/product-billing/github-actions) |

Render positions Free web services for testing, hobby projects, and previews rather than production applications. Keep any current free-tier availability expectations honest; this is not a recommendation to purchase a plan now. [Render Free](https://render.com/docs/free)

GitHub also publishes Pages restrictions concerning commercial transactions and commercial SaaS hosting. The current repository is an informational portfolio with applications and payments hosted separately; this note does not conclude that the existing site violates those rules. Review hosting suitability before introducing checkout, sensitive transactions, or a paid application into Pages. No migration is proposed on the basis of a hypothetical future change. [GitHub Pages limits](https://docs.github.com/en/pages/getting-started-with-github-pages/github-pages-limits)

## Proposed StormRoute subdomain

`stormroute.currentandcraft.net` would use the existing registered domain. A new domain registration is unnecessary. This is a proposed configuration until the account checks and verification are complete.

| Setting | Proposed value |
|---|---|
| Render service | The existing StormRoute service at `hydraulic-modeling.onrender.com` |
| Render custom domain | `stormroute.currentandcraft.net` |
| DNS type | `CNAME` |
| DNS record name / host | `stormroute` |
| DNS target / value | `hydraulic-modeling.onrender.com` |
| TTL | Existing provider default is suitable; GoDaddy documents a default of one hour |

Render instructs non-root hostnames to use a CNAME targeting the service's Render hostname. DNS values contain the hostname, not `https://`, a path, or `?licensed=1`. [Render DNS configuration](https://render.com/docs/configure-other-dns)

Before applying the record:

1. Confirm a no-extra-charge Render domain slot and inspect the existing record for this hostname.
2. Add the custom hostname to the existing service in Render.
3. Edit DNS at the provider operating the active nameservers. GoDaddy's DNS interface applies when GoDaddy manages those nameservers; registration with GoDaddy alone does not prove that it hosts the DNS zone.
4. In GoDaddy's domain DNS screen, add the CNAME with the host and value above. Change only the intended subdomain; preserve the portfolio's apex/`www` setup and email records. Resolve a conflicting record at that same hostname deliberately. Render notes that conflicting IPv6 records can disrupt its domain routing.
5. Verify the hostname in Render, then test its HTTPS certificate and real application behavior. DNS propagation can take time; GoDaddy says changes commonly appear within an hour but may take up to 48 hours globally.

Sources: [GoDaddy CNAME instructions](https://www.godaddy.com/help/add-a-cname-record-19236), [GoDaddy DNS management](https://www.godaddy.com/help/manage-dns-records-680), [Render custom-domain verification](https://render.com/docs/custom-domains).

After successful verification, check the app's host/origin configuration, routes, downloads, existing access behavior, and any callback URLs before changing public launch links. Preserve required application query parameters in those links until the application owner changes that contract. DNS itself cannot set query parameters or grant a license. Keep the existing working address available during validation.

## Future subscriptions and portability

A branded hostname can remain stable while its DNS target changes to a different host. That is a portability benefit of the proposed arrangement, inferred from the documented CNAME configuration. Moving the application still requires deployment, data transfer where applicable, TLS, and configuration checks; changing DNS does not move application data or subscriptions. [Render DNS configuration](https://render.com/docs/configure-other-dns)

For a future paid version, design access in the application: identify the user, look up trusted entitlement state, and authorize protected routes and exports on the server. A hostname, hidden button, or editable query parameter such as `licensed=1` must not become the proof of payment. This is a future architecture requirement, not a finding about the current implementation. OWASP calls for server-side authorization and permission checks on every request. [OWASP Authorization](https://cheatsheetseries.owasp.org/cheatsheets/Authorization_Cheat_Sheet.html)

A future billing integration should update access from verified provider events and handle subscription changes, cancellations, payment failures, and duplicate deliveries. Stripe's official documentation illustrates those requirements; citing it does not select Stripe or authorize an integration now. Keep billing state durable and independent of an ephemeral application filesystem. [Subscription webhooks](https://docs.stripe.com/billing/subscriptions/webhooks), [Webhook verification and delivery handling](https://docs.stripe.com/events/manage-webhook-endpoints)

Reassess application-host reliability, storage, provider terms, and actual usage when a paid offering is being prepared. No subscription price, launch date, paid infrastructure purchase, or recurring workflow is established by this phase.
