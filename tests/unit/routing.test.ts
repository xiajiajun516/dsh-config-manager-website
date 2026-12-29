import { describe, it } from 'node:test';
import assert from 'node:assert/strict';
import {
  BASE_PATH,
  detectPreferredLocale,
  getAlternateUrls,
  getLocaleFromPath,
  releaseDetailPath,
  stripBase,
  switchLocalePath,
  withBase,
} from '../../src/i18n/routing.ts';

describe('i18n routing helpers', () => {
  it('prefixes paths cleanly with BASE_PATH without double-prefixing', () => {
    assert.equal(withBase('/en/'), `${BASE_PATH}/en/`);
    assert.equal(withBase('zh-cn/docs/quick-start/'), `${BASE_PATH}/zh-cn/docs/quick-start/`);
    assert.equal(withBase(`${BASE_PATH}/en/`), `${BASE_PATH}/en/`);
  });

  it('strips BASE_PATH back to site-relative paths', () => {
    assert.equal(stripBase(`${BASE_PATH}/`), '/');
    assert.equal(stripBase(`${BASE_PATH}/zh-cn/docs/quick-start/`), '/zh-cn/docs/quick-start/');
    assert.equal(stripBase('/en/'), '/en/');
  });

  it('resolves locale from URL path with English fallback', () => {
    assert.equal(getLocaleFromPath(`${BASE_PATH}/zh-cn/`), 'zh-cn');
    assert.equal(getLocaleFromPath(`${BASE_PATH}/en/docs/quick-start/`), 'en');
    assert.equal(getLocaleFromPath(`${BASE_PATH}/unknown/`), 'en');
  });

  it('switches locale while preserving exact subpage path', () => {
    assert.equal(
      switchLocalePath(`${BASE_PATH}/zh-cn/docs/quick-start/`, 'en'),
      `${BASE_PATH}/en/docs/quick-start/`
    );
    assert.equal(
      switchLocalePath(`${BASE_PATH}/en/features/backup-restore/`, 'zh-cn'),
      `${BASE_PATH}/zh-cn/features/backup-restore/`
    );
  });

  it('detects preferred browser locale with unsupported fallback to English', () => {
    assert.equal(detectPreferredLocale(['zh-CN', 'en-US']), 'zh-cn');
    assert.equal(detectPreferredLocale(['zh-Hans']), 'zh-cn');
    assert.equal(detectPreferredLocale(['en-GB']), 'en');
    assert.equal(detectPreferredLocale(['fr-FR', 'de']), 'en');
    assert.equal(detectPreferredLocale([]), 'en');
  });

  it('builds canonical and bidirectional hreflang URLs', () => {
    const urls = getAlternateUrls(`${BASE_PATH}/zh-cn/docs/quick-start/`, 'https://xiajiajun516.github.io');
    assert.equal(urls.canonical, `https://xiajiajun516.github.io${BASE_PATH}/zh-cn/docs/quick-start/`);
    assert.equal(urls.zhCn, `https://xiajiajun516.github.io${BASE_PATH}/zh-cn/docs/quick-start/`);
    assert.equal(urls.en, `https://xiajiajun516.github.io${BASE_PATH}/en/docs/quick-start/`);
    assert.equal(urls.xDefault, urls.en);
  });

  it('builds localized release detail paths under the changelog tree', () => {
    assert.equal(releaseDetailPath('en', 'v0.20.0'), `${BASE_PATH}/en/changelog/v0.20.0/`);
    assert.equal(releaseDetailPath('zh-cn', 'v0.15.0'), `${BASE_PATH}/zh-cn/changelog/v0.15.0/`);
  });
});
