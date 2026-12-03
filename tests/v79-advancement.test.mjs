import test from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { parseContent, extractGuestContent } from '../assets/js/content.js';
import { parseGuestContent, validateGuestContent } from '../assets/js/content-core.js';
import { trapFocusKeydown } from '../assets/js/dom.js';

test('v79: content-core.js has zero imports and parseGuestContent validates guest payload while rejecting private planner arrays', () => {
  const coreSrc = readFileSync(new URL('../assets/js/content-core.js', import.meta.url), 'utf8');
  assert.equal(/^\s*import\s+/m.test(coreSrc), false, 'content-core.js must have zero static imports');

  const siteRaw = readFileSync(new URL('../data/site.json', import.meta.url), 'utf8');
  const guestPayload = extractGuestContent(parseContent(siteRaw));
  const parsed = parseGuestContent(JSON.stringify(guestPayload));
  assert.equal(parsed.invitation.partner1, guestPayload.invitation.partner1);
  assert.deepEqual(parsed.honeymoon, []);
  assert.deepEqual(parsed.tips, []);

  assert.throws(
    () => validateGuestContent({ ...guestPayload, honeymoon: [{ id: 't1', title: '스페인' }] }),
    /비공개 계획 데이터/
  );
  assert.throws(
    () => validateGuestContent({ ...guestPayload, tips: [{ id: 'tip1', title: '팁' }] }),
    /비공개 계획 데이터/
  );
});

test('v79: guest static boot import graph excludes travel.js, content.js, invitation-card-export.js, bgm.js, story-album-ui.js, and photo-viewer.js', () => {
  const visited = new Set();
  const walk = file => {
    if (visited.has(file)) return;
    visited.add(file);
    const src = readFileSync(new URL(`../assets/js/${file}`, import.meta.url), 'utf8');
    for (const match of src.matchAll(/^import\s+[\s\S]*?from\s+['"]\.\/([^'"?]+)/gm)) {
      walk(match[1]);
    }
  };
  walk('app.js');
  for (const excluded of ['travel.js', 'content.js', 'invitation-card-export.js', 'bgm.js', 'story-album-ui.js', 'photo-viewer.js']) {
    assert.equal(visited.has(excluded), false, `Guest static boot graph must exclude ${excluded}`);
  }
  assert.equal(visited.has('content-core.js'), true, 'Guest static boot graph must use content-core.js');
});

test('v79: sw.js CORE_PRECACHE_URLS keeps guest install lean while PLANNER_PRECACHE_URLS preserves full offline coverage', () => {
  const sw = readFileSync(new URL('../sw.js', import.meta.url), 'utf8');
  const coreBlock = sw.match(/const CORE_PRECACHE_URLS = \[([\s\S]*?)\];/)?.[1] || '';
  const plannerBlock = sw.match(/const PLANNER_PRECACHE_URLS = \[([\s\S]*?)\];/)?.[1] || '';
  assert.ok(coreBlock && plannerBlock, 'sw.js must define both CORE_PRECACHE_URLS and PLANNER_PRECACHE_URLS');

  for (const deferred of [
    'SUITE-SemiBold.woff2',
    'SUITE-Bold.woff2',
    'travel.js',
    'content.js',
    'bgm.js',
    'story-album-ui.js',
    'photo-viewer.js',
    'invitation-card-export.js'
  ]) {
    assert.equal(coreBlock.includes(deferred), false, `CORE_PRECACHE_URLS must defer ${deferred}`);
    assert.equal(plannerBlock.includes(deferred), true, `PLANNER_PRECACHE_URLS must retain ${deferred} for offline planner mode`);
  }
  assert.equal(coreBlock.includes('content-core.js'), true, 'CORE_PRECACHE_URLS must cache content-core.js');
});

test('v79: trapFocusKeydown cycles Tab/Shift+Tab cleanly including tabindex=-1 heading focus', () => {
  const focused = [];
  const makeEl = id => ({
    id,
    hidden: false,
    focus() { focused.push(id); }
  });
  const heading = makeEl('heading');
  const first = makeEl('close');
  const middle = makeEl('tile-1');
  const last = makeEl('tile-last');
  const container = {
    querySelectorAll: () => [first, middle, last],
    contains: el => [heading, first, middle, last].includes(el)
  };

  // Shift+Tab on heading (tabindex=-1) wraps to last
  let prevented = false;
  const ev1 = { key: 'Tab', shiftKey: true, preventDefault() { prevented = true; } };
  assert.equal(trapFocusKeydown(container, ev1, heading), true);
  assert.equal(prevented, true);
  assert.equal(focused.at(-1), 'tile-last');

  // Tab on last wraps to first
  prevented = false;
  const ev2 = { key: 'Tab', shiftKey: false, preventDefault() { prevented = true; } };
  assert.equal(trapFocusKeydown(container, ev2, last), true);
  assert.equal(prevented, true);
  assert.equal(focused.at(-1), 'close');

  // Tab on middle does not intercept
  prevented = false;
  const ev3 = { key: 'Tab', shiftKey: false, preventDefault() { prevented = true; } };
  assert.equal(trapFocusKeydown(container, ev3, middle), false);
  assert.equal(prevented, false);

  // Non-Tab key ignored
  assert.equal(trapFocusKeydown(container, { key: 'ArrowDown' }, first), false);
});

test('v79: GitHub Pages workflow builds dist/ before running e2e:dist directly against dist/', () => {
  const yml = readFileSync(new URL('../.github/workflows/pages.yml', import.meta.url), 'utf8');
  const buildIdx = yml.indexOf('npm run build');
  const e2eIdx = yml.indexOf('npm run e2e:dist');
  assert.ok(buildIdx > 0 && e2eIdx > 0, 'pages.yml must run both npm run build and npm run e2e:dist');
  assert.ok(buildIdx < e2eIdx, 'pages.yml must build dist/ before running e2e:dist');
});
