# Current & Craft employee portal

`/employee/` is a static entry page. Its only action is **Open Jarvis Hub and sign in**, which opens the hosted Hub at
`https://jarvis-hub-4ae58.web.app/` (Firebase Hosting, released from `mplepera-ai/Jarvis_Hub` with
`scripts/release-standalone.ps1`). Sign-in, the owner check and all business data live in the Hub and its server
gateway at `https://api.currentandcraft.net`; this website holds no Hub code, credentials or analytics on that route.

- `employee/index.html`: the entry page (no scripts; `noindex`, no referrer).
- `employee/portal.css`: its styling.
- An **Employee Login** footer link on the public pages.

The earlier same-origin copy of the Hub under `/employee/hub/` and its sign-in script were retired: the hosted Hub is
the single frontend, so Hub releases never require copying files into this website. Access to private records is
enforced only by the Jarvis server (Firebase ID token, fixed owner, exact Hub origin, business scope), never by this
page.
