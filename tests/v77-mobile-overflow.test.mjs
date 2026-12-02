import test from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { computeOverflowPosition } from '../assets/js/dom.js';

test('v77: computeOverflowPosition flips to left alignment when right-align would clip mobile viewport and clamps extreme cases', () => {
  // Right-side trigger on 390px mobile: right-aligned panel [94..318] fits cleanly
  assert.deepEqual(
    computeOverflowPosition({ summaryLeft: 235, summaryRight: 318, panelWidth: 224, viewportWidth: 390 }),
    { align: 'right', shiftX: 0 }
  );

  // Left-side trigger on 390px mobile: right-aligned [-86..138] clips left -> flips to left [31..255]
  assert.deepEqual(
    computeOverflowPosition({ summaryLeft: 31, summaryRight: 138, panelWidth: 224, viewportWidth: 390 }),
    { align: 'left', shiftX: 0 }
  );

  // Far-left trigger on 360px mobile
  assert.deepEqual(
    computeOverflowPosition({ summaryLeft: 14, summaryRight: 143, panelWidth: 224, viewportWidth: 360 }),
    { align: 'left', shiftX: 0 }
  );

  // Tight center trigger on 320px mobile where neither right:0 nor left:0 fits -> clamps within [12, 308]
  const tight = computeOverflowPosition({ summaryLeft: 110, summaryRight: 210, panelWidth: 224, viewportWidth: 320, margin: 12 });
  const finalLeft = tight.align === 'left'
    ? 110 + tight.shiftX
    : (210 - 224) + tight.shiftX;
  assert.ok(finalLeft >= 12, `Panel left must be >= 12, got ${finalLeft}`);
  assert.ok(finalLeft + 224 <= 308, `Panel right must be <= 308, got ${finalLeft + 224}`);
});

test('v77: guest-ledger toolbar uses actionOverflowMenu and <=400px CSS guards brand space & left-aligned overflow panel', () => {
  const guestJs = readFileSync(new URL('../assets/js/guest-ledger-ui.js', import.meta.url), 'utf8');
  assert.ok(guestJs.includes("label: '⋯ 인쇄 · 연동'"));

  const appCss = readFileSync(new URL('../assets/css/app.css', import.meta.url), 'utf8');
  assert.match(appCss, /\.action-more-panel\.is-align-left\s*\{\s*left:\s*0;\s*right:\s*auto;\s*\}/);
  assert.match(appCss, /@media\s*\(max-width:\s*400px\)\s*\{[\s\S]*?\.brand-mark\s*\{\s*display:\s*none;\s*\}/);

  const plannerCss = readFileSync(new URL('../assets/css/planner.css', import.meta.url), 'utf8');
  assert.match(plannerCss, /@media\s*\(max-width:\s*400px\)\s*\{[^}]*\.header-icon-btn\s*\{[^}]*width:\s*32px/);
});
