import { test, expect } from '@playwright/test';
import { E2E_ORIGIN, goto } from './helpers';

test.describe('keyboard operation and interaction', () => {
  test('skip link is the first focus stop, is visible and moves focus to main', async ({ page }) => {
    await goto(page, '/en/');
    await page.keyboard.press('Tab');
    const first = await page.evaluate(() => {
      const el = document.activeElement as HTMLElement | null;
      if (!el) return null;
      const style = getComputedStyle(el);
      return {
        className: el.className,
        outlineStyle: style.outlineStyle,
        outlineWidth: style.outlineWidth,
        visible: el.getBoundingClientRect().width > 0 && el.getBoundingClientRect().height > 0,
      };
    });
    expect(first).not.toBeNull();
    expect(String(first!.className)).toContain('skip-link');
    expect(first!.visible).toBe(true);
    expect(first!.outlineStyle).not.toBe('none');
    expect(parseFloat(first!.outlineWidth)).toBeGreaterThan(0);

    await page.keyboard.press('Enter');
    await expect(page).toHaveURL(/#main-content$/);
    await expect
      .poll(() => page.evaluate(() => document.activeElement?.id ?? ''))
      .toBe('main-content');
  });

  test('theme menu opens from the keyboard with arrow navigation and Escape returns focus', async ({
    page,
  }) => {
    await goto(page, '/en/');
    const trigger = page.locator('[data-dropdown="theme-toggle-desktop"] [data-dd-trigger]');
    const items = page.locator('[data-dropdown="theme-toggle-desktop"] [role="menuitemradio"]');

    await trigger.focus();
    await page.keyboard.press('Enter');
    await expect(trigger).toHaveAttribute('aria-expanded', 'true');
    await expect(items.first()).toBeFocused();

    await page.keyboard.press('ArrowDown');
    await expect(items.nth(1)).toBeFocused();
    await page.keyboard.press('ArrowDown');
    await expect(items.nth(2)).toBeFocused();
    await page.keyboard.press('ArrowDown');
    await expect(items.first()).toBeFocused();
    await page.keyboard.press('ArrowUp');
    await expect(items.nth(2)).toBeFocused();

    await page.keyboard.press('Escape');
    await expect(trigger).toHaveAttribute('aria-expanded', 'false');
    await expect(trigger).toBeFocused();
  });

  test('search dialog traps focus while open', async ({ page }) => {
    await goto(page, '/en/');
    await page.locator('[data-dialog-open="search-modal"]').click();
    const dialog = page.locator('#search-modal');
    await expect(dialog).toBeVisible();
    for (let i = 0; i < 10; i++) {
      await page.keyboard.press('Tab');
      const inside = await page.evaluate(() => {
        const active = document.activeElement;
        const dialogEl = document.getElementById('search-modal');
        return Boolean(active && dialogEl && dialogEl.contains(active));
      });
      expect(inside, `focus should remain inside the dialog after ${i + 1} Tab presses`).toBe(true);
    }
    await page.keyboard.press('Escape');
    await expect(dialog).toBeHidden();
  });

  test('homepage tabs support arrow, Home and End keys', async ({ page }) => {
    await goto(page, '/en/');
    const root = page.locator('[data-tabs]').first();
    await expect(root).toBeVisible();
    const tabs = root.locator('[role="tab"]');
    const count = await tabs.count();
    expect(count).toBeGreaterThan(1);

    await tabs.first().focus();
    await expect(tabs.first()).toHaveAttribute('aria-selected', 'true');
    await page.keyboard.press('ArrowRight');
    await expect(tabs.nth(1)).toBeFocused();
    await expect(tabs.nth(1)).toHaveAttribute('aria-selected', 'true');
    const panelId = await tabs.nth(1).getAttribute('aria-controls');
    expect(panelId).toBeTruthy();
    await expect(page.locator(`#${panelId}`)).toBeVisible();

    await page.keyboard.press('End');
    await expect(tabs.last()).toBeFocused();
    await expect(tabs.last()).toHaveAttribute('aria-selected', 'true');
    await page.keyboard.press('Home');
    await expect(tabs.first()).toBeFocused();
    await expect(tabs.first()).toHaveAttribute('aria-selected', 'true');
  });

  test('copy button copies the code snippet and announces feedback', async ({ page, context }) => {
    await context.grantPermissions(['clipboard-read', 'clipboard-write'], { origin: E2E_ORIGIN });
    await goto(page, '/en/');
    await page.locator('[data-tabs] [role="tab"]').nth(1).click();
    const button = page.locator('[data-copy-btn]:visible').first();
    await expect(button).toBeVisible();
    const code = await button.getAttribute('data-code');
    const copiedLabel = await button.getAttribute('data-label-copied');
    expect(code).toBeTruthy();
    expect(copiedLabel).toBeTruthy();

    await button.click();
    await expect(button.locator('[data-copy-text]')).toHaveText(copiedLabel!);
    const clipboard = await page.evaluate(() => navigator.clipboard.readText());
    expect(clipboard).toBe(code);
  });

  test.describe('mobile dialogs', () => {
    test.use({ viewport: { width: 375, height: 812 } });

    test('mobile navigation opens from the keyboard and returns focus on Escape', async ({ page }) => {
      await goto(page, '/en/');
      const menuButton = page.locator('.dcm-menu-btn');
      await menuButton.focus();
      await page.keyboard.press('Enter');
      const dialog = page.locator('#mobile-nav-dialog');
      await expect(dialog).toBeVisible();
      const inside = await page.evaluate(() => {
        const active = document.activeElement;
        const dialogEl = document.getElementById('mobile-nav-dialog');
        return Boolean(active && dialogEl && dialogEl.contains(active));
      });
      expect(inside).toBe(true);
      await page.keyboard.press('Escape');
      await expect(dialog).toBeHidden();
      await expect(menuButton).toBeFocused();
    });

    test('docs sidebar drawer opens from the keyboard and returns focus on Escape', async ({
      page,
    }) => {
      await goto(page, '/en/docs/introduction/');
      const trigger = page.locator('.dcm-sidebar-trigger');
      await trigger.focus();
      await page.keyboard.press('Enter');
      const drawer = page.locator('#docs-sidebar-drawer');
      await expect(drawer).toBeVisible();
      const inside = await page.evaluate(() => {
        const active = document.activeElement;
        const dialogEl = document.getElementById('docs-sidebar-drawer');
        return Boolean(active && dialogEl && dialogEl.contains(active));
      });
      expect(inside).toBe(true);
      await page.keyboard.press('Escape');
      await expect(drawer).toBeHidden();
      await expect(trigger).toBeFocused();
    });
  });
});
