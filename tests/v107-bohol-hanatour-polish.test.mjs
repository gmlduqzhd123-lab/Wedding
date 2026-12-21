import test from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import {
  BOHOL_DIRECT_SUBCOURSES,
  BOHOL_DIRECT_RESORTS,
  HANATOUR_CONTRACT_MILESTONES,
  buildHanaContractMilestones,
  HANATOUR_OPTIONAL_SIM_ITEMS,
  calculateHanaOptionalTotal,
  searchBoholDirectGuide
} from '../assets/js/bohol-direct-data.js';
import { buildPackingPrintSheetData } from '../assets/js/guide-print.js';

const ROOT = new URL('../', import.meta.url);
const read = rel => readFileSync(new URL(rel, ROOT), 'utf8');
const site = JSON.parse(read('data/site.json'));

test('v107 P0: leftover Cebu copy cleaned from home checklist, packing A4 print, active Bohol course, and 162KB cebu-guide* removed from SW precache', () => {
  const homeUi = read('assets/js/home-dashboard-ui.js');
  assert.ok(homeUi.includes("['d180-trip', '신혼여행 확정 (🇵🇭 보홀 단독 · 하나투어 4박 6일 패키지"), 'Home d180-trip checklist must reflect Bohol-only HanaTour');
  assert.equal(homeUi.includes('5대 여행사 견적 비교'), false, 'Home checklist must not mention obsolete 5대 여행사');

  const packingPrint = buildPackingPrintSheetData({ categories: [['테스트', [['t1', '여권']]]], checkedIds: [] });
  assert.ok(packingPrint.title.includes('보홀 단독 · 하나투어') && !packingPrint.title.includes('세부'), 'Packing A4 print title must reflect Bohol-only HanaTour');

  const activeCourse = BOHOL_DIRECT_SUBCOURSES.find(c => c.key === 'active');
  assert.ok(activeCourse);
  const activeText = JSON.stringify(activeCourse);
  assert.equal(activeText.includes('세부 오슬롭'), false, 'Active Bohol course must not route through Cebu Oslob ferry');
  assert.ok(activeText.includes('릴라 고래상어') && activeText.includes('T라운지') && activeText.includes('로빈슨'));

  const sw = read('sw.js');
  const plannerBlock = sw.match(/const PLANNER_PRECACHE_URLS = \[([\s\S]*?)\];/)?.[1] || '';
  assert.equal(plannerBlock.includes('cebu-guide.js'), false, 'SW planner precache must exclude archive-only cebu-guide.js');
  assert.equal(plannerBlock.includes('cebu-guide-data.js'), false, 'SW planner precache must exclude archive-only cebu-guide-data.js');
});

test('v107 P1: 5 matched Panglao resorts link directly to valid confirmed HanaTour Bohol packages and minimap auto-collapses on non-map subtabs', () => {
  const tripIds = new Set(site.honeymoon.map(t => t.id));
  const linked = BOHOL_DIRECT_RESORTS.filter(r => r.hanaPackageId);
  assert.equal(linked.length, 5, 'Exactly 5 Panglao resorts should map to the 5 confirmed HanaTour Bohol packages');
  for (const r of linked) {
    assert.ok(tripIds.has(r.hanaPackageId), `Resort ${r.id} hanaPackageId ${r.hanaPackageId} must exist in site.json`);
    assert.ok(r.hanaPackageLabel && r.hanaPackageLabel.length >= 4);
  }

  const boholUi = read('assets/js/bohol-direct-ui.js');
  assert.ok(boholUi.includes("boholSubTab === 'courses' || boholSubTab === 'resorts'"), 'Minimap must auto-collapse on flights/spots/transit/safety subtabs');
  assert.ok(boholUi.includes("'data-bohol-resort-pkg': r.hanaPackageId"), 'Resorts table/cards must render 1-click HanaTour package jump button');

  const travelCss = read('assets/css/travel.css');
  assert.ok(travelCss.includes('.cebu-plan-quote-btn') && travelCss.includes('white-space: nowrap'), 'Matrix quote button must stay single-line');
});

test('v107 P2: HanaTour contract milestones D-Day math, 2-person USD optional tour simulator, Bohol inline search, and app.js <69KB headroom', () => {
  assert.equal(HANATOUR_CONTRACT_MILESTONES.length, 4);
  assert.deepEqual(
    HANATOUR_CONTRACT_MILESTONES.map(m => [m.stage, m.date]),
    [
      ['D-121', '2027-02-05'],
      ['D-30', '2027-05-07'],
      ['D-7', '2027-05-30'],
      ['D-3', '2027-06-03']
    ]
  );
  const computed = buildHanaContractMilestones(new Date('2026-12-21T00:00:00Z'));
  assert.equal(computed[0].daysLeft, 46);
  assert.equal(computed[0].ddayText, 'D-46');
  assert.equal(computed[0].status, 'upcoming');
  const urgent = buildHanaContractMilestones(new Date('2027-02-01T00:00:00Z'));
  assert.equal(urgent[0].status, 'urgent');

  // 7-item USD optional tour + guide tip 2-person calculator
  assert.equal(HANATOUR_OPTIONAL_SIM_ITEMS.length, 7);
  const sim = calculateHanaOptionalTotal(['opt-hopping', 'opt-daytour', 'opt-massage', 'opt-guidetip'], 1400);
  assert.equal(sim.count, 4);
  assert.equal(sim.perPersonUsd, 95 + 80 + 30 + 60);
  assert.equal(sim.coupleUsd, (95 + 80 + 30 + 60) * 2);
  assert.equal(sim.activitiesKrw, (95 + 80) * 2 * 1400);
  assert.equal(sim.spaKrw, 30 * 2 * 1400);
  assert.equal(sim.tipsKrw, 60 * 2 * 1400);
  assert.equal(sim.coupleKrw, sim.activitiesKrw + sim.spaKrw + sim.tipsKrw);

  // In-guide Bohol+HanaTour search indexes all 6 subtabs
  assert.ok(searchBoholDirectGuide('T라운지').some(h => h.tab === 'flights'));
  const depositHits = searchBoholDirectGuide('디포짓');
  assert.ok(depositHits.some(h => h.tab === 'resorts' && /헤난/.test(h.title)));
  assert.ok(!depositHits.some(h => h.tab === 'resorts' && /사우스팜|오션니카|비치 클럽/.test(h.title)));
  assert.ok(depositHits.some(h => h.tab === 'transit' && /디포짓/.test(h.title)));
  assert.ok(depositHits.some(h => h.tab === 'safety' && /D-7/.test(h.title)));
  assert.ok(searchBoholDirectGuide('로빈슨').some(h => h.tab === 'transit'));
  assert.ok(searchBoholDirectGuide('고래상어').some(h => h.tab === 'spots'));
  assert.ok(searchBoholDirectGuide('121일').some(h => h.tab === 'safety'));
  assert.ok(searchBoholDirectGuide('하나팩 2.0 프리미엄').some(h => h.tab === 'courses'));
  assert.deepEqual(searchBoholDirectGuide(''), []);

  // app.js slimmed well below 74KB gate (>5KB headroom)
  const appBytes = Buffer.byteLength(read('assets/js/app.js'), 'utf8');
  assert.ok(appBytes < 69000, `app.js should have >5KB headroom below 74KB (<69KB), got ${appBytes}B`);
});
