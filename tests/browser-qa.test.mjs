import { test, before, after } from 'node:test';
import assert from 'node:assert/strict';
import { chromium } from 'playwright';

let browser;

before(async () => {
  browser = await chromium.launch({ headless: true });
});

after(async () => {
  await browser?.close();
});

async function mockPublicSupabase(page, projects = []) {
  await page.route('**/rest/v1/site_settings*', route => route.fulfill({
    status: 200,
    contentType: 'application/json',
    body: JSON.stringify({ value: { accentColor: '#48A9FF', backgroundColor: '#0B1220', animations: false } })
  }));
  await page.route('**/rest/v1/portfolio_projects*', route => route.fulfill({
    status: 200,
    contentType: 'application/json',
    body: JSON.stringify(projects)
  }));
}

test('public portfolio loads database projects and applies saved theme', async () => {
  const page = await browser.newPage();
  await mockPublicSupabase(page, [
    { id: 1, title: 'Featured identity', image_url: 'https://example.com/one.jpg', category: 'Branding', featured: true, display_order: 1 },
    { id: 2, title: 'Motion study', image_url: 'https://example.com/two.jpg', category: 'Video', featured: false, display_order: 2 }
  ]);
  await page.goto('http://127.0.0.1:4173/', { waitUntil: 'domcontentloaded' });
  await page.waitForSelector('#portfolio-gallery .portfolio-card');
  assert.equal(await page.locator('#portfolio-gallery .portfolio-card').count(), 2);
  assert.equal(await page.locator('#portfolio-gallery').innerText().then(t => t.includes('Featured identity')), true);
  assert.equal(await page.locator('html').evaluate(el => getComputedStyle(el).getPropertyValue('--lime').trim()), '#48A9FF');
  await page.close();
});

test('featured and category portfolio filters show matching projects', async () => {
  const page = await browser.newPage();
  await mockPublicSupabase(page, [
    { id: 1, title: 'Featured identity', image_url: 'https://example.com/one.jpg', category: 'Branding', featured: true, display_order: 1 },
    { id: 2, title: 'Motion study', image_url: 'https://example.com/two.jpg', category: 'Video', featured: false, display_order: 2 },
    { id: 3, title: 'Brand guide', image_url: 'https://example.com/three.jpg', category: 'Branding', featured: false, display_order: 3 }
  ]);
  await page.goto('http://127.0.0.1:4173/', { waitUntil: 'domcontentloaded' });
  await page.waitForSelector('#portfolio-gallery .portfolio-card');
  await page.locator('.filter-btn[data-filter="featured"]').click();
  assert.equal(await page.locator('#portfolio-gallery .portfolio-card').count(), 1);
  await page.locator('.filter-btn[data-filter="category:Branding"]').click();
  assert.equal(await page.locator('#portfolio-gallery .portfolio-card').count(), 2);
  await page.close();
});

test('language toggle switches Arabic RTL and restores English', async () => {
  const page = await browser.newPage();
  await mockPublicSupabase(page);
  await page.goto('http://127.0.0.1:4173/', { waitUntil: 'domcontentloaded' });
  await page.locator('#language-toggle').click();
  assert.equal(await page.locator('html').getAttribute('lang'), 'ar');
  assert.equal(await page.locator('html').getAttribute('dir'), 'rtl');
  assert.equal(await page.locator('#language-toggle').innerText(), 'English');
  await page.locator('#language-toggle').click();
  assert.equal(await page.locator('html').getAttribute('lang'), 'en');
  assert.equal(await page.locator('html').getAttribute('dir'), 'ltr');
  await page.close();
});

test('mobile navigation opens and closes accessibly', async () => {
  const page = await browser.newPage({ viewport: { width: 390, height: 844 } });
  await mockPublicSupabase(page);
  await page.goto('http://127.0.0.1:4173/', { waitUntil: 'domcontentloaded' });
  const toggle = page.locator('#nav-toggle');
  assert.equal(await toggle.isVisible(), true);
  await toggle.click();
  assert.equal(await toggle.getAttribute('aria-expanded'), 'true');
  assert.equal(await page.locator('#site-nav').isVisible(), true);
  await page.locator('#site-nav a[href="#about"]').click();
  assert.equal(await toggle.getAttribute('aria-expanded'), 'false');
  await page.close();
});

test('admin page remains behind login and displays invalid-credential feedback', async () => {
  const page = await browser.newPage();
  await page.route('**/auth/v1/token?grant_type=password', route => route.fulfill({
    status: 400,
    contentType: 'application/json',
    body: JSON.stringify({ code: 400, error_code: 'invalid_credentials', msg: 'Invalid login credentials' })
  }));
  await page.goto('http://127.0.0.1:4173/admin.html', { waitUntil: 'domcontentloaded' });
  await page.waitForSelector('#login-panel:not([hidden])');
  assert.equal(await page.locator('#dashboard').isVisible(), false);
  await page.locator('#login-email').fill('qa@example.com');
  await page.locator('#login-password').fill('Invalid-Test-Password-123!');
  await page.locator('#login-form button[type="submit"]').click();
  await page.waitForFunction(() => document.querySelector('#login-message')?.textContent.includes('Invalid login credentials'));
  assert.equal(await page.locator('#login-panel').isVisible(), true);
  await page.close();
});
