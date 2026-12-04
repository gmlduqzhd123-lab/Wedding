import test from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { extractGuestContent } from '../assets/js/content.js';
import { buildPackingPrintSheetData } from '../assets/js/guide-print.js';
import { loadDestDeepGuide } from '../assets/js/dest-deep-guides.js';

const site = JSON.parse(readFileSync(new URL('../data/site.json', import.meta.url), 'utf8'));

test('v82: venue map PNG exists, is wired into invitation/guest projection, and is precached in SW core', () => {
  assert.equal(site.invitation.venueMapImage, './assets/venue-map.png');
  const mapBytes = readFileSync(new URL('../assets/venue-map.png', import.meta.url));
  assert.ok(mapBytes.length > 20000 && mapBytes.length < 90000, `assets/venue-map.png must be an optimized PNG (20KB~90KB), got ${mapBytes.length}`);
  assert.deepEqual([...mapBytes.subarray(0, 8)], [0x89, 0x50, 0x4e, 0x47, 0x0d, 0x0a, 0x1a, 0x0a], 'assets/venue-map.png must have valid PNG magic bytes');
  assert.equal(mapBytes.readUInt32BE(16), 1200, 'assets/venue-map.png width must be 1200px');
  assert.equal(mapBytes.readUInt32BE(20), 820, 'assets/venue-map.png height must be 820px');

  const guest = extractGuestContent(site);
  assert.equal(guest.invitation.venueMapImage, './assets/venue-map.png');

  const sw = readFileSync(new URL('../sw.js', import.meta.url), 'utf8');
  const coreBlock = sw.match(/const CORE_PRECACHE_URLS = \[([\s\S]*?)\];/)?.[1] || '';
  assert.equal(coreBlock.includes('./assets/venue-map.png'), true, 'CORE_PRECACHE_URLS must precache ./assets/venue-map.png');
});

