import { test, expect } from '@playwright/test';
import { BASE_PATH, goto } from './helpers';

test.describe('root language detection', () => {
  test.describe('zh-CN browser', () => {
    test.use({ locale: 'zh-CN' });

    test('routes to /zh-cn/', async ({ page }) => {
      await page.goto(`${BASE_PATH}/`);
      await expect(page).toHaveURL(new RegExp(`${BASE_PATH}/zh-cn/$`));
      await expect(page.locator('html')).toHaveAttribute('lang', 'zh-CN');
    });

    test('saved English preference overrides browser language', async ({ page }) => {
      await page.addInitScript(() => {
        try {
          localStorage.setItem('dcm-lang', 'en');
        } catch {
          /* ignore */
        }
      });
      await page.goto(`${BASE_PATH}/`);
      await expect(page).toHaveURL(new RegExp(`${BASE_PATH}/en/$`));
    });
  });

  test.describe('en-US browser', () => {
    test.use({ locale: 'en-US' });

    test('routes to /en/', async ({ page }) => {
      await page.goto(`${BASE_PATH}/`);
      await expect(page).toHaveURL(new RegExp(`${BASE_PATH}/en/$`));
      await expect(page.locator('html')).toHaveAttribute('lang', 'en');
    });

    test('saved Chinese preference overrides browser language', async ({ page }) => {
      await page.addInitScript(() => {
        try {
          localStorage.setItem('dcm-lang', 'zh-cn');
        } catch {
          /* ignore */
        }
      });
      await page.goto(`${BASE_PATH}/`);
      await expect(page).toHaveURL(new RegExp(`${BASE_PATH}/zh-cn/$`));
    });
  });

  test.describe('unsupported browser language', () => {
    test.use({ locale: 'ja-JP' });

    test('falls back to /en/', async ({ page }) => {
      await page.goto(`${BASE_PATH}/`);
      await expect(page).toHaveURL(new RegExp(`${BASE_PATH}/en/$`));
    });
  });
});

test.describe('manual language switching', () => {
  test('preserves the deep route and persists the choice across visits', async ({ page }) => {
    await goto(page, '/zh-cn/docs/sync-guide/');
    await page.locator('header [data-locale-switch="en"]').click();
    await expect(page).toHaveURL(new RegExp(`${BASE_PATH}/en/docs/sync-guide/$`));
    expect(await page.evaluate(() => localStorage.getItem('dcm-lang'))).toBe('en');
    await page.reload({ waitUntil: 'load' });
    await expect(page.locator('html')).toHaveAttribute('lang', 'en');
    await page.goto(`${BASE_PATH}/`);
    await expect(page).toHaveURL(new RegExp(`${BASE_PATH}/en/$`));
  });

  test('switches from English to Chinese on the current page', async ({ page }) => {
    await goto(page, '/en/features/sync/');
    await page.locator('header [data-locale-switch="zh-cn"]').click();
    await expect(page).toHaveURL(new RegExp(`${BASE_PATH}/zh-cn/features/sync/$`));
    expect(await page.evaluate(() => localStorage.getItem('dcm-lang'))).toBe('zh-cn');
    await expect(page.locator('html')).toHaveAttribute('lang', 'zh-CN');
  });
});
