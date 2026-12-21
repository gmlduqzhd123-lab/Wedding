import test from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { createHash } from 'node:crypto';

import {
  validatePreferences,
  mergePreferences,
  summarizePreferencesMerge
} from '../assets/js/preferences.js';
import { summarizePreferenceCounts } from '../assets/js/sync-code.js';
import {
  ATTIRE_SHOPS,
  ATTIRE_TOUR_ROUTES,
  summarizeAttireQuotes,
  filterAttireShops
} from '../assets/js/attire-ui.js';
import {
  buildAttireComparePrintData,
  buildPackingPrintSheetData
} from '../assets/js/guide-print.js';
import {
  collectMasterTimeline,
  cashFlowSettlementSummary
} from '../assets/js/planning.js';
import { searchWeddingWorkspace } from '../assets/js/search-ui.js';
import { parseContent, validateContent } from '../assets/js/content.js';
import { isConfirmedHoneymoonTrip } from '../assets/js/travel.js';

const ROOT = new URL('../', import.meta.url);
const read = rel => readFileSync(new URL(rel, ROOT), 'utf8');
const siteRaw = read('data/site.json');
const site = parseContent(siteRaw);

test('v91: attireQuotes validates, merges, and counts in sync-code + summarizePreferencesMerge (with cebuRoadmapChecks)', () => {
  const valid = validatePreferences({
    attireQuotes: {
      'sc-st-foton': { total: 1450000, deposit: 300000, fittingFee: 0, note: '영국 원단 + 셔츠 + 리폼', checkedOn: '2026-12-13' },
      'sc-hb-googoo': { total: 400000, deposit: 100000, fittingFee: 30000 }
    },
    cebuRoadmapChecks: ['cebu-rm-d180']
  });
  assert.equal(valid.attireQuotes['sc-st-foton'].total, 1450000);
  assert.equal(valid.attireQuotes['sc-st-foton'].deposit, 300000);
  assert.equal(valid.attireQuotes['sc-st-foton'].fittingFee, 0);
  assert.equal(valid.attireQuotes['sc-hb-googoo'].total, 400000);

  assert.throws(() => validatePreferences({ attireQuotes: { 'sc-st-foton': { total: -100 } } }));
  assert.throws(() => validatePreferences({ attireQuotes: { 'sc-st-foton': { checkedOn: '2026/12/13' } } }));

  const base = validatePreferences({
    attireQuotes: { 'sc-st-foton': { total: 1450000, deposit: 300000 } },
    cebuRoadmapChecks: ['cebu-rm-d180']
  });
  const incoming = validatePreferences({
    attireQuotes: {
      'sc-st-foton': { total: 1500000, deposit: 300000 },
      'mp-hb-dan': { total: 550000, deposit: 150000, note: '혼주 2벌' }
    },
    cebuRoadmapChecks: ['cebu-rm-d180', 'cebu-rm-d90']
  });
  const merged = mergePreferences(base, incoming);
  assert.equal(merged.attireQuotes['sc-st-foton'].total, 1450000, 'Existing quote kept on conflict');
  assert.equal(merged.attireQuotes['mp-hb-dan'].total, 550000, 'New partner quote added');
  assert.deepEqual(merged.cebuRoadmapChecks, ['cebu-rm-d180', 'cebu-rm-d90']);

  const diffSummary = summarizePreferencesMerge(base, merged);
  assert.equal(diffSummary.checksAdded, 1, 'summarizePreferencesMerge must count cebuRoadmapChecks');
  assert.equal(diffSummary.notesUpdated, 1, 'summarizePreferencesMerge must count newly merged attireQuotes');

  const counts = summarizePreferenceCounts(merged);
  assert.equal(counts.attireQuotes, 2);
  assert.ok(counts.notes >= 2, 'sync-code notes total includes attireQuotes');

  const managerSrc = read('assets/js/manager-ui.js');
  assert.ok(managerSrc.includes("attireQuotes: '한복·예복 실견적'"));
});

