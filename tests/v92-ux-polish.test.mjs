import test from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';

const ROOT = new URL('../', import.meta.url);
const read = rel => readFileSync(new URL(rel, ROOT), 'utf8');

test('v92: mobile menu badge overflow fix, compact guest header, home hero dedup & subtab scroll cues are wired', () => {
  const appJs = read('assets/js/app.js');
  assert.ok(appJs.includes("document.body.classList.toggle('is-guest-compact-nav'"), 'app.js must toggle is-guest-compact-nav when <=2 guest routes are visible');
  assert.ok(appJs.includes('mobBtn.hidden = compactGuestNav'), 'app.js must hide redundant mobile menu button in compact guest mode');
  assert.ok(appJs.includes('const compactMobileStatus ='), 'app.js must shorten long menu status badges inside 2-column mobile sheet');
  assert.ok(appJs.includes("bar.classList.toggle('can-scroll-right'"), 'app.js must sync horizontal scroll cues on .subtab-bar');
  const homeDashJs = read('assets/js/home-dashboard-ui.js');
  assert.ok(homeDashJs.includes("linkButton('통합 예산 · 일정', '#/tips/budget', true)"), 'Planner home hero must avoid duplicating Phase Focus shoot guide button');

  const appCss = read('assets/css/app.css');
  assert.ok(appCss.includes('.mobile-menu-tile {\n  overflow: hidden;'), 'app.css must prevent mobile menu tile badge bleed');
  assert.ok(appCss.includes('body.is-guest-mode.is-guest-compact-nav .header-inner'), 'app.css must style single-row compact guest mobile header');
  assert.ok(appCss.includes('.header-search-btn .search-kbd'), 'app.css must style desktop search shortcut badge');

  const indexHtml = read('index.html');
  assert.ok(indexHtml.includes('<kbd class="search-kbd"'), 'index.html must include desktop / search shortcut hint');
});

test('v92: attire 2-tier card channels, desktop compact sticky bar, mobile detail filter toggle & dom.js link menuitems', () => {
  const domJs = read('assets/js/dom.js');
  assert.ok(domJs.includes('if (opts.href)'), 'actionOverflowMenu must support external link menuitems');

  const attireJs = read('assets/js/attire-ui.js');
  assert.ok(attireJs.includes('actionOverflowMenu(extraChannels'), 'attire-ui.js must group extra channels into actionOverflowMenu');
  assert.ok(attireJs.includes('attire-mobile-filter-toggle') && attireJs.includes('attire-extra-filters'), 'attire-ui.js must provide collapsible mobile detail filters');

  const plannerCss = read('assets/css/planner.css');
  assert.ok(plannerCss.includes('.attire-extra-filters.is-mobile-open'), 'planner.css must style collapsible mobile attire filters');
  assert.ok(plannerCss.includes('.tips-directory .directory-controls'), 'planner.css must stack mobile tips search bar full-width');
  assert.ok(plannerCss.includes('.subtab-bar.can-scroll-right'), 'planner.css must render smooth fade cues on scrollable subtabs');
  assert.ok(plannerCss.includes('.readiness-chip {\n    min-height: 36px;'), 'planner.css must enforce >=36px mobile touch height on readiness chips');
});

test('v92: honeymoon KPI date tag wrap fix, hidden mobile scrollbars, 36px chips & concise studio subtab badge', () => {
  const travelToolsJs = read('assets/js/travel-tools-ui.js');
  assert.ok(travelToolsJs.includes('cebu-kpi-date-main') && travelToolsJs.includes('cebu-kpi-subtag'), 'travel-tools-ui.js must separate date range and 4박 6일 tag cleanly');

  const travelCss = read('assets/css/travel.css');
  assert.ok(travelCss.includes('.cebu-quick-bar::-webkit-scrollbar'), 'travel.css must hide native scrollbar on mobile quick bars');
  assert.ok(travelCss.includes('.cebu-quick-chip {\n    min-height: 36px;'), 'travel.css must enforce >=36px touch height on mobile Cebu quick chips');

  const studioJs = read('assets/js/studio-ui.js');
  assert.ok(studioJs.includes("['briefing', '📸 촬영 브리핑·동선', '2/3 확정']"), 'studio-ui.js must use concise mobile-friendly briefing subtab badge');
});
