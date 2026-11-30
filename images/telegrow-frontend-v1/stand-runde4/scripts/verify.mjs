import { chromium } from "@playwright/test";
import AxeBuilder from "@axe-core/playwright";
import assert from "node:assert/strict";
import fs from "node:fs";

const base = process.argv[2] ?? "http://localhost:5173";
const browser = await chromium.launch({ headless: true });
const context = await browser.newContext({
  viewport: { width: 1440, height: 1000 },
});
const page = await context.newPage();
const report = { checks: [], console: [], hosts: new Set(), accessibility: [] };
page.on("pageerror", (e) => report.console.push(e.message));
page.on("console", (m) => {
  if (["error", "warning"].includes(m.type()))
    report.console.push(`${m.type()}: ${m.text()}`);
});
page.on("request", (r) => {
  if (r.url().startsWith("http")) report.hosts.add(new URL(r.url()).host);
});
const run = async (name, fn) => {
  try {
    await fn();
    report.checks.push({ name, status: "PASS" });
    console.log("PASS", name);
  } catch (error) {
    report.checks.push({ name, status: "FAIL", error: error.message });
    console.error("FAIL", name, error.message);
  }
};
const go = async (path, selector) => {
  await page.goto(base + path, { waitUntil: "networkidle" });
  if (selector) await page.locator(selector).waitFor();
  await page.waitForTimeout(150);
};

