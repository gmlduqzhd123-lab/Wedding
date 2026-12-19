import test from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import path from 'node:path';

import {
  validatePreferences,
  mergePreferences,
  summarizePreferencesMerge
} from '../assets/js/preferences.js';
import { summarizePreferenceCounts } from '../assets/js/sync-code.js';
import * as boholUi from '../assets/js/bohol-direct-ui.js';

const ROOT = path.resolve(import.meta.dirname, '..');
const read = rel => fs.readFileSync(path.join(ROOT, rel), 'utf8');

test('v100 #1: Bohol mode hides duplicate top 4-KPI cards with compact 1-row quick bar', () => {
  const travelTools = read('assets/js/travel-tools-ui.js');
  const travelUi = read('assets/js/travel-ui.js');
  const travelCss = read('assets/css/travel.css');

  assert.ok(travelTools.includes("activeMode === 'bohol'"), 'renderCebuGlanceBoard must branch on activeMode === "bohol"');
  assert.ok(travelTools.includes('cebu-glance-board confirmed-cebu-hero is-slim is-bohol-compact'), 'Bohol mode must render .is-bohol-compact 1-row bar');
  assert.ok(travelUi.includes('activeMode: honeymoonWorkspaceTab'), 'travel-ui.js must pass activeMode: honeymoonWorkspaceTab to renderCebuGlanceBoard');
  assert.ok(travelCss.includes('.cebu-glance-board.is-bohol-compact'), 'travel.css must style compact Bohol quick bar');
});

test('v100 #2 & #3: Desktop resort toolbar stays 1-row and remaining mobile controls meet >=36px targets', () => {
  const travelCss = read('assets/css/travel.css');
  const plannerCss = read('assets/css/planner.css');
  const studioUi = read('assets/js/studio-ui.js');

  assert.ok(travelCss.includes('.cebu-resort-toolbar-right') && travelCss.includes('flex-wrap: nowrap;'), 'Desktop .cebu-resort-toolbar-right must disable wrapping');
  assert.ok(travelCss.includes('.cebu-inline-select') && travelCss.includes('width: auto;'), '.cebu-inline-select must avoid full-width wrap on desktop');
  assert.ok(plannerCss.includes('.honeymoon-local-calc > summary,') && plannerCss.includes('.honeymoon-packing > summary'), 'Mobile CSS must raise honeymoon calculator/packing summary height');
  assert.ok(plannerCss.includes('.studio-archive-phone,') && plannerCss.includes('.studio-archive-dl a.text-button'), 'Mobile CSS must raise studio archive phone link height to >=36px');
  assert.ok(studioUi.includes('studio-archive-phone'), 'studio-ui.js must apply .studio-archive-phone to tel: links');
});

test('v100 #4, #5 & #6: Prenatal, Benefits, Tips progressive disclosure & 30-studio archive pagination', () => {
  const prenatalUi = read('assets/js/prenatal-ui.js');
  const lifeUi = read('assets/js/life-planning-ui.js');
  const planningUi = read('assets/js/planning-ui.js');
  const studioUi = read('assets/js/studio-ui.js');

  const prenatalDrawers = (prenatalUi.match(/prenatal-fold-drawer/g) || []).length;
  assert.ok(prenatalDrawers >= 5, `prenatal-ui.js must wrap verbose blocks in >=5 disclosure drawers, found ${prenatalDrawers}`);
  assert.ok(prenatalUi.includes('prenatal-sources-drawer'), 'prenatal-ui.js must fold source list into drawer');

  assert.ok(lifeUi.includes("class: 'benefit-quick-grid'"), 'life-planning-ui.js must render 4-tile .benefit-quick-grid summary');
  const benefitDrawers = (lifeUi.match(/prenatal-fold-drawer/g) || []).length;
  assert.ok(benefitDrawers >= 3, `life-planning-ui.js must fold City Hall / 4 detail cards / memo into >=3 drawers, found ${benefitDrawers}`);

  assert.ok(planningUi.includes("class: 'tip-card is-compact-tip'") && planningUi.includes("class: 'tip-body-fold'"), 'planning-ui.js must render compact tip cards with expandable .tip-body-fold');
  assert.ok(studioUi.includes('let archiveVisibleLimit = 6;') && studioUi.includes('studio-archive-pager'), 'studio-ui.js must paginate 30-studio archive to 6 cards by default');
});

