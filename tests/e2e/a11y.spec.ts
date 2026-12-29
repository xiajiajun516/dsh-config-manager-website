import { test, expect } from '@playwright/test';
import AxeBuilder from '@axe-core/playwright';
import { expectNoHorizontalOverflow, goto } from './helpers';

const A11Y_PAGES = [
  '/en/',
  '/zh-cn/',
  '/en/features/',
  '/en/docs/introduction/',
  '/en/docs/sync-guide/',
  '/en/developers/architecture-overview/',
  '/en/changelog/',
  '/zh-cn/changelog/',
  '/en/changelog/v0.20.0/',
  '/zh-cn/changelog/v0.20.0/',
  '/en/changelog/v0.15.0/',
  '/zh-cn/changelog/v0.15.0/',
  '/en/community/',
];

const STRUCTURE_PAGES: Array<{ route: string; status?: number }> = [
  ...A11Y_PAGES.map((route) => ({ route })),
  { route: '/this-route-does-not-exist/', status: 404 },
];

const THEMES = ['light', 'dark'] as const;

for (const theme of THEMES) {
  test.describe(`${theme} theme accessibility scan`, () => {
    test.use({ colorScheme: theme });

    for (const route of A11Y_PAGES) {
      test(`axe WCAG 2.1 AA: ${route}`, async ({ page }, testInfo) => {
        await goto(page, route);
        await expect(page.locator('html')).toHaveAttribute('data-theme', theme);

        const results = await new AxeBuilder({ page })
          .withTags(['wcag2a', 'wcag2aa', 'wcag21a', 'wcag21aa'])
          .analyze();

        const summary = results.violations.map((violation) => ({
          id: violation.id,
          impact: violation.impact,
          help: violation.help,
          nodes: violation.nodes.length,
          targets: violation.nodes.slice(0, 5).map((node) => node.target.join(' ')),
        }));
        await testInfo.attach(`axe-${theme}-${route.replace(/[^a-z0-9]+/gi, '_')}.json`, {
          body: JSON.stringify(summary, null, 2),
          contentType: 'application/json',
        });

        const blocking = summary.filter(
          (violation) => violation.impact === 'critical' || violation.impact === 'serious'
        );
        expect(
          blocking,
          `critical/serious axe violations on ${route} (${theme}): ${JSON.stringify(blocking, null, 2)}`
        ).toEqual([]);
      });
    }
  });
}

test.describe('document structure and semantic checks', () => {
  for (const { route, status = 200 } of STRUCTURE_PAGES) {
    test(`single H1, no skipped heading levels, images have alt: ${route}`, async ({ page }) => {
      await goto(page, route, status);
      const info = await page.evaluate(() => {
        const headings = Array.from(document.querySelectorAll('h1,h2,h3,h4,h5,h6'));
        let previous = 0;
        const skips: string[] = [];
        for (const heading of headings) {
          const level = Number(heading.tagName.slice(1));
          if (previous > 0 && level > previous + 1) {
            skips.push(`${heading.tagName} "${(heading.textContent ?? '').trim().slice(0, 48)}" after H${previous}`);
          }
          previous = level;
        }
        return {
          h1Count: headings.filter((heading) => heading.tagName === 'H1').length,
          skips,
          missingAlt: Array.from(document.querySelectorAll('img'))
            .filter((img) => !img.hasAttribute('alt'))
            .map((img) => img.getAttribute('src') ?? ''),
        };
      });
      expect(info.h1Count, `exactly one H1 on ${route}`).toBe(1);
      expect(info.skips, `heading levels must not skip on ${route}`).toEqual([]);
      expect(info.missingAlt, `all images need alt text on ${route}`).toEqual([]);
    });
  }
});

test.describe('open search dialog accessibility', () => {
  for (const theme of THEMES) {
    test(`axe WCAG 2.1 AA with search dialog open: ${theme}`, async ({ page }, testInfo) => {
      await page.emulateMedia({ colorScheme: theme });
      await goto(page, '/en/');
      await page.keyboard.press('Control+K');
      await expect(page.locator('#search-modal')).toBeVisible();
      const input = page.locator('#dcm-search-input');
      await input.fill('backup');
      await expect(page.locator('#dcm-search-listbox li[role="option"]').first()).toBeVisible({ timeout: 20_000 });

      const results = await new AxeBuilder({ page })
        .withTags(['wcag2a', 'wcag2aa', 'wcag21a', 'wcag21aa'])
        .analyze();
      const summary = results.violations.map((violation) => ({
        id: violation.id,
        impact: violation.impact,
        help: violation.help,
        nodes: violation.nodes.length,
        targets: violation.nodes.slice(0, 5).map((node) => node.target.join(' ')),
      }));
      await testInfo.attach(`axe-${theme}-search-dialog.json`, {
        body: JSON.stringify(summary, null, 2),
        contentType: 'application/json',
      });
      const blocking = summary.filter(
        (violation) => violation.impact === 'critical' || violation.impact === 'serious'
      );
      expect(
        blocking,
        `critical/serious axe violations with search open (${theme}): ${JSON.stringify(blocking, null, 2)}`
      ).toEqual([]);
    });
  }
});

test.describe('WCAG 1.4.10 reflow at 320 CSS px', () => {
  test.use({ viewport: { width: 320, height: 640 } });

  const REFLOW_PAGES = [
    '/en/',
    '/zh-cn/',
    '/en/features/',
    '/en/docs/quick-start/',
    '/en/docs/sync-guide/',
    '/en/changelog/',
    '/zh-cn/changelog/',
    '/en/changelog/v0.20.0/',
    '/en/community/',
  ];

  for (const route of REFLOW_PAGES) {
    test(`no horizontal overflow at 320px: ${route}`, async ({ page }) => {
      await goto(page, route);
      await expectNoHorizontalOverflow(page, `320px ${route}`);
    });
  }
});
