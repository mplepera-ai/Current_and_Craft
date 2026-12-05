/* Exercise Basic Consent Mode with synthetic input and block outgoing measurement. */
const assert = require("node:assert/strict");
const fs = require("node:fs");
const { chromium } = require("playwright-core");

const root = "https://currentandcraft.net/";
const eligibility = "https://analytics-region.currentandcraft.net/eligibility";
const choiceKey = "cc-analytics-consent-v3";
const synthetic = "current-craft-qa-private";
const report = {};

function analyticsHost(url) {
  return /(^|\.)(google-analytics\.com|googletagmanager\.com|doubleclick\.net|googleadservices\.com|googlesyndication\.com)$/.test(url.hostname) ||
    (url.hostname === "www.google.com" && /^\/(g|pagead|ccm)\//.test(url.pathname));
}

async function auditContext(browser, options, country = "DE") {
  const context = await browser.newContext(options);
  const traffic = { tags: 0, measurement: [], regionChecks: 0 };
  if (process.env.QA_CONSENT_PREVIEW === "true") {
    // Keep the browser on the real HTTPS origin while serving the checkout.
    await context.route(url => url.origin === new URL(root).origin, async route => {
      const url = new URL(route.request().url());
      const preview = new URL("http://127.0.0.1:8765/");
      preview.pathname = url.pathname;
      preview.search = url.search;
      await route.fulfill({ response: await context.request.get(preview.href) });
    });
  }
  const { default: regionWorker } = await import("../deploy/analytics-region/worker.mjs");
  await context.route(eligibility, async route => {
    traffic.regionChecks += 1;
    if (country === "offline") return route.abort();
    const request = new Request(eligibility, { headers: route.request().headers() });
    Object.defineProperty(request, "cf", { value: { country } });
    const reply = regionWorker.fetch(request);
    await route.fulfill({
      status: reply.status, headers: Object.fromEntries(reply.headers), body: await reply.text()
    });
  });
  await context.route(analyticsHost, async route => {
    const request = route.request();
    const url = new URL(request.url());
    if (url.hostname === "www.googletagmanager.com" &&
        request.resourceType() === "script" && /^\/gtag\/(js|destination)$/.test(url.pathname)) {
      traffic.tags += 1;
      await route.continue();
    } else {
      traffic.measurement.push(request.url() + "\n" + (request.postData() || ""));
      await route.abort();
    }
  });
  return { context, traffic };
}

const counts = traffic => ({ tagRequests: traffic.tags, measurementAttempts: traffic.measurement.length });
const commands = page => page.evaluate(() => (window.dataLayer || []).map(entry => Array.from(entry)));
const status = page => page.locator("#cc-analytics-status").textContent();

async function allow(page) {
  await Promise.all([
    page.waitForRequest(request => request.url().startsWith("https://www.googletagmanager.com/gtag/js?")),
    page.getByRole("button", { name: "Allow analytics", exact: true }).click()
  ]);
  assert.equal(await status(page), "Website usage analytics: on");
}

async function verifyChoices(browser) {
  const { context, traffic } = await auditContext(browser, { viewport: { width: 390, height: 844 } });
  const page = await context.newPage();
  await page.goto(root, { waitUntil: "networkidle" });
  await page.getByRole("link", { name: "Analytics preferences", exact: true }).click();
  await page.waitForURL(root + "privacy.html#analytics-controls");
  await page.waitForLoadState("networkidle");
  assert.equal(await status(page), "Website usage analytics: off");
  assert.deepEqual(await commands(page), []);
  assert.equal(await page.evaluate(key => localStorage.getItem(key), choiceKey), null);
  assert.ok(traffic.regionChecks > 0);
  report.beforeChoice = counts(traffic);
  assert.deepEqual(report.beforeChoice, { tagRequests: 0, measurementAttempts: 0 });

  await page.getByRole("button", { name: "Turn analytics off", exact: true }).click();
  await page.reload({ waitUntil: "networkidle" });
  assert.equal(await status(page), "Website usage analytics: off");
  assert.equal(await page.evaluate(key => localStorage.getItem(key), choiceKey), "denied");
  report.declined = counts(traffic);
  assert.deepEqual(report.declined, report.beforeChoice);

  await allow(page);
  await page.goto(root + "contact.html?email=" + synthetic + "%40example.invalid#" + synthetic, {
    referer: "https://example.invalid/" + synthetic + "?query=" + synthetic,
    waitUntil: "networkidle"
  });
  const queue = await commands(page);
  const defaultConsent = queue.find(command => command[0] === "consent" && command[1] === "default")[2];
  const updateConsent = queue.find(command => command[0] === "consent" && command[1] === "update")[2];
  const config = queue.find(command => command[0] === "config")[2];
  const pageViews = queue.filter(command => command[0] === "event" && command[1] === "page_view");
  report.allowed = {
    ...counts(traffic), defaultConsent, updateConsent, pageViews: pageViews.length,
    pageLocation: pageViews[0]?.[2]?.page_location,
    pageReferrer: pageViews[0]?.[2]?.page_referrer,
    signalsDisabledInTag: config.allow_google_signals === false,
    adPersonalizationDisabledInTag: config.allow_ad_personalization_signals === false
  };
  assert.deepEqual(defaultConsent, {
    analytics_storage: "denied", ad_storage: "denied",
    ad_user_data: "denied", ad_personalization: "denied"
  });
  assert.deepEqual(updateConsent, { analytics_storage: "granted" });
  assert.ok(report.allowed.tagRequests >= 2 && report.allowed.measurementAttempts > 0);
  assert.equal(pageViews.length, 1);
  assert.equal(report.allowed.pageLocation, root + "contact.html");
  assert.equal(report.allowed.pageReferrer, "https://example.invalid/");
  assert.ok(report.allowed.signalsDisabledInTag && report.allowed.adPersonalizationDisabledInTag);

  await page.locator("#inquiry-name").fill(synthetic);
  await page.locator("#inquiry-email").fill(synthetic + "@example.invalid");
  await page.locator("#inquiry-message").fill(synthetic + " message for a local draft.");
  await page.locator("#inquiry-preview").focus();
  await context.grantPermissions(["clipboard-read", "clipboard-write"], { origin: new URL(root).origin });
  await page.getByRole("button", { name: "Copy complete message" }).click();
  await page.waitForFunction(() => window.dataLayer.some(entry =>
    entry[0] === "event" && entry[1] === "inquiry_draft_copy"));
  report.syntheticInput = {
    customPayloadContainsMarker: JSON.stringify(await commands(page)).includes(synthetic),
    outboundAttemptContainsMarker: traffic.measurement.some(payload => payload.includes(synthetic)),
    copyActionRecorded: true
  };
  assert.deepEqual(report.syntheticInput, {
    customPayloadContainsMarker: false, outboundAttemptContainsMarker: false, copyActionRecorded: true
  });

  const choices = await context.newPage();
  await choices.goto(root + "privacy.html#analytics-controls", { waitUntil: "networkidle" });
  assert.equal(await status(choices), "Website usage analytics: on");
  const beforeWithdrawal = counts(traffic);
  await choices.getByRole("button", { name: "Turn analytics off", exact: true }).click();
  await page.waitForFunction(() => window["ga-disable-G-64ZL6JMETJ"] === true && window.ccAnalyticsAllowed === false);
  assert.equal(await status(choices), "Website usage analytics: off");
  const cookies = await context.cookies(root);
  const beforeNavigation = counts(traffic);
  await choices.reload({ waitUntil: "networkidle" });
  const destination = process.env.QA_CONSENT_PREVIEW === "true" ? root : "https://www.currentandcraft.net/";
  await page.goto(destination, { waitUntil: "networkidle" });
  assert.equal(page.url(), root);
  report.withdrawn = {
    bothTabsOff: await choices.evaluate(() => !window.ccAnalyticsAllowed) &&
      await page.evaluate(() => !window.ccAnalyticsAllowed),
    analyticsCookies: cookies.filter(cookie => ["_ga", "_ga_64ZL6JMETJ"].includes(cookie.name)).length,
    newRequestsWhileOpen: beforeNavigation.tagRequests - beforeWithdrawal.tagRequests,
    newRequestsAfterReloadAndNavigation: traffic.tags - beforeNavigation.tagRequests,
    measurementSinceWithdrawal: traffic.measurement.length - beforeWithdrawal.measurementAttempts
  };
  assert.deepEqual(report.withdrawn, {
    bothTabsOff: true, analyticsCookies: 0, newRequestsWhileOpen: 0,
    newRequestsAfterReloadAndNavigation: 0, measurementSinceWithdrawal: 0
  });
  await allow(choices);
  report.allowedAgain = traffic.tags > beforeNavigation.tagRequests;
  assert.ok(report.allowedAgain);
  await context.close();
}

async function verifyOtherVisits(browser) {
  const { context: legacy, traffic } = await auditContext(browser);
  await legacy.addInitScript(() => localStorage.setItem("cc-analytics-optout-v2", "yes"));
  await legacy.addCookies([
    { name: "cc_analytics_preference", value: "yes", url: root, secure: true },
    { name: "_ga", value: "old", url: root, secure: true },
    { name: "_ga_64ZL6JMETJ", value: "old", url: root, secure: true },
    { name: "_ga_OTHERPROPERTY", value: "old", url: root, secure: true }
  ]);
  const oldVisit = await legacy.newPage();
  await oldVisit.goto(root + "privacy.html", { waitUntil: "networkidle" });
  const legacyNames = (await legacy.cookies(root)).map(cookie => cookie.name);
  report.legacy = { ...counts(traffic), status: await status(oldVisit), websiteAnalyticsCookiesRemoved:
    !legacyNames.includes("_ga") && !legacyNames.includes("_ga_64ZL6JMETJ"),
  otherPropertyCookiePreserved: legacyNames.includes("_ga_OTHERPROPERTY") };
  assert.deepEqual(report.legacy, {
    tagRequests: 0, measurementAttempts: 0, status: "Website usage analytics: off",
    websiteAnalyticsCookiesRemoved: true, otherPropertyCookiePreserved: true
  });
  await legacy.close();

  const noJs = await auditContext(browser, { javaScriptEnabled: false });
  const noJsPage = await noJs.context.newPage();
  await noJsPage.goto(root + "privacy.html", { waitUntil: "networkidle" });
  const notice = noJsPage.locator("noscript p");
  report.noJavaScript = {
    ...counts(noJs.traffic),
    notice: await notice.isVisible() &&
      await notice.textContent() === "Website analytics is off while JavaScript is disabled.",
    controlsHidden: !await noJsPage.locator("#cc-analytics-controls").isVisible()
  };
  assert.deepEqual(report.noJavaScript, {
    tagRequests: 0, measurementAttempts: 0, notice: true, controlsHidden: true
  });
  await noJs.context.close();
}

async function verifyRegionalDefaults(browser) {
  const us = await auditContext(browser, undefined, "US");
  const page = await us.context.newPage();
  await page.goto(root + "?utm_source=linkedin&utm_medium=social&utm_campaign=tresanor&utm_content=" +
    synthetic, { waitUntil: "networkidle" });
  await page.locator("#portfolio-title").scrollIntoViewIfNeeded();
  await page.waitForFunction(() => window.dataLayer.some(entry =>
    entry[0] === "event" && entry[1] === "page_section_view" && entry[2].target_section === "portfolio"));
  const queue = await commands(page);
  const initial = queue.find(command => command[0] === "consent" && command[1] === "default")[2];
  const config = queue.find(command => command[0] === "config")[2];
  const explicitGrant = queue.some(command => command[0] === "consent" && command[1] === "update");
  report.usDefault = {
    tagStarted: us.traffic.tags > 0, measurementAttempted: us.traffic.measurement.length > 0,
    storageDefault: initial.analytics_storage,
    savedAsConsent: await page.evaluate(key => localStorage.getItem(key), choiceKey),
    explicitGrant, sectionView: true, source: config.campaign_source, medium: config.campaign_medium,
    campaign: config.campaign_name, markerIncluded: JSON.stringify(queue).includes(synthetic) ||
      us.traffic.measurement.some(payload => payload.includes(synthetic))
  };
  assert.deepEqual(report.usDefault, {
    tagStarted: true, measurementAttempted: true, storageDefault: "granted", savedAsConsent: null,
    explicitGrant: false, sectionView: true, source: "linkedin", medium: "social", campaign: "tresanor",
    markerIncluded: false
  });
  await page.getByRole("link", { name: "Analytics preferences", exact: true }).click();
  await page.waitForURL(root + "privacy.html#analytics-controls");
  await page.waitForLoadState("networkidle");
  assert.equal(await status(page), "Website usage analytics: on");
  await page.getByRole("button", { name: "Turn analytics off", exact: true }).click();
  const blocked = counts(us.traffic);
  await page.goto(root, { waitUntil: "networkidle" });
  report.usOptOutPersists = JSON.stringify(counts(us.traffic)) === JSON.stringify(blocked) &&
    !await page.evaluate(() => window.ccAnalyticsAllowed);
  assert.ok(report.usOptOutPersists);
  await us.context.close();

  const former = await auditContext(browser, undefined, "US");
  await former.context.addCookies([{ name: "cc_analytics_preference", value: "no", url: root, secure: true }]);
  const formerPage = await former.context.newPage();
  await formerPage.goto(root + "privacy.html", { waitUntil: "networkidle" });
  report.previousOptOut = { ...counts(former.traffic), regionChecks: former.traffic.regionChecks };
  assert.deepEqual(report.previousOptOut, { tagRequests: 0, measurementAttempts: 0, regionChecks: 0 });
  await former.context.close();

  const signal = await auditContext(browser, undefined, "US");
  await signal.context.addInitScript(() => {
    Object.defineProperty(Navigator.prototype, "globalPrivacyControl", { get: () => true });
  });
  const signalPage = await signal.context.newPage();
  await signalPage.goto(root + "privacy.html", { waitUntil: "networkidle" });
  report.browserOptOut = {
    ...counts(signal.traffic), regionChecks: signal.traffic.regionChecks,
    status: await status(signalPage), grantDisabled: !await signalPage.locator("#cc-analytics-accept").isEnabled()
  };
  assert.deepEqual(report.browserOptOut, {
    tagRequests: 0, measurementAttempts: 0, regionChecks: 0,
    status: "Website usage analytics: off", grantDisabled: true
  });
  await signal.context.close();

  const unavailable = await auditContext(browser, undefined, "offline");
  const unavailablePage = await unavailable.context.newPage();
  await unavailablePage.goto(root + "privacy.html", { waitUntil: "networkidle" });
  report.regionUnavailable = { ...counts(unavailable.traffic), status: await status(unavailablePage) };
  assert.deepEqual(report.regionUnavailable, {
    tagRequests: 0, measurementAttempts: 0, status: "Website usage analytics: off"
  });
  await unavailable.context.close();
}

async function main() {
  const browser = await chromium.launch({
    executablePath: process.env.CHROME_PATH || "/usr/bin/google-chrome",
    args: ["--no-sandbox", "--disable-dev-shm-usage"]
  });
  try {
    await verifyChoices(browser);
    await verifyOtherVisits(browser);
    await verifyRegionalDefaults(browser);
  } finally {
    await browser.close();
  }
}

main().catch(error => {
  console.error(error);
  process.exitCode = 1;
}).finally(() => {
  console.log("ANALYTICS_PRIVACY_RESULT", JSON.stringify(report));
  fs.mkdirSync("audit-output", { recursive: true });
  fs.writeFileSync("audit-output/analytics-privacy.json", JSON.stringify(report, null, 2));
});
