import test from 'node:test';
import assert from 'node:assert/strict';
import { readFile } from 'node:fs/promises';
import { computeMarriageBenefitStage } from '../assets/js/charts.js';
import { searchWeddingWorkspace } from '../assets/js/search-ui.js';

test('v105 P1 #3: computeMarriageBenefitStage tracks marriage registration through 6~18m congrats window', () => {
  assert.equal(computeMarriageBenefitStage('', '2026-12-21').stepIndex, 0);
  // Upcoming marriage registration -> step 0
  const pre = computeMarriageBenefitStage('2027-06-10', '2026-12-21');
  assert.equal(pre.stepIndex, 0);
  assert.equal(pre.congratsStart, '2027-12-10');
  assert.equal(pre.congratsEnd, '2028-12-10');
  // Registered, waiting for 6-month mark -> step 1
  const wait = computeMarriageBenefitStage('2026-09-01', '2026-12-21');
  assert.equal(wait.stepIndex, 1);
  assert.equal(wait.congratsStart, '2027-03-01');
  // Inside 6~18m Suncheon congrats window -> step 2
  const open = computeMarriageBenefitStage('2026-04-01', '2026-12-21');
  assert.equal(open.stepIndex, 2);
  // Past 18m -> step 3 housing interest support phase
  const post = computeMarriageBenefitStage('2024-06-01', '2026-12-21');
  assert.equal(post.stepIndex, 3);
});

test('v105 P1 #5: global search surfaces Shortlist Hub and all 7 SVG diagrams with zero app.js bloat', () => {
  const shortlistHits = searchWeddingWorkspace('찜');
  assert.ok(shortlistHits.some(h => h.id === 'act-shortlist-hub' && h.action === 'shortlist-hub'), 'Searching 찜 must surface Shortlist Hub');

  const mapHits = searchWeddingWorkspace('팡라오 미니맵');
  assert.ok(mapHits.some(h => h.id === 'guide-bohol-direct'), 'Searching 팡라오 미니맵 must find Bohol Direct');

  const floorHits = searchWeddingWorkspace('평면도');
  assert.ok(floorHits.some(h => h.id === 'nav-ceremony-rundown'), 'Searching 평면도 must find Ceremony Rundown');

  const benefitHits = searchWeddingWorkspace('혼인신고 플로우');
  assert.ok(benefitHits.some(h => h.id === 'nav-tips-benefits'), 'Searching 혼인신고 플로우 must find Benefits');
});

test('v105 P0 #1~#2 & P1 #3~#5: mobile SVG fit, zoom modal, A4 print protection, mobile folds & README update', async () => {
  const [chartsJs, boholJs, ceremonyJs, lifeJs, searchJs, appJs, plannerCss, travelCss, readme] = await Promise.all([
    readFile('assets/js/charts.js', 'utf8'),
    readFile('assets/js/bohol-direct-ui.js', 'utf8'),
    readFile('assets/js/ceremony-ui.js', 'utf8'),
    readFile('assets/js/life-planning-ui.js', 'utf8'),
    readFile('assets/js/search-ui.js', 'utf8'),
    readFile('assets/js/app.js', 'utf8'),
    readFile('assets/css/planner.css', 'utf8'),
    readFile('assets/css/travel.css', 'utf8'),
    readFile('README.md', 'utf8')
  ]);

  // P0 #1: Mobile SVG journey fit (min-width: 0) + zoom modal + scroll hint
  assert.match(chartsJs, /export function openDiagramZoomModal/);
  assert.match(chartsJs, /diagram-scroll-hint/);
  assert.match(chartsJs, /data-diagram-zoom/);
  assert.match(plannerCss, /\.diagram-svg-wrap\s*>\s*svg\.wedding-journey-svg\s*\{[^}]*min-width:\s*0;/);
  assert.match(plannerCss, /\.diagram-zoom-modal\s*\{/);

  // P0 #2: A4 print rules in trailing @media print blocks
  const plannerPrint = plannerCss.slice(plannerCss.lastIndexOf('@media print'));
  assert.ok(plannerPrint.includes('.diagram-zoom-btn') && plannerPrint.includes('.diagram-scroll-hint'));
  assert.ok(plannerPrint.includes('.diagram-card') && plannerPrint.includes('.journey-diagram-card'));
  assert.ok(plannerPrint.includes('overflow: visible !important'));

  const travelPrint = travelCss.slice(travelCss.lastIndexOf('@media print'));
  assert.ok(travelPrint.includes('.bohol-map-drawer') && travelPrint.includes('.bohol-map-toolbar'));
  assert.ok(travelPrint.includes('.bohol-map-body .diagram-svg-wrap'));

  // P1 #3: Marriage benefit 4-step SVG mounted in life-planning-ui.js
  assert.match(chartsJs, /export function renderMarriageBenefitFlowDiagram/);
  assert.match(lifeJs, /renderMarriageBenefitFlowDiagram/);

  // P1 #4: Bohol map collapses by default on mobile & non-map subtabs, and Ceremony cue cards wrapped in mobileFold
  assert.match(boholJs, /autoMapOpen\s*=\s*!isMobileVp\s*&&\s*\(boholSubTab\s*===\s*'courses'\s*\|\|\s*boholSubTab\s*===\s*'resorts'\)/);
  assert.match(boholJs, /data-diagram-zoom['"]:\s*'bohol-map'/);
  assert.match(ceremonyJs, /mobileFold\('ceremony-amor-cues'/);

  // P1 #5: shortlist-hub dispatched inside search-ui.js without bloating app.js, and README updated
  assert.match(searchJs, /item\.action\s*===\s*'shortlist-hub'/);
  assert.ok(Buffer.byteLength(appJs, 'utf8') < 74000, `app.js must stay lean (<74KB), got ${Buffer.byteLength(appJs, 'utf8')}B`);
  assert.ok(readme.includes('찜·견적 모아보기') && readme.includes('팡라오 섬 인터랙티브 SVG 미니맵') && readme.includes('wedding:v1:uiState'));
});
