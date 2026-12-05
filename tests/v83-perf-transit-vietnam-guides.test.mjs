import test from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { extractGuestContent } from '../assets/js/content.js';
import { parseStructuredGuideLines } from '../assets/js/invitation-ui.js';
import { buildDestinationPrintSheetData } from '../assets/js/guide-print.js';
import {
  EXTRA_DEEP_GUIDE_KEYS,
  loadDestDeepGuide,
  buildExtraGuideItineraryText,
  buildExtraGuideQuestionsText
} from '../assets/js/dest-deep-guides.js';
import { REGION_PACKING_SUGGESTIONS } from '../assets/js/travel.js';
import { searchWeddingWorkspace } from '../assets/js/search-ui.js';

const site = JSON.parse(readFileSync(new URL('../data/site.json', import.meta.url), 'utf8'));

test('v83: invitation transit guide uses verified official directions, parses into 3 cards, and projects to guest content', () => {
  const transit = site.invitation?.transit || '';
  assert.ok(transit.includes('순천IC') && transit.includes('59·100·101') && transit.includes('KTX 순천역'));

  const parsed = parseStructuredGuideLines(transit);
  assert.equal(parsed.structured, true, 'invitation.transit must parse as structured cards');
  assert.equal(parsed.items.length, 3);
  assert.deepEqual(parsed.items.map(i => i.label), ['자가용', '시내버스', 'KTX·기차']);

  const guest = extractGuestContent(site);
  assert.equal(guest.invitation.transit, transit);
});

test('v83: optimized PNG assets keep valid headers, exact dimensions, and compact file sizes', () => {
  const specs = [
    ['venue-map.png', 1200, 820, 90000],
    ['share-card.png', 1200, 630, 80000],
    ['icon-512.png', 512, 512, 40000]
  ];
  for (const [name, width, height, maxBytes] of specs) {
    const bytes = readFileSync(new URL(`../assets/${name}`, import.meta.url));
    assert.deepEqual([...bytes.subarray(0, 8)], [0x89, 0x50, 0x4e, 0x47, 0x0d, 0x0a, 0x1a, 0x0a], `${name} invalid PNG signature`);
    assert.equal(bytes.readUInt32BE(16), width, `${name} width mismatch`);
    assert.equal(bytes.readUInt32BE(20), height, `${name} height mismatch`);
    assert.ok(bytes.length < maxBytes, `${name} size (${bytes.length}) must be < ${maxBytes}`);
  }
});

test('v83: guest static boot excludes invitation-tools-ui.js & deep-guide-*.js and SW core stays lean', () => {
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
  assert.equal(guestGraph.has('invitation-tools-ui.js'), false, 'app.js guest boot must exclude invitation-tools-ui.js');
  for (const key of EXTRA_DEEP_GUIDE_KEYS) {
    assert.equal(guestGraph.has(`deep-guide-${key}.js`), false);
  }

  const destRendererGraph = walkStaticGraph('dest-deep-guides.js');
  for (const key of EXTRA_DEEP_GUIDE_KEYS) {
    assert.equal(destRendererGraph.has(`deep-guide-${key}.js`), false, `dest-deep-guides.js must lazy-load deep-guide-${key}.js`);
  }
  assert.equal(destRendererGraph.has('cebu-guide.js'), false);

  const sw = readFileSync(new URL('../sw.js', import.meta.url), 'utf8');
  const coreBlock = sw.match(/const CORE_PRECACHE_URLS = \[([\s\S]*?)\];/)?.[1] || '';
  const plannerBlock = sw.match(/const PLANNER_PRECACHE_URLS = \[([\s\S]*?)\];/)?.[1] || '';
  assert.equal(coreBlock.includes('invitation-tools-ui.js'), false);
  assert.equal(plannerBlock.includes('invitation-tools-ui.js'), true);
  for (const key of EXTRA_DEEP_GUIDE_KEYS) {
    assert.equal(coreBlock.includes(`deep-guide-${key}.js`), false, `CORE_PRECACHE_URLS must exclude deep-guide-${key}.js`);
    assert.equal(plannerBlock.includes(`deep-guide-${key}.js`), false, `PLANNER_PRECACHE_URLS must not warm archive-only deep-guide-${key}.js (v88 runtime-cached on demand)`);
  }
});

