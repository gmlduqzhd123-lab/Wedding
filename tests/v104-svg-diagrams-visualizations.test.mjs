import test from 'node:test';
import assert from 'node:assert/strict';
import { readFile } from 'node:fs/promises';
import { computeWeddingJourneyProgress, computePrenatalStage } from '../assets/js/charts.js';

test('v104 #4: computeWeddingJourneyProgress interpolates today position piecewise across wedding milestones', () => {
  const milestones = [
    { key: 'start', date: '2026-10-01' },
    { key: 'shoot', date: '2027-02-03' },
    { key: 'wedding', date: '2027-06-05' },
    { key: 'honeymoon', date: '2027-06-06' }
  ];
  // Before start -> 0%
  assert.deepEqual(computeWeddingJourneyProgress('2026-09-01', milestones), { todayPct: 0, passedCount: 0, nextIndex: 0 });
  // Midpoint between start (Oct 1) and shoot (Feb 3) -> inside first third (0..33.3%)
  const dec = computeWeddingJourneyProgress('2026-12-21', milestones);
  assert.ok(dec.todayPct > 18 && dec.todayPct < 26, `Expected ~21.6%, got ${dec.todayPct}`);
  assert.equal(dec.passedCount, 1);
  assert.equal(dec.nextIndex, 1);
  // Between shoot and wedding -> inside second third (33.3..66.7%)
  const apr = computeWeddingJourneyProgress('2027-04-04', milestones);
  assert.ok(apr.todayPct > 45 && apr.todayPct < 55, `Expected ~49.7%, got ${apr.todayPct}`);
  assert.equal(apr.passedCount, 2);
  // After honeymoon -> 100%
  assert.deepEqual(computeWeddingJourneyProgress('2027-07-01', milestones), { todayPct: 100, passedCount: 4, nextIndex: 3 });
});

test('v104 #5: computePrenatalStage tracks live progress from pre-application through claim completion', () => {
  assert.equal(computePrenatalStage(null).stepIndex, 0);
  assert.equal(computePrenatalStage({}).stepIndex, 0);
  assert.equal(computePrenatalStage({ appliedDate: '2026-12-20' }).stepIndex, 1);
  assert.equal(computePrenatalStage({ appliedDate: '2026-12-20', examDate: '2027-01-10' }).stepIndex, 2);
  assert.equal(computePrenatalStage({ appliedDate: '2026-12-20', examDate: '2027-01-10', claimed: true }).stepIndex, 3);
});

test('v104 #1~#6: all 6 zero-dependency SVG diagrams are wired and keep guest boot completely isolated', async () => {
  const [chartsJs, boholJs, ceremonyJs, studioJs, homeJs, prenatalJs, travelJs, attireJs, appJs, swJs, plannerCss, travelCss] = await Promise.all([
    readFile('assets/js/charts.js', 'utf8'),
    readFile('assets/js/bohol-direct-ui.js', 'utf8'),
    readFile('assets/js/ceremony-ui.js', 'utf8'),
    readFile('assets/js/studio-ui.js', 'utf8'),
    readFile('assets/js/home-dashboard-ui.js', 'utf8'),
    readFile('assets/js/prenatal-ui.js', 'utf8'),
    readFile('assets/js/travel-ui.js', 'utf8'),
    readFile('assets/js/attire-ui.js', 'utf8'),
    readFile('assets/js/app.js', 'utf8'),
    readFile('sw.js', 'utf8'),
    readFile('assets/css/planner.css', 'utf8'),
    readFile('assets/css/travel.css', 'utf8')
  ]);

  // #1 Bohol Panglao interactive SVG minimap
  assert.match(boholJs, /bohol-panglao-svg/);
  assert.match(boholJs, /data-bohol-map-zone/);
  assert.match(travelCss, /\.bohol-panglao-svg\s*\{/);

  // #2 Ceremony Suncheon Amor 1F hall seating & entrance floor plan SVG
  assert.match(chartsJs, /export function renderCeremonyHallDiagram/);
  assert.match(ceremonyJs, /renderCeremonyHallDiagram/);
  assert.match(plannerCss, /\.diagram-seat-groom/);

  // #3 Studio Lachma 4-step shoot flow SVG
  assert.match(chartsJs, /export function renderShootFlowDiagram/);
  assert.match(studioJs, /renderShootFlowDiagram/);

  // #4 Home wedding journey timeline SVG + 6-domain spark progress bars
  assert.match(chartsJs, /export function renderWeddingJourneyDiagram/);
  assert.match(homeJs, /renderWeddingJourneyDiagram/);
  assert.match(plannerCss, /\.journey-area-bars\s*\{/);

  // #5 Prenatal subsidy 4-step deadline flowchart SVG
  assert.match(chartsJs, /export function renderPrenatalFlowDiagram/);
  assert.match(prenatalJs, /renderPrenatalFlowDiagram/);

  // #6 Honeymoon 5-agency budget range SVG & Attire 7-cluster clickable distribution bar
  assert.match(chartsJs, /export function renderHoneymoonBudgetRangeChart/);
  assert.match(chartsJs, /export function renderAttireAreaDistChart/);
  assert.match(travelJs, /renderHoneymoonBudgetRangeChart/);
  assert.match(attireJs, /renderAttireAreaDistChart/);
  assert.match(plannerCss, /\.attire-dist-strip\s*\{/);

  // Guest boot isolation: app.js and CORE_PRECACHE_URLS must NOT load charts.js
  assert.doesNotMatch(appJs, /charts\.js/);
  const corePre = swJs.match(/CORE_PRECACHE_URLS\s*=\s*\[([\s\S]*?)\];/)?.[1] || '';
  assert.doesNotMatch(corePre, /charts\.js/);
});
