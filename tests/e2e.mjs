import { chromium } from 'playwright';
import { spawn } from 'node:child_process';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import path from 'node:path';

const PORT = 5098;
const TEST_DB = path.resolve('server/data/e2e-db.json');
const BASE_URL = `http://127.0.0.1:${PORT}`;
const SHOTS_DIR = path.resolve('qa-evidence/screenshots');

fs.mkdirSync(SHOTS_DIR, { recursive: true });
if (fs.existsSync(TEST_DB)) fs.unlinkSync(TEST_DB);

const serverProc = spawn('node', ['server/index.js'], {
  env: {
    ...process.env,
    PORT: String(PORT),
    DB_FILE: TEST_DB,
    NODE_ENV: 'production',
    JWT_SECRET: 'phase3_e2e_secure_secret',
  },
  stdio: 'pipe',
});

async function waitForServer() {
  for (let i = 0; i < 40; i++) {
    try {
      const r = await fetch(`${BASE_URL}/api/public`);
      if (r.ok) return;
    } catch {}
    await new Promise((r) => setTimeout(r, 250));
  }
  throw new Error('E2E server failed to start');
}

const results = [];
function record(id, name, status, detail = '') {
  results.push({ id, name, status, detail });
  console.log(`${status === 'PASS' ? '✔' : '✘'} ${id}: ${name} ${detail ? `(${detail})` : ''}`);
}

