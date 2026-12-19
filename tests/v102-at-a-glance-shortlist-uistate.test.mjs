import test from 'node:test';
import assert from 'node:assert/strict';
import { readFile } from 'node:fs/promises';
import { UI_STATE_KEY, readUiState, writeUiState } from '../assets/js/ui-shell.js';
import { countShortlistItems, buildShortlistSummaryText } from '../assets/js/home-dashboard-ui.js';

function memoryStorage() {
  const map = new Map();
  return {
    getItem: k => (map.has(k) ? map.get(k) : null),
    setItem: (k, v) => { map.set(k, String(v)); },
    removeItem: k => { map.delete(k); }
  };
}

test('v102 #6a: device-local UI state memory (readUiState / writeUiState) validates allowed values and isolates from draft/prefs', () => {
  assert.equal(UI_STATE_KEY, 'wedding:v1:uiState');
  const store = memoryStorage();
  assert.equal(readUiState('tripViewMode', 'table', ['table', 'compact', 'detail'], store), 'table');
  assert.equal(writeUiState('tripViewMode', 'compact', store), true);
  assert.equal(writeUiState('tipViewMode', 'list', store), true);
  assert.equal(writeUiState('boholCourseVariant', 'luxury-split', store), true);
  assert.equal(readUiState('tripViewMode', 'table', ['table', 'compact', 'detail'], store), 'compact');
  assert.equal(readUiState('tipViewMode', 'cards', ['cards', 'list'], store), 'list');
  assert.equal(readUiState('boholCourseVariant', 'balance', ['balance', 'luxury-split', 'active-ocean'], store), 'luxury-split');
  // Disallowed / corrupted values safely fall back
  store.setItem(UI_STATE_KEY, JSON.stringify({ tripViewMode: 'invalid-mode' }));
  assert.equal(readUiState('tripViewMode', 'table', ['table', 'compact', 'detail'], store), 'table');
  store.setItem(UI_STATE_KEY, '{broken-json');
  assert.equal(readUiState('attireViewMode', 'cards', ['cards', 'table'], store), 'cards');
});

test('v102 #5: cross-tab Shortlist Hub counts unique items across 5 domains and formats KakaoTalk summary cleanly', () => {
  const emptyCounts = countShortlistItems({});
  assert.deepEqual(emptyCounts, { trips: 0, boholResorts: 0, attire: 0, studios: 0, tips: 0, total: 0 });
  assert.match(buildShortlistSummaryText({}), /아직 찜·실견적 항목이 없습니다/);

  const prefs = {
    tripSelected: 'trip-cebu-bohol-hana',
    tripFavorites: ['trip-cebu-bohol-hana', 'trip-cebu-bohol-modetour'],
    tripQuotes: { 'trip-cebu-bohol-hana': { total: 4200000, agency: '하나투어 순천점' } },
    tripNotes: { 'trip-cebu-bohol-hana': '오션젯 비즈니스 업그레이드 문의' },
    boholResortFavorites: ['bd-south-palms'],
    boholResortNotes: { 'bd-south-palms': '후반 2박 1순위', 'bd-henann-alona': '알로나 접근성 확인' },
    attireFavorites: ['sc-hb-googoo'],
    attireQuotes: { 'sc-hb-googoo': { total: 450000 }, 'mp-st-test': { total: 1200000 } },
    favorites: ['studio-09'],
    notes: { 'studio-09': '자연광 메인 컷' },
    tipFavorites: ['tip-01']
  };
  const counts = countShortlistItems(prefs);
  assert.deepEqual(counts, { trips: 2, boholResorts: 2, attire: 2, studios: 1, tips: 1, total: 8 });

  const text = buildShortlistSummaryText(prefs, {
    trips: [
      { id: 'trip-cebu-bohol-hana', title: '하나투어 세부·보홀 4박 6일' },
      { id: 'trip-cebu-bohol-modetour', title: '모두투어 세부·보홀 4박 6일' }
    ],
    boholResorts: [
      { id: 'bd-south-palms', name: '사우스팜 엠갤러리', areaLabel: '두말루안 비치' },
      { id: 'bd-henann-alona', name: '헤난 리조트 알로나 비치', areaLabel: '알로나 비치' }
    ],
    attireShops: [
      { id: 'sc-hb-googoo', name: '구구한복 순천점', city: '순천' },
      { id: 'mp-st-test', name: '목포 맞춤예복', city: '목포' }
    ],
    studios: [{ id: 'studio-09', name: '라크마' }],
    tips: [{ id: 'tip-01', title: '스튜디오 촬영 준비 팁' }]
  });
  assert.match(text, /우리 커플 찜·견적 모아보기 · 총 8건/);
  assert.match(text, /하나투어 세부·보홀 4박 6일 \[최종선택 · 관심 · 실견적 4,200,000원\]/);
  assert.match(text, /사우스팜 엠갤러리 \(두말루안 비치\) \[♥ 찜\] — 후반 2박 1순위/);
  assert.match(text, /구구한복 순천점 \(순천\) \[관심 · 실견적 450,000원\]/);
  assert.match(text, /라크마 — 자연광 메인 컷/);
  assert.match(text, /스튜디오 촬영 준비 팁/);
});

