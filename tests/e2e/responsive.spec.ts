import { test, expect } from '@playwright/test';
import { goto, expectNoHorizontalOverflow } from './helpers';

const VIEWPORTS = [
  { name: 'mobile', width: 375, height: 812 },
  { name: 'tablet', width: 768, height: 1024 },
  { name: 'laptop', width: 1024, height: 768 },
  { name: 'desktop', width: 1440, height: 900 },
] as const;

const RESPONSIVE_PAGES = [
  '/en/',
  '/zh-cn/',
  '/en/features/',
  '/zh-cn/features/',
  '/en/docs/quick-start/',
  '/zh-cn/docs/sync-guide/',
  '/en/developers/',
  '/en/developers/architecture-overview/',
  '/en/changelog/',
  '/zh-cn/changelog/',
  '/en/community/',
];

for (const viewport of VIEWPORTS) {
  test.describe(`${viewport.name} (${viewport.width}x${viewport.height})`, () => {
    test.use({ viewport: { width: viewport.width, height: viewport.height } });

    for (const route of RESPONSIVE_PAGES) {
      test(`no horizontal overflow: ${route}`, async ({ page }) => {
        await goto(page, route);
        await expectNoHorizontalOverflow(page, `${viewport.name} ${route}`);
      });
    }

    test('header exposes the navigation mode for this breakpoint', async ({ page }) => {
      await goto(page, '/en/');
      const desktopNav = page.locator('.main-nav');
      const menuButton = page.locator('[data-menu-toggle]');

      if (viewport.width > 1024) {
        await expect(desktopNav).toBeVisible();
        await expect(menuButton).toBeHidden();
      } else {
        await expect(desktopNav).toBeHidden();
        await expect(menuButton).toBeVisible();
        await menuButton.click();
        const mobileNav = page.locator('#mobile-nav');
        await expect(mobileNav).toBeVisible();
        await expect(mobileNav.locator('a').first()).toBeVisible();
        await page.keyboard.press('Escape');
        await expect(mobileNav).toBeHidden();
        await expect(menuButton).toBeFocused();
      }
    });

    test('wide tables on developers page remain inside their scroll containers', async ({ page }) => {
      await goto(page, '/en/developers/');
      const scrollers = page.locator('.table-scroll');
      const count = await scrollers.count();
      expect(count).toBeGreaterThan(0);
      for (let i = 0; i < count; i++) {
        const info = await scrollers.nth(i).evaluate((el) => {
          const rect = el.getBoundingClientRect();
          return {
            overflowX: getComputedStyle(el).overflowX,
            left: rect.left,
            right: rect.right,
          };
        });
        expect(['auto', 'scroll']).toContain(info.overflowX);
        expect(info.left).toBeGreaterThanOrEqual(-1);
        expect(info.right).toBeLessThanOrEqual(viewport.width + 1);
      }
      await expectNoHorizontalOverflow(page, `${viewport.name} developer tables`);
    });

    test('code blocks scroll internally instead of widening the page', async ({ page }) => {
      await goto(page, '/en/docs/quick-start/');
      const pres = page.locator('article pre');
      const count = await pres.count();
      expect(count).toBeGreaterThan(0);
      for (let i = 0; i < count; i++) {
        const info = await pres.nth(i).evaluate((el) => {
          const rect = el.getBoundingClientRect();
          return {
            overflowX: getComputedStyle(el).overflowX,
            left: rect.left,
            right: rect.right,
          };
        });
        expect(['auto', 'scroll']).toContain(info.overflowX);
        expect(info.left).toBeGreaterThanOrEqual(-1);
        expect(info.right).toBeLessThanOrEqual(viewport.width + 1);
      }
      await expectNoHorizontalOverflow(page, `${viewport.name} code blocks`);
    });

    if (viewport.width < 768) {
      test('touch targets in the header and mobile navigation are at least 44px', async ({ page }) => {
        await goto(page, '/en/');
        const selectors = [
          '[data-menu-toggle]',
          'header [data-locale-switch]',
          '[data-theme-toggle]',
        ];
        for (const selector of selectors) {
          const box = await page.locator(selector).boundingBox();
          expect(box, selector).not.toBeNull();
          expect(box!.width, `${selector} width`).toBeGreaterThanOrEqual(44);
          expect(box!.height, `${selector} height`).toBeGreaterThanOrEqual(44);
        }

        await page.locator('[data-menu-toggle]').click();
        const mobileLinks = page.locator('#mobile-nav a');
        const linkCount = await mobileLinks.count();
        expect(linkCount).toBeGreaterThan(0);
        for (let i = 0; i < linkCount; i++) {
          const box = await mobileLinks.nth(i).boundingBox();
          expect(box, `mobile nav link ${i}`).not.toBeNull();
          expect(box!.height, `mobile nav link ${i} height`).toBeGreaterThanOrEqual(44);
        }
      });
    }
  });
}