test('v100 #7: Bohol Panglao 10 resorts favorites & notes validate, merge, and couple-sync cleanly', () => {
  const base = validatePreferences({});
  assert.deepEqual(boholUi.getBoholResortFavorites({ getPrefs: () => base }), []);
  assert.deepEqual(boholUi.getBoholResortNotes({ getPrefs: () => base }), {});

  const validated = validatePreferences({
    ...base,
    boholResortFavorites: ['henann-alona', 'bbc-bohol', 'henann-alona'],
    boholResortNotes: { 'henann-alona': '풀억세스 2박 견적 비교', 'empty-id': '   ' }
  });
  assert.deepEqual(validated.boholResortFavorites, ['henann-alona', 'bbc-bohol']);
  assert.deepEqual(validated.boholResortNotes, { 'henann-alona': '풀억세스 2박 견적 비교' });

  const local = validatePreferences({
    ...base,
    boholResortFavorites: ['henann-alona'],
    boholResortNotes: { 'henann-alona': '알로나 2박' }
  });
  const incoming = validatePreferences({
    ...base,
    boholResortFavorites: ['bbc-bohol'],
    boholResortNotes: { 'bbc-bohol': '프라이빗 비치 2박' }
  });
  const merged = mergePreferences(local, incoming);
  assert.deepEqual(merged.boholResortFavorites, ['henann-alona', 'bbc-bohol']);
  assert.deepEqual(merged.boholResortNotes, {
    'henann-alona': '알로나 2박',
    'bbc-bohol': '프라이빗 비치 2박'
  });

  const summary = summarizePreferencesMerge(local, merged);
  assert.equal(summary.favoritesAdded, 1);
  assert.equal(summary.notesUpdated, 1);

  const counts = summarizePreferenceCounts(merged);
  assert.equal(counts.boholResortFavs, 2);
  assert.equal(counts.notes, 2);

  const storageJs = read('assets/js/storage.js');
  const managerUi = read('assets/js/manager-ui.js');
  assert.ok(storageJs.includes("'boholResortFavorites'"), 'storage.js must register boholResortFavorites as ID-set array for 3-way merge');
  assert.ok(managerUi.includes('boholResortFavorites:') && managerUi.includes('boholResortNotes:'), 'manager-ui.js must expose Korean labels for Bohol resort favorites and notes');
});

test('v100 #8: Standalone bohol-direct-ui.js decouples Bohol tab from cebu-guide.js & dead journey-ribbon CSS is pruned', () => {
  assert.equal(typeof boholUi.renderBoholDirectHub, 'function');
  assert.equal(typeof boholUi.openBoholDirectGuideState, 'function');
  assert.equal(typeof boholUi.getBoholDirectState, 'function');
  assert.equal(typeof boholUi.getBoholResortFavorites, 'function');
  assert.equal(typeof boholUi.getBoholResortNotes, 'function');
  assert.equal(typeof boholUi.buildBoholDirectPrintSheetData, 'function');

  const boholSource = read('assets/js/bohol-direct-ui.js');
  const travelTools = read('assets/js/travel-tools-ui.js');
  const swJs = read('sw.js');
  const plannerCss = read('assets/css/planner.css');
  const homeUi = read('assets/js/home-dashboard-ui.js');

  assert.equal(boholSource.includes('cebu-guide.js'), false, 'bohol-direct-ui.js must NEVER import heavy cebu-guide.js');
  assert.ok(travelTools.includes('loadBoholDirectModule') && travelTools.includes('./bohol-direct-ui.js'), 'travel-tools-ui.js must lazy-load bohol-direct-ui.js independently');
  const coreBlock = swJs.match(/const CORE_PRECACHE_URLS = \[[\s\S]*?\];/)?.[0] || '';
  const plannerBlock = swJs.match(/const PLANNER_PRECACHE_URLS = \[[\s\S]*?\];/)?.[0] || '';
  assert.equal(coreBlock.includes('bohol-direct-ui.js'), false, 'CORE_PRECACHE_URLS must exclude bohol-direct-ui.js');
  assert.ok(plannerBlock.includes('bohol-direct-ui.js'), 'PLANNER_PRECACHE_URLS must include bohol-direct-ui.js');

  assert.equal(plannerCss.includes('.journey-ribbon'), false, 'Dead .journey-ribbon CSS must be removed from planner.css');
  assert.equal(homeUi.includes('renderJourneyRibbon'), false, 'Dead renderJourneyRibbon export must be removed from home-dashboard-ui.js');
});