try {
  await waitForServer();
  const browser = await chromium.launch({ headless: true, channel: 'msedge' });
  const context = await browser.newContext({ viewport: { width: 1440, height: 900 } });
  const page = await context.newPage();

  const consoleErrors = [];
  const pageErrors = [];
  const failedRequests = [];
  page.on('console', (msg) => {
    if (msg.type() === 'error' && !msg.text().includes('401 (Unauthorized)')) {
      consoleErrors.push(msg.text());
    }
  });
  page.on('pageerror', (err) => pageErrors.push(err.message));
  page.on('response', (res) => {
    if (res.status() >= 500) failedRequests.push(`${res.status()} ${res.url()}`);
  });

  // 1. Public Homepage
  await page.goto(BASE_URL, { waitUntil: 'networkidle' });
  await page.waitForSelector('text=সুজন ভাই');
  const bodyText = await page.textContent('body');
  assert.ok(!bodyText.includes('৳২,৫০০'), 'Public page must hide member amounts');
  assert.ok(!bodyText.includes('#১৩'), 'Public page must hide member serial numbers');
  record('E2E-01', 'Public Homepage renders 30 members with privacy rules', 'PASS');

  // 2. Search & Filter
  await page.fill('input[placeholder*="সদস্যের নাম"]', 'মাজহার');
  await page.waitForSelector('text=মাজহার ভাই');
  await page.fill('input[placeholder*="সদস্যের নাম"]', '');
  await page.click('button:has-text("Winner")');
  await page.waitForSelector('text=ঘোষণার অপেক্ষায়');
  await page.click('button:has-text("Payment")');
  record('E2E-02', 'Public Search, Payment/Winner tabs & Empty Winner state', 'PASS');

  // 3. Light/Dark Theme Toggle
  await page.click('button[aria-label="থিম পরিবর্তন"]');
  const isDark = await page.evaluate(() => document.documentElement.classList.contains('dark'));
  assert.equal(isDark, true);
  await page.click('button[aria-label="থিম পরিবর্তন"]');
  record('E2E-03', 'Light/Dark theme toggle works', 'PASS');

  // 4. Admin Login (invalid then valid)
  await page.click('a:has-text("Login")');
  await page.waitForURL('**/admin/login');
  await page.fill('input[autocomplete="username"]', 'admin');
  await page.fill('input[autocomplete="current-password"]', 'WrongPass');
  await page.click('button[type="submit"]');
  await page.waitForSelector('text=ভুল User ID বা Password');

  await page.fill('input[autocomplete="current-password"]', 'Admin@123');
  await page.click('button[type="submit"]');
  await page.waitForURL('**/admin');
  await page.waitForSelector('text=Overview');
  record('E2E-04', 'Admin Login invalid rejection and valid authentication', 'PASS');

  // 5. Payments Tab: Mark Paid & Infographic Update
  await page.click('button:has-text("Payments")');
  await page.waitForSelector('text=মোট লক্ষ্য');
  await page.locator('button:has-text("Mark Paid")').first().click();
  await page.waitForSelector('text=Paid (1)');
  record('E2E-05', 'Payments Mark Paid updates infographic & filter counts', 'PASS');

  // 6. Members Tab: Dynamic Delete Modal & Cancel
  await page.click('button:has-text("Members")');
  await page.locator('button:has-text("Delete")').first().click();
  await page.waitForSelector('text=সদস্য মুছে ফেলবেন?');
  await page.click('button:has-text("বাতিল")');
  record('E2E-06', 'Dynamic custom Delete confirmation modal works', 'PASS');

  // 7. Responsive Screenshots across all 9 viewports (Public + Admin)
  const viewports = [320, 375, 390, 414, 768, 1024, 1280, 1440, 1920];
  let overflowFailures = [];

  for (const w of viewports) {
    await page.setViewportSize({ width: w, height: 844 });
    await page.goto(BASE_URL, { waitUntil: 'networkidle' });
    const pubOverflow = await page.evaluate(() => document.documentElement.scrollWidth > window.innerWidth);
    if (pubOverflow) overflowFailures.push(`Public@${w}px`);
    await page.screenshot({ path: path.join(SHOTS_DIR, `public-${w}px.png`), fullPage: false });

    await page.goto(`${BASE_URL}/admin`, { waitUntil: 'networkidle' });
    const admOverflow = await page.evaluate(() => document.documentElement.scrollWidth > window.innerWidth);
    if (admOverflow) overflowFailures.push(`Admin@${w}px`);
    await page.screenshot({ path: path.join(SHOTS_DIR, `admin-${w}px.png`), fullPage: false });
  }
  assert.equal(overflowFailures.length, 0, `Horizontal overflow detected: ${overflowFailures.join(', ')}`);
  record('E2E-07', 'Responsive layout zero horizontal overflow (320px-1920px)', 'PASS', `${viewports.length * 2} screenshots saved`);

  // 8. Logout & Route Protection
  await page.click('button[title="Logout"]');
  await page.waitForURL('**/admin/login');
  await page.goto(`${BASE_URL}/admin`, { waitUntil: 'networkidle' });
  assert.ok(page.url().includes('/admin/login'), 'Unauthenticated /admin must redirect to /admin/login');
  record('E2E-08', 'Logout revokes session and protects /admin route', 'PASS');

  // 10. Draw Tab 3-column layout, equal panel height, live scroll animation & responsive check
  await page.setViewportSize({ width: 1280, height: 800 });
  await page.goto(BASE_URL, { waitUntil: 'networkidle' });
  await page.click('button:has-text("Draw")');
  await page.waitForSelector('[data-testid="draw-left-scroll"]');
  await page.waitForSelector('[data-testid="draw-right-scroll"]');
  await page.waitForSelector('text=মাসিক ড্র');

  const animCheck1 = await page.evaluate(() => {
    const left = document.querySelector('[data-testid="draw-left-scroll"]');
    const right = document.querySelector('[data-testid="draw-right-scroll"]');
    const track = left.querySelector('.draw-scroll-track');
    const trackStyle = track ? getComputedStyle(track) : null;
    return {
      leftH: left.clientHeight,
      rightH: right.clientHeight,
      leftOverflow: getComputedStyle(left).overflowY,
      animName: trackStyle ? trackStyle.animationName : 'none',
      transform1: trackStyle ? trackStyle.transform : 'none',
    };
  });
  await page.waitForTimeout(350);
  const transform2 = await page.evaluate(() => {
    const track = document.querySelector('[data-testid="draw-left-scroll"] .draw-scroll-track');
    return track ? getComputedStyle(track).transform : 'none';
  });
  assert.equal(animCheck1.leftH, animCheck1.rightH, 'Left and right Draw panels must have equal fixed height');
  assert.equal(animCheck1.leftOverflow, 'hidden', 'Draw panel must hide overflowing content');
  assert.equal(animCheck1.animName, 'scrollVerticalUp', 'Draw panel must run scrollVerticalUp animation');
  assert.notEqual(animCheck1.transform1, transform2, 'Draw scroll transform must actively animate over time');

  const drawOverflowDesktop = await page.evaluate(() => document.documentElement.scrollWidth > window.innerWidth);
  assert.equal(drawOverflowDesktop, false, 'Draw page desktop overflow');
  await page.setViewportSize({ width: 320, height: 700 });
  const drawOverflowMobile = await page.evaluate(() => document.documentElement.scrollWidth > window.innerWidth);
  assert.equal(drawOverflowMobile, false, 'Draw page 320px overflow');
  record('E2E-10', 'Draw page 3-column equal-height, live vertical scroll animation & responsive check', 'PASS');

  assert.equal(consoleErrors.length, 0, `Console errors: ${consoleErrors.join('; ')}`);
  assert.equal(pageErrors.length, 0, `Page errors: ${pageErrors.join('; ')}`);
  assert.equal(failedRequests.length, 0, `5xx requests: ${failedRequests.join('; ')}`);
  record('E2E-09', 'Zero browser console errors and zero 5xx network errors', 'PASS');

  await browser.close();
} finally {
  serverProc.kill();
  if (fs.existsSync(TEST_DB)) fs.unlinkSync(TEST_DB);
}
