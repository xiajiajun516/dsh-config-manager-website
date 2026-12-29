import { test, expect } from '@playwright/test';
import { BASE_PATH, goto } from './helpers';

test.describe('Pagefind search', () => {
  test('English search returns only localized results and Enter navigates', async ({ page }) => {
    await goto(page, '/en/');
    await page.keyboard.press('Control+K');
    await expect(page.locator('#search-modal')).toBeVisible();
    const input = page.locator('#dcm-search-input');
    await expect(input).toBeFocused();

    await input.fill('backup');
    const results = page.locator('#dcm-search-listbox li[role="option"]');
    await expect(results.first()).toBeVisible({ timeout: 20_000 });

    const hrefs = await results.evaluateAll((els) => els.map((el) => (el as HTMLElement).dataset.url ?? ''));
    expect(hrefs.length).toBeGreaterThan(0);
    for (const href of hrefs) {
      expect(href, 'search result should stay under the base path and English locale').toContain(
        `${BASE_PATH}/en/`
      );
      expect(href).not.toContain('/zh-cn/');
    }

    await page.keyboard.press('ArrowDown');
    await expect(page.locator('#dcm-search-listbox li[role="option"][aria-selected="true"]')).toHaveCount(1);
    const activeHref = await page
      .locator('#dcm-search-listbox li[role="option"][aria-selected="true"]')
      .evaluate((el) => (el as HTMLElement).dataset.url ?? '');
    expect(activeHref).toContain(`${BASE_PATH}/en/`);

    await page.keyboard.press('Enter');
    await page.waitForURL((url) => url.pathname.startsWith(`${BASE_PATH}/en/`));
    await expect(page.locator('h1')).toBeVisible();
    await expect(page).toHaveURL(new RegExp(`${BASE_PATH}/en/`));
  });

  test('Chinese search returns only zh-cn results', async ({ page }) => {
    await goto(page, '/zh-cn/');
    await page.keyboard.press('Control+K');
    const input = page.locator('#dcm-search-input');
    await expect(input).toBeFocused();
    await input.fill('备份');
    const results = page.locator('#dcm-search-listbox li[role="option"]');
    await expect(results.first()).toBeVisible({ timeout: 20_000 });

    const hrefs = await results.evaluateAll((els) => els.map((el) => (el as HTMLElement).dataset.url ?? ''));
    expect(hrefs.length).toBeGreaterThan(0);
    for (const href of hrefs) {
      expect(href).toContain(`${BASE_PATH}/zh-cn/`);
      expect(href).not.toContain('/en/');
    }
    await page.keyboard.press('Escape');
    await expect(page.locator('#search-modal')).toBeHidden();
  });

  test('search dialog closes with Escape and restores focus to its trigger', async ({ page }) => {
    await goto(page, '/en/');
    const trigger = page.locator('[data-dialog-open="search-modal"]');
    await trigger.click();
    await expect(page.locator('#search-modal')).toBeVisible();
    const input = page.locator('#dcm-search-input');
    await expect(input).toBeFocused();
    await input.fill('backup');
    await expect(input).toHaveValue('backup');
    await page.keyboard.press('Escape');
    await expect(page.locator('#search-modal')).toBeHidden();
    await expect(trigger).toBeFocused();
  });

  test('search shows a localized empty state when nothing matches', async ({ page }) => {
    await goto(page, '/en/');
    await page.keyboard.press('Control+K');
    const input = page.locator('#dcm-search-input');
    await input.fill('zzzzqqqqxxxxyyyy');
    const status = page.locator('[data-search-status]');
    await expect(status).not.toBeEmpty({ timeout: 20_000 });
    await expect(input).toHaveAttribute('aria-expanded', 'false');
    await expect(page.locator('#dcm-search-listbox li')).toHaveCount(0);
  });

  test('release notes are searchable and resolve to release pages', async ({ page }) => {
    await goto(page, '/en/');
    await page.keyboard.press('Control+K');
    const input = page.locator('#dcm-search-input');
    await expect(input).toBeFocused();
    await input.fill('wallpaper');
    const results = page.locator('#dcm-search-listbox li[role="option"]');
    await expect(results.first()).toBeVisible({ timeout: 20_000 });
    const urls = await results.evaluateAll((els) =>
      els.map((el) => (el as HTMLElement).dataset.url ?? '')
    );
    expect(urls.length).toBeGreaterThan(0);
    expect(
      urls.some((url) => new RegExp(`^${BASE_PATH}/en/changelog/v[^/]+/$`).test(url)),
      `expected a release detail result, got: ${urls.join(', ')}`
    ).toBe(true);
  });
});
