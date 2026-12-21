import test from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import {
  BOHOL_DIRECT_META,
  BOHOL_DIRECT_OVERVIEW,
  BOHOL_DIRECT_FLIGHTS,
  BOHOL_DIRECT_SUBCOURSES,
  BOHOL_DIRECT_RESORTS,
  BOHOL_DIRECT_SPOTS,
  BOHOL_DIRECT_TRANSIT,
  BOHOL_DIRECT_DINING,
  BOHOL_DIRECT_MALLS,
  BOHOL_DIRECT_HOSPITALS,
  BOHOL_DIRECT_CHECKLIST,
  BOHOL_DIRECT_OFFICIAL_LINKS,
  buildBoholDirectItineraryText,
  buildBoholDirectCheatSheetText
} from '../assets/js/bohol-direct-data.js';
import {
  CEBU_SAMPLE_ITINERARIES,
  CEBU_PRACTICAL_GUIDE,
  openBoholDirectGuide,
  getBoholDirectState,
  setCebuActiveTab,
  getCebuActiveTab,
  searchCebuEncyclopedia,
  buildCebuEmergencyCardText,
  extractCebuDialNumbers
} from '../assets/js/cebu-guide.js';
import { searchWeddingWorkspace } from '../assets/js/search-ui.js';

const ROOT = new URL('../', import.meta.url);
const read = rel => readFileSync(new URL(rel, ROOT), 'utf8');
const site = JSON.parse(read('data/site.json'));

