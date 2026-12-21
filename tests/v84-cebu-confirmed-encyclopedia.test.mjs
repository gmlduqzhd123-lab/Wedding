import test from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import {
  CEBU_ZONE_OVERVIEW,
  CEBU_ROUTE_MAP_HUBS,
  CEBU_RESORT_CATALOG,
  CEBU_SAMPLE_ITINERARIES,
  CEBU_HOPPING_ISLANDS,
  CEBU_ATTRACTIONS_INFO,
  CEBU_TOURS_AND_DINING,
  CEBU_FOOD_DICTIONARY,
  CEBU_SHOPPING_AND_SPA,
  CEBU_TRANSPORT_AND_COSTS,
  CEBU_SAFETY_AND_EMERGENCY,
  CEBU_BOOKING_TIMELINE,
  CEBU_PRACTICAL_GUIDE,
  CEBU_AGENCY_QUESTIONS,
  setCebuActiveTab,
  getCebuActiveTab,
  filterAndSortCebuResorts,
  buildCebuDDayProgress,
  searchCebuEncyclopedia,
  buildCebuItineraryText,
  buildCebuQuestionsText,
  buildCebuEmergencyCardText,
  buildCebuCheatSheetText,
  buildCebuPrintSheetData
} from '../assets/js/cebu-guide.js';
import {
  CONFIRMED_HONEYMOON_REGION,
  isConfirmedHoneymoonTrip,
  REGION_PACKING_SUGGESTIONS
} from '../assets/js/travel.js';
import {
  getHoneymoonWorkspaceTab,
  setHoneymoonWorkspaceTab,
  getTripViewMode,
  setTripViewMode
} from '../assets/js/travel-ui.js';
import { searchWeddingWorkspace } from '../assets/js/search-ui.js';
import { collectMasterTimeline, weddingPhaseInfo } from '../assets/js/planning.js';

const site = JSON.parse(readFileSync(new URL('../data/site.json', import.meta.url), 'utf8'));

test('v84: Confirmed Bohol-only HanaTour package mode identifies 5 packages and separates 40 hidden archive trips', () => {
  assert.equal(CONFIRMED_HONEYMOON_REGION, 'cebu');
  const boholTrips = site.honeymoon.filter(isConfirmedHoneymoonTrip);
  const hiddenTrips = site.honeymoon.filter(t => !isConfirmedHoneymoonTrip(t));
  assert.equal(boholTrips.length, 5, 'site.json must expose 5 confirmed HanaTour Bohol packages');
  assert.equal(hiddenTrips.length, 40, 'site.json must preserve 40 hidden archive trips (10 legacy Cebu+Bohol/FIT + 30 non-Cebu)');

  assert.equal(getHoneymoonWorkspaceTab(), 'plans');
  setHoneymoonWorkspaceTab('bohol');
  assert.equal(getHoneymoonWorkspaceTab(), 'bohol');
  setHoneymoonWorkspaceTab('invalid-mode');
  assert.equal(getHoneymoonWorkspaceTab(), 'bohol');
  setHoneymoonWorkspaceTab('guide');
  assert.equal(getHoneymoonWorkspaceTab(), 'bohol', 'Legacy guide tab must normalize to bohol');
  setHoneymoonWorkspaceTab('plans');

  assert.equal(getTripViewMode(), 'table');
  setTripViewMode('compact');
  assert.equal(getTripViewMode(), 'compact');
  setTripViewMode('invalid-view');
  assert.equal(getTripViewMode(), 'compact');
  setTripViewMode('table');
});

