import { chromium } from "@playwright/test";
import fs from "node:fs";
const base = process.argv[2] ?? "http://localhost:4173";
fs.mkdirSync("artifacts", { recursive: true });
const browser = await chromium.launch({ headless: true });
const context = await browser.newContext({
  viewport: { width: 1440, height: 1000 },
  deviceScaleFactor: 1,
  reducedMotion: "reduce",
});
const page = await context.newPage();
const errors = [];
const hosts = new Set();
page.on("pageerror", (e) => errors.push(e.message));
page.on("console", (m) => {
  if (m.type() === "error" || m.type() === "warning")
    errors.push(`${m.type()}: ${m.text()}`);
});
page.on("request", (r) => {
  if (r.url().startsWith("http")) hosts.add(new URL(r.url()).host);
});
await page.goto(base + "/", { waitUntil: "networkidle" });
await page.screenshot({ path: "artifacts/altersabfrage-desktop.png" });
await page.getByRole("button", { name: "Ich bin 18 oder älter" }).click();
await page.waitForTimeout(600);
await page.screenshot({
  path: "artifacts/startseite-desktop.png",
  fullPage: true,
});
await page.screenshot({ path: "artifacts/startseite-viewport.png" });
for (const [path, name, selector] of [
  ["/app", "grower-hub", ".vpd-map"],
  ["/strains", "sorten", ".strain-scatter"],
  ["/clubs", "clubs", ".germany-map"],
  ["/app/tagebuch", "tagebuch", ".diary-chart"],
  ["/kitchen", "kitchen", ".dosage-result"],
  ["/events", "events", ".month-strip"],
]) {
  await page.goto(base + path, { waitUntil: "networkidle" });
  await page.locator(selector).waitFor({ timeout: 30000 });
  if (path === "/strains") {
    for (const text of [
      "Ace of Spades vergleichen",
      "Bleu Berries vergleichen",
      "Corleone Kush vergleichen",
    ])
      await page.getByRole("button", { name: text, exact: true }).click();
  }
  await page.waitForTimeout(350);
  await page.evaluate(() => window.scrollTo(0, 0));
  await page.screenshot({
    path: `artifacts/${name}-desktop.png`,
    fullPage: true,
  });
  await page.screenshot({ path: `artifacts/${name}-viewport.png` });
  if (path === "/strains")
    await page
      .locator("#comparison")
      .screenshot({ path: "artifacts/sorten-vergleich.png" });
  console.log(
    path,
    "width",
    await page.evaluate(() => [
      innerWidth,
      document.documentElement.scrollWidth,
    ]),
  );
}
await page.setViewportSize({ width: 390, height: 844 });
for (const [path, name] of [
  ["/", "startseite"],
  ["/app", "grower-hub"],
  ["/strains", "sorten"],
  ["/clubs", "clubs"],
  ["/app/tagebuch", "tagebuch"],
  ["/kitchen", "kitchen"],
]) {
  await page.goto(base + path, { waitUntil: "networkidle" });
  await page.waitForTimeout(250);
  await page.screenshot({
    path: `artifacts/${name}-mobil.png`,
    fullPage: true,
  });
  console.log(
    "mobile",
    path,
    "width",
    await page.evaluate(() => [
      innerWidth,
      document.documentElement.scrollWidth,
    ]),
  );
}
console.log("ERRORS", JSON.stringify(errors, null, 2));
console.log("HOSTS", [...hosts]);
await browser.close();
