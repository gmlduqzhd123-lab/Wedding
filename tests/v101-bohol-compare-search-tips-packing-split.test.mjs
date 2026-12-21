import test from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import path from 'node:path';

import { BOHOL_DIRECT_RESORTS, BOHOL_DIRECT_PACKING_ITEMS, buildBoholFavoriteResortsText } from '../assets/js/bohol-direct-data.js';
import { BOHOL_DIRECT_PACKING_PRESET, REGION_PACKING_SUGGESTIONS } from '../assets/js/travel.js';
import { PACKING_CATEGORIES } from '../assets/js/preferences.js';
import { searchWeddingWorkspace } from '../assets/js/search-ui.js';
import * as cebuData from '../assets/js/cebu-guide-data.js';
import * as cebuGuide from '../assets/js/cebu-guide.js';

const ROOT = path.resolve(import.meta.dirname, '..');
const read = rel => fs.readFileSync(path.join(ROOT, rel), 'utf8');

test('v101 #1: Bohol Panglao favorite resorts KakaoTalk share text & 2-3 resort compare modal', () => {
  assert.equal(buildBoholFavoriteResortsText([], {}), '');
  const txt = buildBoholFavoriteResortsText(
    ['bd-south-palms', 'bd-henann-alona'],
    { 'bd-henann-alona': '풀억세스 2박 견적 비교' }
  );
  assert.ok(txt.includes('관심 리조트 후보 2곳'), 'Share summary must state count');
  assert.ok(txt.includes('사우스팜 리조트') && txt.includes('헤난 리조트 알로나'), 'Share summary must include selected resort names');
  assert.ok(txt.includes('내 메모: 풀억세스 2박 견적 비교'), 'Share summary must include private resort notes');
  assert.ok(txt.includes('https://'), 'Share summary must include official URLs');

  const boholUi = read('assets/js/bohol-direct-ui.js');
  assert.ok(boholUi.includes('function openBoholResortCompareModal('), 'bohol-direct-ui.js must define openBoholResortCompareModal');
  assert.ok(boholUi.includes("class: 'bohol-fav-summary-bar'"), 'bohol-direct-ui.js must render .bohol-fav-summary-bar');
  assert.ok(boholUi.includes("'data-bohol-fav-compare': 'true'") && boholUi.includes("'data-bohol-fav-copy': 'true'"), 'bohol-direct-ui.js must expose compare and copy actions');
});

test('v101 #2: Global search indexes Bohol 10 resorts + favorites/notes & Couple Sync / Home reflect them', () => {
  const prefs = {
    boholResortFavorites: ['bd-henann-alona'],
    boholResortNotes: { 'bd-henann-alona': '풀억세스2박특가' }
  };
  const byName = searchWeddingWorkspace('오션니카', { content: {}, prefs });
  const oceanicaHit = byName.find(r => r.id === 'bohol-resort-bd-oceanica');
  assert.ok(oceanicaHit, 'Global search must find individual Bohol Panglao resorts by name');
  assert.equal(oceanicaHit.route, 'honeymoon');
  assert.equal(oceanicaHit.subTab, 'bohol');
  assert.equal(oceanicaHit.action, 'cebu-tab:bohol-direct:resorts');

  const byNote = searchWeddingWorkspace('풀억세스2박특가', { content: {}, prefs });
  const noteHit = byNote.find(r => r.id === 'bohol-resort-bd-henann-alona');
  assert.ok(noteHit, 'Global search must index private boholResortNotes');
  assert.ok(noteHit.category.includes('관심 리조트'), 'Favorited Bohol resort hit must highlight favorite status');
  assert.ok(noteHit.subtitle.includes('풀억세스2박특가'), 'Bohol resort search subtitle must show private note');

  const syncUi = read('assets/js/couple-sync-ui.js');
  const homeUi = read('assets/js/home-dashboard-ui.js');
  assert.ok(syncUi.includes('counts.boholResortFavs'), 'couple-sync-ui.js must display boholResortFavs count badge');
  assert.ok(homeUi.includes('prefs.boholResortFavorites') && homeUi.includes('prefs.boholDirectChecks'), 'home-dashboard-ui.js must show Bohol Direct progress on honeymoon card');
});