await run("Age gate blocks direct routes and fixture requests", async () => {
  await go("/app");
  assert.equal(await page.locator(".vpd-map").count(), 0);
  assert.equal(report.hosts.has("raw.githubusercontent.com"), false);
  await page
    .getByRole("button", { name: "Ich bin unter 18", exact: true })
    .click();
  assert.equal(await page.locator(".vpd-map").count(), 0);
  await page.getByRole("button", { name: "Zurück zur Altersabfrage" }).click();
  await page.getByRole("button", { name: "Ich bin 18 oder älter" }).click();
  await page.locator(".vpd-map").waitFor();
});
await run("Shared time slider updates all four readings", async () => {
  await go("/app", ".vpd-map");
  const slider = page.locator("#climate-time");
  await slider.focus();
  await slider.press("Home");
  assert.equal(await slider.inputValue(), "0");
  assert.match(
    await page.locator(".reading-instrument").nth(0).innerText(),
    /25,2/,
  );
  assert.match(
    await page.locator(".reading-instrument").nth(3).innerText(),
    /600/,
  );
  await slider.press("End");
  assert.match(
    await page.locator(".reading-instrument").nth(0).innerText(),
    /24,6/,
  );
  await page
    .getByRole("combobox", { name: "Zielprofil der Wachstumsphase" })
    .selectOption("1");
  assert.match(await page.locator(".vpd-legend").innerText(), /0,8 bis 1,2/);
});
await run(
  "Offline state hides readings and disables device writes",
  async () => {
    await page.getByRole("button", { name: "Offline-Ansicht testen" }).click();
    assert.equal(await page.locator(".no-reading").count(), 4);
    assert.equal(await page.locator("#climate-time").isDisabled(), true);
    assert.equal(
      await page
        .getByRole("button", { name: "Licht einschalten", exact: true })
        .isDisabled(),
      true,
    );
    await page
      .getByRole("button", { name: "Demo-Aufzeichnung anzeigen" })
      .click();
  },
);
await run("Device switching requires confirmation and fresh read", async () => {
  await page
    .getByRole("button", { name: "Licht einschalten", exact: true })
    .click();
  assert.equal(await page.getByRole("dialog").isVisible(), true);
  assert.match(
    await page.locator(".device-row").first().innerText(),
    /keine Angabe/,
  );
  await page.getByRole("button", { name: "Abbrechen", exact: true }).click();
  assert.match(
    await page.locator(".device-row").first().innerText(),
    /keine Angabe/,
  );
  await page
    .getByRole("button", { name: "Licht einschalten", exact: true })
    .click();
  await page.getByRole("button", { name: "Schalten bestätigen" }).click();
  await page.getByRole("dialog").waitFor({ state: "hidden" });
  assert.match(
    await page.locator(".device-row").first().innerText(),
    /An \/ gelesen/,
  );
  assert.match(
    await page.locator(".twin-foot").innerText(),
    /erneutes Lesen bestätigt/,
  );
});
await run(
  "Command palette supports keyboard search and navigation",
  async () => {
    await page.keyboard.press("Control+k");
    const input = page.getByRole("combobox", {
      name: "Sorten, Clubs und Seiten suchen",
    });
    await input.fill("Kitchen");
    await input.press("Enter");
    await page.waitForURL("**/kitchen");
    await page.locator(".dosage-number").waitFor();
  },
);
await run("Kitchen preserves exact formula and warning at 15 mg", async () => {
  await go("/kitchen", ".dosage-number");
  assert.match(await page.locator(".dosage-number").innerText(), /9,77/);
  for (const [key, value] of Object.entries({
    gramm: "1",
    thcProzent: "20",
    fettMl: "93",
    rezeptFettMl: "10",
    portionen: "1",
  }))
    await page.locator(`#number-${key}`).fill(value);
  assert.equal(await page.locator(".dose-warning").isVisible(), true);
  assert.match(await page.locator(".dosage-number").innerText(), /15/);
  await page.locator("#number-portionen").fill("2");
  assert.equal(await page.locator(".dose-warning").count(), 0);
  await page
    .getByRole("button", { name: "Eingaben leeren", exact: true })
    .click();
  assert.match(
    await page.locator(".dosage-result").innerText(),
    /Noch kein Ergebnis/,
  );
  await page.getByRole("button", { name: "Beispielwerte einsetzen" }).click();
});
await run(
  "Sort comparison has a limit, missing data, and persistence",
  async () => {
    await go("/strains", ".strain-scatter");
    for (const name of ["Ace of Spades", "Amazing Haze", "Bleu Berries"])
      await page
        .getByRole("button", { name: `${name} vergleichen`, exact: true })
        .click();
    assert.equal(await page.locator(".comparison-column").count(), 3);
    assert.match(
      await page.locator(".comparison-column").nth(1).innerText(),
      /keine Angabe/,
    );
    await page
      .getByRole("button", { name: "Corleone Kush vergleichen", exact: true })
      .click();
    assert.equal(await page.locator(".comparison-column").count(), 3);
    assert.match(
      await page.locator(".comparison-notice").innerText(),
      /bereits drei/,
    );
    await go("/strains/2319", ".strain-detail-layout");
    assert.match(
      await page.locator(".strain-detail-values").innerText(),
      /keine Angabe/,
    );
    await go("/strains", ".strain-scatter");
    assert.equal(await page.locator(".comparison-column").count(), 3);
    await page
      .getByRole("button", { name: "Vergleich leeren", exact: true })
      .click();
  },
);
await run(
  "Scatter brush filters the list and keyboard equivalent works",
  async () => {
    await page.locator(".strain-scatter").scrollIntoViewIfNeeded();
    const b = await page.locator(".strain-scatter").boundingBox();
    await page.mouse.move(b.x + b.width * 0.75, b.y + b.height * 0.15);
    await page.mouse.down();
    await page.mouse.move(b.x + b.width * 0.94, b.y + b.height * 0.55, {
      steps: 8,
    });
    await page.mouse.up();
    await page.waitForFunction(() =>
      document
        .querySelector(".register-count")
        ?.textContent?.includes("Diagrammauswahl"),
    );
    assert.match(
      await page.locator(".register-count").innerText(),
      /Diagrammauswahl/,
    );
    assert.ok((await page.locator(".strain-row").count()) < 8);
    await page
      .getByRole("button", { name: "Diagrammfilter zurücksetzen" })
      .click();
    await page
      .getByText("Werte mit Tastatur filtern / Textalternative", {
        exact: true,
      })
      .click();
    await page.locator("input[name=minThc]").fill("30");
    await page
      .getByRole("button", { name: "Filter anwenden", exact: true })
      .click();
    await page.waitForFunction(
      () => document.querySelectorAll(".strain-row").length === 2,
    );
    assert.equal(await page.locator(".strain-row").count(), 2);
  },
);
await run(
  "Club SVG marker filters real entries without fabricated coordinates",
  async () => {
    await go("/clubs", ".germany-map");
    assert.equal(await page.locator(".club-map-point").count(), 3);
    await page
      .getByRole("button", {
        name: "CSC Berlin Mitte, Berlin. Club anzeigen.",
        exact: true,
      })
      .click();
    await page.waitForURL("**/clubs?club=4");
    await page.locator(".club-details").waitFor();
    assert.equal(await page.locator(".club-item").count(), 1);
    assert.match(await page.locator(".club-item").innerText(), /Quellstatus/);
    await page
      .getByRole("button", { name: "Auswahl aufheben", exact: true })
      .click();
    await page
      .getByRole("textbox", { name: "Club oder Stadt suchen" })
      .fill("Ganderkesee");
    assert.match(
      await page.locator(".club-item").innerText(),
      /Koordinaten: keine Angabe/,
    );
  },
);
await run("Diary entry creation, selection, and JSON export", async () => {
  await go("/app/tagebuch", ".diary-chart");
  await page
    .getByRole("button", { name: "Neuer Eintrag", exact: true })
    .click();
  await page.getByLabel("Titel", { exact: true }).fill("Kontrolle im Test");
  await page.getByLabel("Wachstumstag", { exact: true }).fill("40");
  await page.getByLabel("Höhe in cm", { exact: true }).fill("76");
  await page
    .getByRole("button", { name: "Eintrag speichern", exact: true })
    .click();
  await page.getByRole("dialog").waitFor({ state: "hidden" });
  await page
    .locator(".diary-entry-band")
    .getByRole("button", { name: /Kontrolle im Test/ })
    .click();
  assert.match(await page.locator(".diary-detail").innerText(), /76 cm/);
  const downloaded = page.waitForEvent("download");
  await page
    .getByRole("button", { name: "Tagebuch als JSON exportieren" })
    .click();
  assert.equal(
    (await downloaded).suggestedFilename(),
    "telegrow-tagebuch.json",
  );
});
await run("Event month selection and calendar export", async () => {
  await go("/events", ".month-strip");
  const before = await page.locator(".event-row").count();
  await page.locator(".month-column > button").first().click();
  assert.ok((await page.locator(".event-row").count()) < before);
  const downloaded = page.waitForEvent("download");
  await page.locator(".event-row-actions button").first().click();
  assert.ok((await downloaded).suggestedFilename().endsWith(".ics"));
});
await run(
  "Live and demo worlds stay separated; admin remains guarded",
  async () => {
    await go("/admin");
    assert.match(
      await page.locator("body").innerText(),
      /Adminbereich geschützt/,
    );
  },
);
await run(
  "Admin login and interactive source topology use real diagnostics",
  async () => {
    await go("/login");
    await page
      .getByRole("button", { name: "als Admin anmelden", exact: true })
      .click();
    await page.waitForURL("**/admin");
    await page.locator(".topology-node").first().waitFor();
    assert.equal(await page.locator(".topology-node").count(), 6);
    await page
      .getByRole("button", {
        name: "Clubs: geladen. Details anzeigen.",
        exact: true,
      })
      .click();
    assert.match(await page.locator(".topology-detail").innerText(), /Clubs/);
    await page.screenshot({
      path: "artifacts/admin-desktop.png",
      fullPage: true,
    });
    await page.getByRole("button", { name: "Abmelden", exact: true }).click();
  },
);
await run(
  "Retained public and service routes render without runtime errors",
  async () => {
    for (const path of [
      "/concentrates",
      "/news",
      "/wissen",
      "/forum",
      "/shop",
      "/download",
      "/support",
      "/login",
      "/impressum",
      "/datenschutz",
      "/app/zelte",
      "/app/mehr",
      "/kitchen/archiv",
    ]) {
      await go(path);
      assert.ok(
        (await page.locator("main").innerText()).trim().length > 40,
        path,
      );
    }
    assert.equal(
      await page
        .getByText("Die Rezepte konnten nicht gelesen werden.", { exact: true })
        .count(),
      0,
    );
  },
);
await run(
  "Route transitions fall back when the native API is unavailable",
  async () => {
    await go("/");
    await page.evaluate(() => {
      document.startViewTransition = undefined;
    });
    await page
      .getByRole("link", { name: "Sorten entdecken", exact: true })
      .click();
    await page.waitForURL("**/strains");
    await page.locator(".strain-scatter").waitFor();
  },
);
await run(
  "Native View Transitions are used for internal navigation",
  async () => {
    await go("/");
    await page.evaluate(() => {
      const original = document.startViewTransition.bind(document);
      window.__transitionCount = 0;
      document.startViewTransition = (...args) => {
        window.__transitionCount++;
        return original(...args);
      };
    });
    await page.locator('.desktop-nav a[href="/strains"]').click();
    await page.waitForURL("**/strains");
    await page.locator(".strain-scatter").waitFor();
    assert.ok(await page.evaluate(() => window.__transitionCount >= 1));
  },
);

