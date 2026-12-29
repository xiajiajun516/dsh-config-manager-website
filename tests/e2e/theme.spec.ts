import { test, expect } from '@playwright/test';
import { goto } from './helpers';

test.describe('theme switching', () => {
  test('system theme follows prefers-color-scheme changes live', async ({ page }) => {
    await page.emulateMedia({ colorScheme: 'dark' });
    await goto(page, '/en/');
    const html = page.locator('html');
    await expect(html).toHaveAttribute('data-theme', 'dark');
    await expect(html).toHaveAttribute('data-theme-pref', 'system');

    await page.emulateMedia({ colorScheme: 'light' });
    await expect(html).toHaveAttribute('data-theme', 'light');
    await expect(html).toHaveAttribute('data-theme-pref', 'system');

    await page.emulateMedia({ colorScheme: 'dark' });
    await expect(html).toHaveAttribute('data-theme', 'dark');
  });

  test('manual theme selection persists and overrides the OS preference', async ({ page }) => {
    await page.emulateMedia({ colorScheme: 'light' });
    await goto(page, '/en/');
    const html = page.locator('html');
    const trigger = page.locator('[data-dropdown="theme-toggle-desktop"] [data-dd-trigger]');

    await trigger.click();
    await page.locator('[data-theme-set="dark"]').click();
    await expect(html).toHaveAttribute('data-theme', 'dark');
    await expect(html).toHaveAttribute('data-theme-pref', 'dark');
    expect(await page.evaluate(() => localStorage.getItem('dcm-theme'))).toBe('dark');

    await page.reload({ waitUntil: 'load' });
    await expect(html).toHaveAttribute('data-theme', 'dark');
    await expect(html).toHaveAttribute('data-theme-pref', 'dark');

    await trigger.click();
    await page.locator('[data-theme-set="light"]').click();
    await expect(html).toHaveAttribute('data-theme', 'light');
    await expect(html).toHaveAttribute('data-theme-pref', 'light');
    expect(await page.evaluate(() => localStorage.getItem('dcm-theme'))).toBe('light');

    await trigger.click();
    await page.locator('[data-theme-set="system"]').click();
    await expect(html).toHaveAttribute('data-theme-pref', 'system');
    await expect(html).toHaveAttribute('data-theme', 'light');

    await page.emulateMedia({ colorScheme: 'dark' });
    await expect(html).toHaveAttribute('data-theme', 'dark');
  });

  test('theme selection is reflected by aria-checked on the menu items', async ({ page }) => {
    await goto(page, '/en/');
    const trigger = page.locator('[data-dropdown="theme-toggle-desktop"] [data-dd-trigger]');
    await trigger.click();
    await page.locator('[data-theme-set="dark"]').click();
    await trigger.click();
    await expect(page.locator('[data-theme-set="dark"]')).toHaveAttribute('aria-checked', 'true');
    await expect(page.locator('[data-theme-set="light"]')).toHaveAttribute('aria-checked', 'false');
    await expect(page.locator('[data-theme-set="system"]')).toHaveAttribute('aria-checked', 'false');
    await page.keyboard.press('Escape');
    await expect(trigger).toHaveAttribute('aria-expanded', 'false');
  });
});