test('v97: Bohol direct (TAG) dataset is complete, verified 2026-12, and uses valid HTTPS URLs & phone numbers', () => {
  assert.equal(BOHOL_DIRECT_META.verifiedDate, '2026-12-21');
  assert.equal(BOHOL_DIRECT_META.airportCode, 'TAG');
  assert.ok(BOHOL_DIRECT_META.windowLabel.includes('2027-06-06') && BOHOL_DIRECT_META.windowLabel.includes('06-11'));
  assert.equal(BOHOL_DIRECT_OVERVIEW.length, 4);

  // Flights & TAG airport (ICN + PUS, Air Seoul suspended, Jin Air warning, 900 PHP PSC)
  assert.equal(BOHOL_DIRECT_FLIGHTS.alerts.length, 2);
  assert.equal(BOHOL_DIRECT_FLIGHTS.airlines.length, 4);
  assert.ok(BOHOL_DIRECT_FLIGHTS.airlines.some(a => a.route.includes('PUS') && a.carrier.includes('제주항공')));
  assert.ok(BOHOL_DIRECT_FLIGHTS.airlines.some(a => a.carrier.includes('에어서울') && a.status.includes('중단')));
  assert.ok(BOHOL_DIRECT_FLIGHTS.airlines.some(a => a.carrier.includes('진에어') && a.status.includes('재확인')));
  assert.equal(BOHOL_DIRECT_FLIGHTS.arrivalSteps.length, 5);
  assert.equal(BOHOL_DIRECT_FLIGHTS.departureSteps.length, 5);
  assert.ok(BOHOL_DIRECT_FLIGHTS.departureSteps.some(s => s.includes('900 PHP')));
  assert.equal(BOHOL_DIRECT_FLIGHTS.halfDayOptions.length, 3);

  // 3 themed 4N6D (6-day) subcourses with time slots and rain plans
  assert.deepEqual(BOHOL_DIRECT_SUBCOURSES.map(c => c.key), ['balance', 'luxury-split', 'active']);
  for (const c of BOHOL_DIRECT_SUBCOURSES) {
    assert.equal(c.days.length, 6, `${c.key} must cover all 6 days (6/6~6/11)`);
    for (const d of c.days) {
      assert.ok(d.day && d.title && d.rainPlan, `${c.key} ${d.day} requires rainPlan`);
      assert.ok(Array.isArray(d.slots) && d.slots.length >= 1, `${c.key} ${d.day} requires time slots`);
    }
    const text = buildBoholDirectItineraryText(c.key);
    assert.ok(text.includes('보홀 단독') && text.includes('2027-06-06'));
  }

  // 10 Panglao resorts with unique IDs & HTTPS URLs
  assert.equal(BOHOL_DIRECT_RESORTS.length, 10);
  assert.equal(new Set(BOHOL_DIRECT_RESORTS.map(r => r.id)).size, 10);
  for (const r of BOHOL_DIRECT_RESORTS) {
    assert.match(r.url, /^https:\/\//, `${r.id} must use https URL`);
  }
  assert.ok(BOHOL_DIRECT_RESORTS.some(r => r.name.includes('오션니카')));
  assert.ok(BOHOL_DIRECT_RESORTS.some(r => r.name.includes('보홀 비치 클럽')));
  assert.ok(BOHOL_DIRECT_RESORTS.some(r => r.name.includes('헤난 프리미어 코스트')));
  assert.ok(BOHOL_DIRECT_RESORTS.some(r => r.name.includes('모드라')));
  assert.ok(BOHOL_DIRECT_RESORTS.some(r => r.name.includes('더 벨뷰')));

  // 11 spots incl. Virgin Island Feb 2026 reopening & whale shark Nov 2026 update & Napaling
  assert.equal(BOHOL_DIRECT_SPOTS.length, 11);
  assert.ok(BOHOL_DIRECT_SPOTS.some(s => s.name.includes('버진아일랜드') && s.status.includes('2026.02.03')));
  assert.ok(BOHOL_DIRECT_SPOTS.some(s => s.name.includes('고래상어') && s.status.includes('2026.11')));
  assert.ok(BOHOL_DIRECT_SPOTS.some(s => s.name.includes('나팔링') && s.fee.includes('300 PHP')));

  // Transit, 6 active dining spots (excluding temporarily closed venues), 5 malls (incl. 2026.09 Robinsons)
  assert.equal(BOHOL_DIRECT_TRANSIT.routes.length, 6);
  assert.ok(BOHOL_DIRECT_TRANSIT.routes.some(r => r.route.includes('T라운지')));
  assert.equal(BOHOL_DIRECT_DINING.length, 6);
  assert.equal(BOHOL_DIRECT_DINING.some(d => /shaka|momo beach/i.test(d.name)), false);
  assert.equal(BOHOL_DIRECT_MALLS.length, 5);
  assert.ok(BOHOL_DIRECT_MALLS.some(m => m.name.includes('로빈슨')));

  // 3 Bohol 24h hospitals with dialable international phone numbers
  assert.equal(BOHOL_DIRECT_HOSPITALS.length, 3);
  for (const h of BOHOL_DIRECT_HOSPITALS) {
    assert.ok(extractCebuDialNumbers(h.phone).length >= 1, `${h.name} needs dialable phone`);
  }
  assert.ok(buildCebuEmergencyCardText().includes('+63-38-411-3516'));
  assert.ok(buildCebuEmergencyCardText().includes('+63-38-412-8888'));
  assert.ok(buildCebuEmergencyCardText().includes('+63-38-427-7365'));

  assert.equal(BOHOL_DIRECT_CHECKLIST.length, 8);
  assert.equal(BOHOL_DIRECT_OFFICIAL_LINKS.length, 7);
  for (const [, href] of BOHOL_DIRECT_OFFICIAL_LINKS) assert.match(href, /^https:\/\//);

  const cheat = buildBoholDirectCheatSheetText();
  assert.ok(cheat.includes('900 PHP') && cheat.includes('2026.02') && cheat.includes('T라운지'));
});

test('v97: Course C & TAG terminal fee updated in cebu-guide.js and wired to navigation, search, and lazy SW cache', () => {
  const courseC = CEBU_SAMPLE_ITINERARIES.find(c => c.key === 'bohol-direct');
  assert.ok(courseC && courseC.summary.includes('부산(PUS)') && courseC.days[4].detail.includes('900 PHP'));
  assert.ok(CEBU_PRACTICAL_GUIDE.essentials[2].body.includes('900 PHP'));

  // Navigation helper switches to itineraries + bohol-direct + sub-tab/variant
  openBoholDirectGuide('flights');
  assert.equal(getCebuActiveTab(), 'itineraries');
  assert.equal(getBoholDirectState().subTab, 'flights');
  assert.equal(getBoholDirectState().selectedItineraryKey, 'bohol-direct');
  openBoholDirectGuide('courses', 'luxury-split');
  assert.equal(getBoholDirectState().variant, 'luxury-split');
  openBoholDirectGuide('courses', 'balance');
  setCebuActiveTab('resorts');

  // In-guide search indexes Bohol direct items with boholSubTab
  assert.ok(searchCebuEncyclopedia('오션니카').some(h => h.boholSubTab === 'resorts'));
  assert.ok(searchCebuEncyclopedia('나팔링').some(h => h.boholSubTab === 'spots'));
  assert.ok(searchCebuEncyclopedia('라미로').some(h => h.boholSubTab === 'safety'));
  assert.ok(searchCebuEncyclopedia('바우').some(h => h.boholSubTab === 'transit'));
  assert.ok(searchCebuEncyclopedia('보홀직항').some(h => h.boholSubTab === 'courses'));

  // Global search surfaces Bohol direct guide entry
  const globalHits = searchWeddingWorkspace('오션니카', { content: site });
  assert.ok(globalHits.some(h => h.id === 'guide-bohol-direct' && h.action === 'cebu-tab:bohol-direct:courses'));

  // Guest boot graph excludes bohol-direct-data.js; SW caches it in PLANNER_PRECACHE_URLS only
  const visited = new Set();
  const walk = file => {
    if (visited.has(file)) return;
    visited.add(file);
    const src = read(`assets/js/${file}`);
    for (const m of src.matchAll(/^import\s+[\s\S]*?from\s+['"]\.\/([^'"?]+)/gm)) walk(m[1]);
  };
  walk('app.js');
  assert.equal(visited.has('bohol-direct-data.js'), false, 'Guest static boot must exclude bohol-direct-data.js');

  const sw = read('sw.js');
  const coreBlock = sw.match(/const CORE_PRECACHE_URLS = \[([\s\S]*?)\];/)?.[1] || '';
  const plannerBlock = sw.match(/const PLANNER_PRECACHE_URLS = \[([\s\S]*?)\];/)?.[1] || '';
  assert.equal(coreBlock.includes('bohol-direct-data.js'), false, 'CORE_PRECACHE_URLS must exclude bohol-direct-data.js');
  assert.equal(plannerBlock.includes('bohol-direct-data.js'), true, 'PLANNER_PRECACHE_URLS must include bohol-direct-data.js');
});