test('v91: summarizeAttireQuotes, quotesOnly filter, and interactive ATTIRE_TOUR_ROUTES shopIds are valid', () => {
  const quoteMap = {
    'sc-st-foton': { total: 1400000, deposit: 300000, fittingFee: 0, note: '비스포크' },
    'sc-hb-googoo': { total: 400000, deposit: 100000, fittingFee: 30000 },
    'mp-hb-dan': { total: null, deposit: null, fittingFee: 20000, note: '피팅만 문의' }
  };
  const sum = summarizeAttireQuotes(quoteMap);
  assert.equal(sum.count, 3);
  assert.equal(sum.pricedCount, 2);
  assert.equal(sum.totalSum, 1800000);
  assert.equal(sum.depositSum, 400000);

  const quotedShops = filterAttireShops({ quotesOnly: true, prefs: { attireQuotes: quoteMap } });
  assert.equal(quotedShops.length, 3);
  assert.deepEqual(quotedShops.map(s => s.id).sort(), ['mp-hb-dan', 'sc-hb-googoo', 'sc-st-foton']);

  const byNoteSearch = filterAttireShops({ query: '피팅만', prefs: { attireQuotes: quoteMap } });
  assert.equal(byNoteSearch.length, 1);
  assert.equal(byNoteSearch[0].id, 'mp-hb-dan');

  const validShopIds = new Set(ATTIRE_SHOPS.map(s => s.id));
  let totalTourChips = 0;
  for (const route of ATTIRE_TOUR_ROUTES) {
    for (const cluster of route.clusters) {
      assert.ok(Array.isArray(cluster.shopIds) && cluster.shopIds.length >= 3, `${cluster.title} must expose shopIds`);
      for (const sid of cluster.shopIds) {
        assert.ok(validShopIds.has(sid), `Invalid tour shopId: ${sid}`);
        totalTourChips++;
      }
    }
  }
  assert.ok(totalTourChips >= 20, `Expected >=20 interactive tour shop chips, got ${totalTourChips}`);
});

test('v91: buildAttireComparePrintData and updated 4N6D packing print date work cleanly', () => {
  const shops = ATTIRE_SHOPS.slice(0, 3);
  const printData = buildAttireComparePrintData(shops, {
    noteMap: { [shops[0].id]: '원단 고급스러움' },
    quoteMap: { [shops[0].id]: { total: 990000, deposit: 200000, fittingFee: 0, note: '풀패키지' } },
    verifiedOn: '2026-12-13'
  });
  assert.equal(printData.items.length, 3);
  assert.ok(printData.title.includes('3곳'));
  assert.ok(printData.items[0].quoteSummary.includes('990,000원'));
  assert.ok(printData.items[0].quoteSummary.includes('계약금 200,000원'));
  assert.equal(printData.items[0].memo, '원단 고급스러움');
  assert.equal(printData.items[1].quoteSummary, '실견적 미기록');

  const packingData = buildPackingPrintSheetData({
    cats: [['필수 서류', [['doc-1', '여권']]]],
    checkedSet: new Set(),
    regionLabel: '🇵🇭 세부·보홀 패키지 준비물'
  });
  assert.ok(packingData.subtitle.includes('2027-06-06(일) ~ 2027-06-11(금) (4박 6일)'));
  assert.equal(packingData.subtitle.includes('2027-06-13'), false, 'Stale 2027-06-13 date must be removed');
});

test('v91: Master Timeline adds Hanbok/Suit milestones & Cash-Flow integrates attireQuotes totals and deposits', () => {
  const events = collectMasterTimeline({ content: site, prefs: {}, now: new Date('2026-12-13T00:00:00+09:00') });
  const suitEvt = events.find(e => e.id === 'master-attire-suit-measure');
  const hanbokEvt = events.find(e => e.id === 'master-attire-hanbok-tour');
  assert.ok(suitEvt, 'Master timeline must include recommended suit measuring deadline');
  assert.equal(suitEvt.route, 'attire');
  assert.equal(suitEvt.subTab, 'suit');
  assert.equal(suitEvt.date, '2026-12-20', '45 days before 2027-02-03 shoot');
  assert.ok(hanbokEvt, 'Master timeline must include recommended hanbok tour deadline');
  assert.equal(hanbokEvt.route, 'attire');
  assert.equal(hanbokEvt.subTab, 'hanbok');
  assert.equal(hanbokEvt.date, '2027-03-07', '90 days before 2027-06-05 wedding');

  const cfFromQuotes = cashFlowSettlementSummary({
    content: site,
    prefs: {
      attireQuotes: {
        'sc-st-foton': { total: 1300000, deposit: 300000 },
        'sc-hb-googoo': { total: 500000, deposit: 100000 }
      }
    }
  });
  const ringsRow = cfFromQuotes.rows.find(r => r.key === 'rings');
  assert.equal(ringsRow.total, 1800000);
  assert.equal(ringsRow.deposit, 400000);
  assert.equal(ringsRow.remaining, 1400000);
  assert.ok(ringsRow.basis.includes('한복·예복 실견적 2곳'));

  const cfWithBudgetPlan = cashFlowSettlementSummary({
    content: site,
    prefs: {
      budgetPlan: { rings: { planned: 2500000, actual: 2200000 } },
      attireQuotes: { 'sc-st-foton': { total: 1300000, deposit: 300000 } }
    }
  });
  const ringsRow2 = cfWithBudgetPlan.rows.find(r => r.key === 'rings');
  assert.equal(ringsRow2.total, 2200000, 'Explicit budgetPlan.rings takes precedence for total');
  assert.equal(ringsRow2.deposit, 300000, 'Attire deposit still tracks paid deposit');
  assert.equal(ringsRow2.remaining, 1900000);
});

