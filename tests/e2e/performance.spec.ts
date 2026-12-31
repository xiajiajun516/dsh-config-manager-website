import { test, expect } from '@playwright/test';
import fs from 'node:fs';
import path from 'node:path';
import zlib from 'node:zlib';
import { E2E_ORIGIN, goto } from './helpers';

const DIST = path.join(process.cwd(), 'dist');
const RESULTS_DIR = path.join(process.cwd(), 'test-results');

function walk(dir: string, base = dir, out: string[] = []): string[] {
  for (const entry of fs.readdirSync(dir, { withFileTypes: true })) {
    const full = path.join(dir, entry.name);
    if (entry.isDirectory()) walk(full, base, out);
    else out.push(path.relative(base, full).split(path.sep).join('/'));
  }
  return out;
}

function sumBytes(dir: string, files: string[]): number {
  return files.reduce((total, file) => total + fs.statSync(path.join(dir, file)).size, 0);
}

function writeResult(name: string, data: unknown): void {
  fs.mkdirSync(RESULTS_DIR, { recursive: true });
  fs.writeFileSync(path.join(RESULTS_DIR, name), `${JSON.stringify(data, null, 2)}\n`, 'utf8');
}

test.describe('performance inventory and lab metrics', () => {
  test('static asset inventory and budgets', async ({ page }, testInfo) => {
    void page;
    const files = walk(DIST);
    const byExtension: Record<string, { files: number; bytes: number }> = {};
    for (const file of files) {
      const ext = path.extname(file).toLowerCase() || '(none)';
      byExtension[ext] ??= { files: 0, bytes: 0 };
      byExtension[ext].files += 1;
      byExtension[ext].bytes += fs.statSync(path.join(DIST, file)).size;
    }

    const astroJs = files.filter((file) => file.startsWith('_astro/') && file.endsWith('.js'));
    const astroCss = files.filter((file) => file.startsWith('_astro/') && file.endsWith('.css'));
    const htmlFiles = files.filter((file) => file.endsWith('.html'));
    const images = files
      .filter((file) => /\.(png|jpe?g|webp|avif|gif|svg)$/i.test(file))
      .map((file) => ({ file, bytes: fs.statSync(path.join(DIST, file)).size }))
      .sort((a, b) => b.bytes - a.bytes);
    const fonts = files.filter((file) => /\.(woff2?|ttf|otf|eot)$/i.test(file));
    const sourceMaps = files.filter((file) => file.endsWith('.map'));
    const htmlSizes = htmlFiles
      .map((file) => ({ file, bytes: fs.statSync(path.join(DIST, file)).size }))
      .sort((a, b) => b.bytes - a.bytes);

    const cssText = astroCss.map((file) => fs.readFileSync(path.join(DIST, file), 'utf8')).join('\n');
    const report = {
      generatedAt: new Date().toISOString(),
      totalFiles: files.length,
      totalBytes: sumBytes(DIST, files),
      byExtension,
      astroJs: {
        files: astroJs,
        rawBytes: sumBytes(DIST, astroJs),
        gzipBytes: astroJs.reduce(
          (total, file) => total + zlib.gzipSync(fs.readFileSync(path.join(DIST, file))).length,
          0
        ),
      },
      astroCss: {
        files: astroCss,
        rawBytes: sumBytes(DIST, astroCss),
        gzipBytes: astroCss.reduce(
          (total, file) => total + zlib.gzipSync(fs.readFileSync(path.join(DIST, file))).length,
          0
        ),
      },
      fonts,
      fontFaceRules: (cssText.match(/@font-face/g) ?? []).length,
      sourceMaps,
      imageTotalBytes: images.reduce((total, image) => total + image.bytes, 0),
      largestImages: images.slice(0, 10),
      html: {
        count: htmlFiles.length,
        totalBytes: sumBytes(DIST, htmlFiles),
        largest: htmlSizes.slice(0, 5),
      },
      pagefindBytes: sumBytes(
        DIST,
        files.filter((file) => file.startsWith('pagefind/'))
      ),
    };

    writeResult('phase5-assets.json', report);
    await testInfo.attach('static-assets.json', {
      body: JSON.stringify(report, null, 2),
      contentType: 'application/json',
    });

    expect(report.astroJs.rawBytes, 'client JS shipped under _astro/').toBeLessThan(100 * 1024);
    expect(report.astroCss.rawBytes, 'CSS shipped under _astro/').toBeLessThan(150 * 1024);
    expect(fonts.sort(), '2 self-hosted SIL OFL woff2 fonts expected (ADR-014)').toEqual([
      'fonts/inter.woff2',
      'fonts/space-grotesk.woff2',
    ]);
    expect(report.fontFaceRules, '2 @font-face rules expected (ADR-014)').toBe(2);
    expect(sourceMaps, 'no source maps should be published').toEqual([]);
  });

  test('lab Web Vitals and external request hygiene', async ({ page }, testInfo) => {
    const externalRequests: string[] = [];
    page.on('request', (request) => {
      const url = request.url();
      if (url.startsWith('http') && !url.startsWith(E2E_ORIGIN)) externalRequests.push(url);
    });

    await page.addInitScript(() => {
      const perf = { lcp: 0, lcpElement: '', cls: 0 };
      (window as unknown as { __dcmPhase5Perf: typeof perf }).__dcmPhase5Perf = perf;
      try {
        new PerformanceObserver((list) => {
          for (const entry of list.getEntries()) {
            perf.lcp = entry.startTime;
            const element = (entry as PerformanceEntry & { element?: Element }).element;
            perf.lcpElement = element
              ? `${element.tagName.toLowerCase()}${element.id ? `#${element.id}` : ''}`
              : '';
          }
        }).observe({ type: 'largest-contentful-paint', buffered: true });
        new PerformanceObserver((list) => {
          for (const entry of list.getEntries()) {
            const shift = entry as PerformanceEntry & {
              hadRecentInput?: boolean;
              value?: number;
            };
            if (!shift.hadRecentInput) perf.cls += shift.value ?? 0;
          }
        }).observe({ type: 'layout-shift', buffered: true });
      } catch {
        /* API not supported in this browser */
      }
    });

    const routes = [
      '/en/',
      '/zh-cn/',
      '/en/features/',
      '/en/docs/quick-start/',
      '/en/developers/',
      '/en/changelog/',
    ];
    const measurements: Array<Record<string, unknown>> = [];

    for (const route of routes) {
      await goto(page, route);
      await page.waitForLoadState('networkidle');
      await page.waitForTimeout(600);
      const metrics = await page.evaluate(() => {
        const nav = performance.getEntriesByType('navigation')[0] as
          | PerformanceNavigationTiming
          | undefined;
        const perf = (
          window as unknown as {
            __dcmPhase5Perf?: { lcp: number; lcpElement: string; cls: number };
          }
        ).__dcmPhase5Perf;
        const resources = performance.getEntriesByType('resource') as PerformanceResourceTiming[];
        const paint = performance.getEntriesByType('paint');
        const fcp = paint.find((entry) => entry.name === 'first-contentful-paint')?.startTime ?? null;
        return {
          ttfbMs: nav ? Math.round(nav.responseStart) : null,
          domContentLoadedMs: nav ? Math.round(nav.domContentLoadedEventEnd) : null,
          loadMs: nav ? Math.round(nav.loadEventEnd) : null,
          fcpMs: fcp === null ? null : Math.round(fcp),
          lcpMs: perf ? Math.round(perf.lcp) : null,
          lcpElement: perf?.lcpElement ?? '',
          cls: perf ? Number(perf.cls.toFixed(4)) : null,
          resourceCount: resources.length,
          transferBytes: resources.reduce((total, resource) => total + (resource.transferSize || 0), 0),
          jsTransferBytes: resources
            .filter((resource) => resource.name.endsWith('.js'))
            .reduce((total, resource) => total + (resource.transferSize || 0), 0),
          cssTransferBytes: resources
            .filter((resource) => resource.name.endsWith('.css'))
            .reduce((total, resource) => total + (resource.transferSize || 0), 0),
        };
      });

      const entry = { route, ...metrics };
      measurements.push(entry);
      expect(metrics.lcpMs, `LCP on ${route}`).not.toBeNull();
      expect(metrics.lcpMs!, `LCP on ${route} should be <= 2500ms`).toBeLessThanOrEqual(2500);
      expect(metrics.cls, `CLS on ${route}`).not.toBeNull();
      expect(metrics.cls!, `CLS on ${route} should be <= 0.1`).toBeLessThanOrEqual(0.1);
      expect(metrics.ttfbMs, `TTFB on ${route}`).not.toBeNull();
      expect(metrics.ttfbMs!, `TTFB on ${route} should be <= 800ms`).toBeLessThanOrEqual(800);
    }

    const report = { generatedAt: new Date().toISOString(), routes, measurements, externalRequests };
    writeResult('phase5-lab-metrics.json', report);
    await testInfo.attach('lab-metrics.json', {
      body: JSON.stringify(report, null, 2),
      contentType: 'application/json',
    });

    expect(externalRequests, 'no third-party requests should be made during page load').toEqual([]);
  });
});
