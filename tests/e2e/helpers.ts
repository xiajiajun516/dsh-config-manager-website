import { expect, type Page, type Response } from '@playwright/test';

export const BASE_PATH = '/dsh-config-manager-website';
export const E2E_ORIGIN = `http://127.0.0.1:${Number(process.env.E2E_PORT ?? 4321)}`;

export function toSiteUrl(route: string): string {
  const normalized = route.startsWith('/') ? route : `/${route}`;
  return `${BASE_PATH}${normalized === '/' ? '/' : normalized}`;
}

/** Navigate to a site-relative route (e.g. `/en/`) under the real base path. */
export async function goto(page: Page, route: string, expectedStatus = 200): Promise<Response> {
  const response = await page.goto(toSiteUrl(route), { waitUntil: 'load' });
  expect(response, `navigation response for ${route}`).not.toBeNull();
  expect(response!.status(), `HTTP status for ${route}`).toBe(expectedStatus);
  return response!;
}

export interface PageProblems {
  errors: string[];
  failedLocalRequests: string[];
}

/** Collect uncaught page errors, console errors and failed local requests. */
export function trackPageProblems(page: Page): PageProblems {
  const problems: PageProblems = { errors: [], failedLocalRequests: [] };

  page.on('pageerror', (error) => problems.errors.push(error.message));
  page.on('console', (message) => {
    if (message.type() === 'error') problems.errors.push(message.text());
  });
  page.on('requestfailed', (request) => {
    if (request.url().startsWith(E2E_ORIGIN)) {
      problems.failedLocalRequests.push(
        `${request.method()} ${request.url()} (${request.failure()?.errorText ?? 'failed'})`
      );
    }
  });
  page.on('response', (response) => {
    if (
      response.url().startsWith(E2E_ORIGIN) &&
      response.status() >= 400 &&
      response.request().resourceType() !== 'document'
    ) {
      problems.failedLocalRequests.push(`${response.status()} ${response.url()}`);
    }
  });

  return problems;
}

/** Assert that the document does not scroll horizontally at the current viewport. */
export async function expectNoHorizontalOverflow(page: Page, label = ''): Promise<void> {
  const report = await page.evaluate(() => {
    const viewport = window.innerWidth;
    const scrollWidth = document.documentElement.scrollWidth;
    const offenders: string[] = [];

    if (scrollWidth > viewport + 1) {
      for (const el of Array.from(document.querySelectorAll('body *'))) {
        const rect = el.getBoundingClientRect();
        if (rect.width <= 0) continue;
        if (rect.right > viewport + 1 || rect.left < -1) {
          const style = getComputedStyle(el);
          if (style.position === 'fixed') continue;
          const cls = (el.getAttribute('class') ?? '').trim().split(/\s+/).filter(Boolean).join('.');
          offenders.push(
            `${el.tagName.toLowerCase()}${cls ? `.${cls}` : ''} [${Math.round(rect.left)},${Math.round(rect.right)}]`
          );
          if (offenders.length >= 8) break;
        }
      }
    }

    return { viewport, scrollWidth, offenders };
  });

  expect(
    report.scrollWidth,
    `horizontal overflow ${label}${report.offenders.length ? `; offenders: ${report.offenders.join(' | ')}` : ''}`
  ).toBeLessThanOrEqual(report.viewport + 1);
}

export async function settle(page: Page, ms = 150): Promise<void> {
  await page.waitForLoadState('load');
  await page.waitForTimeout(ms);
}
