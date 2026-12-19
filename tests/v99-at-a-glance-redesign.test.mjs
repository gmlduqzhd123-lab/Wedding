import test from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import path from 'node:path';

const ROOT = path.resolve(import.meta.dirname, '..');
const read = rel => fs.readFileSync(path.join(ROOT, rel), 'utf8');

test('v99 #1: Honeymoon promotes Bohol Direct to top-level 4-tab mode & defaults SVG route map collapsed', () => {
  const travelUi = read('assets/js/travel-ui.js');
  const travelTools = read('assets/js/travel-tools-ui.js');
  const cebuGuide = read('assets/js/cebu-guide.js');
  const travelCss = read('assets/css/travel.css');
  const appJs = read('assets/js/app.js');

  assert.ok(appJs.includes("honeymoon: ['plans', 'bohol', 'guide', 'tools']"), 'app.js SUBTAB_MAP must support deep-linked honeymoon subtabs');
  assert.ok(travelUi.includes("const VALID_WORKSPACE_TABS = ['plans', 'bohol', 'guide', 'tools']"), 'travel-ui.js must expose 4 top-level honeymoon workspace tabs');
  assert.ok(travelUi.includes("data-honeymoon-panel': 'bohol'") || travelUi.includes("'data-honeymoon-panel': 'bohol'"), 'travel-ui.js must mount standalone bohol workspace panel');
  assert.ok(travelTools.includes('export function renderBoholDirectPanel('), 'travel-tools-ui.js must export lazy renderBoholDirectPanel');
  assert.ok(travelTools.includes('cebu-glance-board confirmed-cebu-hero is-slim'), 'renderCebuGlanceBoard must apply .is-slim compact class');
  assert.ok(cebuGuide.includes('let routeMapExpanded = false;'), '5-hub SVG route map must default to collapsed (routeMapExpanded = false)');
  assert.ok(cebuGuide.includes('renderBoholDirectHub'), 'cebu-guide.js must re-export renderBoholDirectHub for compatibility');
  assert.ok(cebuGuide.includes("E('div', { class: 'bohol-tab-bridge' }"), 'itineraries tab must use slim .bohol-tab-bridge instead of nesting #bohol-direct-hub');
  assert.ok(travelCss.includes('grid-template-columns: repeat(4, minmax(0, 1fr))'), 'travel.css must lay out 4 desktop honeymoon workspace tabs');
});

test('v99 #2: Bohol Direct 6-day cards default to collapsed 1-screen summaries with expand-all toggle & drawers', () => {
  const boholUi = read('assets/js/bohol-direct-ui.js');
  const travelCss = read('assets/css/travel.css');

  assert.ok(boholUi.includes('let boholCourseDetailMode = false;'), 'Bohol 6-day cards must default to summary mode (boholCourseDetailMode = false)');
  assert.ok(boholUi.includes("'data-bohol-course-expand': 'true'"), 'Bohol courses header must expose expand/collapse-all toggle button');
  assert.ok(boholUi.includes("E('details', { class: 'bohol-day-details', open: boholCourseDetailMode }"), 'Each Bohol day card must use collapsible .bohol-day-details');
  const subDrawers = (boholUi.match(/class: 'cebu-sub-drawer bohol-sub-drawer'/g) || []).length;
  assert.ok(subDrawers >= 3, `Bohol Direct must fold secondary blocks (TAG 10 steps, 0.5-night options, 4 malls) into >=3 drawers, found ${subDrawers}`);
  assert.ok(travelCss.includes('.bohol-day-grid') && travelCss.includes('repeat(3, minmax(0, 1fr))'), 'travel.css must lay out Bohol 6-day summary cards in a 3x2 desktop grid');
});

test('v99 #3: Home dashboard consolidates into 3 scannable blocks with embedded milestones & drawers', () => {
  const homeUi = read('assets/js/home-dashboard-ui.js');
  const plannerCss = read('assets/css/planner.css');

  assert.ok(homeUi.includes("class: 'hero-milestones-strip'"), 'Home compact hero must embed 3-step milestone strip');
  assert.ok(homeUi.includes('is-compact-focus'), 'Home phase focus card must use slim .is-compact-focus class');
  assert.ok(homeUi.includes("id: 'home-checklist-drawer'"), 'Home full 4-stage checklist must be wrapped in #home-checklist-drawer');
  assert.ok(homeUi.includes("class: 'home-checklist-preview'"), 'Home must render top-3 incomplete checklist preview');
  assert.ok(homeUi.includes("id: 'home-menu-drawer'"), 'Home 10-card menu grid must be folded into #home-menu-drawer');
  assert.ok(plannerCss.includes('.hero-milestones-strip') && plannerCss.includes('.home-fold-drawer'), 'planner.css must style Home milestones strip and fold drawers');
});

test('v99 #4: Attire, Studio, and Ceremony adopt compact cards + progressive disclosure drawers', () => {
  const attireUi = read('assets/js/attire-ui.js');
  const studioUi = read('assets/js/studio-ui.js');
  const ceremonyUi = read('assets/js/ceremony-ui.js');
  const plannerCss = read('assets/css/planner.css');

  assert.ok(attireUi.includes("class: 'attire-card-details', open: hasPersonalData"), 'Attire shop cards must fold full metadata & quote/booking/memo into .attire-card-details (auto-open when saved)');
  assert.ok(attireUi.includes('const visibleServices = shop.services.slice(0, 2);'), 'Attire shop cards must cap visible service badges to 2');
  assert.ok(studioUi.includes('briefing = false') && studioUi.includes('studioSpecChips(ctx, studio, false, { briefing: true })'), 'Studio briefing must render compact 3-chip summary');
  assert.ok(studioUi.includes('🚨 촬영·방문 필독사항 · 당일 현금 비용 · 스튜디오 안내') && studioUi.includes('⏰ 2/3(수) 12:00 당일 타임테이블'), 'Studio briefing must fold notices and timetable/concepts into disclosure drawers');
  assert.ok(ceremonyUi.includes('ceremony-papers-details') && ceremonyUi.includes('ceremony-prep-details'), 'Ceremony rundown must fold vows/declaration papers and prep checklist into disclosure drawers');
  assert.ok(plannerCss.includes('.attire-card-details') && plannerCss.includes('.attire-card-meta-line'), 'planner.css must style slim attire cards and details drawers');
});

test('v99 #5: Guest boot & sw.js precache stay completely decoupled from Bohol/Cebu planner guides', () => {
  const swJs = read('sw.js');
  const coreBlock = swJs.match(/const CORE_PRECACHE_URLS = \[[\s\S]*?\];/)?.[0] || '';
  const appJs = read('assets/js/app.js');

  assert.ok(coreBlock.length > 0, 'sw.js must define CORE_PRECACHE_URLS');
  assert.equal(coreBlock.includes('bohol-direct-data.js'), false, 'sw.js CORE_PRECACHE_URLS must exclude bohol-direct-data.js');
  assert.equal(coreBlock.includes('bohol-direct-ui.js'), false, 'sw.js CORE_PRECACHE_URLS must exclude bohol-direct-ui.js');
  assert.equal(coreBlock.includes('cebu-guide.js'), false, 'sw.js CORE_PRECACHE_URLS must exclude cebu-guide.js');
  assert.equal(appJs.includes('bohol-direct-data.js'), false, 'app.js must not eagerly import bohol-direct-data.js');
  assert.equal(appJs.includes('bohol-direct-ui.js'), false, 'app.js must not eagerly import bohol-direct-ui.js');
});
