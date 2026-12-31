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

  test('manual theme toggle persists and overrides the OS preference', async ({ page }) => {
    await page.emulateMedia({ colorScheme: 'light' });
    await goto(page, '/en/');
    const html = page.locator('html');
    const toggle = page.locator('[data-theme-toggle]');

    await toggle.click();
    await expect(html).toHaveAttribute('data-theme', 'dark');
    await expect(html).toHaveAttribute('data-theme-pref', 'dark');
    expect(await page.evaluate(() => localStorage.getItem('dcm-theme'))).toBe('dark');

    await page.reload({ waitUntil: 'load' });
    await expect(html).toHaveAttribute('data-theme', 'dark');
    await expect(html).toHaveAttribute('data-theme-pref', 'dark');

    await toggle.click();
    await expect(html).toHaveAttribute('data-theme', 'light');
    await expect(html).toHaveAttribute('data-theme-pref', 'light');
    expect(await page.evaluate(() => localStorage.getItem('dcm-theme'))).toBe('light');

    await page.emulateMedia({ colorScheme: 'dark' });
    await expect(html).toHaveAttribute('data-theme', 'light');
  });
});
