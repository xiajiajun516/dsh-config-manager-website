import { test, expect } from '@playwright/test';
import { BASE_PATH, goto, trackPageProblems } from './helpers';

const NAV_TARGETS = [
  '/en/features/',
  '/en/docs/introduction/',
  '/en/developers/',
  '/en/changelog/',
  '/en/community/',
];

test.describe('site routes, navigation, home interactions and changelog', () => {
  test('English homepage loads with landmarks and a localized document', async ({ page }) => {
    const problems = trackPageProblems(page);
    await goto(page, '/en/');
    await expect(page.locator('html')).toHaveAttribute('lang', 'en');
    await expect(page.locator('h1')).toBeVisible();
    await expect(page.locator('header.site-header')).toBeVisible();
    await expect(page.locator('main#main-content')).toBeVisible();
    await expect(page.locator('footer.site-footer')).toBeVisible();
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
      await page.locator(`.main-nav a[href="${BASE_PATH}${target}"]`).click();
      await expect(page).toHaveURL(new RegExp(`${target.replace(/[.*+?^${}()|[\]\\]/g, '\\$&')}$`));
      await expect(page.locator('h1')).toBeVisible();
    }
    expect(problems.errors).toEqual([]);
    expect(problems.failedLocalRequests).toEqual([]);
  });

  test('homepage export-policy chips, stage slider and FAQ accordion work', async ({ page }) => {
    const problems = trackPageProblems(page);
    await goto(page, '/en/');

    // Export secrets automatically turns on encryption and disables plain mode
    const secretsSwitch = page.locator('[data-switch="secrets"]');
    await secretsSwitch.click();
    await expect(secretsSwitch).toHaveAttribute('aria-checked', 'true');
    await expect(page.locator('.seg-btn[data-encrypt="on"]')).toHaveAttribute('aria-pressed', 'true');
    await expect(page.locator('.seg-btn[data-encrypt="off"]')).toBeDisabled();
    await expect(page.locator('[data-policy-text]')).toContainText('scrypt + AES-256-GCM');

    // Stage slider updates narrative and active fragment
    await page.locator('.rail-name[data-stage="2"]').click();
    await expect(page.locator('#how-title')).toContainText('preview');
    await expect(page.locator('#how-frags .frag').nth(2)).toHaveClass(/is-on/);

    // FAQ accordion keeps only one item open at a time
    const firstFaq = page.locator('#faq-vb-0');
    const secondFaq = page.locator('#faq-vb-1');
    await expect(firstFaq).toHaveAttribute('aria-expanded', 'true');
    await secondFaq.click();
    await expect(secondFaq).toHaveAttribute('aria-expanded', 'true');
    await expect(firstFaq).toHaveAttribute('aria-expanded', 'false');

    // Hero quick-install tabs switch command & copy target
    const heroInstall = page.locator('[data-switcher="hero-install"]');
    await heroInstall.locator('[role="tab"]').nth(1).click();
    await expect(heroInstall.locator('[data-switcher-cmd]')).toContainText('npm install -g dsh-config-manager');
    await expect(heroInstall.locator('[data-switcher-copy]')).toHaveAttribute('data-copy', /--omit=peer/);

    // CLI explorer tabs switch command & output description
    const cliExplorer = page.locator('[data-switcher="cli-explorer"]');
    await cliExplorer.locator('[role="tab"]').nth(1).click();
    await expect(cliExplorer.locator('[data-switcher-cmd]')).toContainText('dcm verify');

    // Collapsible comparison table opens cleanly
    const compare = page.locator('.compare-details');
    await compare.locator('.compare-summary').click();
    await expect(compare).toHaveAttribute('open', '');
    await expect(compare.locator('table')).toBeVisible();

    // Verify hero control chips never overlap the quick-install widget
    for (const vp of [
      { width: 1440, height: 900 },
      { width: 1024, height: 768 },
    ]) {
      await page.setViewportSize(vp);
      const installBox = await heroInstall.boundingBox();
      expect(installBox).not.toBeNull();
      const chips = page.locator('.control-chip');
      const chipCount = await chips.count();
      expect(chipCount).toBe(3);
      for (let i = 0; i < chipCount; i++) {
        const chipBox = await chips.nth(i).boundingBox();
        expect(chipBox).not.toBeNull();
        const overlapsX =
          chipBox!.x < installBox!.x + installBox!.width &&
          chipBox!.x + chipBox!.width > installBox!.x;
        const overlapsY =
          chipBox!.y < installBox!.y + installBox!.height &&
          chipBox!.y + chipBox!.height > installBox!.y;
        expect(
          overlapsX && overlapsY,
          `chip ${i} overlaps hero-install at ${vp.width}x${vp.height}`
        ).toBe(false);
      }
    }

    expect(problems.errors).toEqual([]);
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

  test('compact changelog lists latest release plus 11 recent releases with GitHub links', async ({ page }) => {
    const problems = trackPageProblems(page);
    await goto(page, '/en/changelog/');
    await expect(page.locator('h1')).toBeVisible();
    await expect(page.locator('.release-latest')).toBeVisible();
    await expect(page.locator('.release-latest .release-tag')).toHaveText(/^v\d+\.\d+\.\d+/);

    const items = page.locator('.release-item');
    await expect(items).toHaveCount(11);

    const enLatestSummary = await page.locator('.release-latest-summary').innerText();
    expect(enLatestSummary).not.toMatch(/[\u3400-\u9fff]/);
    const enItemSummaries = await page.locator('.release-item-summary').allInnerTexts();
    for (const text of enItemSummaries) {
      expect(text, `CJK text in English changelog summary: ${text.slice(0, 80)}`).not.toMatch(/[\u3400-\u9fff]/);
    }

    // Expandable highlights toggle works
    const toggle = items.first().locator('[data-release-toggle]');
    await toggle.click();
    await expect(toggle).toHaveAttribute('aria-expanded', 'true');
    await expect(items.first().locator('.release-highlights')).toBeVisible();

    const ghAll = page.locator('.release-more a[target="_blank"]');
    await expect(ghAll).toHaveAttribute('href', 'https://github.com/xiajiajun516/dsh-config-manager/releases');
    expect(problems.errors).toEqual([]);
  });

  test('Chinese changelog renders localized summaries matching English tag sequence', async ({ page }) => {
    await goto(page, '/en/changelog/');
    const enTags = await page.locator('.release-tag').allInnerTexts();

    await goto(page, '/zh-cn/changelog/');
    await expect(page.locator('html')).toHaveAttribute('lang', 'zh-CN');
    const zhTags = await page.locator('.release-tag').allInnerTexts();
    expect(zhTags).toEqual(enTags);
    const zhLatestSummary = await page.locator('.release-latest-summary').innerText();
    expect(zhLatestSummary).toMatch(/[\u3400-\u9fff]/);
  });

  test('community pages show verified Discord, GitHub Sponsors, loaded WeChat QR, and footer links', async ({ page }) => {
    const problems = trackPageProblems(page);
    for (const route of ['/zh-cn/community/', '/en/community/']) {
      await goto(page, route);
      await expect(page.locator('.channel-row[href="https://discord.gg/bQRM3YVTKw"]')).toBeVisible();
      await expect(page.locator('#support a[href="https://github.com/sponsors/xiajiajun516"]')).toBeVisible();
      const qr = page.locator('#support img.support-qr-img');
      await qr.scrollIntoViewIfNeeded();
      await expect(qr).toBeVisible();
      const naturalWidth = await qr.evaluate((el) => (el as HTMLImageElement).naturalWidth);
      expect(naturalWidth, `QR image did not load on ${route}`).toBeGreaterThan(0);
      await expect(page.locator('footer .footer-links a[href="https://discord.gg/bQRM3YVTKw"]')).toBeVisible();
      await expect(page.locator(`footer .footer-links a[href="${BASE_PATH}${route}#support"]`)).toBeVisible();
    }
    expect(problems.errors).toEqual([]);
    expect(problems.failedLocalRequests).toEqual([]);
  });
});