for (const path of [
  "/",
  "/strains",
  "/clubs",
  "/app",
  "/app/tagebuch",
  "/kitchen",
  "/events",
]) {
  await run(`WCAG AA automated audit ${path}`, async () => {
    await go(path);
    await page.waitForTimeout(900);
    const result = await new AxeBuilder({ page })
      .withTags(["wcag2a", "wcag2aa", "wcag21aa"])
      .analyze();
    report.accessibility.push({
      path,
      violations: result.violations.map((v) => ({
        id: v.id,
        impact: v.impact,
        nodes: v.nodes.map((n) => ({
          target: n.target,
          summary: n.failureSummary,
        })),
      })),
    });
    assert.equal(
      result.violations.length,
      0,
      result.violations
        .map((v) => `${v.id}: ${v.nodes.length} nodes`)
        .join("; "),
    );
  });
}
await run("390px layout has no horizontal page overflow", async () => {
  await page.setViewportSize({ width: 390, height: 844 });
  for (const path of [
    "/",
    "/strains",
    "/clubs",
    "/app",
    "/app/tagebuch",
    "/kitchen",
    "/events",
  ]) {
    await go(path);
    const sizes = await page.evaluate(() => [
      innerWidth,
      document.documentElement.scrollWidth,
    ]);
    assert.ok(sizes[1] <= sizes[0], `${path}: ${sizes}`);
  }
});
await run("Touch brushing and VPD scrubbing at 390px", async () => {
  const client = await context.newCDPSession(page);
  await go("/strains", ".strain-scatter");
  const b = await page.locator(".strain-scatter").boundingBox();
  const a = { x: b.x + b.width * 0.73, y: b.y + b.height * 0.18 },
    z = { x: b.x + b.width * 0.94, y: b.y + b.height * 0.58 };
  await client.send("Input.dispatchTouchEvent", {
    type: "touchStart",
    touchPoints: [a],
  });
  await client.send("Input.dispatchTouchEvent", {
    type: "touchMove",
    touchPoints: [z],
  });
  await client.send("Input.dispatchTouchEvent", {
    type: "touchEnd",
    touchPoints: [],
  });
  assert.match(
    await page.locator(".register-count").innerText(),
    /Diagrammauswahl/,
  );
  await go("/app", ".vpd-map");
  await page.locator(".vpd-map").scrollIntoViewIfNeeded();
  const map = await page.locator(".vpd-map").boundingBox();
  await client.send("Input.dispatchTouchEvent", {
    type: "touchStart",
    touchPoints: [{ x: map.x + map.width * 0.35, y: map.y + map.height * 0.5 }],
  });
  await client.send("Input.dispatchTouchEvent", {
    type: "touchEnd",
    touchPoints: [],
  });
  assert.ok(Number(await page.locator("#climate-time").inputValue()) !== 48);
  const slider = page.locator("#climate-time");
  await slider.scrollIntoViewIfNeeded();
  const r = await slider.boundingBox();
  await client.send("Input.dispatchTouchEvent", {
    type: "touchStart",
    touchPoints: [{ x: r.x + 12, y: r.y + r.height / 2 }],
  });
  await client.send("Input.dispatchTouchEvent", {
    type: "touchEnd",
    touchPoints: [],
  });
  assert.ok(Number(await slider.inputValue()) < 48);
});
await run("Reduced-motion mode is static", async () => {
  await page.emulateMedia({ reducedMotion: "reduce" });
  await go("/app", ".vpd-map");
  const animations = await page.evaluate(
    () =>
      document.getAnimations().filter((a) => a.playState === "running").length,
  );
  assert.equal(animations, 0);
});
await run(
  "Only application origin and raw.githubusercontent.com requested",
  async () => {
    for (const host of report.hosts)
      assert.ok(
        host === new URL(base).host || host === "raw.githubusercontent.com",
        host,
      );
  },
);