test('v91: Global Search wires studios 3 subtabs, routes shoot outfits to prep, and indexes attireQuotes', () => {
  const prepHits = searchWeddingWorkspace('착장 시안', { content: site, prefs: {} });
  assert.ok(prepHits.some(h => h.id === 'nav-studios-prep' && h.route === 'studios' && h.subTab === 'prep'));

  const archiveHits = searchWeddingWorkspace('아카이브', { content: site, prefs: {} });
  assert.ok(archiveHits.some(h => h.id === 'nav-studios-archive' && h.route === 'studios' && h.subTab === 'archive'));

  const outfitHits = searchWeddingWorkspace('벨라인', {
    content: site,
    prefs: { shootBrief: { outfits: [{ id: 'out-1', label: '메인 벨라인 드레스', hair: '로우번' }] } }
  });
  assert.ok(outfitHits.some(h => h.id === 'shoot-outfit-out-1' && h.route === 'studios' && h.subTab === 'prep'));

  const quoteHits = searchWeddingWorkspace('비스포크특가', {
    content: site,
    prefs: { attireQuotes: { 'sc-st-foton': { total: 1350000, note: '비스포크특가 프로모션' } } }
  });
  const fotonHit = quoteHits.find(h => h.id === 'attire-sc-st-foton');
  assert.ok(fotonHit, 'Global Search must match attireQuotes note');
  assert.ok(fotonHit.subtitle.includes('실견적 135만'));
});

test('v91: manifest shortcuts, home summary copy, planner-site split & exact SHA-256 baseRevision parity', () => {
  const manifest = JSON.parse(read('manifest.webmanifest'));
  const honeySc = manifest.shortcuts.find(s => s.url === './#/honeymoon');
  const attireSc = manifest.shortcuts.find(s => s.url === './#/attire');
  assert.ok(honeySc && honeySc.name.includes('보홀') && honeySc.name.includes('하나투어') && honeySc.description.includes('4박 6일'));
  assert.ok(attireSc && attireSc.short_name === '한복·예복');

  const homeDash = read('assets/js/home-dashboard-ui.js');
  assert.ok(homeDash.includes('한복·맞춤예복'), 'copyPreparationSummary must include Hanbok/Suit status');

  const sw = read('sw.js');
  const coreBlock = sw.match(/const CORE_PRECACHE_URLS = \[([\s\S]*?)\];/)?.[1] || '';
  const plannerBlock = sw.match(/const PLANNER_PRECACHE_URLS = \[([\s\S]*?)\];/)?.[1] || '';
  assert.equal(coreBlock.includes('planner-site.json'), false, 'Guest SW core must exclude planner-site.json');
  assert.equal(plannerBlock.includes('./data/planner-site.json'), true, 'Planner SW precache must warm planner-site.json');
  assert.equal(plannerBlock.includes('./data/site.json'), false, 'Planner SW precache should not eagerly precache full 263KB site.json');

  // Verify exact SHA-256 baseRevision parity when splitting & re-hydrating honeymoon-archive.json
  const confirmed = site.honeymoon.filter(isConfirmedHoneymoonTrip);
  const archived = site.honeymoon.filter(t => !isConfirmedHoneymoonTrip(t));
  const order = site.honeymoon.map(t => t.id);
  assert.equal(confirmed.length, 5);
  assert.equal(archived.length, 40);

  const liteBytes = Buffer.byteLength(JSON.stringify({ ...site, honeymoon: confirmed }), 'utf8');
  const fullBytes = Buffer.byteLength(JSON.stringify(site), 'utf8');
  assert.ok(liteBytes < fullBytes * 0.3, `planner-site.json (${liteBytes}B) must be <30% of full site.json (${fullBytes}B)`);

  const byId = new Map([...confirmed, ...archived].map(t => [t.id, t]));
  const reconstructed = order.map(id => byId.get(id));
  const mergedBase = validateContent({ ...site, honeymoon: reconstructed });
  const hashFull = createHash('sha256').update(JSON.stringify(site)).digest('hex');
  const hashMerged = createHash('sha256').update(JSON.stringify(mergedBase)).digest('hex');
  assert.equal(hashMerged, hashFull, 'Re-hydrated baseContent must match full site.json SHA-256 revision bit-for-bit');
});
