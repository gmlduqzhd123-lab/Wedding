import test from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';

import {
  saveSyncRollback,
  readSyncRollback,
  clearSyncRollback
} from '../assets/js/couple-sync-ui.js';
import { minifyCss } from '../scripts/build.mjs';

const ROOT = new URL('../', import.meta.url);
const read = rel => readFileSync(new URL(rel, ROOT), 'utf8');

function memoryStorage() {
  const map = new Map();
  return {
    getItem: k => (map.has(k) ? map.get(k) : null),
    setItem: (k, v) => { map.set(k, String(v)); },
    removeItem: k => { map.delete(k); }
  };
}

test('v93: guest app.css sheds planner-only modal/editor styles and stays well below 68KB minified', () => {
  const appCss = read('assets/css/app.css');
  const plannerCss = read('assets/css/planner.css');
  const minBytes = Buffer.byteLength(minifyCss(appCss), 'utf8');
  assert.ok(minBytes < 68000, `Minified app.css must stay <68KB after planner CSS migration, got ${minBytes}B`);

  for (const migrated of ['.pref-restore-modes', '.draft-diff-section', '.csv-preview-table', '.photo-dropzone', '.readiness-mini-bar', '.studio-photos']) {
    assert.equal(appCss.includes(migrated), false, `${migrated} should be migrated out of guest app.css`);
    assert.ok(plannerCss.includes(migrated), `${migrated} must exist in planner.css`);
  }
});

test('v93: Couple Sync rollback snapshot round-trips cleanly and UI exposes attireQuotes badge & rollback restore', () => {
  const store = memoryStorage();
  assert.equal(readSyncRollback(store), null);

  saveSyncRollback('2인 동기화 병합 직전', {
    favorites: ['studio-09'],
    attireQuotes: { 'sc-st-foton': { total: 1350000, deposit: 300000 } }
  }, store);

  const snap = readSyncRollback(store);
  assert.ok(snap && snap.savedAt > 0);
  assert.equal(snap.reason, '2인 동기화 병합 직전');
  assert.deepEqual(snap.preferences.favorites, ['studio-09']);
  assert.equal(snap.preferences.attireQuotes['sc-st-foton'].total, 1350000);

  clearSyncRollback(store);
  assert.equal(readSyncRollback(store), null);

  const syncUi = read('assets/js/couple-sync-ui.js');
  assert.ok(syncUi.includes('한복·예복 실견적') && syncUi.includes('↩ 직전 병합 전으로 복구'));

  const dashUi = read('assets/js/home-dashboard-ui.js');
  assert.ok(dashUi.includes('attireBooked') && dashUi.includes('피팅 예약'), 'Home dashboard attire card must surface quotes & fitting bookings');
});

test('v93: remaining 4 mobile <36px touch targets are raised to >=36px and README.md reflects current 10-tab architecture', () => {
  const plannerCss = read('assets/css/planner.css');
  assert.ok(plannerCss.includes('.home-jump-chip {\n    min-height: 36px;'));
  assert.ok(plannerCss.includes('.attire-compare-btn,\n  .attire-fav-btn {\n    min-height: 36px;'));
  assert.ok(plannerCss.includes('.readiness-summary {\n    min-height: 36px;'));

  const travelCss = read('assets/css/travel.css');
  assert.ok(travelCss.includes('.density-btn {\n    min-height: 36px;'));

  const readme = read('README.md');
  assert.ok(readme.includes('목포·순천 한복 & 양복·예복 (`#/attire`)'));
  assert.ok(readme.includes('세부 2박 + 보홀 2박 패키지'));
  assert.ok(readme.includes('dist/data/planner-site.json'));
  assert.ok(readme.includes('2인 동기화'));
});
