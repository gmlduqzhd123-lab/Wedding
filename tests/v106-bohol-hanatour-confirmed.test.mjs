import test from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import {
  CONFIRMED_HONEYMOON_AGENCY,
  isConfirmedHoneymoonTrip,
  isNoShoppingTrip,
  isSemiPackageTrip,
  stayReview,
  budgetSummary,
  recommendHoneymoonTrips
} from '../assets/js/travel.js';
import {
  tripStyleInfo,
  matchesTripAgency,
  matchesTripQuickFilter
} from '../assets/js/travel-filters.js';
import {
  BOHOL_DIRECT_META,
  BOHOL_DIRECT_FLIGHTS,
  BOHOL_DIRECT_MALLS,
  HANATOUR_BOHOL_INFO,
  buildHanaBoholQuestionsText,
  buildBoholDirectCheatSheetText
} from '../assets/js/bohol-direct-data.js';
import {
  buildBoholDirectPrintSheetData
} from '../assets/js/bohol-direct-ui.js';
import {
  getHoneymoonWorkspaceTab,
  setHoneymoonWorkspaceTab
} from '../assets/js/travel-ui.js';
import { searchWeddingWorkspace } from '../assets/js/search-ui.js';

const ROOT = new URL('../', import.meta.url);
const read = rel => readFileSync(new URL(rel, ROOT), 'utf8');
const site = JSON.parse(read('data/site.json'));

