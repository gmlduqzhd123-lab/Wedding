import test from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import {
  CEBU_RESORT_CATALOG,
  CEBU_SAMPLE_ITINERARIES,
  CEBU_TOURS_AND_DINING,
  CEBU_PRACTICAL_GUIDE,
  CEBU_AGENCY_QUESTIONS,
  buildCebuItineraryText,
  buildCebuQuestionsText
} from '../assets/js/cebu-guide.js';
import { REGION_PACKING_SUGGESTIONS } from '../assets/js/travel.js';
import { searchWeddingWorkspace } from '../assets/js/search-ui.js';

const site = JSON.parse(readFileSync(new URL('../data/site.json', import.meta.url), 'utf8'));

test('v80: CEBU_RESORT_CATALOG covers 14 verified resorts across 4 zones with valid official HTTPS URLs and linkedTripId refs', () => {
  assert.equal(CEBU_RESORT_CATALOG.length, 14);
  const tripIds = new Set(site.honeymoon.map(t => t.id));
  for (const resort of CEBU_RESORT_CATALOG) {
    assert.ok(resort.id && resort.name && resort.zone && resort.zoneLabel && resort.roomPick && resort.diningSpa && resort.strength && resort.caution);
    assert.match(resort.url, /^https:\/\//, `Invalid official URL for ${resort.id}`);
    assert.ok(tripIds.has(resort.linkedTripId), `linkedTripId ${resort.linkedTripId} must exist in site.honeymoon`);
  }
  const zones = new Set(CEBU_RESORT_CATALOG.map(r => r.zone));
  assert.deepEqual([...zones].sort(), ['bohol', 'city', 'maribago', 'punta']);
});

test('v80: CEBU_SAMPLE_ITINERARIES defines 5 full 6-day (4박6일) schedules and buildCebuItineraryText formats them cleanly', () => {
  assert.equal(CEBU_SAMPLE_ITINERARIES.length, 5);
  for (const plan of CEBU_SAMPLE_ITINERARIES) {
    assert.equal(plan.days.length, 6, `${plan.key} itinerary must cover all 6 days (6/6~6/11)`);
    const text = buildCebuItineraryText(plan.key);
    assert.ok(text.includes(plan.title));
    assert.ok(text.includes('6/6') && text.includes('6/11'));
  }
});

test('v80: Cebu tours, dining, practical guide, 10 agency questions, and 12 packing items are complete', () => {
  assert.equal(CEBU_TOURS_AND_DINING.tours.length, 8);
  assert.equal(CEBU_TOURS_AND_DINING.dining.length, 14);
  assert.equal(CEBU_PRACTICAL_GUIDE.lastDayTimeline.length, 6);
  assert.equal(CEBU_PRACTICAL_GUIDE.essentials.length, 6);
  assert.equal(CEBU_AGENCY_QUESTIONS.length, 10);

  const qText = buildCebuQuestionsText();
  assert.ok(qText.includes('심야 귀국편') && qText.includes('10. '));

  const cebuPacking = REGION_PACKING_SUGGESTIONS.cebu;
  assert.equal(cebuPacking.items.length, 12);
  assert.ok(cebuPacking.items.some(it => it.title.includes('멀티어댑터')));
  assert.ok(cebuPacking.items.some(it => it.title.includes('eTravel')));
});

test('v80: searchWeddingWorkspace indexes confirmed Bohol HanaTour plans, hides archived Cebu FIT/other agencies, and keeps cebu-guide.js deferred', () => {
  for (const term of ['보홀', '사우스팜', '헤난 프리미어', 'T라운지']) {
    const hits = searchWeddingWorkspace(term, { content: site });
    assert.ok(hits.some(h => h.route === 'honeymoon'), `Search for ${term} must find honeymoon results`);
  }
  for (const hidden of ['누스타', '오슬롭', '샹그릴라', '모두투어']) {
    const hits = searchWeddingWorkspace(hidden, { content: site });
    assert.equal(hits.some(h => h.route === 'honeymoon'), false, `Archived term ${hidden} must stay hidden in Bohol-only mode`);
  }

  const visited = new Set();
  const walk = file => {
    if (visited.has(file)) return;
    visited.add(file);
    const src = readFileSync(new URL(`../assets/js/${file}`, import.meta.url), 'utf8');
    for (const m of src.matchAll(/^import\s+[\s\S]*?from\s+['"]\.\/([^'"?]+)/gm)) walk(m[1]);
  };
  walk('app.js');
  assert.equal(visited.has('cebu-guide.js'), false, 'Guest static boot must never load cebu-guide.js');

  const sw = readFileSync(new URL('../sw.js', import.meta.url), 'utf8');
  const coreBlock = sw.match(/const CORE_PRECACHE_URLS = \[([\s\S]*?)\];/)?.[1] || '';
  const plannerBlock = sw.match(/const PLANNER_PRECACHE_URLS = \[([\s\S]*?)\];/)?.[1] || '';
  assert.equal(coreBlock.includes('cebu-guide.js'), false, 'CORE_PRECACHE_URLS must exclude cebu-guide.js');
  assert.equal(plannerBlock.includes('cebu-guide.js'), false, 'PLANNER_PRECACHE_URLS must not eagerly warm archive-only cebu-guide.js');
});
