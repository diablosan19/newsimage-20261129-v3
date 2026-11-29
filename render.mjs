// Screenshots page.html (1024x1024) into entry.png (JPEG bytes, q82)
// plus a full-size preview. Run from the repo directory: node render.mjs
import { chromium } from 'playwright-core';
import { statSync } from 'node:fs';

const SHELL =
  process.env.HOME +
  '/.cache/ms-playwright/chromium_headless_shell-1200/chrome-headless-shell-linux64/chrome-headless-shell';

const browser = await chromium.launch({ executablePath: SHELL });
const page = await browser.newPage({ viewport: { width: 1024, height: 1024 } });
await page.goto('file://' + process.cwd() + '/page.html', { waitUntil: 'load' });
await page.waitForFunction(() => window.__shotReady === true, null, { timeout: 20000 });
await page.waitForTimeout(200);
await page.screenshot({ path: 'entry.png', type: 'jpeg', quality: 82 });
await page.screenshot({ path: 'preview-1024.jpg', type: 'jpeg', quality: 82 });
await browser.close();

for (const f of ['entry.png', 'preview-1024.jpg']) {
  console.log(f, statSync(f).size, 'bytes');
}
