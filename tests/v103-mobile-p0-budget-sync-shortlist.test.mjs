import test from 'node:test';
import assert from 'node:assert/strict';
import { readFile } from 'node:fs/promises';
import { resolveHoneymoonBudgetSyncTarget } from '../assets/js/travel-ui.js';
import { summarizeShortlistQuotes } from '../assets/js/home-dashboard-ui.js';

test('v103 P1 #4: resolveHoneymoonBudgetSyncTarget prefers selected quote, then selected budget, then lowest recorded quote', () => {
  const content = {
    honeymoon: [
      { id: 'trip-a', title: '하나투어 세부·보홀', budget: 4800000 },
      { id: 'trip-b', title: '모두투어 세부·보홀', budget: 5200000 }
    ]
  };
  // Empty state -> null (no unsolicited budget sync bar)
  assert.equal(resolveHoneymoonBudgetSyncTarget(content, {}), null);

  // Selected trip without quote -> selected plan budget
  const selPlan = resolveHoneymoonBudgetSyncTarget(content, { tripSelected: 'trip-a' });
  assert.equal(selPlan.amount, 4800000);
  assert.equal(selPlan.isQuote, false);
  assert.match(selPlan.sourceLabel, /최종 선택 패키지 계획예산/);

  // Selected trip with recorded quote -> overrides plan budget
  const selQuote = resolveHoneymoonBudgetSyncTarget(content, {
    tripSelected: 'trip-a',
    tripQuotes: { 'trip-a': { total: 4450000 }, 'trip-b': { total: 4100000 } }
  });
  assert.equal(selQuote.amount, 4450000);
  assert.equal(selQuote.isQuote, true);

  // No selection but multiple recorded quotes -> picks lowest priced quote
  const lowest = resolveHoneymoonBudgetSyncTarget(content, {
    tripQuotes: { 'trip-a': { total: 4450000 }, 'trip-b': { airfare: 1400000, lodging: 2600000 } }
  });
  assert.equal(lowest.amount, 4000000);
  assert.equal(lowest.quoteCount, 2);
  assert.equal(lowest.tripTitle, '모두투어 세부·보홀');
});

test('v103 P1 #5: summarizeShortlistQuotes combines 1 honeymoon quote with all attire quotes cleanly', () => {
  assert.deepEqual(summarizeShortlistQuotes({}), {
    tripQuoteTotal: 0,
    tripQuoteCount: 0,
    attireQuoteTotal: 0,
    attireQuoteCount: 0,
    combinedTotal: 0,
    pricedCount: 0
  });
  const res = summarizeShortlistQuotes({
    tripSelected: 'trip-a',
    tripQuotes: { 'trip-a': { total: 4300000 }, 'trip-b': { total: 4100000 } },
    attireQuotes: { 'sc-hb-googoo': { total: 450000 }, 'sc-st-foo': { total: 1150000 } }
  });
  assert.equal(res.tripQuoteTotal, 4300000);
  assert.equal(res.attireQuoteTotal, 1600000);
  assert.equal(res.combinedTotal, 5900000);
  assert.equal(res.pricedCount, 3);
});

test('v103 P0 #1~#3 & P1 #5~#6 structural CSS and DOM contracts hold', async () => {
  const [travelCss, plannerCss, travelJs, homeJs, planningJs] = await Promise.all([
    readFile('assets/css/travel.css', 'utf8'),
    readFile('assets/css/planner.css', 'utf8'),
    readFile('assets/js/travel-ui.js', 'utf8'),
    readFile('assets/js/home-dashboard-ui.js', 'utf8'),
    readFile('assets/js/planning-ui.js', 'utf8')
  ]);
  // P0 #1: mobile .cebu-quick-bar > * nowrap prevents vertical date pill wrapping
  assert.match(travelCss, /\.cebu-quick-bar\s*>\s*\*,[\s\S]*flex:\s*0 0 auto;[\s\S]*white-space:\s*nowrap;/);

  // P0 #2: desktop 5-package matrix table compact padding & column widths
  assert.match(travelCss, /\.cebu-plans-matrix-table th,\s*\n\.cebu-plans-matrix-table td\s*\{\s*\n\s*padding:\s*9px 10px;/);

  // P0 #3: mobile summary touch targets >=38px for studios, ceremony & folded cashflow table
  assert.match(plannerCss, /\.lachma-policy-details\s*>\s*summary,\s*\n\s*\.ceremony-doc-details\s*>\s*summary,\s*\n\s*\.cashflow-table-fold\s*>\s*summary\s*\{[\s\S]*min-height:\s*38px;/);

  // P1 #4: honeymoon budget sync region & null-safe replaceChildren
  assert.match(travelJs, /id:\s*'honeymoon-budget-sync-region'/);
  assert.match(travelJs, /data-honeymoon-budget-sync/);
  assert.match(travelJs, /selRegion\.replaceChildren\(\.\.\.\(selNode \? \[selNode\] : \[\]\)\);/);

  // P1 #5: interactive Shortlist Hub filter buttons, remove button, and quote total bar
  assert.match(homeJs, /data-shortlist-filter/);
  assert.match(homeJs, /data-shortlist-remove/);
  assert.match(homeJs, /shortlist-quote-total-bar/);

  // P1 #6: slim mobile studio card header actions + budget quick-seed + folded empty cashflow table
  assert.match(plannerCss, /\.selected-studio-head \.page-actions\s*\{[\s\S]*flex-wrap:\s*nowrap;/);
  assert.match(planningJs, /data-budget-quick-seed/);
  assert.match(planningJs, /cashflow-table-fold/);
});
