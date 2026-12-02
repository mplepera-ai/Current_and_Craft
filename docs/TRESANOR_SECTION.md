# Tresanor section (tresanor.html)

Added 2026-11-28. The page is safe to publish before everything is ready: every piece that isn't ready yet shows "coming soon".

## Filling in the pieces

All live settings sit in one block near the bottom of `tresanor.html` (`window.TRESANOR`).

| Setting | What to put there | Status |
|---|---|---|
| `demoUrl` | The address that opens the read-only demo already signed in: `https://tresanor.com/?demo` | Set (Dec 1). Works once Tresanor's one-click demo is live and file 04 has run (see below) |
| Pricing quote form | A Google Form embedded in the Pricing section (an `<iframe>` in `tresanor.html`), with an email fallback to support@currentandcraft.net | Live (Dec 1). Responses go to the Google Sheet "Tresanor pricing quote requests" and email the form owner. |
| `pdfs.overview` | `assets/tresanor/<file>.pdf`, Tresanor at a glance (overview + quick wins) | Waits on the PDFs |
| `pdfs.gettingStarted` | Step by step: entering SOPs and calendars | Waits on the PDFs |
| `pdfs.reportMonthly`, `pdfs.reportProgram` | One or two example reports from the demo agency | Waits on the PDFs |

Only `https://` addresses and PDFs inside `assets/tresanor/` are accepted; anything else is ignored and keeps "coming soon".
The overview picture slot (`data-slot="overview-screenshot"`) takes `assets/tresanor-overview.webp` once a picture with invented project names exists.
The shared contact block on every page and the privacy notice use support@currentandcraft.net.

## Pointing tresanor.com (owner does this at the registrar)

Recommended layout:
- `tresanor.com` and `www.tresanor.com` forward to `https://currentandcraft.net/tresanor.html` (the product page).
- `app.tresanor.com` opens the Tresanor app itself (Firebase Hosting project `capitalpulse-78a4c`).

Steps:
1. Firebase console, project `capitalpulse-78a4c`, Hosting, **Add custom domain**: enter `app.tresanor.com`. Firebase shows the DNS records to add (a TXT record to prove ownership, then A or CNAME records).
2. GoDaddy, My Products, `tresanor.com`, **DNS**: add exactly the records Firebase showed. Remove any conflicting record for `app` if GoDaddy added a placeholder.
3. Wait until Firebase shows the domain as Connected. The security certificate can take a few hours.
4. Supabase, Authentication, **URL Configuration**: add `https://app.tresanor.com` (and `https://app.tresanor.com/**`) to the Redirect URLs so sign-in links and account confirmations return to the new address. Keep the existing address too.
5. GoDaddy, `tresanor.com`, **Forwarding**: forward `tresanor.com` to `https://currentandcraft.net/tresanor.html`, type Permanent (301), "forward only" (no masking). Do the same for `www` if offered.
6. `tresanor.com` now opens the app directly (Nov 30), so `demoUrl` is `https://tresanor.com/?demo`.

If you'd rather have `tresanor.com` open the app directly, do steps 1 to 4 with `tresanor.com` instead and skip step 5.

## Public demo (built)

Anyone can look around Tresanor without seeing or changing real data, with one click.

1. **Separate demo agency.** "City of Harborview (sample agency)" holds its own invented example projects. Your agency and Fire Flow Project 1 are never touched or visible. Files: Tresanor repo, `supabase/sample_agency/`.
2. **One shared demo sign-in, read-only, enforced in the database.** `demo@tresanor.com` is a viewer of the sample agency only, and the database refuses every change from it. Its password and email stay as they are whatever a visitor tries, and two-step sign-in is blocked.
3. **One click.** The "Try the demo" buttons on this page open `https://tresanor.com/?demo`, which signs in to the demo by itself and shows a "Demo" strip on every screen. The Tresanor sign-in page has the same button. If someone signs the shared demo out everywhere, it opens again by itself for everyone else.
4. **Reset.** Nothing can be changed, so there is nothing to clean up; re-run the sample agency files monthly to keep dates fresh.

Note: the Tresanor sign-in page currently lets anyone create an account and their own empty agency. That stays separate from the demo and from real agencies, but you may want to switch it to invite-only before the pitch.
