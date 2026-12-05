/* Exercise real Orca speech output with native keyboard input in Chromium. */
const assert = require("node:assert/strict");
const { execFileSync } = require("node:child_process");
const fs = require("node:fs");
const { setTimeout } = require("node:timers/promises");
const { chromium } = require("playwright-core");

const root = process.env.QA_ROOT;
const orcaLog = process.env.ORCA_LOG;
const transcript = [];
const getLog = () => fs.existsSync(orcaLog) ? fs.readFileSync(orcaLog, "utf8") : "";
const press = key => execFileSync("xdotool", ["key", "--clearmodifiers", key]);
const normalize = line => line.toLowerCase().replace(/[^a-z0-9]+/g, " ").trim();

async function hear(step, action, expected) {
  await setTimeout(350);
  const start = getLog().length;
  await action();
  let speech = [];
  let passed = false;
  for (let attempt = 0; attempt < 24; attempt += 1) {
    await setTimeout(250);
    speech = [...getLog().slice(start).matchAll(/SPEECH OUTPUT:\s*'(.*)'(?:\s|$)/gi)]
      .map(match => match[1]);
    if (expected.test(normalize(speech.join(" ")))) {
      passed = true;
      break;
    }
  }
  const result = { step, expected: expected.source, speech, passed };
  transcript.push(result);
  console.log("ORCA_RESULT", JSON.stringify(result));
}

async function main() {
  const browser = await chromium.launch({
    headless: false,
    executablePath: process.env.CHROME_PATH || "/usr/bin/google-chrome",
    args: ["--force-renderer-accessibility", "--no-sandbox", "--disable-dev-shm-usage"]
  });

  try {
    const context = await browser.newContext({ viewport: { width: 390, height: 844 } });
    await context.route(/(google-analytics|googletagmanager)\.com/, route => route.abort());
    const page = await context.newPage();
    const visit = async path => {
      await page.goto(root + path, { waitUntil: "domcontentloaded" });
      await page.bringToFront();
      await setTimeout(650);
    };

    await visit("");
    await hear("Homepage skip link", () => page.locator(".skip-link").focus(), /skip to content/);
    await hear("Skip to main landmark", () => press("Return"), /\bmain\b|software for work/);
    assert.equal(await page.evaluate(() => document.activeElement.id), "main-content");
    await page.mouse.click(4, 4);
    await hear("Orca heading navigation", () => press("h"), /software for work/);

    const menu = page.getByRole("button", { name: "Menu" });
    await hear("Mobile-width menu button", () => menu.focus(), /\bmenu\b/);
    press("Return");
    assert.equal(await menu.getAttribute("aria-expanded"), "true");
    await hear("Open menu exposes its first link", () => press("Tab"), /\bcompany\b/);
    await hear("Escape returns focus to the menu button", () => press("Escape"), /\bmenu\b/);
    assert.equal(await menu.getAttribute("aria-expanded"), "false");
    assert.ok(await menu.evaluate(el => el === document.activeElement));

    await visit("engineering.html");
    const enlarge = page.getByRole("button", { name: /Enlarge water and sewer/ });
    await hear("Engineering artwork trigger", () => enlarge.focus(), /enlarge water and sewer/);
    await hear("Engineering dialog opens with a title or a close control", () => press("Return"),
      /water and sewer engineering suite|close/);
    assert.ok(await page.locator("#ws-art-dialog").evaluate(el => el.open));
    await hear("Engineering dialog escape restores the trigger", () => press("Escape"),
      /enlarge water and sewer/);
    assert.ok(await enlarge.evaluate(el => el === document.activeElement));

    await visit("contact.html");
    await hear("Contact topic selector", () => page.locator("#inquiry-product").focus(), /product or topic/);
    await hear("Contact message label", () => page.locator("#inquiry-message").focus(),
      /your question or request/);
    await hear("Prepared message label", () => page.locator("#inquiry-preview").focus(), /prepared message/);

    await visit("privacy.html");
    await hear("Analytics opt-out button", () => page.locator("#cc-analytics-reject").focus(),
      /turn analytics off/);
    await hear("Analytics opt-out status is announced", () => press("Return"), /website usage analytics off/);
    assert.equal(await page.locator("#cc-analytics-status").textContent(), "Website usage analytics: off");
  } finally {
    await browser.close();
  }
}

main().catch(error => {
  console.error(error);
  process.exitCode = 1;
}).finally(() => {
  const raw = getLog();
  const engine = raw.split("\n").find(line => /speech dispatcher|speechdispatcherfactory/i.test(line));
  fs.writeFileSync("audit-output/orca-transcript.json",
    JSON.stringify({ root, engine, transcript }, null, 2));
  if (transcript.some(step => !step.passed)) process.exitCode = 1;
});
