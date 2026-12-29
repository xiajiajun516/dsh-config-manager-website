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

  test('changelog index lists releases with summaries, highlights and detail links', async ({ page }) => {
    const problems = trackPageProblems(page);
    await goto(page, '/en/changelog/');
    await expect(page.locator('h1')).toBeVisible();
    const cards = page.locator('.dcm-release');
    const count = await cards.count();
    expect(count).toBe(30);

    const firstTag = (await cards.first().locator('.dcm-release__tag').innerText()).trim();
    expect(firstTag).toMatch(/^v\d+\.\d+\.\d+/);
    const firstCard = cards.first();
    await expect(firstCard.locator('.dcm-release__summary')).toBeVisible();
    const summary = await firstCard.locator('.dcm-release__summary').innerText();
    expect(summary).toContain('Summary');
    expect(summary.length).toBeGreaterThan(60);
    await expect(firstCard.locator('.dcm-release__highlights li').first()).toBeVisible();
    expect(await firstCard.locator('.dcm-release__highlights li').count()).toBeGreaterThan(0);

    // The index must stay compact: full release bodies live on detail pages only.
    await expect(page.locator('.dcm-release__body')).toHaveCount(0);

    const detailLinks = cards.locator('.dcm-release__link--detail');
    expect(await detailLinks.count()).toBe(count);
    const detailHrefs = await detailLinks.evaluateAll((els) =>
      els.map((el) => el.getAttribute('href') ?? '')
    );
    for (const href of detailHrefs) {
      expect(href).toMatch(new RegExp(`^${BASE_PATH}/en/changelog/v[^/]+/$`));
    }
    expect(new Set(detailHrefs).size).toBe(count);

    const links = cards.locator('.dcm-release__foot a[target="_blank"]');
    expect(await links.count()).toBe(count);
    for (let i = 0; i < count; i++) {
      const link = links.nth(i);
      const href = await link.getAttribute('href');
      expect(href).toMatch(/^https:\/\/github\.com\/xiajiajun516\/dsh-config-manager\/releases\/tag\//);
      expect(await link.getAttribute('target')).toBe('_blank');
      expect(await link.getAttribute('rel')).toContain('noopener');
    }
    expect(problems.errors).toEqual([]);
  });

  test('every release has a localized detail page with the full body', async ({ page, request }) => {
    for (const locale of ['en', 'zh-cn']) {
      await goto(page, `/${locale}/changelog/`);
      const links = page.locator('.dcm-release__link--detail');
      const count = await links.count();
      expect(count, `${locale} changelog detail links`).toBe(30);
      const hrefs = await links.evaluateAll((els) => els.map((el) => el.getAttribute('href') ?? ''));
      expect(new Set(hrefs).size).toBe(30);
      for (const href of hrefs) {
        const response = await request.get(href);
        expect(response.status(), `GET ${href}`).toBe(200);
        const html = await response.text();
        const tag = decodeURIComponent(href.split('/').filter(Boolean).pop() ?? '');
        expect(html).toContain('dcm-release__tag');
        expect(html).toContain(`>${tag}</h1>`);
        expect(html).toContain('dcm-release__body');
        expect(html).toContain('dcm-release-nav');
        expect(html).toContain(`/dsh-config-manager-website/${locale}/changelog/${tag}/`);
      }
    }
  });

  test('English index digests contain no Chinese and both locales share releases, dates and links', async ({
    page,
  }) => {
    await goto(page, '/en/changelog/');
    const enDigests = await page.locator('.dcm-release__digest').allInnerTexts();
    expect(enDigests.length).toBe(30);
    for (const text of enDigests) {
      expect(text, `CJK text found in English index digest: ${text.slice(0, 80)}`).not.toMatch(
        /[\u3400-\u9fff]/
      );
    }
    const enTags = await page.locator('.dcm-release__tag').allInnerTexts();
    const enDates = await page
      .locator('.dcm-release__date time')
      .evaluateAll((els) => els.map((el) => el.getAttribute('datetime')));
    const enLinks = await page
      .locator('.dcm-release__foot a[target="_blank"]')
      .evaluateAll((els) => els.map((el) => el.getAttribute('href')));

    await goto(page, '/zh-cn/changelog/');
    const zhTags = await page.locator('.dcm-release__tag').allInnerTexts();
    const zhDates = await page
      .locator('.dcm-release__date time')
      .evaluateAll((els) => els.map((el) => el.getAttribute('datetime')));
    const zhLinks = await page
      .locator('.dcm-release__foot a[target="_blank"]')
      .evaluateAll((els) => els.map((el) => el.getAttribute('href')));
    expect(zhTags).toEqual(enTags);
    expect(zhDates).toEqual(enDates);
    expect(zhLinks).toEqual(enLinks);

    const zhDigests = await page.locator('.dcm-release__digest').allInnerTexts();
    expect(zhDigests.length).toBe(30);
    expect(zhDigests.every((text) => /[\u3400-\u9fff]/.test(text))).toBe(true);
  });

  test('release detail page shows full notes, SEO metadata and navigation', async ({ page }) => {
    const problems = trackPageProblems(page);
    await goto(page, '/en/changelog/v0.20.0/');
    await expect(page.locator('h1')).toHaveText('v0.20.0');
    const body = page.locator('.dcm-release__body');
    await expect(body).toBeVisible();
    const bodyText = await body.innerText();
    expect(bodyText.length).toBeGreaterThan(1000);
    expect(bodyText).toContain('Added');

    await expect(page).toHaveTitle('v0.20.0 · Changelog · DSH Config Manager');
    const metaDescription = await page.locator('meta[name="description"]').getAttribute('content');
    expect(metaDescription).toContain('v0.20.0: Multi-host Git presets');
    expect(metaDescription).not.toMatch(/[\u3400-\u9fff]/);

    await expect(page.locator('link[rel="canonical"]')).toHaveAttribute(
      'href',
      /\/dsh-config-manager-website\/en\/changelog\/v0\.20\.0\/$/
    );
    await expect(page.locator('link[hreflang="zh-CN"]')).toHaveAttribute(
      'href',
      /\/dsh-config-manager-website\/zh-cn\/changelog\/v0\.20\.0\/$/
    );
    await expect(page.locator('link[hreflang="en"]')).toHaveAttribute(
      'href',
      /\/dsh-config-manager-website\/en\/changelog\/v0\.20\.0\/$/
    );
    await expect(page.locator('link[hreflang="x-default"]')).toHaveAttribute(
      'href',
      /\/dsh-config-manager-website\/en\/changelog\/v0\.20\.0\/$/
    );
    await expect(page.locator('.dcm-breadcrumbs a[href$="/en/changelog/"]')).toBeVisible();

    const releaseLink = page.locator('.dcm-release__foot a[target="_blank"]');
    await expect(releaseLink).toHaveAttribute(
      'href',
      'https://github.com/xiajiajun516/dsh-config-manager/releases/tag/v0.20.0'
    );
    await expect(releaseLink).toHaveAttribute('rel', /noopener/);

    const bodyLinks = body.locator('a');
    const bodyLinkCount = await bodyLinks.count();
    expect(bodyLinkCount).toBeGreaterThan(0);
    for (let i = 0; i < bodyLinkCount; i++) {
      const href = await bodyLinks.nth(i).getAttribute('href');
      expect(href).toMatch(/^https:\/\//);
      expect(await bodyLinks.nth(i).getAttribute('rel')).toContain('noopener');
    }

    const nav = page.locator('nav[aria-label="Release navigation"]');
    await expect(nav).toBeVisible();
    await expect(nav.locator('a[href$="/en/changelog/"]')).toHaveAttribute(
      'href',
      `${BASE_PATH}/en/changelog/`
    );
    await expect(nav.locator('a[href$="/en/changelog/v0.19.3/"]')).toBeVisible();
    expect(problems.errors).toEqual([]);
  });

  test('Chinese changelog index and detail include localized release content', async ({ page }) => {
    await goto(page, '/zh-cn/changelog/');
    const firstCard = page.locator('.dcm-release').first();
    await expect(firstCard.locator('.dcm-release__tag')).toHaveText(/^v\d+\.\d+\.\d+/);
    const tag = (await firstCard.locator('.dcm-release__tag').innerText()).trim();
    await expect(firstCard.locator('.dcm-release__summary')).toContainText('摘要');
    await expect(firstCard.locator('.dcm-release__highlights')).toContainText('主要更新');
    const detailHref = await firstCard.locator('.dcm-release__link--detail').getAttribute('href');
    expect(detailHref).toBe(`${BASE_PATH}/zh-cn/changelog/${tag}/`);

    await page.goto(detailHref!);
    await expect(page.locator('html')).toHaveAttribute('lang', 'zh-CN');
    await expect(page.locator('h1')).toHaveText(tag);
    const body = await page.locator('.dcm-release__body').innerText();
    expect(body.length).toBeGreaterThan(1000);
    expect(body).toContain('新增');
    const metaDescription = await page.locator('meta[name="description"]').getAttribute('content');
    expect(metaDescription).toContain(`${tag}: 多 Git 托管方预设`);
    await expect(page.locator('link[rel="canonical"]')).toHaveAttribute(
      'href',
      `https://xiajiajun516.github.io${BASE_PATH}/zh-cn/changelog/${tag}/`
    );
  });
});
