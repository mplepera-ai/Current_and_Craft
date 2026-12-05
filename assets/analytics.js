/* Current & Craft public marketing-site analytics.
 * Non-advertising GA4: sanitized page views, product discovery/launch clicks,
 * navigation, and coarse scroll milestones. No form contents or app data.
 * Visitors can allow or decline measurement at /privacy.html#analytics-controls.
 */
(() => {
  "use strict";

  const ID = "G-64ZL6JMETJ";
  const CONSENT_KEY = "cc-analytics-consent-v3";
  const LEGACY_KEYS = ["cc-analytics-optout-v2", "cc-marketing-consent-v1"];
  const REGION_ENDPOINT = "https://analytics-region.currentandcraft.net/eligibility";
  const DISABLE_FLAG = "ga-disable-" + ID;
  const HOSTS = ["currentandcraft.net", "www.currentandcraft.net"];
  const live = location.protocol === "https:" && HOSTS.includes(location.hostname);
  const titles = {
    home: "Current & Craft | Independent Software Studio",
    games: "Current & Craft | Games & Everyday Apps",
    "project-management": "Current & Craft | Project Management",
    engineering: "Current & Craft | Engineering Software",
    stormroute: "Current & Craft | StormRoute",
    tresanor: "Current & Craft | Tresanor",
    privacy: "Current & Craft | Website Privacy Notice",
    contact: "Current & Craft | Contact & Support",
    copestone: "Current & Craft | Copestone",
    reamwright: "Current & Craft | Reamwright",
    stagewick: "Current & Craft | Stagewick"
  };
  const productCategories = {
    CommonSlate: "Entertainment",
    "Curious Cove": "Entertainment",
    CODEBREAK: "Entertainment",
    "Incident Lab": "Entertainment",
    StormRoute: "Engineering",
    Reamwright: "Engineering",
    Copestone: "Engineering",
    Tiedown: "Engineering",
    SiteConnect: "Engineering",
    LiftWorks: "Engineering",
    Mainline: "Engineering",
    Tresanor: "Project Management",
    Stagewick: "Project Management"
  };
  const sectionHeadings = {
    home: ["portfolio-title", "flagships-title", "about-title"],
    engineering: ["stormwater-title", "pool-design-title", "directional-drilling-title",
      "water-sewer-title", "wind-loads-title"],
    games: ["everyday-family-title", "learning-adventure-title", "coding-mystery-title",
      "professional-training-title"],
    "project-management": ["tresanor-title", "stagewick-title"],
    stormroute: ["workflow-title", "examples-title", "access-title"],
    tresanor: ["tr-overview-title", "tr-features-title", "tr-demo-title", "tr-docs-title", "tr-quote-title"],
    contact: ["inquiry-title"],
    copestone: ["copestone-scope-title", "copestone-availability-title"],
    reamwright: ["reamwright-scope-title", "reamwright-availability-title"],
    stagewick: ["stagewick-scope-title", "stagewick-availability-title"]
  };
  const campaignSources = new Set(["google", "bing", "linkedin", "facebook", "instagram",
    "reddit", "github", "youtube", "newsletter", "partner", "qr"]);
  const campaignMedia = new Set(["organic", "cpc", "social", "paid_social", "email", "referral", "qr"]);
  const campaignNames = new Set(["current-and-craft", "stormroute", "tresanor", "commonslate",
    "copestone", "reamwright", "stagewick", "codebreak", "curious-cove", "incident-lab"]);

  let allowed = false;
  let loaded = false;
  let pageName = "";
  let reportedPage = "";
  let choice = null;
  let regionDefault = null;
  window[DISABLE_FLAG] = true;
  window.ccAnalyticsAllowed = false;

  function legacyCookieDenied() {
    try {
      return document.cookie.split(";").some(pair => pair.trim() === "cc_analytics_preference=no");
    } catch (_) {
      return false;
    }
  }

  function savedChoice() {
    if (legacyCookieDenied()) return "denied";
    try {
      if (LEGACY_KEYS.some(key => localStorage.getItem(key) === "no")) return "denied";
      const saved = localStorage.getItem(CONSENT_KEY);
      if (saved === "granted" || saved === "denied") return saved;
    } catch (_) { /* No choice is available if browser storage is blocked. */ }
    return null;
  }

  const browserOptOut = () => navigator.globalPrivacyControl === true;

  async function resolveRegionDefault() {
    if (!live || choice !== null || browserOptOut()) return;
    try {
      const response = await fetch(REGION_ENDPOINT, {
        credentials: "omit",
        referrerPolicy: "no-referrer",
        cache: "no-store",
        signal: AbortSignal.timeout(1800)
      });
      regionDefault = response.ok && await response.text() === "default-on";
    } catch (_) {
      regionDefault = false;
    }
    applyPreference();
  }

  function pageUrl() {
    return location.origin + location.pathname;
  }

  function safeReferrer() {
    try {
      if (!document.referrer) return "";
      const url = new URL(document.referrer);
      return url.protocol === "https:" || url.protocol === "http:" ? url.origin + "/" : "";
    } catch (_) {
      return "";
    }
  }

  function campaignParameters() {
    const query = new URLSearchParams(location.search);
    const source = query.get("utm_source")?.toLowerCase();
    const medium = query.get("utm_medium")?.toLowerCase();
    const campaign = query.get("utm_campaign")?.toLowerCase();
    if (!campaignSources.has(source) || !campaignMedia.has(medium)) return {};
    const parameters = { campaign_source: source, campaign_medium: medium };
    if (campaignNames.has(campaign)) parameters.campaign_name = campaign;
    return parameters;
  }

  function gtag() {
    window.dataLayer.push(arguments);
  }

  function canTrack() {
    return allowed && loaded;
  }

  function sendEvent(name, parameters) {
    if (!canTrack()) return;
    gtag("event", name, Object.assign({
      site_section: pageName,
      page_location: pageUrl(),
      page_referrer: safeReferrer()
    }, parameters || {}));
  }

  function sendPage() {
    if (!pageName || !canTrack() || pageName === reportedPage) return;
    reportedPage = pageName;
    // Keep the authored, descriptive page title in both the browser and reports.
    // Analytics must not replace SEO and accessibility metadata with a generic label.
    sendEvent("page_view", { page_title: document.title || titles[pageName] });
  }

  function begin(explicitChoice) {
    if (!live || allowed || !pageName) return;

    allowed = true;
    window.ccAnalyticsAllowed = true;
    window[DISABLE_FLAG] = false;

    if (loaded) {
      gtag("consent", "update", { analytics_storage: "granted" });
      sendPage();
      return;
    }

    loaded = true;
    window.dataLayer = window.dataLayer || [];
    window.gtag = gtag;

    gtag("consent", "default", {
      analytics_storage: explicitChoice ? "denied" : "granted",
      ad_storage: "denied",
      ad_user_data: "denied",
      ad_personalization: "denied"
    });
    if (explicitChoice) gtag("consent", "update", { analytics_storage: "granted" });
    gtag("js", new Date());
    gtag("config", ID, {
      send_page_view: false,
      allow_google_signals: false,
      allow_ad_personalization_signals: false,
      cookie_expires: 2592000,
      page_location: pageUrl(),
      page_referrer: safeReferrer(),
      ...campaignParameters()
    });

    const script = document.createElement("script");
    script.async = true;
    script.src = "https://www.googletagmanager.com/gtag/js?id=" + encodeURIComponent(ID);
    document.head.appendChild(script);
    attachClickTracking();
    attachImpressionTracking();
    attachScrollTracking();
    attachSectionTracking();
    document.addEventListener("cc-inquiry-draft-open", () => sendEvent("inquiry_draft_open"));
    document.addEventListener("cc-inquiry-draft-copy", () => sendEvent("inquiry_draft_copy"));
    sendPage();
  }

  function clearCookies() {
    try {
      const cookieNames = ["_ga", "_ga_" + ID.slice(2)];
      document.cookie.split(";").forEach(pair => {
        const name = pair.trim().split("=")[0];
        if (!cookieNames.includes(name)) return;
        const expired = name + "=; Max-Age=0; Path=/; SameSite=Lax; Secure";
        document.cookie = expired;
        document.cookie = expired + "; Domain=currentandcraft.net";
      });
    } catch (_) { /* Cookie access can be blocked by the browser. */ }
  }

  function updateStatus(consented) {
    const status = document.getElementById("cc-analytics-status");
    const text = "Website usage analytics: " + (consented ? "on" : "off");
    if (status && status.textContent !== text) status.textContent = text;
  }

  function stop() {
    const wasAllowed = allowed;
    allowed = false;
    window.ccAnalyticsAllowed = false;
    window[DISABLE_FLAG] = true;
    if (wasAllowed && loaded) {
      gtag("consent", "update", { analytics_storage: "denied" });
    }
  }

  function applyPreference() {
    const signal = browserOptOut();
    const consented = !signal && (choice === "granted" || (choice === null && regionDefault === true));
    if (consented) {
      begin(choice === "granted");
    } else {
      stop();
      if (live && (signal || choice === "denied" || regionDefault === false)) clearCookies();
    }
    updateStatus(consented);
  }

  function choose(consented) {
    if (consented && browserOptOut()) return;
    choice = consented ? "granted" : "denied";
    try {
      localStorage.setItem(CONSENT_KEY, choice);
      if (consented) LEGACY_KEYS.forEach(key => localStorage.removeItem(key));
    } catch (_) { /* A choice can still apply to this page. */ }
    if (consented && live && legacyCookieDenied()) {
      try {
        const expired = "cc_analytics_preference=; Max-Age=0; Path=/; SameSite=Lax; Secure";
        document.cookie = expired;
        document.cookie = expired + "; Domain=currentandcraft.net";
      } catch (_) { /* Cookie access can be blocked by the browser. */ }
    }
    applyPreference();
  }

  function trackProduct(name, placement, eventName, linkDomain) {
    if (!Object.prototype.hasOwnProperty.call(productCategories, name)) return;
    const params = {
      product_name: name,
      product_category: productCategories[name],
      placement: placement || pageName
    };
    if (linkDomain) params.destination_domain = linkDomain;
    sendEvent(eventName, params);
  }

  function attachClickTracking() {
    document.addEventListener("click", event => {
      const target = event.target instanceof Element ? event.target : null;
      const link = target && target.closest("a[href]");
      if (!link) return;
      if (link.getAttribute("href")?.endsWith("privacy.html#analytics-controls")) return;

      const productName = link.dataset.product;
      if (productName && Object.prototype.hasOwnProperty.call(productCategories, productName)) {
        let destination = "";
        try { destination = new URL(link.href).hostname; } catch (_) { /* Ignore invalid URLs. */ }
        const action = link.dataset.productAction;
        const eventName = link.protocol === "mailto:" || action === "inquiry" ? "product_inquiry_click" :
          action === "details" ? "product_detail_click" :
          action === "resource" ? "product_resource_click" : "product_launch_click";
        trackProduct(productName, link.dataset.placement, eventName, destination);
        return;
      }
      if (link.closest(".discipline-nav")) {
        sendEvent("section_navigation_click", { target_section: link.dataset.section || "unknown" });
      } else if (link.closest("nav")) {
        sendEvent("navigation_click", { navigation_target: link.dataset.page || "home" });
      } else if (link.classList.contains("category")) {
        sendEvent("category_click", { target_section: link.dataset.section || "unknown" });
      } else if (link.getAttribute("href") === "index.html#products") {
        sendEvent("cta_click", { cta_name: "explore_products" });
      }
    }, { capture: true });
  }

  function attachImpressionTracking() {
    if (!("IntersectionObserver" in window)) return;
    const observer = new IntersectionObserver(entries => {
      entries.forEach(entry => {
        if (!entry.isIntersecting || !canTrack()) return;
        const link = entry.target.querySelector("a[data-product]");
        if (!link) return;
        trackProduct(link.dataset.product, link.dataset.placement, "product_impression");
        observer.unobserve(entry.target);
      });
    }, { threshold: 0.2 });

    document.querySelectorAll(".flagship, .flagship-card, article.product, article.ws-card").forEach(card => {
      if (card.querySelector("a[data-product]")) observer.observe(card);
    });
  }

  function attachScrollTracking() {
    const sent = new Set();
    const milestones = [25, 50, 75, 90];
    function checkScroll() {
      const height = document.documentElement.scrollHeight;
      if (!height || height <= innerHeight) return;
      const percent = 100 * (scrollY + innerHeight) / height;
      milestones.forEach(value => {
        if (percent >= value && !sent.has(value) && canTrack()) {
          sent.add(value);
          sendEvent("scroll_depth", { scroll_milestone: String(value) + "%" });
        }
      });
    }
    window.addEventListener("scroll", checkScroll, { passive: true });
  }

  function attachSectionTracking() {
    if (!("IntersectionObserver" in window)) return;
    const observer = new IntersectionObserver(entries => {
      entries.forEach(entry => {
        if (entry.intersectionRatio < 0.5 || !canTrack()) return;
        sendEvent("page_section_view", { target_section: entry.target.id.replace(/-title$/, "") });
        observer.unobserve(entry.target);
      });
    }, { threshold: 0.5 });
    (sectionHeadings[pageName] || []).forEach(id => {
      const heading = document.getElementById(id);
      if (heading) observer.observe(heading);
    });
  }

  window.ccTrackPage = name => {
    if (!Object.prototype.hasOwnProperty.call(titles, name) || pageName === name) return;
    pageName = name;
    sendPage();
  };

  function initializePage() {
    window.ccTrackPage(document.body.dataset.page);

    const controls = document.getElementById("cc-analytics-controls");
    if (controls) {
      const accept = document.getElementById("cc-analytics-accept");
      accept.disabled = browserOptOut();
      accept.addEventListener("click", () => choose(true));
      document.getElementById("cc-analytics-reject").addEventListener("click", () => choose(false));
      document.getElementById("cc-analytics-browser-preference").hidden = !browserOptOut();
      controls.hidden = false;
    }
    choice = savedChoice();
    applyPreference();
    resolveRegionDefault();
    window.addEventListener("storage", event => {
      if (event.key !== CONSENT_KEY && event.key !== null && !LEGACY_KEYS.includes(event.key)) return;
      choice = savedChoice();
      applyPreference();
    });
    window.addEventListener("pageshow", event => {
      if (!event.persisted) return;
      choice = savedChoice();
      regionDefault = null;
      applyPreference();
      resolveRegionDefault();
    });
  }

  if (document.readyState === "loading") {
    document.addEventListener("DOMContentLoaded", initializePage, { once: true });
  } else {
    initializePage();
  }
})();
