import { describe, it } from 'node:test';
import assert from 'node:assert/strict';
import { parseThemePref, resolveEffectiveTheme } from '../../src/lib/theme.ts';

describe('theme preference resolution', () => {
  it('parses valid preferences and defaults invalid values to system', () => {
    assert.equal(parseThemePref('light'), 'light');
    assert.equal(parseThemePref('dark'), 'dark');
    assert.equal(parseThemePref('system'), 'system');
    assert.equal(parseThemePref('sepia'), 'system');
    assert.equal(parseThemePref(null), 'system');
    assert.equal(parseThemePref(undefined), 'system');
  });

  it('resolves effective theme across all preference and OS combinations', () => {
    assert.equal(resolveEffectiveTheme('system', true), 'dark');
    assert.equal(resolveEffectiveTheme('system', false), 'light');
    assert.equal(resolveEffectiveTheme('light', true), 'light');
    assert.equal(resolveEffectiveTheme('dark', false), 'dark');
  });
});
