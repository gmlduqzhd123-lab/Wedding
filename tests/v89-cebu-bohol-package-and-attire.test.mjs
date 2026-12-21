import test from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import {
  CEBU_RESORT_CATALOG,
  CEBU_BOHOL_PACKAGE_PATTERNS,
  CEBU_VS_BOHOL_COMPARE,
  CEBU_PACKAGE_CHECKPOINTS,
  CEBU_SAMPLE_ITINERARIES,
  searchCebuEncyclopedia
} from '../assets/js/cebu-guide.js';
import {
  isConfirmedHoneymoonTrip,
  isNoShoppingTrip,
  stayReview,
  budgetSummary
} from '../assets/js/travel.js';
import {
  ATTIRE_SHOPS,
  ATTIRE_CHECK_ITEMS,
  ATTIRE_CONSULT_QUESTIONS,
  ATTIRE_TOUR_ROUTES,
  filterAttireShops,
  setAttireSubTab,
  getAttireSubTab
} from '../assets/js/attire-ui.js';
import {
  validatePreferences,
  mergePreferences,
  summarizePreferencesMerge
} from '../assets/js/preferences.js';
import { mergeChanges } from '../assets/js/storage.js';
import { summarizePreferenceCounts } from '../assets/js/sync-code.js';
import { searchWeddingWorkspace } from '../assets/js/search-ui.js';

const site = JSON.parse(readFileSync(new URL('../data/site.json', import.meta.url), 'utf8'));

test('v89: Bohol-only HanaTour 4박6일 (2027-06-06~06-11) package lineup, patterns, Bohol resorts, and 40-item archive', () => {
  const active = site.honeymoon.filter(isConfirmedHoneymoonTrip);
  const archived = site.honeymoon.filter(t => !isConfirmedHoneymoonTrip(t));

  assert.equal(active.length, 5, 'Exactly 5 HanaTour Bohol packages are active by default');
  assert.equal(archived.length, 40, '10 legacy Cebu+Bohol/FIT + 30 non-Cebu trips are archived');
  assert.deepEqual(
    active.map(t => t.id),
    [
      'pkg-bohol-hana-henann-premier',
      'pkg-bohol-hana-southpalms',
      'pkg-bohol-hana-henann-alona',
      'pkg-bohol-hana-begrand',
      'pkg-bohol-hana-airtel'
    ]
  );

  for (const pkg of active) {
    assert.equal(pkg.startDate, '2027-06-06');
    assert.equal(pkg.endDate, '2027-06-11');
    assert.equal(stayReview(pkg).nights, 4, `${pkg.id} must have 4 local nights`);
    assert.equal(stayReview(pkg).warnings.length, 0);
    assert.equal(budgetSummary(pkg).unallocated, 0);
    assert.ok(pkg.title.includes('4박 6일') && pkg.title.includes('보홀') && pkg.title.includes('하나투어'), `${pkg.id} must reflect HanaTour Bohol 4박 6일`);
  }

  assert.equal(isNoShoppingTrip(active[0]), true, 'Case-insensitive NO쇼핑 matching works on Hanatour Bohol package');
  assert.equal(CEBU_BOHOL_PACKAGE_PATTERNS.length, 3);
  assert.equal(CEBU_VS_BOHOL_COMPARE.length, 5);
  assert.equal(CEBU_PACKAGE_CHECKPOINTS.length, 6);

  const boholResorts = CEBU_RESORT_CATALOG.filter(r => r.zone === 'bohol');
  assert.equal(boholResorts.length, 4, 'Bohol zone must list 4 verified resorts');
  assert.ok(boholResorts.some(r => r.id === 'south-palms-bohol' && r.url.startsWith('https://')));
  assert.ok(boholResorts.some(r => r.id === 'be-grand-bohol' && r.url.startsWith('https://')));
  assert.equal(CEBU_SAMPLE_ITINERARIES[0].key, 'bohol');
  assert.ok(searchCebuEncyclopedia('사우스팜').some(h => h.tab === 'resorts'));
  assert.ok(searchCebuEncyclopedia('다구간').some(h => h.tab === 'itineraries'));
});