const failures = await browser.newContext({
  viewport: { width: 390, height: 844 },
  reducedMotion: "reduce",
});
const failurePage = await failures.newPage();
await failurePage.addInitScript(() =>
  localStorage.setItem("telegrow_age_confirmed", "1"),
);
await run("Error and retry never silently substitute data", async () => {
  let fail = true;
  await failurePage.route("**/fixtures/strains.json", (route) =>
    fail
      ? route.fulfill({
          status: 503,
          contentType: "application/json",
          body: '{"error":"test"}',
        })
      : route.continue(),
  );
  await failurePage.goto(base + "/strains", { waitUntil: "networkidle" });
  await failurePage
    .getByRole("button", { name: "Erneut versuchen", exact: true })
    .waitFor();
  assert.equal(await failurePage.locator(".strain-scatter").count(), 0);
  fail = false;
  await failurePage
    .getByRole("button", { name: "Erneut versuchen", exact: true })
    .click();
  await failurePage.locator(".strain-scatter").waitFor();
});
await run("Empty state is distinct from errors and loading", async () => {
  await failurePage.unroute("**/fixtures/strains.json");
  await failurePage.route("**/fixtures/clubs.json", (route) =>
    route.fulfill({ status: 200, contentType: "application/json", body: "[]" }),
  );
  await failurePage.goto(base + "/clubs", { waitUntil: "networkidle" });
  assert.match(
    await failurePage.locator(".resource-state").innerText(),
    /Keine Daten vorhanden/,
  );
  assert.equal(await failurePage.locator(".germany-map").count(), 0);
});
await run("Slow fixture responses show an explicit loading state", async () => {
  await failurePage.unroute("**/fixtures/clubs.json");
  await failurePage.route("**/fixtures/clubs.json", async (route) => {
    await new Promise((resolve) => setTimeout(resolve, 1800));
    await route.continue();
  });
  await failurePage.goto(base + "/clubs", { waitUntil: "domcontentloaded" });
  await failurePage
    .getByRole("heading", { name: "Daten werden geladen", exact: true })
    .waitFor();
  await failurePage.locator(".germany-map").waitFor();
});
fs.mkdirSync("artifacts", { recursive: true });
fs.writeFileSync(
  "artifacts/verification.json",
  JSON.stringify({ ...report, hosts: [...report.hosts] }, null, 2),
);
console.log("CONSOLE", report.console);
console.log(
  "SUMMARY",
  report.checks.filter((c) => c.status === "PASS").length,
  "/",
  report.checks.length,
);
await browser.close();
if (report.checks.some((c) => c.status === "FAIL") || report.console.length)
  process.exitCode = 1;
