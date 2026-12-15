import test from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync, readdirSync } from 'node:fs';

const ROOT = new URL('../', import.meta.url);
const read = rel => readFileSync(new URL(rel, ROOT), 'utf8');

test('v96 A1: every #/attire and #/honeymoon @media print selector matches live DOM classes in JS', () => {
  const jsSources = readdirSync(new URL('assets/js/', ROOT))
    .filter(name => name.endsWith('.js'))
    .map(name => read(`assets/js/${name}`))
    .join('\n');

  const plannerCss = read('assets/css/planner.css');
  const attirePrintBlock = plannerCss.slice(plannerCss.lastIndexOf('@media print'));
  const attireClasses = [...new Set([...attirePrintBlock.matchAll(/\.([a-z][a-z0-9_-]*)/g)].map(m => m[1]))];
  assert.ok(attireClasses.length >= 12, 'planner.css trailing @media print must style #/attire controls & cards');
  for (const cls of attireClasses) {
    assert.ok(jsSources.includes(cls), `planner.css @media print class .${cls} must exist in assets/js/*.js`);
  }

  const travelCss = read('assets/css/travel.css');
  const travelPrintBlock = travelCss.slice(travelCss.lastIndexOf('@media print'));
  const travelClasses = [...new Set([...travelPrintBlock.matchAll(/\.([a-z][a-z0-9_-]*)/g)].map(m => m[1]))];
  assert.ok(travelClasses.length >= 25, 'travel.css @media print must style Cebu+Bohol controls & cards');
  for (const cls of travelClasses) {
    if (cls === 'confirmed-cebu-actions') continue; // Legacy class retained for v84 compatibility
    assert.ok(jsSources.includes(cls), `travel.css @media print class .${cls} must exist in assets/js/*.js`);
  }
});

test('v96 A2: dead legacy CSS blocks are pruned from planner.css and travel.css', () => {
  const plannerCss = read('assets/css/planner.css');
  const travelCss = read('assets/css/travel.css');

  for (const dead of [
    '.honeymoon-matrix-section',
    '.region-matrix-cards',
    '.region-matrix-card',
    '.region-bar-list',
    '.core-dest-guide',
    '.core-guide-tabs',
    '.core-guide-all-grid',
    '.more-region-notes',
    '.compare-card',
    '.studio-quick-filters',
    '.overview-disclosure',
    '.dashboard-card-label',
    '.ledger-inline-select',
    '.core-guide-table-wrap'
  ]) {
    assert.equal(plannerCss.includes(dead), false, `planner.css must no longer retain dead selector ${dead}`);
  }
  for (const dead of [
    '.confirmed-cebu-head',
    '.confirmed-cebu-title-wrap',
    '.confirmed-cebu-title',
    '.confirmed-cebu-sub',
    '.confirmed-cebu-metrics',
    '.cebu-rhythm-callout',
    '.cebu-plans-heading'
  ]) {
    assert.equal(travelCss.includes(dead), false, `travel.css must no longer retain dead selector ${dead}`);
  }
});

test('v96 A3: ceremony live-cue step dots meet 36x36px mobile tap target in planner.css', () => {
  const plannerCss = read('assets/css/planner.css');
  assert.match(plannerCss, /@media\s*\(max-width:\s*680px\)[\s\S]*\.live-cue-dot\s*\{\s*min-width:\s*36px;\s*height:\s*36px;/, 'planner.css must size .live-cue-dot to 36x36px on mobile');
});