test('v89: Mokpo & Suncheon Hanbok/Suit directory has 29 verified shops with clean data, no dummy phones, and accurate filters', () => {
  assert.equal(ATTIRE_SHOPS.length, 29);
  assert.equal(new Set(ATTIRE_SHOPS.map(s => s.id)).size, 29, 'All shop IDs must be unique');

  const suncheon = ATTIRE_SHOPS.filter(s => s.city === '순천');
  const mokpo = ATTIRE_SHOPS.filter(s => s.city === '목포');
  const hanbok = ATTIRE_SHOPS.filter(s => s.category === 'hanbok');
  const suit = ATTIRE_SHOPS.filter(s => s.category === 'suit');

  assert.equal(suncheon.length, 16, 'Suncheon: 10 hanbok + 6 suit = 16');
  assert.equal(mokpo.length, 13, 'Mokpo/Namak: 6 hanbok + 7 suit = 13');
  assert.equal(hanbok.length, 16, 'Hanbok total: 16');
  assert.equal(suit.length, 13, 'Suit total: 13');

  for (const shop of ATTIRE_SHOPS) {
    assert.match(shop.id, /^[\w-]{1,100}$/);
    assert.ok(shop.name && shop.address && shop.district && shop.summary && shop.source);
    assert.ok(Array.isArray(shop.services) && shop.services.length >= 1);
    if (shop.phone) {
      assert.match(shop.phone, /^[0-9-]+$/, `Invalid phone format on ${shop.id}: ${shop.phone}`);
      assert.notEqual(shop.phone, '010-1234-5678', `Dummy phone must never exist on ${shop.id}`);
    }
    if (shop.website) assert.match(shop.website, /^https?:\/\//);
    if (shop.kakao) assert.match(shop.kakao, /^https:\/\/pf\.kakao\.com\//);
  }

  // Unverified phone shops stay honestly empty
  for (const id of ['mp-hb-yesul', 'sc-st-harrison', 'mp-st-stoff']) {
    const shop = ATTIRE_SHOPS.find(s => s.id === id);
    assert.equal(shop?.phone, '', `${id} must leave unverified phone empty`);
  }

  // Filter helper checks
  assert.equal(filterAttireShops({ category: 'hanbok', city: '순천' }).length, 10);
  assert.equal(filterAttireShops({ category: 'hanbok', city: '목포' }).length, 6);
  assert.equal(filterAttireShops({ category: 'suit', city: '순천' }).length, 6);
  assert.equal(filterAttireShops({ category: 'suit', city: '목포' }).length, 7);
  assert.equal(filterAttireShops({ query: '벨리노' }).length, 1);
  assert.ok(filterAttireShops({ query: '포튼가먼트' }).some(s => s.id === 'sc-st-foton'));
  assert.equal(filterAttireShops({ query: '백년가게' })[0]?.id, 'mp-st-yujin');
  assert.equal(filterAttireShops({ query: '남악' }).length, 2);
  assert.equal(
    filterAttireShops({ favoritesOnly: true, prefs: { attireFavorites: ['sc-st-foton', 'mp-hb-pyomijin'] } }).length,
    2
  );
  assert.equal(
    filterAttireShops({ notesOnly: true, prefs: { attireNotes: { 'sc-hb-googoo': '주말 피팅 예약' } } }).length,
    1
  );

  assert.equal(ATTIRE_CHECK_ITEMS.length, 10);
  assert.equal(ATTIRE_CONSULT_QUESTIONS.length, 8);
  assert.equal(ATTIRE_TOUR_ROUTES.length, 2);

  setAttireSubTab('suit');
  assert.equal(getAttireSubTab(), 'suit');
  setAttireSubTab('invalid');
  assert.equal(getAttireSubTab(), 'suit');
  setAttireSubTab('all');
});

test('v89: attireFavorites, attireChecks, and attireNotes validate, merge cleanly, and count in sync-code', () => {
  const base = validatePreferences({
    attireFavorites: ['sc-st-foton', 'sc-st-foton'],
    attireChecks: ['att-01'],
    attireNotes: { 'sc-st-foton': '예복 상담 완료' }
  });
  assert.deepEqual(base.attireFavorites, ['sc-st-foton']);
  assert.deepEqual(base.attireChecks, ['att-01']);
  assert.equal(base.attireNotes['sc-st-foton'], '예복 상담 완료');

  assert.throws(() => validatePreferences({ attireNotes: { 'sc-st-foton': 'x'.repeat(501) } }));

  const partner = validatePreferences({
    attireFavorites: ['mp-hb-pyomijin'],
    attireChecks: ['att-02'],
    attireNotes: { 'sc-st-foton': '촬영복 2벌 포함', 'mp-hb-pyomijin': '어머님 동행' }
  });
  const merged = mergePreferences(base, partner);
  assert.deepEqual(merged.attireFavorites, ['sc-st-foton', 'mp-hb-pyomijin']);
  assert.deepEqual(merged.attireChecks, ['att-01', 'att-02']);
  assert.ok(merged.attireNotes['sc-st-foton'].includes('예복 상담 완료') && merged.attireNotes['sc-st-foton'].includes('촬영복 2벌 포함'));
  assert.equal(merged.attireNotes['mp-hb-pyomijin'], '어머님 동행');

  const diff = summarizePreferencesMerge(base, merged);
  assert.equal(diff.favoritesAdded, 1);
  assert.equal(diff.checksAdded, 1);
  assert.equal(diff.notesUpdated, 2);

  // Storage 3-way merge treats attireFavorites and attireChecks as ID sets without conflict
  const threeWay = mergeChanges(
    { attireFavorites: ['sc-st-foton'], attireChecks: ['att-01'] },
    { attireFavorites: ['sc-st-foton', 'mp-hb-dan'], attireChecks: ['att-01', 'att-02'] },
    { attireFavorites: ['sc-st-foton', 'sc-hb-googoo'], attireChecks: ['att-01', 'att-03'] }
  );
  assert.equal(threeWay.conflicts.length, 0);
  assert.deepEqual(threeWay.value.attireFavorites.sort(), ['mp-hb-dan', 'sc-hb-googoo', 'sc-st-foton']);
  assert.deepEqual(threeWay.value.attireChecks.sort(), ['att-01', 'att-02', 'att-03']);

  const counts = summarizePreferenceCounts(merged);
  assert.equal(counts.checks, 2);
  assert.equal(counts.notes, 2);
});

test('v89: Global Search indexes Mokpo/Suncheon attire shops, 404.html supports /attire, and guest boot stays lean', () => {
  for (const kw of ['포튼가먼트', '표미진', '유진테일러', '구구한복', '스토프테일러']) {
    const hits = searchWeddingWorkspace(kw, { content: site });
    assert.ok(hits.some(h => h.route === 'attire'), `Global search for "${kw}" must return attire hits`);
  }

  const html404 = readFileSync(new URL('../404.html', import.meta.url), 'utf8');
  assert.ok(html404.includes("'attire'"), '404.html routes must include attire');
  assert.ok(html404.includes("attire: ['all', 'hanbok', 'suit', 'guide']"), '404.html subtabs must include attire subtabs');

  // Static guest boot graph must never load attire-ui.js
  const visited = new Set();
  const walk = file => {
    if (visited.has(file)) return;
    visited.add(file);
    const src = readFileSync(new URL(`../assets/js/${file}`, import.meta.url), 'utf8');
    for (const m of src.matchAll(/^import\s+[\s\S]*?from\s+['"]\.\/([^'"?]+)/gm)) walk(m[1]);
  };
  walk('app.js');
  assert.equal(visited.has('attire-ui.js'), false, 'Guest static boot must exclude attire-ui.js');

  const sw = readFileSync(new URL('../sw.js', import.meta.url), 'utf8');
  const coreBlock = sw.match(/const CORE_PRECACHE_URLS = \[([\s\S]*?)\];/)?.[1] || '';
  const plannerBlock = sw.match(/const PLANNER_PRECACHE_URLS = \[([\s\S]*?)\];/)?.[1] || '';
  assert.equal(coreBlock.includes('attire-ui.js'), false, 'CORE_PRECACHE_URLS must exclude attire-ui.js');
  assert.equal(plannerBlock.includes('attire-ui.js'), true, 'PLANNER_PRECACHE_URLS must include attire-ui.js');
});
