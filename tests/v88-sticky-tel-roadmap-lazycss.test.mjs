import test from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import {
  extractCebuDialNumbers,
  cebuMapSearchUrl,
  buildCebuDDayProgress,
  CEBU_BOOKING_TIMELINE
} from '../assets/js/cebu-guide.js';
import { validatePreferences, mergePreferences } from '../assets/js/preferences.js';

const read = path => readFileSync(new URL(`../${path}`, import.meta.url), 'utf8');

test('v88: emergency numbers become dialable tel: targets without guessing extra numbers', () => {
  assert.deepEqual(extractCebuDialNumbers('+63-32-231-1516'), [{ label: '+63-32-231-1516', tel: '+63322311516' }]);
  const local = extractCebuDialNumbers('911 (적십자 143)');
  assert.deepEqual(local.map(item => item.tel), ['911', '143']);
  assert.deepEqual(extractCebuDialNumbers('번호 없음'), []);
  const mixed = extractCebuDialNumbers('대표 +63-32-255-5555 · 내선 123');
  assert.deepEqual(mixed.map(item => item.tel), ['+63322555555'], '+ numbers win; short fallbacks only when no + number exists');
});

test('v88: map links use the official Google Maps search URL and encode the query', () => {
  assert.equal(cebuMapSearchUrl(''), '');
  const url = cebuMapSearchUrl('Chong Hua Hospital Mandaue');
  assert.equal(url, 'https://www.google.com/maps/search/?api=1&query=Chong%20Hua%20Hospital%20Mandaue');
});

test('v88: roadmap check-off tracks completions while the current stage stays date-based', () => {
  const ids = CEBU_BOOKING_TIMELINE.map(item => item.id);
  assert.equal(ids.length, 6);
  assert.ok(ids.every(id => typeof id === 'string' && id.startsWith('cebu-rm-')));

  const legacy = buildCebuDDayProgress('2027-05-25');
  assert.equal(legacy.doneCount, 0);
  assert.ok(legacy.steps.every(step => ['done', 'current', 'upcoming'].includes(step.status)), 'no checkedIds keeps date-only statuses');

  const tracked = buildCebuDDayProgress('2027-05-25', ['cebu-rm-d180']);
  assert.equal(tracked.total, 6);
  assert.equal(tracked.doneCount, 1);
  assert.equal(tracked.steps.find(step => step.id === 'cebu-rm-d180').status, 'checked');
  // 2027-05-25 → D-12: D-180 체크됨, D-90·D-30 기간 지남(미체크 → overdue), D-14 진행 중
  assert.equal(tracked.steps.find(step => step.id === 'cebu-rm-d90').status, 'overdue');
  assert.equal(tracked.steps.find(step => step.id === 'cebu-rm-d30').status, 'overdue');
  assert.equal(tracked.steps.find(step => step.id === 'cebu-rm-d14').status, 'current');
  assert.equal(tracked.overdueCount, 2);
  assert.equal(tracked.current.id, legacy.current.id, 'current stage must not move because of checks');
  assert.equal(tracked.steps.every(step => typeof step.dateStatus === 'string'), true);
  assert.equal(buildCebuDDayProgress('2027-05-25', ids).doneCount, 6);
});

test('v88: cebuRoadmapChecks are validated, deduplicated and merged as an ID set', () => {
  const valid = validatePreferences({ cebuRoadmapChecks: ['cebu-rm-d180', 'cebu-rm-d180', 'cebu-rm-d90'] });
  assert.deepEqual(valid.cebuRoadmapChecks, ['cebu-rm-d180', 'cebu-rm-d90']);
  assert.throws(() => validatePreferences({ cebuRoadmapChecks: 'cebu-rm-d180' }));
  const merged = mergePreferences({ cebuRoadmapChecks: ['cebu-rm-d180'] }, { cebuRoadmapChecks: ['cebu-rm-d30'] });
  assert.deepEqual([...merged.cebuRoadmapChecks].sort(), ['cebu-rm-d180', 'cebu-rm-d30']);
});

test('v88: travel CSS is split out, lazy-loaded and offsets the sticky nav under the header', () => {
  const planner = read('assets/css/planner.css');
  const travel = read('assets/css/travel.css');
  const app = read('assets/js/app.js');
  assert.ok(!planner.includes('.cebu-sticky-nav'), 'planner.css must not ship the honeymoon-only sticky nav');
  assert.match(travel, /\.cebu-sticky-nav\s*\{[^}]*top:\s*calc\(var\(--site-header-h\)/);
  assert.match(read('assets/css/app.css'), /--site-header-h:\s*0px/);
  assert.match(app, /ensureStylesheet\('\.\/assets\/css\/travel\.css\?v=/);
  assert.match(read('sw.js'), /assets\/css\/travel\.css\?v=/);
});

test('v88: guest font diet keeps SUITE SemiBold only in the planner stylesheet', () => {
  assert.ok(!read('assets/css/app.css').includes('SUITE-SemiBold'));
  assert.ok(read('assets/css/planner.css').includes('SUITE-SemiBold'));
});

test('v88: archive-only deep guide modules are not warm-precached', () => {
  const sw = read('sw.js');
  for (const file of ['dest-deep-guides.js', 'deep-guide-']) assert.ok(!sw.includes(`assets/js/${file}`), `${file} must load on demand`);
});

test('v88: long mobile tabs use collapsible folds with print safety', () => {
  const dom = read('assets/js/dom.js');
  assert.match(dom, /export function mobileFold\(/);
  assert.match(dom, /beforeprint/);
  const ceremony = read('assets/js/ceremony-ui.js');
  for (const key of ['ceremony-timetable', 'ceremony-order', 'ceremony-paper-vows', 'ceremony-paper-declaration']) assert.ok(ceremony.includes(`'${key}'`), key);
  const prenatal = read('assets/js/prenatal-ui.js');
  for (const key of ['prenatal-hospital-badges', 'prenatal-hospital-hours', 'prenatal-callout-']) assert.ok(prenatal.includes(`'${key}`), key);
  const planner = read('assets/css/planner.css');
  assert.match(planner, /\.amor-cue-grid\s*\{[^}]*overflow-x:\s*auto/);
  assert.match(planner, /\.tip-card\s*\{[^}]*grid-template-columns:\s*116px/);
  assert.match(planner, /\.prenatal-subtabs[^{]*\{[^}]*nowrap/);
});
