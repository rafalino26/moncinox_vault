const test = require('node:test');
const assert = require('node:assert/strict');
const vm = require('node:vm');
const loadModule = require('./helpers/load-ts.cjs');
const theme = loadModule('src/app/lib/theme.ts');

test('theme preferences validate enums and resolve system mode without changing an explicit choice', () => {
  assert.deepEqual(theme.parseTheme(null), { theme: 'christmas', mode: 'light', decorations: 'normal' });
  assert.deepEqual(theme.parseTheme({ theme: '<script>', mode: 'unknown' }), { theme: 'christmas', mode: 'light', decorations: 'normal' });
  assert.deepEqual(theme.parseTheme({ theme: 'lilac', mode: 'system' }), { theme: 'lilac', mode: 'system', decorations: 'normal' });
  assert.equal(theme.resolveColorMode('system', true), 'dark');
  assert.equal(theme.resolveColorMode('system', false), 'light');
  assert.equal(theme.resolveColorMode('light', true), 'light');
  assert.equal(theme.resolveColorMode('dark', false), 'dark');
  assert.equal(theme.parseTheme({theme:'nailong',mode:'dark'}).theme,'nailong');
  assert.equal(theme.parseTheme({ theme: 'lilac', mode: 'dark', decorations: 'invalid' }).decorations, 'normal');
  assert.deepEqual(theme.parseTheme({ theme: 'lilac', mode: 'dark', decorations: 'calm' }), { theme: 'lilac', mode: 'dark', decorations: 'calm' });
});

test('head initialization restores the correct theme before hydration and updates the PWA color', () => {
  for (const name of ['christmas', 'lilac', 'nailong', 'nailong-christmas']) for (const mode of ['light', 'dark', 'system']) for (const systemDark of [false, true]) for (const decorations of ['calm', 'normal', 'lively']) {
    const dataset = { theme: 'christmas', colorMode: 'light' }; let color;
    vm.runInNewContext(theme.themeBootstrap, {
      localStorage: { getItem: key => { assert.equal(key, theme.themeStorageKey); return JSON.stringify({ theme: name, mode, decorations }); } },
      matchMedia: () => ({ matches: systemDark }),
      document: { documentElement: { dataset }, querySelector: () => ({ setAttribute: (_, value) => { color = value; } }) },
    });
    const expected = theme.resolveColorMode(mode, systemDark);
    assert.equal(dataset.theme, name); assert.equal(dataset.colorMode, expected); assert.equal(dataset.decorations, decorations);
    assert.equal(color, name.startsWith('nailong') ? expected === 'dark' ? '#292218' : '#fff7df' : expected === 'dark' ? '#20152f' : '#f5efff');
  }
});

test('malformed or blocked storage leaves the offline HTML defaults usable', () => {
  for (const getItem of [() => '{bad json', () => { throw Error('Blocked'); }]) {
    const dataset = { theme: 'christmas', colorMode: 'light' };
    assert.doesNotThrow(() => vm.runInNewContext(theme.themeBootstrap, { localStorage: { getItem }, document: { documentElement: { dataset } } }));
    assert.deepEqual(dataset, { theme: 'christmas', colorMode: 'light' });
  }
  assert.deepEqual(theme.readTheme(), theme.defaultTheme); // SSR has no window.
  assert.doesNotThrow(() => theme.saveTheme({ theme: 'lilac', mode: 'dark' }));
});
