import test from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { validatePreferences, mergePreferences, summarizePreferencesMerge } from '../assets/js/preferences.js';
import { summarizePreferenceCounts } from '../assets/js/sync-code.js';
import {
  buildBoholDirectPrintSheetData,
  BOHOL_DIRECT_CHECKLIST,
  BOHOL_DIRECT_HOSPITALS
} from '../assets/js/cebu-guide.js';

const ROOT = new URL('../', import.meta.url);
const read = rel => readFileSync(new URL(rel, ROOT), 'utf8');

test('v98 P0: dark-mode scroll-top contrast, scroll-margin-top offsets, and dedicated Bohol A4 print config', () => {
  const indexHtml = read('index.html');
  const appCss = read('assets/css/app.css');
  const plannerCss = read('assets/css/planner.css');
  const travelCss = read('assets/css/travel.css');
  const cebuJs = read('assets/js/cebu-guide.js');

  // Compact icon scroll-top button with accessible label + dark-mode override (not white-on-mint)
  assert.match(indexHtml, /id="scroll-top-btn"[^>]*aria-label="화면 맨 위로 이동"/);
  assert.match(appCss, /\.scroll-top-btn\s*\{[^}]*width:\s*40px;[^}]*height:\s*40px;[^}]*border-radius:\s*50%;/);
  assert.match(plannerCss, /is-dark-theme:not\(\.is-guest-mode\)\s+\.scroll-top-btn\s*\{[^}]*background:\s*rgba\(29,\s*39,\s*33/);
  assert.match(appCss, /\.skip-link:focus-visible\s*\{/);

  // scroll-margin-top for guest invitation sections, home jump anchors, and travel cards
  assert.match(appCss, /\[id\^="inv-sec-"\]\s*\{\s*scroll-margin-top:\s*calc\(var\(--site-header-h/);
  for (const id of ['#home-phase-focus', '#home-dashboard-title', '#home-timeline-title', '#home-menu-title', '#home-checklist-title']) {
    assert.ok(plannerCss.includes(id), `planner.css must set scroll-margin-top for ${id}`);
  }
  assert.match(plannerCss, /\.travel-card\s*\{[^}]*scroll-margin-top:\s*calc\(var\(--site-header-h/);

  // Cheat sheet modal shows all 10 attractions + Napaling/Hinagdanan + TAG 900 PHP
  assert.equal(cebuJs.includes('CEBU_ATTRACTIONS_INFO.slice(0, 8)'), false, 'Cheat sheet modal must not truncate Bohol attractions');
  assert.ok(cebuJs.includes('세부·보홀 입장료 · 팁 · 면세 1장 치트시트'));

  // Dedicated Bohol direct A4 print sheet respects selected theme & includes TAG steps, 3 hospitals, 8 checklist
  const luxurySheet = buildBoholDirectPrintSheetData('luxury-split');
  assert.ok(luxurySheet.title.includes('보홀 단독') && luxurySheet.title.includes('하나투어'));
  assert.ok(luxurySheet.itinerary.title.includes('2+2'));
  assert.equal(luxurySheet.itinerary.days.length, 6);
  assert.equal(luxurySheet.lastDayTimeline.length, 10, 'Print sheet must include 5 TAG arrival + 5 departure steps');
  assert.ok(luxurySheet.lastDayTimeline.some(s => s.includes('900 PHP')));
  for (const h of BOHOL_DIRECT_HOSPITALS) {
    assert.ok(luxurySheet.emergencyContacts.some(c => c.phone === h.phone), `Print sheet must include ${h.name}`);
  }
  assert.equal(luxurySheet.questionsHeading, '하나투어 보홀 4박 6일 출발·계약 체크리스트');
  assert.equal(luxurySheet.questions.length, BOHOL_DIRECT_CHECKLIST.length);

  // Flush-docked sticky nav (no 4-6px peek-through gap) & minimum subtag font size
  assert.match(travelCss, /\.cebu-sticky-nav\s*\{[^}]*top:\s*calc\(var\(--site-header-h\)\s*\+\s*0px\)/);
  assert.match(travelCss, /\.cebu-kpi-subtag\s*\{[^}]*font-size:\s*max\(10\.5px/);
});

test('v98 P1/P2: boholDirectChecks persists/merges/syncs cleanly, mobile touch targets & scrollbar polish', () => {
  const valid = validatePreferences({ boholDirectChecks: ['bohol-chk-1', 'bohol-chk-1', 'bohol-chk-5'] });
  assert.deepEqual(valid.boholDirectChecks, ['bohol-chk-1', 'bohol-chk-5']);
  assert.throws(() => validatePreferences({ boholDirectChecks: 'bohol-chk-1' }));

  const base = { boholDirectChecks: ['bohol-chk-1'] };
  const incoming = { boholDirectChecks: ['bohol-chk-1', 'bohol-chk-2', 'bohol-chk-8'] };
  const merged = mergePreferences(base, incoming);
  assert.deepEqual([...merged.boholDirectChecks].sort(), ['bohol-chk-1', 'bohol-chk-2', 'bohol-chk-8']);
  assert.equal(summarizePreferencesMerge(base, incoming).checksAdded, 2);
  assert.equal(summarizePreferenceCounts(merged).checks, 3);

  const storageJs = read('assets/js/storage.js');
  const managerJs = read('assets/js/manager-ui.js');
  const plannerCss = read('assets/css/planner.css');
  const appCss = read('assets/css/app.css');
  assert.ok(storageJs.includes("'boholDirectChecks'"));
  assert.ok(managerJs.includes('boholDirectChecks:'));
  assert.match(appCss, /\.brand\s*\{[^}]*min-height:\s*36px;/);
  assert.match(plannerCss, /\.attire-phone-link\s*\{[^}]*min-height:\s*36px;/);
  assert.match(plannerCss, /a\.spec-chip\s*\{[^}]*min-height:\s*36px;/);
  assert.match(plannerCss, /\.amor-cue-grid::-webkit-scrollbar\s*\{\s*display:\s*none;\s*\}/);
  assert.match(plannerCss, /\.attire-controls-bar\.is-sticky-toolbar\.is-stuck\s+\.attire-extra-filters:not\(\.is-mobile-open\)/);
});