test('v84: Exhaustive 7-tab Cebu+Bohol encyclopedia covers route map hubs, 14 resorts matrix, 5 courses compare, 6 hopping islands, 10 attractions, 14 dining, food dictionary, airport/OceanJet/eSIM/prices, Korea customs, emergency/cheat-sheet, and in-guide search', () => {
  assert.equal(CEBU_ZONE_OVERVIEW.length, 4);
  assert.equal(CEBU_ROUTE_MAP_HUBS.length, 5);
  assert.equal(CEBU_RESORT_CATALOG.length, 14);
  for (const r of CEBU_RESORT_CATALOG) {
    assert.match(r.url, /^https:\/\//);
    assert.ok(r.checkInOut && r.beachPool && r.hasVilla, `Resort ${r.id} must include comparison matrix fields`);
    assert.ok(r.budgetBand.includes('확정가 아님'), `Resort ${r.id} budget band must disclaim provisional rate`);
  }
  assert.equal(filterAndSortCebuResorts({ attr: 'villa' }).length, 5, '5 verified resorts offer pool villas (incl. BE Grand Bohol)');
  assert.equal(filterAndSortCebuResorts({ attr: 'near30' }).length, 7, '7 Mactan resorts are within 30 min of MCIA T2');
  assert.equal(filterAndSortCebuResorts({ sort: 'budget' })[0].id, 'solea-mactan', 'Budget ascending sort starts with Solea');
  const ddayFar = buildCebuDDayProgress('2026-12-05');
  assert.equal(ddayFar.steps.length, 6);
  assert.equal(ddayFar.current.stage, 'D-180');
  const ddayNear = buildCebuDDayProgress('2027-06-04');
  assert.equal(ddayNear.daysLeft, 2);
  assert.equal(ddayNear.current.stage, 'D-3');

  assert.equal(CEBU_SAMPLE_ITINERARIES.length, 5);
  assert.deepEqual(CEBU_SAMPLE_ITINERARIES.map(i => i.key), ['bohol', 'bohol-openjaw', 'bohol-direct', 'relax', 'city-luxury']);
  for (const it of CEBU_SAMPLE_ITINERARIES) {
    assert.equal(it.days.length, 6);
    assert.ok(it.staySplit && it.ratio && it.rainSafety && it.bestFor, `Course ${it.key} must include 1-glance compare metadata`);
    assert.ok(buildCebuItineraryText(it.key).includes('세부'));
  }

  assert.equal(CEBU_TOURS_AND_DINING.tours.length, 8);
  assert.equal(CEBU_HOPPING_ISLANDS.length, 6);
  assert.equal(CEBU_ATTRACTIONS_INFO.length, 10);
  assert.ok(CEBU_ATTRACTIONS_INFO.some(a => a.name.includes('TOPS') && a.fee.includes('200 PHP')));
  assert.ok(CEBU_ATTRACTIONS_INFO.some(a => a.name.includes('오슬롭') && a.fee.includes('1,000 PHP')));
  assert.ok(CEBU_ATTRACTIONS_INFO.some(a => a.name.includes('초콜릿힐') && a.fee.includes('150 PHP')));

  assert.equal(CEBU_TOURS_AND_DINING.dining.length, 14);
  const michelinSpots = CEBU_TOURS_AND_DINING.dining.filter(d => d.category === 'michelin');
  assert.equal(michelinSpots.length, 8, 'Must list 8 active Michelin Guide Cebu spots (3 Bib Gourmand + 5 Selected)');
  assert.equal(michelinSpots.filter(d => d.badge?.includes('빕구르망')).length, 3);
  assert.equal(CEBU_FOOD_DICTIONARY.length, 8);

  assert.equal(CEBU_SHOPPING_AND_SPA.spaCompare.length, 2);
  assert.equal(CEBU_SHOPPING_AND_SPA.malls.length, 5);
  assert.equal(CEBU_SHOPPING_AND_SPA.souvenirs.length, 8);

  assert.equal(CEBU_TRANSPORT_AND_COSTS.airlines.length, 3);
  assert.equal(CEBU_TRANSPORT_AND_COSTS.airportFlow.length, 6);
  assert.ok(CEBU_TRANSPORT_AND_COSTS.oceanJet.schedule.includes('09:20') && CEBU_TRANSPORT_AND_COSTS.oceanJet.classes.includes('1,200 PHP'));
  assert.equal(CEBU_TRANSPORT_AND_COSTS.telecom.length, 2);
  assert.equal(CEBU_TRANSPORT_AND_COSTS.routes.length, 6);
  assert.ok(CEBU_TRANSPORT_AND_COSTS.routes.some(r => r.cost.includes('107 PHP')), 'Must include verified CCLEX 107 PHP Class 1 toll');
  assert.ok(CEBU_TRANSPORT_AND_COSTS.routes.some(r => r.cost.includes('25/30 PHP')), 'Must include verified OceanJet Pier 1 / Bohol terminal fees');
  assert.equal(CEBU_TRANSPORT_AND_COSTS.currencyGuide.length, 2);
  assert.equal(CEBU_TRANSPORT_AND_COSTS.localPrices.length, 8);
  assert.equal(CEBU_TRANSPORT_AND_COSTS.tippingTable.length, 6);
  assert.equal(CEBU_TRANSPORT_AND_COSTS.dailyBudgetGuide.length, 3);

  assert.equal(CEBU_SAFETY_AND_EMERGENCY.weatherCloth.length, 2);
  assert.equal(CEBU_SAFETY_AND_EMERGENCY.safetyRules.length, 3);
  assert.equal(CEBU_SAFETY_AND_EMERGENCY.koreaCustoms.length, 4);
  assert.ok(CEBU_SAFETY_AND_EMERGENCY.koreaCustoms.some(k => k.rule.includes('병 수 제한 폐지') && k.rule.includes('2L')));
  assert.equal(CEBU_SAFETY_AND_EMERGENCY.emergencyContacts.length, 6);
  const emergencyText = buildCebuEmergencyCardText();
  assert.ok(emergencyText.includes('+63-32-231-1516') && emergencyText.includes('+63-917-808-3907'), 'Must include verified Korean Consulate in Cebu contacts');
  assert.ok(emergencyText.includes('ARC Hospitals') && emergencyText.includes('Chong Hua Hospital'), 'Must include verified Mactan/Cebu 24h hospitals');
  const cheatText = buildCebuCheatSheetText();
  assert.ok(cheatText.includes('107 PHP') && cheatText.includes('병 수 제한 폐지') && cheatText.includes('18:05'));
  assert.equal(CEBU_SAFETY_AND_EMERGENCY.phrases.length, 12);

  assert.equal(CEBU_BOOKING_TIMELINE.length, 6);
  assert.equal(CEBU_AGENCY_QUESTIONS.length, 10);
  assert.ok(buildCebuQuestionsText().includes('10. '));
  assert.equal(CEBU_PRACTICAL_GUIDE.officialLinks.length, 8);
  for (const [, href] of CEBU_PRACTICAL_GUIDE.officialLinks) assert.match(href, /^https:\/\//);

  // In-guide encyclopedia search works across all tabs and supplies drawerKey for auto-open
  const chocHits = searchCebuEncyclopedia('초콜릿힐');
  assert.equal(chocHits[0].tab, 'tours');
  assert.equal(chocHits[0].drawerKey, 'attractions');
  assert.ok(searchCebuEncyclopedia('빕구르망').some(h => h.tab === 'dining'));
  assert.ok(searchCebuEncyclopedia('eSIM').some(h => h.tab === 'transport' && h.drawerKey === 'routes'));
  assert.ok(searchCebuEncyclopedia('주류').some(h => h.tab === 'safety' && h.drawerKey === 'customs'));

  const printSheet = buildCebuPrintSheetData('city-luxury');
  assert.equal(printSheet.itinerary.key, 'city-luxury');
  assert.equal(printSheet.emergencyContacts.length, 6);
  assert.equal(printSheet.questions.length, 10);

  setCebuActiveTab('safety');
  assert.equal(getCebuActiveTab(), 'safety');
  setCebuActiveTab('invalid-tab');
  assert.equal(getCebuActiveTab(), 'safety');
  setCebuActiveTab('resorts');
  assert.equal(getCebuActiveTab(), 'resorts');
});

test('v84: Global search, Master Timeline, Phase Focus, and 12-item packing focus on confirmed Bohol-only HanaTour packages while hiding archived destinations & competing agencies', () => {
  assert.equal(REGION_PACKING_SUGGESTIONS.cebu.items.length, 12);

  // Unquoted non-Bohol / legacy Cebu / competing agency items must be hidden from Global Search
  for (const hiddenTerm of ['짐바란', '와이키키', '투몬', '깜라인', '호이안', '크림슨', '모두투어']) {
    const hits = searchWeddingWorkspace(hiddenTerm, { content: site });
    assert.equal(hits.some(h => h.route === 'honeymoon'), false, `Hidden term "${hiddenTerm}" must not surface in Global Search`);
  }

  // Bohol+HanaTour shortcuts and 5 confirmed HanaTour Bohol packages must surface cleanly
  const safetyHits = searchWeddingWorkspace('1577', { content: site });
  assert.ok(safetyHits.some(h => h.action === 'cebu-tab:bohol-direct:safety'));
  const loungeHits = searchWeddingWorkspace('T라운지', { content: site });
  assert.ok(loungeHits.some(h => h.action === 'cebu-tab:bohol-direct:flights'));
  const mallHits = searchWeddingWorkspace('로빈슨', { content: site });
  assert.ok(mallHits.some(h => h.action === 'cebu-tab:bohol-direct:transit'));
  const boholTripHits = searchWeddingWorkspace('사우스팜', { content: site });
  assert.ok(boholTripHits.some(h => h.focusTripId === 'pkg-bohol-hana-southpalms'));

  // Master timeline and phase focus reflect confirmed Bohol-only HanaTour packages
  const timeline = collectMasterTimeline({ content: site, prefs: {}, now: new Date('2026-12-05T00:00:00Z') });
  const honeyEvent = timeline.find(e => e.id === 'master-honeymoon-window');
  assert.ok(honeyEvent && honeyEvent.title.includes('보홀') && honeyEvent.title.includes('하나투어') && honeyEvent.detail.includes('5종'));

  const phase = weddingPhaseInfo({ content: site, prefs: {}, now: new Date('2026-12-05T00:00:00Z') });
  assert.ok(phase.metrics.some(m => m.includes('보홀 하나투어 패키지') && m.includes('5종')));
});