test('v82: dest-deep-guides.js fixes all typos/location errors and decouples from cebu-guide.js via guide-print.js', async () => {
  const src = readFileSync(new URL('../assets/js/dest-deep-guides.js', import.meta.url), 'utf8');
  const dataSrc = ['bali', 'hawaii', 'guam']
    .map(k => readFileSync(new URL(`../assets/js/deep-guide-${k}.js`, import.meta.url), 'utf8'))
    .join('\n');
  const staleStrings = [
    '세가가·림바',
    '자유 휴영',
    '노카 와룽',
    '지질 전해질',
    '미쉐린級',
    '마이다이',
    '레오나즈',
    '셰라톤 성인전용',
    '쿠이나아망',
    '셔틀/그랩/택시',
    '프리티엘로',
    '남부 이파오'
  ];
  const guides = await Promise.all(['bali', 'hawaii', 'guam'].map(k => loadDestDeepGuide(k)));
  const serialized = JSON.stringify(guides);
  for (const s of staleStrings) {
    assert.equal(dataSrc.includes(s), false, `deep-guide data must not contain stale typo "${s}"`);
    assert.equal(serialized.includes(s), false, `loaded deep guides must not contain stale typo "${s}"`);
  }

  const fixedStrings = [
    '세가라·림바',
    '자유 휴양',
    '너티 누리스',
    '수분·전해질 분말',
    '미쉐린급',
    '마이타이(Mai Tai)',
    "레너즈(Leonard's)",
    '쉐라톤 성인전용',
    '퀸아망(Kouign-amann)',
    'Stroll Guam',
    '탈로포포',
    '이판(탈로포포)'
  ];
  for (const s of fixedStrings) {
    assert.equal(serialized.includes(s), true, `loaded deep guides must contain corrected string "${s}"`);
  }

  assert.match(src, /import\s+\{[^}]*printDestinationDeepGuide[^}]*\}\s+from\s+'\.\/guide-print\.js\?v=wedding-features-\d+'/);
  assert.equal(src.includes('cebu-guide.js'), false, 'dest-deep-guides.js must not statically import cebu-guide.js');

  const walkStaticGraph = entry => {
    const visited = new Set();
    const walk = file => {
      if (visited.has(file)) return;
      visited.add(file);
      const fileSrc = readFileSync(new URL(`../assets/js/${file}`, import.meta.url), 'utf8');
      for (const m of fileSrc.matchAll(/^import\s+[\s\S]*?from\s+['"]\.\/([^'"?]+)/gm)) walk(m[1]);
    };
    walk(entry);
    return visited;
  };
  const guestGraph = walkStaticGraph('app.js');
  assert.equal(guestGraph.has('guide-print.js'), false);
  assert.equal(guestGraph.has('cebu-guide.js'), false);
  assert.equal(guestGraph.has('dest-deep-guides.js'), false);

  const sw = readFileSync(new URL('../sw.js', import.meta.url), 'utf8');
  const coreBlock = sw.match(/const CORE_PRECACHE_URLS = \[([\s\S]*?)\];/)?.[1] || '';
  const plannerBlock = sw.match(/const PLANNER_PRECACHE_URLS = \[([\s\S]*?)\];/)?.[1] || '';
  assert.equal(coreBlock.includes('guide-print.js'), false, 'CORE_PRECACHE_URLS must exclude guide-print.js');
  assert.equal(plannerBlock.includes('guide-print.js'), true, 'PLANNER_PRECACHE_URLS must include guide-print.js');
});

test('v82: buildPackingPrintSheetData aggregates counts, checked status, and print metadata cleanly', () => {
  const sampleCats = [
    ['필수 서류', [['doc-1', '여권 원본'], ['doc-2', 'e-VOA QR']]],
    ['휴양 준비물', [['bag-1', '산호친화 선크림']]],
    ['빈 카테고리', []]
  ];
  const data = buildPackingPrintSheetData({
    cats: sampleCats,
    checkedSet: new Set(['doc-1']),
    regionLabel: '🇮🇩 발리 맞춤 준비물',
    selectedTripTitle: ''
  });
  assert.equal(data.totalCount, 3);
  assert.equal(data.doneCount, 1);
  assert.equal(data.remainingCount, 2);
  assert.equal(data.pct, 33);
  assert.equal(data.groups.length, 2);
  assert.equal(data.groups[0].doneCount, 1);
  assert.equal(data.groups[0].totalCount, 2);
  assert.equal(data.groups[0].items[0].checked, true);
  assert.equal(data.groups[0].items[1].checked, false);
  assert.ok(data.subtitle.includes('기준 지역: 발리 맞춤 준비물'));

  const withSelected = buildPackingPrintSheetData({
    cats: sampleCats,
    checkedSet: ['doc-1', 'doc-2', 'bag-1'],
    regionLabel: '🇵🇭 세부 맞춤 준비물',
    selectedTripTitle: '세부 · 크림슨 풀빌라'
  });
  assert.equal(withSelected.pct, 100);
  assert.ok(withSelected.subtitle.includes('선택 일정: 세부 · 크림슨 풀빌라'));
});

test('v82: regional packing sync, live cue keyboard nav, mobile overflow positioning, and PWA honeymoon shortcut are wired', () => {
  const toolsJs = readFileSync(new URL('../assets/js/travel-tools-ui.js', import.meta.url), 'utf8');
  assert.ok(toolsJs.includes('export function setPackingRegionOverride'));
  assert.ok(toolsJs.includes("'data-packing-region': targetRegionKey"));
  assert.ok(toolsJs.includes('printPackingChecklistSheet('));

  const travelJs = readFileSync(new URL('../assets/js/travel-ui.js', import.meta.url), 'utf8');
  assert.ok(travelJs.includes('setPackingRegionOverride(regionKey)'));

  const ceremonyJs = readFileSync(new URL('../assets/js/ceremony-ui.js', import.meta.url), 'utf8');
  assert.match(ceremonyJs, /const dots = enhanceTablistKeyboard\(/);
  assert.ok(ceremonyJs.includes("event.defaultPrevented || event.target?.closest?.('.live-cue-dots')"));

  const domJs = readFileSync(new URL('../assets/js/dom.js', import.meta.url), 'utf8');
  assert.ok(domJs.includes("panel.classList.add('is-positioning')"));
  assert.ok(domJs.includes("panel.classList.remove('is-positioning')"));

  const appCss = readFileSync(new URL('../assets/css/app.css', import.meta.url), 'utf8');
  assert.match(appCss, /\.action-more-panel\.is-positioning\s*\{\s*visibility:\s*hidden;\s*\}/);

  const manifest = JSON.parse(readFileSync(new URL('../manifest.webmanifest', import.meta.url), 'utf8'));
  assert.ok((manifest.shortcuts || []).some(sc => sc.url === './#/honeymoon' && sc.short_name === '신혼여행'), 'manifest.webmanifest must include honeymoon shortcut');
});
