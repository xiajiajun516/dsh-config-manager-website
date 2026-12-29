import { test, expect } from '@playwright/test';
import { BASE_PATH, goto, trackPageProblems } from './helpers';

const NAV_TARGETS = [
  '/en/features/',
  '/en/docs/introduction/',
  '/en/developers/architecture-overview/',
  '/en/changelog/',
  '/en/community/',
];

test.describe('site routes, navigation and changelog', () => {
  test('English homepage loads with landmarks and a localized document', async ({ page }) => {
    const problems = trackPageProblems(page);
    await goto(page, '/en/');
    await expect(page.locator('html')).toHaveAttribute('lang', 'en');
    await expect(page.locator('h1')).toBeVisible();
    await expect(page.locator('header.dcm-header')).toBeVisible();
    await expect(page.locator('main#main-content')).toBeVisible();
    await expect(page.locator('footer.dcm-footer')).toBeVisible();
    await expect(page).toHaveTitle(/DSH Config Manager/);
    expect(problems.errors).toEqual([]);
    expect(problems.failedLocalRequests).toEqual([]);
  });

  test('Chinese homepage loads with zh-CN document language', async ({ page }) => {
    const problems = trackPageProblems(page);
    await goto(page, '/zh-cn/');
    await expect(page.locator('html')).toHaveAttribute('lang', 'zh-CN');
    await expect(page.locator('h1')).toBeVisible();
    await expect(page).toHaveTitle(/DSH Config Manager/);
    expect(problems.errors).toEqual([]);
    expect(problems.failedLocalRequests).toEqual([]);
  });

  test('header navigation reaches every primary English destination', async ({ page }) => {
    const problems = trackPageProblems(page);
    await goto(page, '/en/');
    for (const target of NAV_TARGETS) {
      await page.locator(`.dcm-nav a[href="${BASE_PATH}${target}"]`).click();
      await expect(page).toHaveURL(new RegExp(`${target.replace(/[.*+?^${}()|[\]\\]/g, '\\$&')}$`));
      await expect(page.locator('h1')).toBeVisible();
    }
    expect(problems.errors).toEqual([]);
    expect(problems.failedLocalRequests).toEqual([]);
  });

  test('deep routes support direct access and browser reload', async ({ page }) => {
    const problems = trackPageProblems(page);
    await goto(page, '/zh-cn/docs/sync-guide/');
    await expect(page.locator('html')).toHaveAttribute('lang', 'zh-CN');
    await expect(page.locator('h1')).toBeVisible();
    const reload = await page.reload({ waitUntil: 'load' });
    expect(reload?.status()).toBe(200);
    await expect(page.locator('h1')).toBeVisible();
    expect(problems.errors).toEqual([]);
    expect(problems.failedLocalRequests).toEqual([]);
  });

  test('unknown route renders the bilingual 404 page', async ({ page }) => {
    const response = await page.goto(`${BASE_PATH}/this-route-does-not-exist/`, { waitUntil: 'load' });
    expect(response?.status()).toBe(404);
    await expect(page.locator('h1')).toContainText('Page not found');
    const zhLink = page.locator(`a[href="${BASE_PATH}/zh-cn/"]`);
    const enLink = page.locator(`a[href="${BASE_PATH}/en/"]`);
    await expect(zhLink).toBeVisible();
    await expect(enLink).toBeVisible();
    await enLink.click();
    await expect(page).toHaveURL(new RegExp(`${BASE_PATH}/en/$`));
    await expect(page.locator('h1')).toBeVisible();
  });

  test('changelog renders full release bodies and safe external links', async ({ page }) => {
    const problems = trackPageProblems(page);
    await goto(page, '/en/changelog/');
    await expect(page.locator('h1')).toBeVisible();
    const cards = page.locator('.dcm-release');
    const count = await cards.count();
    expect(count).toBeGreaterThanOrEqual(30);

    const firstTag = (await cards.first().locator('.dcm-release__tag').innerText()).trim();
    expect(firstTag).toMatch(/^v\d+\.\d+\.\d+/);
    const firstBody = await cards.first().locator('.dcm-release__body').innerText();
    expect(firstBody.length).toBeGreaterThan(1000);
    expect(firstBody).toContain('Added');

    const links = cards.locator('.dcm-release__foot a');
    expect(await links.count()).toBe(count);
    for (let i = 0; i < count; i++) {
      const link = links.nth(i);
      const href = await link.getAttribute('href');
      expect(href).toMatch(/^https:\/\/github\.com\/xiajiajun516\/dsh-config-manager\/releases\/tag\//);
      expect(await link.getAttribute('target')).toBe('_blank');
      expect(await link.getAttribute('rel')).toContain('noopener');
    }

    const bodyLinks = cards.first().locator('.dcm-release__body a');
    const bodyLinkCount = await bodyLinks.count();
    expect(bodyLinkCount).toBeGreaterThan(0);
    for (let i = 0; i < bodyLinkCount; i++) {
      const href = await bodyLinks.nth(i).getAttribute('href');
      expect(href).toMatch(/^https:\/\//);
      expect(await bodyLinks.nth(i).getAttribute('rel')).toContain('noopener');
    }
    expect(problems.errors).toEqual([]);
  });

  test('Chinese changelog includes localized release content', async ({ page }) => {
    await goto(page, '/zh-cn/changelog/');
    const firstCard = page.locator('.dcm-release').first();
    await expect(firstCard.locator('.dcm-release__tag')).toHaveText(/^v\d+\.\d+\.\d+/);
    const body = await firstCard.locator('.dcm-release__body').innerText();
    expect(body.length).toBeGreaterThan(1000);
    expect(body).toContain('新增');
  });
});
