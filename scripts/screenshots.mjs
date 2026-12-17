import { chromium } from 'playwright-core';
import { mkdirSync } from 'node:fs';
import { dirname, join } from 'node:path';
import { fileURLToPath } from 'node:url';

const root = join(dirname(fileURLToPath(import.meta.url)), '..');
const out = join(root, 'screenshots');
mkdirSync(out, { recursive: true });

const exe =
  process.env.CHROMIUM_PATH ||
  `${process.env.HOME}/.cache/ms-playwright/chromium_headless_shell-1148/chrome-linux/headless_shell`;

const browser = await chromium.launch({ executablePath: exe });
const page = await browser.newPage({
  viewport: { width: 390, height: 844 },
  deviceScaleFactor: 2,
  isMobile: true,
  hasTouch: true,
  userAgent:
    'Mozilla/5.0 (Linux; Android 14; Redmi Note 14 5G) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/131.0 Mobile Safari/537.36',
});

const shot = async (name) => {
  await page.waitForTimeout(900);
  await page.screenshot({ path: join(out, `${name}.png`) });
  console.log(name);
};

const scrollTo = async (selector) => {
  await page.evaluate((sel) => {
    document.querySelector(sel)?.scrollIntoView({ behavior: 'instant', block: 'start' });
  }, selector);
  await page.waitForTimeout(1100);
};

await page.goto('http://127.0.0.1:4173/', { waitUntil: 'networkidle' });
await page.waitForTimeout(1200);
await shot('01-hero');

await scrollTo('#bemutatkozas');
await shot('02-bemutatkozas');

await scrollTo('#galeria');
await shot('03-galeria');

// Lightbox megnyitása az első képre koppintva
await page.locator('#galeria button[aria-label^="Kép nagyítása"]').first().tap();
await shot('04-galeria-nagyitas');
await page.keyboard.press('Escape');
await page.waitForTimeout(400);

await scrollTo('#velemenyek');
await shot('05-velemenyek');

await scrollTo('#kapcsolat');
await shot('06-kapcsolat');

await page.evaluate(() => window.scrollTo(0, document.body.scrollHeight));
await shot('07-lablec');

// Admin
await page.goto('http://127.0.0.1:4173/#/admin', { waitUntil: 'networkidle' });
await shot('08-admin-belepes');
await page.fill('input[type="password"]', 'zozi');
await page.tap('button[type="submit"]');
await shot('09-admin-kepkezeles');
await page.evaluate(() => window.scrollBy(0, 700));
await shot('10-admin-lista');

await browser.close();
console.log('kész');