test('v101 #3 & #4: Mobile Bohol/Guide header polish & #/tips/tips compact list/card view toggle', () => {
  const travelCss = read('assets/css/travel.css');
  const planningUi = read('assets/js/planning-ui.js');
  const plannerCss = read('assets/css/planner.css');

  assert.ok(travelCss.includes('.bohol-direct-head .bohol-direct-actions') && travelCss.includes('.cebu-itinerary-head.cebu-section-bar'), 'travel.css must compact mobile .bohol-direct-head and .cebu-section-bar');
  assert.ok(planningUi.includes("let tipViewMode = readUiState('tipViewMode', 'cards'") && planningUi.includes("'data-tip-view': 'list'") && planningUi.includes("is-list-view"), 'planning-ui.js must expose card/list view toggle for tips');
  assert.ok(plannerCss.includes('.tips-grid.is-list-view') && plannerCss.includes('.tip-card.is-list-row'), 'planner.css must style compact tips list view');
});

test('v101 #5: Bohol Direct 6-item packing preset uses valid PACKING_CATEGORIES & mobile packing cards fold cleanly', () => {
  assert.equal(REGION_PACKING_SUGGESTIONS.cebu.items.length, 12, 'Existing Cebu 12-item preset must remain untouched');
  assert.equal(BOHOL_DIRECT_PACKING_PRESET.items.length, 6, 'Bohol Direct packing preset must include 6 curated items');
  assert.equal(BOHOL_DIRECT_PACKING_ITEMS.length, 6, 'bohol-direct-data.js must export 6 aligned Bohol packing items');
  for (const item of [...BOHOL_DIRECT_PACKING_PRESET.items, ...BOHOL_DIRECT_PACKING_ITEMS]) {
    assert.ok(PACKING_CATEGORIES.includes(item.category), `Invalid packing category: ${item.category}`);
    assert.ok(item.title.length >= 12, `Packing item title too short: ${item.title}`);
  }
  const travelTools = read('assets/js/travel-tools-ui.js');
  assert.ok(travelTools.includes("'data-bohol-packing-preset': 'true'") && travelTools.includes('packing-stage-card'), 'travel-tools-ui.js must wire Bohol packing preset button and collapsible stage cards');
});

test('v101 #6: cebu-guide-data.js decouples static Cebu data from cebu-guide.js & stays excluded from guest precache', () => {
  assert.equal(cebuData.CEBU_RESORT_CATALOG.length, 14);
  assert.equal(cebuData.CEBU_SAMPLE_ITINERARIES.length, 5);
  assert.equal(cebuData.CEBU_AGENCY_QUESTIONS.length, 10);
  assert.deepEqual(cebuGuide.CEBU_RESORT_CATALOG, cebuData.CEBU_RESORT_CATALOG, 'cebu-guide.js must re-export CEBU_RESORT_CATALOG cleanly');
  assert.equal(BOHOL_DIRECT_RESORTS.length, 10);

  const dataSrc = read('assets/js/cebu-guide-data.js');
  const uiSrc = read('assets/js/cebu-guide.js');
  assert.equal(dataSrc.includes('import '), false, 'cebu-guide-data.js must remain a pure zero-import data module');
  assert.ok(uiSrc.includes('./cebu-guide-data.js'), 'cebu-guide.js must import datasets from cebu-guide-data.js');
  assert.ok(Buffer.byteLength(uiSrc, 'utf8') < 110000, `cebu-guide.js should be slimmed well below 110KB, got ${Buffer.byteLength(uiSrc, 'utf8')}B`);

  const swJs = read('sw.js');
  const coreBlock = swJs.match(/const CORE_PRECACHE_URLS = \[[\s\S]*?\];/)?.[0] || '';
  const plannerBlock = swJs.match(/const PLANNER_PRECACHE_URLS = \[[\s\S]*?\];/)?.[0] || '';
  assert.equal(coreBlock.includes('cebu-guide-data.js'), false, 'CORE_PRECACHE_URLS must exclude cebu-guide-data.js');
  assert.equal(plannerBlock.includes('cebu-guide-data.js'), false, 'PLANNER_PRECACHE_URLS must not eagerly warm archive-only cebu-guide-data.js');
});
