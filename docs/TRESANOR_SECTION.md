# Tresanor section (tresanor.html)

Added 2026-11-28. The page is safe to publish before everything is ready: every piece that isn't ready yet shows "coming soon".

## Filling in the pieces

All live settings sit in one block near the bottom of `tresanor.html` (`window.TRESANOR`).

| Setting | What to put there | Status |
|---|---|---|
| `demoUrl` | The address that opens the read-only demo, e.g. `https://app.tresanor.com/?demo=1` | Waits on the demo agency and one-click demo sign-in (see below) |
| `quoteEmail` | The Current & Craft mailbox for pricing requests | Set to Samantha@currentandcraft.net (Matt's choice, Nov 28); free forwarding to Gmail being set up, so check it delivers before publishing |
| `pdfs.overview` | `assets/tresanor/<file>.pdf`, Tresanor at a glance (overview + quick wins) | Waits on the PDFs |
| `pdfs.gettingStarted` | Step by step: entering SOPs and calendars | Waits on the PDFs |
| `pdfs.reportMonthly`, `pdfs.reportProgram` | One or two example reports from the demo agency | Waits on the PDFs |

Only `https://` addresses and PDFs inside `assets/tresanor/` are accepted; anything else is ignored and keeps "coming soon".
The overview picture slot (`data-slot="overview-screenshot"`) takes `assets/tresanor-overview.webp` once a picture with invented project names exists.
When the company mailbox works, also update the shared contact block on every page (it still says the mailbox is not active).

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
6. Once `app.tresanor.com` works, set `demoUrl` above to `https://app.tresanor.com/?demo=1`.

If you'd rather have `tresanor.com` open the app directly, do steps 1 to 4 with `tresanor.com` instead and skip step 5.

## Public demo plan (not built yet; needs the owner's yes)

Goal: anyone can look around Tresanor without seeing or changing real data.

1. **Separate demo agency.** A new invented agency (working name "City of Harborview, sample agency") holds its own copy of the 40 example projects, with neutral invented names. It is a different agency from the owner's, so the owner's projects, including Fire Flow Project 1, are never touched or visible. The database's agency-separation rules (covered by the existing tests) keep each agency's data apart.
2. **Demo data files.** Generated SQL files (about 200 KB each, run in the Supabase SQL Editor) that create the demo agency and fill it. They find the demo agency by its own web name only and stop if it isn't there. A matching remove file deletes the whole demo agency. Re-running them refreshes the dates, since the examples are dated relative to the day they're run.
3. **One shared demo sign-in, read-only.** The owner creates one user in Supabase (Authentication, Add user, auto-confirm). It is given the `viewer` role in the demo agency only. Viewers already can't change project data; a small database change makes that account fully read-only (no editing its own name, no uploads, no creating a new agency), with tests to prove it.
4. **Password can't be changed by visitors.** Turn on "Secure password change" in Supabase Authentication settings (and keep "Secure email change" on), so changing the shared password needs a code sent to the demo mailbox.
5. **One-click entry.** The app gets an "Open the demo" button when opened with `?demo=1`, which signs in to the demo account, plus a "Sample agency, read-only" banner while in it.
6. **Reset.** Nothing can be changed, so there is nothing to clean up; re-run the demo files monthly to keep dates fresh.

Note: the Tresanor sign-in page currently lets anyone create an account and their own empty agency. That stays separate from the demo and from real agencies, but you may want to switch it to invite-only before the pitch.
