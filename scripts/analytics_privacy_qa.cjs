/* Audit the public GA tag with synthetic input and block outgoing measurement. */
const assert = require("node:assert/strict");
const fs = require("node:fs");
const { chromium } = require("playwright-core");

const root = "https://currentandcraft.net/";
const synthetic = "current-craft-qa-private";
const report = {};

function analyticsHost(url) {
  return /(^|\.)(google-analytics\.com|googletagmanager\.com|doubleclick\.net|googleadservices\.com|googlesyndication\.com)$/.test(url.hostname) ||
    (url.hostname === "www.google.com" && /^\/(g|pagead|ccm)\//.test(url.pathname));
}

async function main() {
  const browser = await chromium.launch({
    executablePath: process.env.CHROME_PATH || "/usr/bin/google-chrome",
    args: ["--no-sandbox", "--disable-dev-shm-usage"]
  });
  try {
    const context = await browser.newContext();
    let tagRequests = 0;
    const measurement = [];
    await context.route(analyticsHost, async route => {
      const request = route.request();
      const url = new URL(request.url());
      if (url.hostname === "www.googletagmanager.com" &&
          request.resourceType() === "script" && /^\/gtag\/(js|destination)$/.test(url.pathname)) {
        tagRequests += 1;
        await route.continue();
      } else {
        measurement.push({ url: request.url(), data: request.postData() || "" });
        await route.abort();
      }
    });
    const page = await context.newPage();
    await page.goto(root + "contact.html?email=" + synthetic + "%40example.invalid#" + synthetic, {
      referer: "https://example.invalid/" + synthetic + "?query=" + synthetic,
      waitUntil: "networkidle"
    });
    const commands = await page.evaluate(() => window.dataLayer.map(entry => Array.from(entry)));
    const defaultConsent = commands.find(command => command[0] === "consent" && command[1] === "default")[2];
    const config = commands.find(command => command[0] === "config")[2];
    const pageViews = commands.filter(command => command[0] === "event" && command[1] === "page_view");
    report.cleanVisit = {
      tagRequests, defaultConsent, pageViews: pageViews.length,
      pageLocation: pageViews[0]?.[2]?.page_location,
      pageReferrer: pageViews[0]?.[2]?.page_referrer,
      signalsDisabledInTag: config.allow_google_signals === false,
      adPersonalizationDisabledInTag: config.allow_ad_personalization_signals === false
    };
    assert.ok(tagRequests > 0);
    assert.deepEqual(defaultConsent, {
      analytics_storage: "granted", ad_storage: "denied",
      ad_user_data: "denied", ad_personalization: "denied"
    });
    assert.equal(pageViews.length, 1);
    assert.equal(report.cleanVisit.pageLocation, root + "contact.html");
    assert.equal(report.cleanVisit.pageReferrer, "https://example.invalid/");
    assert.ok(report.cleanVisit.signalsDisabledInTag && report.cleanVisit.adPersonalizationDisabledInTag);

    await page.locator("#inquiry-name").fill(synthetic);
    await page.locator("#inquiry-email").fill(synthetic + "@example.invalid");
    await page.locator("#inquiry-message").fill(synthetic + " message for a local draft.");
    await page.locator("#inquiry-preview").focus();
    const draftCommands = await page.evaluate(() => window.dataLayer.map(entry => Array.from(entry)));
    await page.waitForLoadState("networkidle");
    report.syntheticInput = {
      customPayloadContainsMarker: JSON.stringify(draftCommands).includes(synthetic),
      outboundAttemptsObserved: measurement.length,
      outboundAttemptContainsMarker: measurement.some(request =>
        request.url.includes(synthetic) || request.data.includes(synthetic))
    };
    assert.equal(report.syntheticInput.customPayloadContainsMarker, false);
    assert.equal(report.syntheticInput.outboundAttemptContainsMarker, false);

    await page.goto(root + "privacy.html", { waitUntil: "networkidle" });
    await page.locator("#cc-analytics-reject").click();
    await page.waitForLoadState("networkidle");
    const optOut = await page.evaluate(() => ({
      disabled: window["ga-disable-G-64ZL6JMETJ"] === true,
      allowed: window.ccAnalyticsAllowed,
      stored: localStorage.getItem("cc-analytics-optout-v2"),
      status: document.getElementById("cc-analytics-status").textContent
    }));
    const cookies = await context.cookies([root, "https://www.currentandcraft.net/"]);
    const beforeReturn = tagRequests;
    await page.reload({ waitUntil: "networkidle" });
    report.optOut = {
      ...optOut,
      sharedCookieSaved: cookies.some(cookie => cookie.name === "cc_analytics_preference" &&
        cookie.value === "no" && cookie.domain === ".currentandcraft.net" && cookie.secure),
      gaCookiesRemaining: cookies.filter(cookie => /^_ga(?:_|$)/.test(cookie.name)).length,
      tagLoadsAfterReload: tagRequests - beforeReturn
    };
    assert.deepEqual(report.optOut, { disabled: true, allowed: false, stored: "no",
      status: "Website usage analytics: off", sharedCookieSaved: true,
      gaCookiesRemaining: 0, tagLoadsAfterReload: 0 });
    await Promise.all([
      page.waitForRequest(request => request.url().startsWith("https://www.googletagmanager.com/gtag/js?")),
      page.locator("#cc-analytics-accept").click()
    ]);
    await page.waitForLoadState("networkidle");
    report.optBackIn = tagRequests > beforeReturn &&
      await page.locator("#cc-analytics-status").textContent() === "Website usage analytics: on";
    assert.ok(report.optBackIn);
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