test('v102 #1~#6 structural & guest-bundle isolation contracts hold in source files', async () => {
  const [travelJs, studioJs, attireJs, homeJs, appJs, uiShellJs, plannerCss, travelCss] = await Promise.all([
    readFile('assets/js/travel-ui.js', 'utf8'),
    readFile('assets/js/studio-ui.js', 'utf8'),
    readFile('assets/js/attire-ui.js', 'utf8'),
    readFile('assets/js/home-dashboard-ui.js', 'utf8'),
    readFile('assets/js/app.js', 'utf8'),
    readFile('assets/js/ui-shell.js', 'utf8'),
    readFile('assets/css/planner.css', 'utf8'),
    readFile('assets/css/travel.css', 'utf8')
  ]);
  // #1: Honeymoon plans slim summary & null unselected banner + 2-col tools strip
  assert.match(travelJs, /if \(!item\) return null;/);
  assert.match(travelJs, /travel-overview-body'\s*},\s*E\('div',\s*\{\s*class:\s*'travel-overview-summary-chips'/);
  assert.match(travelCss, /\.honeymoon-tools-strip\s*\{[^}]*repeat\(2,\s*minmax\(0,\s*1fr\)\)/);
  assert.match(travelCss, /#selected-trip-region\.is-unselected:empty/);

  // #2: Studios 2-column Lachma briefing split
  assert.match(studioJs, /studio-briefing-split/);
  assert.match(studioJs, /lachma-at-a-glance/);
  assert.match(plannerCss, /\.studio-briefing-split\s*\{/);

  // #3: Attire 1-row slim status bar preserving .attire-kpi-strip for print CSS
  assert.match(attireJs, /attire-kpi-strip is-slim-bar/);
  assert.match(attireJs, /attire-status-chip/);
  assert.match(plannerCss, /\.attire-kpi-strip\.is-slim-bar\s*\{/);

  // #4: Mobile Home diet (3-col milestones strip & hidden redundant jump bar <=680px)
  assert.match(plannerCss, /grid-template-columns:\s*repeat\(3,\s*minmax\(0,\s*1fr\)\);/);

  // #5: Shortlist Hub lazy-imports attire-data & bohol-direct-data ONLY dynamically (never statically!)
  assert.doesNotMatch(homeJs, /^import\s+.*(attire-data|bohol-direct-data)/m);
  assert.match(homeJs, /import\('\.\/attire-data\.js/);
  assert.match(homeJs, /import\('\.\/bohol-direct-data\.js/);
  assert.match(homeJs, /data-open-shortlist/);

  // #6b: Mobile drawer quick actions & live studio D-Day
  assert.match(uiShellJs, /mobile-menu-quick-actions/);
  assert.match(uiShellJs, /data-mobile-open-shortlist/);
  assert.match(appJs, /renderMobileQuickActions/);
  assert.match(appJs, /weddingDday\('2027-02-03'\)/);
});
