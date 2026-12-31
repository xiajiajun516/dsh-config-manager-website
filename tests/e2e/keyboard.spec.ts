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

  test('capability list supports ArrowDown/ArrowUp keyboard navigation', async ({ page }) => {
    await goto(page, '/en/');
    const btns = page.locator('#cmd-rows .cmd-row-btn');
    await btns.first().focus();
    await expect(btns.first()).toHaveAttribute('aria-expanded', 'true');
    await page.keyboard.press('ArrowDown');
    await expect(btns.nth(1)).toBeFocused();
    await expect(btns.nth(1)).toHaveAttribute('aria-expanded', 'true');
    await expect(btns.first()).toHaveAttribute('aria-expanded', 'false');
    await page.keyboard.press('ArrowUp');
    await expect(btns.first()).toBeFocused();
  });

  test('copy button copies the install command and shows feedback', async ({ page, context }) => {
    await context.grantPermissions(['clipboard-read', 'clipboard-write'], { origin: E2E_ORIGIN });
    await goto(page, '/en/');
    const button = page.locator('[data-copy]').first();
    await expect(button).toBeVisible();
    const expected = await button.getAttribute('data-copy');
    expect(expected).toBeTruthy();

    await button.click();
    await expect(button).toHaveClass(/is-copied/);
    const clipboard = await page.evaluate(() => navigator.clipboard.readText());
    expect(clipboard).toBe(expected);
  });

  test.describe('mobile menu', () => {
    test.use({ viewport: { width: 375, height: 812 } });

    test('mobile navigation opens from the keyboard and closes on Escape', async ({ page }) => {
      await goto(page, '/en/');
      const menuButton = page.locator('[data-menu-toggle]');
      await menuButton.focus();
      await page.keyboard.press('Enter');
      const mobileNav = page.locator('#mobile-nav');
      await expect(mobileNav).toBeVisible();
      await page.keyboard.press('Escape');
      await expect(mobileNav).toBeHidden();
      await expect(menuButton).toBeFocused();
    });

    test('docs mobile sidebar toggle expands navigation', async ({ page }) => {
      await goto(page, '/en/docs/introduction/');
      const trigger = page.locator('[data-docs-toggle]');
      await trigger.focus();
      await page.keyboard.press('Enter');
      await expect(trigger).toHaveAttribute('aria-expanded', 'true');
      await expect(page.locator('.docs-side')).toBeVisible();
    });
  });
});
