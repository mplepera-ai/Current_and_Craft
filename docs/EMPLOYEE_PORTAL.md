# Current & Craft employee portal

The **Employee Login** footer link opens the hosted Hub directly at `https://jarvis-hub-4ae58.web.app/`.
Firebase handles Google sign-in on that host. An authorized session opens the dashboard. The Hub and its
server gateway at `https://api.currentandcraft.net` enforce the owner and business checks.
The Hub is released from `mplepera-ai/Jarvis_Hub` with `scripts/release-standalone.ps1`.

The static `/employee/` page remains available for existing bookmarks and links to the same Firebase Hub.
It uses `employee/index.html` and `employee/portal.css`, with indexing and referrer sharing disabled.

The earlier same-origin copy of the Hub under `/employee/hub/` and its sign-in script were retired: the hosted Hub is
the single frontend, so Hub releases never require copying files into this website. Access to private records is
enforced only by the Jarvis server (Firebase ID token, fixed owner, exact Hub origin, business scope), never by this
page.