test('v106: Bohol-only HanaTour 5-package lineup is confirmed (4N6D 2027-06-06~06-11) and hides all 40 other destinations/agencies', () => {
  assert.equal(CONFIRMED_HONEYMOON_AGENCY, '하나투어');
  const active = site.honeymoon.filter(isConfirmedHoneymoonTrip);
  const archived = site.honeymoon.filter(t => !isConfirmedHoneymoonTrip(t));

  assert.equal(active.length, 5, 'Exactly 5 HanaTour Bohol packages must be active');
  assert.equal(archived.length, 40, 'All 40 legacy Cebu+Bohol/FIT and non-Cebu trips must be archived');

  const expectedIds = [
    'pkg-bohol-hana-henann-premier',
    'pkg-bohol-hana-southpalms',
    'pkg-bohol-hana-henann-alona',
    'pkg-bohol-hana-begrand',
    'pkg-bohol-hana-airtel'
  ];
  assert.deepEqual(active.map(t => t.id), expectedIds);

  // None of the legacy Cebu/competing-agency IDs should ever be active
  for (const legacyId of ['pkg-cebu-hanatour', 'pkg-cebu-modetour', 'pkg-cebu-interpark', 'pkg-cebu-ybtour', 'pkg-cebu-kyowon', 'cebu', 'cebu-bohol']) {
    const legacy = site.honeymoon.find(t => t.id === legacyId);
    assert.ok(legacy, `Legacy trip ${legacyId} must remain preserved in site.json`);
    assert.equal(isConfirmedHoneymoonTrip(legacy), false, `${legacyId} must be archived in Bohol-only mode`);
  }

  for (const trip of active) {
    assert.equal(trip.startDate, '2027-06-06');
    assert.equal(trip.endDate, '2027-06-11');
    assert.equal(trip.plan.checkedOn, '2026-12-21');
    assert.equal(stayReview(trip).nights, 4, `${trip.id} must have 4 local nights`);
    assert.equal(stayReview(trip).warnings.length, 0);
    assert.equal(budgetSummary(trip).unallocated, 0);
    assert.match(trip.plan.sourceUrl, /^https:\/\//);
    assert.ok((trip.plan.references || []).some(r => /^https:\/\/www\.hanatour\.com/.test(r.url || '')), `${trip.id} must include official hanatour.com reference`);
    const ytRefs = (trip.plan.references || []).filter(r => /^https:\/\/www\.youtube\.com\/watch\?v=/.test(r.url || ''));
    assert.ok(ytRefs.length >= 2, `${trip.id} must have >=2 YouTube refs`);
    assert.ok(trip.plan.researchNotes.includes('최종 요금은 확인되지'), `${trip.id} must disclose unconfirmed checkout price`);
  }

  // Tier classification & quick filters
  assert.equal(tripStyleInfo(active[0]).tierKey, 'hana-premium');
  assert.equal(tripStyleInfo(active[1]).tierKey, 'hana-smart');
  assert.equal(tripStyleInfo(active[2]).tierKey, 'hana-standard');
  assert.equal(tripStyleInfo(active[3]).tierKey, 'hana-standard');
  assert.equal(tripStyleInfo(active[4]).tierKey, 'hana-airtel');
  assert.equal(matchesTripAgency(active[0], 'hana-premium'), true);
  assert.equal(matchesTripAgency(active[1], 'hana-premium'), false);
  assert.equal(matchesTripQuickFilter(active[0], 'tlounge'), true);
  assert.equal(matchesTripQuickFilter(active[0], 'notip'), true);
  assert.equal(matchesTripQuickFilter(active[3], 'under4m'), true);
  assert.equal(isNoShoppingTrip(active[0]), true);
  assert.equal(isSemiPackageTrip(active[1]), true);
  assert.equal(isSemiPackageTrip(active[4]), true);

  // Recommender scores Bohol T-Lounge priority cleanly
  const rec = recommendHoneymoonTrips(active, { maxBudget: 4600000, style: 'any', priority: 'tlounge', region: 'all' });
  assert.equal(rec.length, 3);
  assert.ok(rec[0].reasons.some(r => r.includes('T라운지')));
});

test('v106: HANATOUR_BOHOL_INFO captures 2026-12-21 verified HanaTour Bohol data (4 tiers, 7 USD options, T-Lounge, 5 contract terms, 10 questions, Robinsons mall)', () => {
  assert.equal(BOHOL_DIRECT_META.verifiedDate, '2026-12-21');
  assert.ok(HANATOUR_BOHOL_INFO.contact.mainPhone.includes('1577-1233'));
  assert.ok(HANATOUR_BOHOL_INFO.contact.hCare.includes('H-care'));
  assert.equal(HANATOUR_BOHOL_INFO.tiers.length, 4);
  assert.equal(HANATOUR_BOHOL_INFO.optionalTours.length, 7);
  assert.ok(HANATOUR_BOHOL_INFO.optionalTours.filter(o => /USD/.test(o.price)).length >= 6, 'At least 6 optional tours must list verified USD prices');
  for (const opt of HANATOUR_BOHOL_INFO.optionalTours) {
    assert.ok(opt.name && opt.price && opt.weatherFallback, `Optional tour ${opt.name} needs price and weather fallback`);
  }
  assert.ok(HANATOUR_BOHOL_INFO.tLounge.title.includes('T라운지'));
  assert.equal(HANATOUR_BOHOL_INFO.contractTerms.length, 5);
  assert.equal(HANATOUR_BOHOL_INFO.questions.length, 10);

  const qText = buildHanaBoholQuestionsText();
  assert.ok(qText.includes('1577-1233') && qText.includes('10. ') && qText.includes('T라운지'));

  const cheatText = buildBoholDirectCheatSheetText();
  assert.ok(cheatText.includes('1577-1233') && cheatText.includes('T라운지') && cheatText.includes('900 PHP'));

  // Jeju Air ICN/PUS exact meeting points & Robinsons 2026.09 mall
  assert.ok(BOHOL_DIRECT_FLIGHTS.airlines.some(a => a.note.includes('14번') && a.route.includes('ICN')));
  assert.ok(BOHOL_DIRECT_FLIGHTS.airlines.some(a => a.note.includes('김해') && a.route.includes('PUS')));
  assert.equal(BOHOL_DIRECT_MALLS.length, 5);
  assert.ok(BOHOL_DIRECT_MALLS.some(m => m.name.includes('로빈슨') && `${m.name} ${m.area} ${m.note}`.includes('2026')));

  const printSheet = buildBoholDirectPrintSheetData('balance');
  assert.ok(printSheet.title.includes('보홀 단독') && printSheet.title.includes('하나투어'));
  assert.ok(printSheet.emergencyContacts.some(c => c.phone.includes('1577-1233')));
});

test('v106: 3-tab honeymoon workspace, Global Search isolation, SVG budget chart labels, and app.js <74KB gate', () => {
  setHoneymoonWorkspaceTab('plans');
  assert.equal(getHoneymoonWorkspaceTab(), 'plans');
  setHoneymoonWorkspaceTab('guide');
  assert.equal(getHoneymoonWorkspaceTab(), 'bohol', 'Removed Cebu guide tab must redirect to bohol');
  setHoneymoonWorkspaceTab('plans');

  // Search surfaces HanaTour Bohol shortcuts & packages while hiding Cebu/other agencies/destinations
  for (const [q, expectedRoute] of [
    ['하나팩', 'honeymoon'],
    ['T라운지', 'honeymoon'],
    ['선택관광', 'honeymoon'],
    ['로빈슨', 'honeymoon'],
    ['1577-1233', 'honeymoon']
  ]) {
    const hits = searchWeddingWorkspace(q, { content: site });
    assert.ok(hits.some(h => h.route === expectedRoute), `Search "${q}" must return honeymoon hits`);
  }
  for (const hidden of ['모두투어', '노랑풍선', '교원투어', '샹그릴라', '크림슨', '와이키키', '짐바란']) {
    const hits = searchWeddingWorkspace(hidden, { content: site });
    assert.equal(hits.some(h => h.route === 'honeymoon'), false, `Hidden term "${hidden}" must not appear in Global Search`);
  }

  // Budget chart maps distinct labels for all 5 HanaTour Bohol packages
  const chartsSrc = read('assets/js/charts.js');
  for (const label of ['프리미엄 · 헤난프리미어', '스마트 · 사우스팜', '스탠다드 · 헤난알로나', '스탠다드 · 비그랜드', '에어텔+ · 세미자유']) {
    assert.ok(chartsSrc.includes(label), `charts.js must define distinct chart label "${label}"`);
  }

  // app.js size gate & guest isolation
  const appBytes = Buffer.byteLength(read('assets/js/app.js'), 'utf8');
  assert.ok(appBytes < 74000, `app.js must remain <74,000B, got ${appBytes}B`);
});
