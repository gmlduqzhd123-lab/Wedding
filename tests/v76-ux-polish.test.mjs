import test from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { defaultTripPageStep } from '../assets/js/travel-ui.js';
import { defaultTipPageStep } from '../assets/js/planning-ui.js';

test('v76: responsive pagination returns 6 items on mobile (<=680px) and 12 items on desktop', () => {
  assert.equal(defaultTripPageStep(390), 6);
  assert.equal(defaultTripPageStep(680), 6);
  assert.equal(defaultTripPageStep(681), 12);
  assert.equal(defaultTripPageStep(1280), 12);

  assert.equal(defaultTipPageStep(390), 6);
  assert.equal(defaultTipPageStep(680), 6);
  assert.equal(defaultTipPageStep(681), 12);
  assert.equal(defaultTipPageStep(1280), 12);
});

test('v76: invitation, ceremony, and gift-ledger toolbars consolidate secondary actions via actionOverflowMenu and guest invitation uses semantic h1', () => {
  const invJs = readFileSync(new URL('../assets/js/invitation-ui.js', import.meta.url), 'utf8');
  assert.ok(invJs.includes("label: '⋯ 미리보기 · 공유'"), 'Invitation owner toolbar must group secondary actions into actionOverflowMenu');
  assert.ok(invJs.includes("E(guestMode ? 'h1' : 'div', { class: 'invitation-title' }"), 'Guest invitation must render semantic h1 for invitation title');

  const cerJs = readFileSync(new URL('../assets/js/ceremony-ui.js', import.meta.url), 'utf8');
  assert.ok(cerJs.includes("label: '⋯ 복사 · 인쇄'"), 'Ceremony action bar must group copy/print buttons into actionOverflowMenu');

  const giftJs = readFileSync(new URL('../assets/js/gift-ledger-ui.js', import.meta.url), 'utf8');
  assert.ok(giftJs.includes("label: '⋯ 상세 · 인쇄'"), 'Gift ledger toolbar must group detail/print/CSV buttons into actionOverflowMenu');
});

test('v76: mobile header diet and 36px tap targets are wired in app.css and planner.css', () => {
  const appCss = readFileSync(new URL('../assets/css/app.css', import.meta.url), 'utf8');
  assert.match(appCss, /\.brand small\s*\{\s*display:\s*none;\s*\}/);
  assert.match(appCss, /button\.text-button\s*\{[^}]*min-height:\s*36px/);
  assert.match(appCss, /\.invitation-text-btn,\s*\.invitation-bgm-btn\s*\{[^}]*min-height:\s*36px/);

  const plannerCss = readFileSync(new URL('../assets/css/planner.css', import.meta.url), 'utf8');
  assert.match(plannerCss, /\.small-copy-btn\s*\{\s*min-height:\s*36px;/);
});
