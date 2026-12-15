import test from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';

const read = rel => readFileSync(new URL(`../${rel}`, import.meta.url), 'utf8');

test('v95 A1: mobile compare-floating-tray prevents scroll-top/toast overlap and enlarges remove button', () => {
  const plannerCss = read('assets/css/planner.css');
  assert.match(plannerCss, /body:not\(\.is-guest-mode\)\.has-compare-tray\s*\.scroll-top-btn\s*\{\s*bottom:\s*calc\(196px/, 'mobile scroll-top-btn must clear compare-floating-tray');
  assert.match(plannerCss, /body:not\(\.is-guest-mode\)\.has-compare-tray\s*\.toast\s*\{\s*bottom:\s*calc\(196px/, 'mobile toast must clear compare-floating-tray');
  assert.match(plannerCss, /body:not\(\.is-guest-mode\)\s*\.compare-tray-chips\s*\{[\s\S]*flex-wrap:\s*nowrap;[\s\S]*overflow-x:\s*auto;/, 'mobile compare-tray-chips must stay single-row scrollable');
  assert.match(plannerCss, /body:not\(\.is-guest-mode\)\s*\.compare-tray-chip button\s*\{[\s\S]*min-width:\s*28px;[\s\S]*min-height:\s*28px;/, 'mobile compare-tray remove button must meet >=28px target');
});

test('v95 A2: dedicated @media print rules cover #/attire in planner.css and #/honeymoon in travel.css', () => {
  const plannerCss = read('assets/css/planner.css');
  const travelCss = read('assets/css/travel.css');
  assert.match(plannerCss, /@media print\s*\{[\s\S]*\.attire-controls-bar[\s\S]*\.attire-shop-card[\s\S]*break-inside:\s*avoid;/, 'planner.css @media print must hide attire toolbars and guard shop card page breaks');
  assert.match(travelCss, /@media print\s*\{[\s\S]*\.honeymoon-mode-tabs[\s\S]*\.cebu-deep-tabs[\s\S]*\.cebu-resort-card[\s\S]*break-inside:\s*avoid;/, 'travel.css must define @media print rules for Cebu+Bohol guide');
});

test('v95 A3: app.js delegates planner home & record actions to home-dashboard-ui.js and trims unused guest app.css', () => {
  const appJs = read('assets/js/app.js');
  const dashJs = read('assets/js/home-dashboard-ui.js');
  const appCss = read('assets/css/app.css');

  assert.ok(appJs.includes('renderPlannerHome'), 'app.js must delegate planner home rendering');
  assert.ok(appJs.includes('renderRecordActions'), 'app.js must delegate planner recordActions');
  assert.ok(dashJs.includes('export function renderPlannerHome'), 'home-dashboard-ui.js must export renderPlannerHome');
  assert.ok(dashJs.includes('export function renderRecordActions'), 'home-dashboard-ui.js must export renderRecordActions');
  assert.ok(Buffer.byteLength(appJs, 'utf8') < 74000, `app.js must stay lean (<74KB), got ${Buffer.byteLength(appJs, 'utf8')}B`);

  for (const dead of ['has-compare-tray', '.hero-line', '.calendar-note', '.photo-grid', '.source-notes']) {
    assert.equal(appCss.includes(dead), false, `guest app.css must no longer contain unused/planner-only ${dead}`);
  }
});

test('v95 A4: 404.html supports dark theme and manifest/README reflect 10-route architecture', () => {
  const html404 = read('404.html');
  const manifest = JSON.parse(read('manifest.webmanifest'));
  const readme = read('README.md');

  assert.ok(html404.includes('html.is-dark-theme body'), '404.html must style dark mode');
  assert.ok(html404.includes("localStorage.getItem('wedding:v1:theme')") && html404.includes('prefers-color-scheme: dark'), '404.html must apply saved or OS dark theme');
  assert.ok(manifest.description.includes('한복·예복') && manifest.description.includes('산전검사'), 'manifest.webmanifest description must include Hanbok/Suit and Prenatal tabs');
  assert.ok(readme.includes('전 10개 라우트') && !readme.includes('전 9개 라우트'), 'README.md must list 10 routes');
});
