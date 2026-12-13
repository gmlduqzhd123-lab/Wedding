import test from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';

import { validatePreferences, mergePreferences } from '../assets/js/preferences.js';
import {
  ATTIRE_SHOPS,
  ATTIRE_PAGE_SIZE,
  ATTIRE_AREA_CLUSTERS,
  getShopAreaCluster,
  filterAttireShops
} from '../assets/js/attire-ui.js';
import { setStudioSubTab, getStudioSubTab } from '../assets/js/studio-ui.js';

const ROOT = new URL('../', import.meta.url);
const read = rel => readFileSync(new URL(rel, ROOT), 'utf8');

test('v90: attireCompare validates (cap 3, deduped), merges cleanly, and conflict label exists', () => {
  const valid = validatePreferences({ attireCompare: ['sc-st-foton', 'sc-st-foton', 'mp-hb-dan'] });
  assert.deepEqual(valid.attireCompare, ['sc-st-foton', 'mp-hb-dan']);

  assert.throws(() => validatePreferences({ attireCompare: ['a', 'b', 'c', 'd'] }));
  assert.throws(() => validatePreferences({ attireCompare: 'sc-st-foton' }));

  const merged = mergePreferences(
    validatePreferences({ attireCompare: ['sc-st-foton', 'sc-hb-googoo'] }),
    validatePreferences({ attireCompare: ['mp-hb-dan', 'mp-st-lussoso'] })
  );
  assert.equal(merged.attireCompare.length, 3, 'mergePreferences must cap attireCompare at 3 items');
  assert.deepEqual(merged.attireCompare, ['sc-st-foton', 'sc-hb-googoo', 'mp-hb-dan']);

  const managerSrc = read('assets/js/manager-ui.js');
  assert.ok(managerSrc.includes('attireCompare:'), 'manager-ui.js must label attireCompare for conflict review');
});

test('v90: all 29 attire shops map to exact mutually-exclusive living-area clusters & filter cleanly', () => {
  assert.equal(ATTIRE_PAGE_SIZE, 8, 'Default attire page size should be 8');
  assert.equal(ATTIRE_AREA_CLUSTERS.length, 7, '7 living-area clusters cover 순천(4) + 목포(3)');

  const clusterIds = new Set(ATTIRE_AREA_CLUSTERS.map(c => c.id));
  const counts = {};
  for (const shop of ATTIRE_SHOPS) {
    const cid = getShopAreaCluster(shop);
    assert.ok(clusterIds.has(cid), `Shop ${shop.id} (${shop.district}) mapped to unknown cluster: ${cid}`);
    counts[cid] = (counts[cid] || 0) + 1;
  }
  const sum = Object.values(counts).reduce((a, b) => a + b, 0);
  assert.equal(sum, 29, 'Living-area clusters must partition all 29 shops with zero loss or overlap');

  assert.equal(filterAttireShops({ area: '목포:남악' }).length, 2, '목포:남악 must match 2 shops');
  assert.equal(filterAttireShops({ area: '남악' }).length, 2, 'Short label 남악 must also match 2 shops');
  assert.equal(filterAttireShops({ area: '조례·왕지' }).length, 5, '조례·왕지 must match 5 shops');
  assert.equal(filterAttireShops({ area: '하당·옥암' }).length, 8, '하당·옥암 must match 8 shops');
  assert.equal(filterAttireShops({ city: '순천', area: '목포:남악' }).length, 0, 'Cross-city area filter returns 0');
});

test('v90: studios 3-way subtabs (briefing/prep/archive) wire into studio-ui.js, app.js, and 404.html', () => {
  setStudioSubTab('prep');
  assert.equal(getStudioSubTab(), 'prep');
  setStudioSubTab('archive');
  assert.equal(getStudioSubTab(), 'archive');
  setStudioSubTab('invalid');
  assert.equal(getStudioSubTab(), 'archive');
  setStudioSubTab('briefing');
  assert.equal(getStudioSubTab(), 'briefing');

  const appSrc = read('assets/js/app.js');
  const html404 = read('404.html');
  assert.ok(appSrc.includes("studios: ['briefing', 'prep', 'archive']"), 'app.js SUBTAB_MAP must include studios 3 subtabs');
  assert.ok(html404.includes("studios: ['briefing', 'prep', 'archive']"), '404.html must include studios 3 subtabs');
});

test('v90: header diet, theme-switch flicker guard, invitation 5-map nav, sticky toolbars, and 6-card dashboard are wired', () => {
  const indexHtml = read('index.html');
  assert.ok(indexHtml.includes('data-route="story">일대기</a>'), 'index.html top nav uses concise 일대기 label');
  assert.ok(indexHtml.includes('data-route="albums">앨범</a>'), 'index.html top nav uses concise 앨범 label');
  assert.ok(indexHtml.includes('data-route="tips">결혼 정보</a>'), 'index.html top nav uses concise 결혼 정보 label');

  const appCss = read('assets/css/app.css');
  assert.ok(appCss.includes('body:not(.is-guest-mode) .main-nav-wrap { display: none; }'), 'app.css hides redundant mobile planner top nav strip');
  assert.ok(appCss.includes('html.is-theme-switching *'), 'app.css includes theme-switch zero-flicker rule');

  const shellSrc = read('assets/js/shell-effects.js');
  assert.ok(shellSrc.includes("classList.add('is-theme-switching')"), 'shell-effects.js applies is-theme-switching guard during theme toggle');

  const invSrc = read('assets/js/invitation-ui.js');
  assert.ok(invSrc.includes('🧭 티맵 길안내 ↗'), 'invitation-ui.js renders unified T map button across all devices');
  assert.ok(invSrc.includes('🗺️ 네이버 지도 ↗') && invSrc.includes('💛 카카오맵 ↗'), 'invitation-ui.js renders iconized map action buttons');

  const dashSrc = read('assets/js/home-dashboard-ui.js');
  assert.ok(dashSrc.includes('#/attire') && dashSrc.includes("navigateToRoute('ceremony'"), 'home-dashboard-ui.js includes attire & ceremony cards in balanced 6-card dashboard');

  const plannerCss = read('assets/css/planner.css');
  assert.ok(plannerCss.includes('.hero.is-planner-compact') && plannerCss.includes('.is-sticky-toolbar'), 'planner.css styles compact planner hero and desktop sticky toolbars');
});
