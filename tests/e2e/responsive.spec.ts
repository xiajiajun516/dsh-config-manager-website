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
  '/en/developers/architecture-overview/',
  '/en/changelog/',
  '/zh-cn/changelog/',
  '/en/changelog/v0.20.0/',
  '/zh-cn/changelog/v0.15.0/',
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
      const desktopNav = page.locator('.dcm-nav');
      const menuButton = page.locator('.dcm-menu-btn');

      if (viewport.width >= 1024) {
        await expect(desktopNav).toBeVisible();
        await expect(menuButton).toBeHidden();
      } else {
        await expect(desktopNav).toBeHidden();
        await expect(menuButton).toBeVisible();
        await menuButton.click();
        const dialog = page.locator('#mobile-nav-dialog');
        await expect(dialog).toBeVisible();
        await expect(dialog.locator('a').first()).toBeVisible();
        await page.keyboard.press('Escape');
        await expect(dialog).toBeHidden();
        await expect(menuButton).toBeFocused();
      }
    });

    test('footer grid collapses according to the breakpoint', async ({ page }) => {
      await goto(page, '/en/');
      const columns = await page.locator('.dcm-footer__grid').evaluate((el) => {
        return getComputedStyle(el).gridTemplateColumns.split(' ').filter(Boolean).length;
      });
      const expected = viewport.width >= 1024 ? 4 : viewport.width >= 640 ? 2 : 1;
      expect(columns).toBe(expected);
      await expectNoHorizontalOverflow(page, `${viewport.name} footer`);
    });

    test('search dialog fits inside the viewport', async ({ page }) => {
      await goto(page, '/en/');
      await page.keyboard.press('Control+K');
      const dialog = page.locator('#search-modal');
      await expect(dialog).toBeVisible();
      const box = await dialog.boundingBox();
      expect(box).not.toBeNull();
      expect(box!.x).toBeGreaterThanOrEqual(0);
      expect(box!.y).toBeGreaterThanOrEqual(0);
      expect(box!.x + box!.width).toBeLessThanOrEqual(viewport.width);
      expect(box!.y + box!.height).toBeLessThanOrEqual(viewport.height);
      await expectNoHorizontalOverflow(page, `${viewport.name} search dialog`);
      await page.keyboard.press('Escape');
      await expect(dialog).toBeHidden();
    });

    test('docs pages switch between the drawer and the sticky sidebar', async ({ page }) => {
      await goto(page, '/en/docs/introduction/');
      const trigger = page.locator('.dcm-sidebar-trigger');
      const sidebar = page.locator('.dcm-sidebar');

      if (viewport.width >= 1024) {
        await expect(sidebar).toBeVisible();
        await expect(trigger).toBeHidden();
      } else {
        await expect(trigger).toBeVisible();
        await expect(sidebar).toBeHidden();
        await trigger.click();
        const drawer = page.locator('#docs-sidebar-drawer');
        await expect(drawer).toBeVisible();
        await expect(drawer.locator('a').first()).toBeVisible();
        await page.keyboard.press('Escape');
        await expect(drawer).toBeHidden();
        await expect(trigger).toBeFocused();
      }
    });

    test('wide tables remain inside their scroll containers', async ({ page }) => {
      await goto(page, '/en/features/');
      const scrollers = page.locator('.table-scroll');
      expect(await scrollers.count()).toBeGreaterThan(0);
      const count = await scrollers.count();
      for (let i = 0; i < count; i++) {
        const scroller = scrollers.nth(i);
        const info = await scroller.evaluate((el) => {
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
      await expectNoHorizontalOverflow(page, `${viewport.name} tables`);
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

    test('markdown tables scroll internally instead of widening the page', async ({ page }) => {
      await goto(page, '/zh-cn/docs/sync-guide/');
      const tables = page.locator('.prose table');
      const count = await tables.count();
      expect(count).toBeGreaterThan(0);
      for (let i = 0; i < count; i++) {
        const info = await tables.nth(i).evaluate((el) => {
          const rect = el.getBoundingClientRect();
          return { overflowX: getComputedStyle(el).overflowX, left: rect.left, right: rect.right };
        });
        expect(['auto', 'scroll']).toContain(info.overflowX);
        expect(info.left).toBeGreaterThanOrEqual(-1);
        expect(info.right).toBeLessThanOrEqual(viewport.width + 1);
      }
      await expectNoHorizontalOverflow(page, `${viewport.name} markdown tables`);
    });

    if (viewport.width < 768) {
      test('touch targets in the header and mobile navigation are at least 44px', async ({ page }) => {
        await goto(page, '/en/');
        const selectors = [
          '.dcm-menu-btn',
          '.dcm-search-btn',
          'header .dcm-lang-switch',
          '[data-dropdown="theme-toggle-desktop"] [data-dd-trigger]',
        ];
        for (const selector of selectors) {
          const box = await page.locator(selector).boundingBox();
          expect(box, selector).not.toBeNull();
          expect(box!.width, `${selector} width`).toBeGreaterThanOrEqual(44);
          expect(box!.height, `${selector} height`).toBeGreaterThanOrEqual(44);
        }

        await page.locator('.dcm-menu-btn').click();
        const dialogLinks = page.locator('#mobile-nav-dialog a');
        const linkCount = await dialogLinks.count();
        expect(linkCount).toBeGreaterThan(0);
        for (let i = 0; i < linkCount; i++) {
          const box = await dialogLinks.nth(i).boundingBox();
          expect(box, `mobile nav link ${i}`).not.toBeNull();
          expect(box!.height, `mobile nav link ${i} height`).toBeGreaterThanOrEqual(44);
        }
      });
    }
  });
}
