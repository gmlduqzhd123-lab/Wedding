import test from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import {
  buildDestinationPrintSheetData,
  buildCebuPrintSheetData
} from '../assets/js/cebu-guide.js';
import {
  EXTRA_DEEP_GUIDE_KEYS,
  loadDestDeepGuide,
  buildExtraGuideItineraryText,
  buildExtraGuideQuestionsText
} from '../assets/js/dest-deep-guides.js';
import { REGION_PACKING_SUGGESTIONS } from '../assets/js/travel.js';
import { searchWeddingWorkspace } from '../assets/js/search-ui.js';

const site = JSON.parse(readFileSync(new URL('../data/site.json', import.meta.url), 'utf8'));

test('v81: all 45 honeymoon trips including 5 confirmed HanaTour Bohol packages have at least 2 YouTube references', () => {
  assert.equal(site.honeymoon.length, 45);
  for (const id of ['pkg-bohol-hana-henann-premier', 'pkg-bohol-hana-southpalms', 'cebu-bohol', 'cebu-crimson-villa', 'cebu-city-nustar', 'cebu-oslob-moalboal']) {
    const trip = site.honeymoon.find(t => t.id === id);
    assert.ok(trip, `Missing trip ${id}`);
  }
  for (const trip of site.honeymoon) {
    const ytRefs = (trip.plan?.references || []).filter(r => /https:\/\/www\.youtube\.com\/watch\?v=/.test(r.url || ''));
    assert.ok(ytRefs.length >= 2, `${trip.id} must have at least 2 YouTube review links, got ${ytRefs.length}`);
  }
});

