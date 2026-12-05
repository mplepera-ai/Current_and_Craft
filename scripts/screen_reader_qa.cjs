/* Exercise real Orca speech output with native keyboard input in Chromium. */
const { execFileSync } = require("node:child_process");
const fs = require("node:fs");
const { setTimeout } = require("node:timers/promises");
const { chromium } = require("playwright-core");

const root = process.env.QA_ROOT;
const orcaLog = process.env.ORCA_LOG;
const transcript = [];
const interactions = [];
const getLog = () => fs.existsSync(orcaLog) ? fs.readFileSync(orcaLog, "utf8") : "";
const press = key => execFileSync("xdotool", ["key", "--clearmodifiers", key]);
const normalize = line => line.toLowerCase().replace(/[^a-z0-9]+/g, " ").trim();
const check = (step, passed, detail) => {
  const result = { step, passed, detail };
  interactions.push(result);
  console.log("ORCA_INTERACTION", JSON.stringify(result));
};

async function hear(step, action, expected) {
  await setTimeout(350);
  const start = getLog().length;
  await action();
  let speech = [];
  let passed = false;
  for (let attempt = 0; attempt < 24; attempt += 1) {
    await setTimeout(250);
    speech = [...getLog().slice(start).matchAll(/SPEECH OUTPUT:\s*'([\s\S]*?)'\s+\{/gi)]
      .map(match => match[1]);
    if (expected.test(normalize(speech.filter(line => !/^leaving\b/i.test(line)).join(" ")))) {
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
      await page.mouse.click(4, 4);
      await setTimeout(650);
    };

    await visit("");
    const brand = page.locator(".brand-link");
    const skip = page.locator(".skip-link");
    await brand.focus();
    await hear("Homepage skip link is named", () => skip.focus(), /skip to content link/);
    await brand.focus();
    press("Shift+Tab");
    await setTimeout(350);
    const skipFocus = await skip.evaluate(el => el === document.activeElement);
    check("Keyboard focus reaches the skip link", skipFocus, skipFocus);
    await hear("Skip to main landmark", () => press("Return"), /\bmain content\b|software for work.*heading/);
    const destination = await page.evaluate(() => ({
      hash: location.hash, focus: document.activeElement?.id, scroll: window.scrollY
    }));
    check("Skip link reaches main content", destination.hash === "#main-content", destination);
    await visit("");
    await hear("Orca heading navigation", () => press("h"), /software for work.*heading level 1/);

    const menu = page.getByRole("button", { name: "Menu" });
    await brand.focus();
    await hear("Mobile-width menu button", () => press("Tab"), /\bmenu collapsed push button\b/);
    await hear("Menu expansion is announced", () => press("Return"), /\bexpanded\b/);
    const expanded = await menu.getAttribute("aria-expanded");
    check("Return opens the menu", expanded === "true", expanded);
    await hear("Open menu exposes its first link", () => press("Tab"), /\bcompany\b/);
    await hear("Menu collapse is announced", () => press("Escape"), /\bcollapsed\b/);
    const menuClosed = await menu.getAttribute("aria-expanded") === "false";
    const menuFocused = await menu.evaluate(el => el === document.activeElement);
    check("Escape closes the menu and restores focus", menuClosed && menuFocused, { menuClosed, menuFocused });

    await visit("engineering.html");
    const enlarge = page.getByRole("button", { name: /Enlarge water and sewer/ });
    await hear("Engineering artwork trigger", () => enlarge.focus(), /enlarge water and sewer/);
    await hear("Engineering dialog announces its title", () => press("Return"),
      /water (and )?sewer engineering suite dialog/);
    const dialog = page.locator("#ws-art-dialog");
    const dialogOpened = await dialog.evaluate(el => el.open);
    check("Return opens the illustration dialog", dialogOpened, dialogOpened);
    await hear("Engineering dialog escape restores the trigger", () => press("Escape"),
      /enlarge water and sewer/);
    const dialogClosed = await dialog.evaluate(el => !el.open);
    const triggerFocused = await enlarge.evaluate(el => el === document.activeElement);
    check("Escape closes the dialog and restores focus", dialogClosed && triggerFocused, { dialogClosed, triggerFocused });

    await visit("contact.html");
    await hear("Contact topic selector", () => page.locator("#inquiry-product").focus(), /product or topic/);
    await hear("Contact message label", () => page.locator("#inquiry-message").focus(),
      /your question or request/);
    await hear("Prepared message label", () => page.locator("#inquiry-preview").focus(), /prepared message/);

    const preferences = page.getByRole("link", { name: "Analytics preferences", exact: true });
    await hear("Footer analytics preferences link", () => preferences.focus(), /analytics preferences link/);
    press("Return");
    await page.waitForURL(root + "privacy.html#analytics-controls");
    await hear("Analytics opt-in button", () => page.locator("#cc-analytics-accept").focus(),
      /allow analytics/);
    await hear("Analytics opt-in status is announced", () => press("Return"), /website usage analytics on/);
    const enabledStatus = await page.locator("#cc-analytics-status").textContent();
    check("Opt-in updates the visible status", enabledStatus === "Website usage analytics: on", enabledStatus);
    await hear("Analytics opt-out button", () => page.locator("#cc-analytics-reject").focus(),
      /turn analytics off/);
    await hear("Analytics opt-out status is announced", () => press("Return"), /website usage analytics off/);
    const analyticsStatus = await page.locator("#cc-analytics-status").textContent();
    check("Opt-out updates the visible status", analyticsStatus === "Website usage analytics: off", analyticsStatus);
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
    JSON.stringify({ root, engine, transcript, interactions }, null, 2));
  if ([...transcript, ...interactions].some(step => !step.passed)) process.exitCode = 1;
});
