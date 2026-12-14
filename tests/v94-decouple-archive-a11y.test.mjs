import test from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { ATTIRE_SHOPS as DATA_SHOPS } from '../assets/js/attire-data.js';
import { ATTIRE_SHOPS as UI_SHOPS } from '../assets/js/attire-ui.js';
import {
  tripFilterState,
  hasActiveTripFilters,
  resetTripFilters
} from '../assets/js/travel-filters.js';
import {
  hasActiveTripFilters as uiHasActiveTripFilters,
  resetTripFilters as uiResetTripFilters,
  youtubeVideoId as uiYoutubeVideoId
} from '../assets/js/travel-ui.js';
import { youtubeVideoId } from '../assets/js/youtube-ui.js';

const read = rel => readFileSync(new URL(`../${rel}`, import.meta.url), 'utf8');

test('v94 A1: split lightweight modules cut static travel-ui/attire-ui coupling and parallelize SW warming', async () => {
  const planningUi = read('assets/js/planning-ui.js');
  const editorUi = read('assets/js/editor-ui.js');
  const searchUi = read('assets/js/search-ui.js');
  const sw = read('sw.js');
  const ver = sw.match(/const CACHE_VERSION = '([^']+)'/)?.[1] || '';

  assert.equal(planningUi.includes('./travel-ui.js'), false, 'planning-ui.js must not statically import travel-ui.js');
  assert.ok(planningUi.includes('./youtube-ui.js'), 'planning-ui.js must import lightweight youtube-ui.js');
  assert.equal(editorUi.includes('./travel-ui.js'), false, 'editor-ui.js must not statically import travel-ui.js');
  assert.ok(editorUi.includes('./travel-filters.js'), 'editor-ui.js must import lightweight travel-filters.js');
  assert.equal(searchUi.includes('./attire-ui.js'), false, 'search-ui.js must not statically import attire-ui.js');
  assert.ok(searchUi.includes('./attire-data.js'), 'search-ui.js must import lightweight attire-data.js');

  // Re-export compatibility + live shared filter state under matching ?v= specifier (as loaded by browsers)
  assert.deepEqual(DATA_SHOPS, UI_SHOPS, 'attire-ui.js must re-export ATTIRE_SHOPS from attire-data.js');
  assert.equal(DATA_SHOPS.length, 29);
  assert.equal(uiYoutubeVideoId('https://youtu.be/dQw4w9WgXcQ'), youtubeVideoId('https://youtu.be/dQw4w9WgXcQ'));
  const verFilters = await import(`../assets/js/travel-filters.js?v=${ver}`);
  verFilters.resetTripFilters();
  assert.equal(verFilters.hasActiveTripFilters(false), false);
  verFilters.tripFilterState.searchQuery = '보홀';
  assert.equal(uiHasActiveTripFilters(false), true, 'travel-ui.js and travel-filters.js must share live filter state');
  uiResetTripFilters();
  assert.equal(verFilters.tripFilterState.searchQuery, '');
  assert.equal(verFilters.hasActiveTripFilters(false), false);
  resetTripFilters();
  assert.equal(hasActiveTripFilters(false), false);
  tripFilterState.quickFilter = 'package';
  assert.equal(hasActiveTripFilters(false), true);
  resetTripFilters();

  // SW precache separation + bounded concurrent warming
  const coreBlock = sw.match(/const CORE_PRECACHE_URLS = \[[\s\S]*?\];/)?.[0] || '';
  const plannerBlock = sw.match(/const PLANNER_PRECACHE_URLS = \[[\s\S]*?\];/)?.[0] || '';
  for (const mod of ['attire-data.js', 'travel-filters.js', 'youtube-ui.js']) {
    assert.equal(coreBlock.includes(mod), false, `CORE_PRECACHE_URLS must exclude ${mod}`);
    assert.equal(plannerBlock.includes(mod), true, `PLANNER_PRECACHE_URLS must include ${mod}`);
  }
  assert.match(sw, /WARM_PLANNER_CACHE[\s\S]*Promise\.all\(Array\.from\(\{ length: 6 \}/, 'WARM_PLANNER_CACHE must warm planner assets concurrently');
});

test('v94 A2: all 5 archived Cebu FIT trips match 2027-06-06~11 (4N6D) schedule and budget notes', () => {
  const site = JSON.parse(read('data/site.json'));
  const ids = ['cebu', 'cebu-bohol', 'cebu-crimson-villa', 'cebu-city-nustar', 'cebu-oslob-moalboal'];
  for (const id of ids) {
    const trip = site.honeymoon.find(t => t.id === id);
    assert.ok(trip, `Missing archived Cebu trip ${id}`);
    assert.equal(trip.startDate, '2027-06-06');
    assert.equal(trip.endDate, '2027-06-11');
    const totalNights = (trip.plan.stays || []).reduce((sum, s) => sum + Number(s.nights || 0), 0);
    assert.equal(totalNights, 4, `${id} stays must sum to 4 nights`);
    const costSum = Object.values(trip.plan.costs || {}).reduce((sum, v) => sum + Number(v || 0), 0);
    assert.equal(costSum, trip.budget, `${id} costs sum must equal trip.budget`);
    const combinedText = [
      trip.title,
      trip.pros,
      trip.cons,
      trip.plan.lodgingNotes,
      trip.plan.itinerary,
      trip.plan.budgetNotes,
      trip.plan.researchNotes
    ].join('\n');
    assert.doesNotMatch(combinedText, /6\/12|6\/13|6박\s*7일|막탄\s*4박\s*\+|풀빌라\s*4박/, `${id} must not retain stale 6-night / 6/12~13 copy`);
    assert.ok(
      trip.plan.budgetNotes.includes(`총 ${trip.budget.toLocaleString('ko-KR')}원`),
      `${id} budgetNotes must match trip.budget (${trip.budget.toLocaleString('ko-KR')}원)`
    );
  }
});

test('v94 A3 & A4: mobile >=36px targets, compact 768px planner header, and clean heading hierarchy', () => {
  const plannerCss = read('assets/css/planner.css');
  for (const sel of ['.checklist-note-btn', '.studio-archive-drawer > summary', '.attire-tour-shop-chip', '.dashboard-card .button']) {
    assert.ok(plannerCss.includes(sel), `planner.css must define mobile target sizing for ${sel}`);
  }
  assert.match(plannerCss, /@media\s*\(min-width:\s*681px\)\s*and\s*\(max-width:\s*1020px\)[\s\S]*body:not\(\.is-guest-mode\)\s*\.header-inner/, 'planner.css must include compact tablet header rules');

  const cebuJs = read('assets/js/cebu-guide.js');
  const attireJs = read('assets/js/attire-ui.js');
  const studioJs = read('assets/js/studio-ui.js');
  const ceremonyJs = read('assets/js/ceremony-ui.js');
  assert.equal(cebuJs.includes("E('h4', { class: 'cebu-subhead'"), false, 'cebu-guide.js must use h2 instead of h4 for cebu-subhead');
  assert.equal(attireJs.includes("E('h4', {}, title)"), false, 'attire-ui.js guide questions must use h3 instead of h4');
  assert.ok(attireJs.includes("E('h2', {}, shop.name)"), 'attire-ui.js shop cards must use h2');
  assert.ok(studioJs.includes("E('h2', { class: 'lachma-subtitle' }, '🎨"), 'studio-ui.js shoot brief must use h2');
  assert.ok(ceremonyJs.includes("E('h2', { class: 'live-cue-title' }, title)"), 'ceremony-ui.js live cue must use h2');
});
