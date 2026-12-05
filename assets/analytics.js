/* Current & Craft public marketing-site analytics.
 * Non-advertising GA4: sanitized page views, product discovery/launch clicks,
 * navigation, and coarse scroll milestones. No form contents or app data.
 * Visitors can allow or decline measurement at /privacy.html#analytics-controls.
 */
(() => {
  "use strict";

  const ID = "G-64ZL6JMETJ";
  const CONSENT_KEY = "cc-analytics-consent-v3";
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

  let allowed = false;
  let loaded = false;
  let pageName = "";
  let reportedPage = "";
  window[DISABLE_FLAG] = true;
  window.ccAnalyticsAllowed = false;

  function hasSavedConsent() {
    try {
      // Start a new preference when the policy changes from opt-out to opt-in.
      return localStorage.getItem(CONSENT_KEY) === "granted";
    } catch (_) {
      return false;
    }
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

  function begin() {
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
      analytics_storage: "denied",
      ad_storage: "denied",
      ad_user_data: "denied",
      ad_personalization: "denied"
    });
    gtag("consent", "update", { analytics_storage: "granted" });
    gtag("js", new Date());
    gtag("config", ID, {
      send_page_view: false,
      allow_google_signals: false,
      allow_ad_personalization_signals: false,
      cookie_expires: 2592000,
      page_location: pageUrl(),
      page_referrer: safeReferrer()
    });

    const script = document.createElement("script");
    script.async = true;
    script.src = "https://www.googletagmanager.com/gtag/js?id=" + encodeURIComponent(ID);
    document.head.appendChild(script);
    attachClickTracking();
    attachImpressionTracking();
    attachScrollTracking();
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
    if (live) clearCookies();
  }

  function applyPreference(consented) {
    if (consented) {
      begin();
    } else {
      stop();
    }
    updateStatus(consented);
  }

  function choose(consented) {
    try {
      localStorage.setItem(CONSENT_KEY, consented ? "granted" : "denied");
    } catch (_) { /* A choice can still apply to this page. */ }
    applyPreference(consented);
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

  window.ccTrackPage = name => {
    if (!titles[name] || pageName === name) return;
    pageName = name;
    sendPage();
  };

  function initializePage() {
    window.ccTrackPage(document.body.dataset.page);

    const controls = document.getElementById("cc-analytics-controls");
    if (controls) {
      document.getElementById("cc-analytics-accept").addEventListener("click", () => choose(true));
      document.getElementById("cc-analytics-reject").addEventListener("click", () => choose(false));
      controls.hidden = false;
    }
    applyPreference(hasSavedConsent());
    window.addEventListener("storage", event => {
      if (event.key === CONSENT_KEY || event.key === null) applyPreference(hasSavedConsent());
    });
    window.addEventListener("pageshow", event => {
      if (event.persisted) applyPreference(hasSavedConsent());
    });
  }

  if (document.readyState === "loading") {
    document.addEventListener("DOMContentLoaded", initializePage, { once: true });
  } else {
    initializePage();
  }
})();