test('v83: Nha Trang & Da Nang 5-tab deep guides, 6-item packing presets, A4 print, and global search work completely', async () => {
  const tripIds = new Set(site.honeymoon.map(t => t.id));
  for (const key of ['nhatrang', 'danang']) {
    const g = await loadDestDeepGuide(key);
    assert.equal(g.key, key);
    assert.equal(g.resorts.length, 6, `${key} must list 6 resorts`);
    for (const r of g.resorts) {
      assert.match(r.url, /^https:\/\//);
      assert.ok(tripIds.has(r.linkedTripId), `Invalid linkedTripId ${r.linkedTripId} on ${r.id}`);
      assert.ok(r.budgetBand.includes('확정가 아님'));
    }
    assert.equal(g.itineraries.length, 3);
    for (const plan of g.itineraries) {
      assert.equal(plan.days.length, 7);
      assert.ok(buildExtraGuideItineraryText(g, plan.key).includes(plan.title));
    }
    assert.equal(g.tours.length, 4);
    assert.equal(g.dining.length, 6);
    assert.equal(g.lastDayTimeline.length, 6);
    assert.equal(g.essentials.length, 6);
    assert.equal(g.officialLinks.length, 4);
    for (const [, href] of g.officialLinks) assert.match(href, /^https:\/\//);
    assert.equal(g.questions.length, 6);
    assert.ok(buildExtraGuideQuestionsText(g).includes('6. '));

    const printData = buildDestinationPrintSheetData(g, g.itineraries[0].key);
    assert.equal(printData.itinerary.days.length, 7);
    assert.equal(printData.questions.length, 6);

    const fileSrc = readFileSync(new URL(`../assets/js/deep-guide-${key}.js`, import.meta.url), 'utf8');
    assert.equal(/youtube\.com\/watch\?v=/.test(fileSrc), false);

    assert.equal(REGION_PACKING_SUGGESTIONS[key].items.length, 6, `${key} packing suggestions must include 6 items`);
    const hits = searchWeddingWorkspace(`${key === 'nhatrang' ? '나트랑' : '다낭'} 딥가이드`, { content: site });
    assert.equal(hits.some(h => h.action === `dest-guide:${key}`), false, `Confirmed Cebu mode must hide ${key} global search shortcut`);
  }
});

test('v83: photo viewer save button, Cebu tablist keyboard nav, and planner print exclusions are wired', () => {
  const viewerSrc = readFileSync(new URL('../assets/js/photo-viewer.js', import.meta.url), 'utf8');
  assert.ok(viewerSrc.includes('photo-download-btn'));
  assert.match(viewerSrc, /E\('div',\s*\{\s*class:\s*'viewer-controls'\s*\},\s*previous,[\s\S]*saveBtn,\s*next\)/, 'previous and next must remain first/last child in .viewer-controls');

  const cebuSrc = readFileSync(new URL('../assets/js/cebu-guide.js', import.meta.url), 'utf8');
  const tabBarMatch = cebuSrc.match(/enhanceTablistKeyboard\(E\('div',\s*\{[^}]*'cebu-deep-tabs'[\s\S]*?role:\s*'tablist'[\s\S]*?role:\s*'tab'[\s\S]*?'aria-selected'/);
  assert.ok(tabBarMatch, 'cebu-deep-tabs must use enhanceTablistKeyboard with role=tablist/tab/aria-selected');
  assert.equal(tabBarMatch[0].includes('aria-pressed'), false, 'cebu-deep-tab buttons with role="tab" must not include aria-pressed');

  const plannerCss = readFileSync(new URL('../assets/css/planner.css', import.meta.url), 'utf8');
  for (const sel of ['.phase-focus-actions', '.checklist-controls', '.checklist-head-actions', '.prenatal-date-inputs', '.ledger-filter-controls', '.confirmed-cebu-actions', '.honeymoon-archive-drawer', '.more-region-chips']) {
    assert.ok(plannerCss.includes(sel), `planner.css @media print must hide ${sel}`);
  }
});