test('v81: EXTRA_DEST_DEEP_GUIDES provides complete 5-tab deep guides for Bali, Hawaii, and Guam without hardcoded YouTube URLs', async () => {
  const tripIds = new Set(site.honeymoon.map(t => t.id));
  for (const key of ['bali', 'hawaii', 'guam']) {
    const g = await loadDestDeepGuide(key);
    assert.ok(g, `Missing deep guide for ${key}`);
    assert.equal(g.resorts.length, 6, `${key} must list 6 resorts`);
    for (const resort of g.resorts) {
      assert.match(resort.url, /^https:\/\//, `Invalid resort official URL for ${resort.id}`);
      assert.ok(tripIds.has(resort.linkedTripId), `Invalid linkedTripId ${resort.linkedTripId} on ${resort.id}`);
      assert.ok(resort.budgetBand.includes('확정가 아님'), `Budget band on ${resort.id} must disclaim provisional status`);
    }
    assert.equal(g.itineraries.length, 3, `${key} must define 3 sample itineraries`);
    for (const plan of g.itineraries) {
      assert.equal(plan.days.length, 7, `${key}:${plan.key} itinerary must cover 7 days`);
      const text = buildExtraGuideItineraryText(g, plan.key);
      assert.ok(text.includes(plan.title));
    }
    assert.equal(g.tours.length, 4);
    assert.equal(g.dining.length, 6);
    assert.equal(g.lastDayTimeline.length, 6);
    assert.equal(g.essentials.length, 6);
    assert.equal(g.officialLinks.length, 4);
    assert.equal(g.questions.length, 6);
    for (const [, href] of g.officialLinks) {
      assert.match(href, /^https:\/\//);
    }
    const qText = buildExtraGuideQuestionsText(g);
    assert.ok(qText.includes('6. '));
  }

  for (const file of ['cebu-guide.js', 'dest-deep-guides.js', ...EXTRA_DEEP_GUIDE_KEYS.map(k => `deep-guide-${k}.js`)]) {
    const src = readFileSync(new URL(`../assets/js/${file}`, import.meta.url), 'utf8');
    assert.equal(/youtube\.com\/watch\?v=/.test(src), false, `${file} must never hardcode YouTube ?v= URLs`);
  }
});

test('v81: A4 print data builders and expanded packing presets format cleanly', async () => {
  const cebuPrint = buildCebuPrintSheetData('bohol');
  assert.ok(cebuPrint.title.includes('세부'));
  assert.equal(cebuPrint.itinerary.key, 'bohol');
  assert.equal(cebuPrint.lastDayTimeline.length, 6);
  assert.equal(cebuPrint.questions.length, 10);
  assert.equal(cebuPrint.emergencyContacts.length, 6);

  const baliGuide = await loadDestDeepGuide('bali');
  const baliPrint = buildDestinationPrintSheetData(baliGuide, 'ubud-combo');
  assert.ok(baliPrint.title.includes('발리'));
  assert.equal(baliPrint.itinerary.key, 'ubud-combo');
  assert.equal(baliPrint.questions.length, 6);

  assert.equal(REGION_PACKING_SUGGESTIONS.cebu.items.length, 12);
  for (const key of ['bali', 'hawaii', 'guam']) {
    assert.equal(REGION_PACKING_SUGGESTIONS[key].items.length, 6, `${key} packing suggestions should include 6 curated items`);
  }
});

test('v81: Global search exposes Bohol+HanaTour shortcuts, hides Cebu & archived destination shortcuts, and avoids static loading of deep guides on initial boot', () => {
  const expectedActions = [
    ['보홀 직항', 'cebu-tab:bohol-direct:courses'],
    ['T라운지', 'cebu-tab:bohol-direct:flights'],
    ['선택관광', 'cebu-tab:bohol-direct:spots'],
    ['로빈슨', 'cebu-tab:bohol-direct:transit'],
    ['1577', 'cebu-tab:bohol-direct:safety']
  ];
  for (const [query, action] of expectedActions) {
    const hits = searchWeddingWorkspace(query, { content: site });
    assert.ok(hits.some(h => h.route === 'honeymoon' && h.action === action), `Search for "${query}" must expose ${action}`);
  }
  for (const hiddenQuery of ['세부 딥가이드', '발리 딥가이드', '하와이 딥가이드', '괌 딥가이드']) {
    const hits = searchWeddingWorkspace(hiddenQuery, { content: site });
    assert.equal(hits.some(h => h.action?.startsWith('dest-guide:')), false, `Confirmed Bohol-only mode must hide "${hiddenQuery}"`);
  }

  const searchSrc = readFileSync(new URL('../assets/js/search-ui.js', import.meta.url), 'utf8');
  assert.equal(searchSrc.includes('30개 여행'), false, 'search-ui.js must not hardcode stale 30개 여행 string');

  const walkStaticGraph = entry => {
    const visited = new Set();
    const walk = file => {
      if (visited.has(file)) return;
      visited.add(file);
      const src = readFileSync(new URL(`../assets/js/${file}`, import.meta.url), 'utf8');
      for (const m of src.matchAll(/^import\s+[\s\S]*?from\s+['"]\.\/([^'"?]+)/gm)) walk(m[1]);
    };
    walk(entry);
    return visited;
  };

  const guestGraph = walkStaticGraph('app.js');
  assert.equal(guestGraph.has('cebu-guide.js'), false);
  assert.equal(guestGraph.has('dest-deep-guides.js'), false);

  const honeymoonBootGraph = walkStaticGraph('travel-ui.js');
  assert.equal(honeymoonBootGraph.has('cebu-guide.js'), false, 'cebu-guide.js must lazy-load only when opened');
  assert.equal(honeymoonBootGraph.has('dest-deep-guides.js'), false, 'dest-deep-guides.js must lazy-load only when opened');

  const sw = readFileSync(new URL('../sw.js', import.meta.url), 'utf8');
  const coreBlock = sw.match(/const CORE_PRECACHE_URLS = \[([\s\S]*?)\];/)?.[1] || '';
  const plannerBlock = sw.match(/const PLANNER_PRECACHE_URLS = \[([\s\S]*?)\];/)?.[1] || '';
  assert.equal(coreBlock.includes('dest-deep-guides.js'), false, 'CORE_PRECACHE_URLS must exclude dest-deep-guides.js');
  // v88: the non-Cebu guides only serve the hidden 30-trip archive, so they are runtime-cached on demand instead of warmed.
  assert.equal(plannerBlock.includes('dest-deep-guides.js'), false, 'PLANNER_PRECACHE_URLS must not warm archive-only dest-deep-guides.js');
});

test('v81: field-ops-ui tablist uses enhanceTablistKeyboard without duplicate aria-pressed and app.js protects data-managed-open disclosures', () => {
  const fieldOpsSrc = readFileSync(new URL('../assets/js/field-ops-ui.js', import.meta.url), 'utf8');
  assert.ok(fieldOpsSrc.includes('enhanceTablistKeyboard('), 'field-ops-ui.js must bind enhanceTablistKeyboard on wedding-day tablist');
  const tabMatch = fieldOpsSrc.match(/role:\s*'tab'[\s\S]{0,200}'aria-selected'[\s\S]{0,120}onclick:/);
  assert.ok(tabMatch && !tabMatch[0].includes('aria-pressed'), 'role="tab" buttons in field-ops-ui.js must not duplicate aria-pressed');

  const appSrc = readFileSync(new URL('../assets/js/app.js', import.meta.url), 'utf8');
  assert.ok(appSrc.includes('data-managed-open="true"'), 'app.js keepView must exclude data-managed-open disclosures');
  assert.ok(appSrc.includes("action.startsWith('dest-guide:')"), 'app.js navigateToRoute must handle dest-guide:* shortcuts');
});
