import test from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { minifyCss } from '../scripts/build.mjs';
import { activeFieldOpsBanner } from '../assets/js/planning.js';
import { PREF_ROLLBACK_KEY, savePreferenceRollback } from '../assets/js/preferences.js';
import { evaluatePublishPreflight } from '../assets/js/manager-ui.js';

test('v78: minifyCss strips comments/whitespace cleanly while preserving calc(), strings, and descendant pseudo-selectors', () => {
  const sample = `
    /* Hero comment */
    .card :focus-visible {
      width: calc(100vw - 24px);
      content: "/* keep: a; b, c */";
      color: var(--ink);
    }
  `;
  const min = minifyCss(sample);
  assert.ok(!min.includes('Hero comment'), 'Must strip CSS comments');
  assert.ok(min.includes('.card :focus-visible{'), 'Must preserve descendant space before :focus-visible');
  assert.ok(min.includes('width:calc(100vw - 24px)'), 'Must preserve spaces inside calc()');
  assert.ok(min.includes('"/* keep: a; b, c */"'), 'Must preserve punctuation and comments inside quoted strings');
  assert.ok(!min.includes(';}'), 'Must drop trailing semicolons before closing braces');

  const rawPlanner = readFileSync(new URL('../assets/css/planner.css', import.meta.url), 'utf8');
  const minPlanner = minifyCss(rawPlanner);
  assert.ok(minPlanner.length < rawPlanner.length * 0.86, 'Minified planner.css should shrink meaningfully');
});

test('v78: activeFieldOpsBanner activates strictly within +/-1 day of Lachma shoot or wedding ceremony', () => {
  const content = { invitation: { date: '2027-06-05', venue: '순천아모르웨딩컨벤션 1층' } };
  const studio = { name: '라크마', deepGuide: { schedule: { date: '2027-02-03' } } };

  // Normal day -> null (zero UI footprint)
  assert.equal(activeFieldOpsBanner({ content, studio, now: new Date('2026-12-02T03:00:00Z') }), null);
  assert.equal(activeFieldOpsBanner({ content, studio, now: new Date('2027-01-31T03:00:00Z') }), null);

  // Shoot D-1 and D-Day (KST)
  const shootD1 = activeFieldOpsBanner({ content, studio, now: new Date('2027-02-02T03:00:00Z') });
  assert.equal(shootD1?.kind, 'shoot');
  assert.match(shootD1.title, /D-1/);

  const shootDay = activeFieldOpsBanner({ content, studio, now: new Date('2027-02-03T03:00:00Z') });
  assert.equal(shootDay?.kind, 'shoot');
  assert.match(shootDay.title, /D-DAY/);

  // Wedding D-Day (KST)
  const wedDay = activeFieldOpsBanner({ content, studio, now: new Date('2027-06-05T03:00:00Z') });
  assert.equal(wedDay?.kind, 'wedding');
  assert.match(wedDay.title, /D-DAY/);
  assert.match(wedDay.detail, /순천아모르웨딩컨벤션/);
});

test('v78: savePreferenceRollback stores validated snapshot and bulk guest/gift imports invoke it', () => {
  const store = new Map();
  const mockStorage = { setItem: (k, v) => store.set(k, v), getItem: k => store.get(k) ?? null };
  const ok = savePreferenceRollback('하객 일괄 등록 직전', { favorites: ['studio-09'], notes: {} }, mockStorage);
  assert.equal(ok, true);
  const parsed = JSON.parse(store.get(PREF_ROLLBACK_KEY));
  assert.equal(parsed.reason, '하객 일괄 등록 직전');
  assert.deepEqual(parsed.preferences.favorites, ['studio-09']);

  const guestJs = readFileSync(new URL('../assets/js/guest-ledger-ui.js', import.meta.url), 'utf8');
  const giftJs = readFileSync(new URL('../assets/js/gift-ledger-ui.js', import.meta.url), 'utf8');
  assert.ok(guestJs.includes('savePreferenceRollback('));
  assert.ok(giftJs.includes('savePreferenceRollback('));
});

test('v78: evaluatePublishPreflight counts inline Base64 images and splits essential vs optional missing items', () => {
  const pf = evaluatePublishPreflight({
    invitation: {
      partner1: '김희엽',
      partner2: '유미혜',
      date: '2027-06-05',
      time: '15:00',
      venue: '순천아모르웨딩컨벤션',
      message: '초대합니다',
      venueMapImage: 'data:image/png;base64,AAA='
    },
    albums: [{ id: 'a1', title: '촬영본', images: ['data:image/jpeg;base64,BBB=', './assets/photos/p1.webp'] }],
    stories: [{ id: 's1', title: '첫 만남', image: 'data:image/webp;base64,CCC=' }]
  });
  assert.equal(pf.inlineBase64Count, 3);
  assert.deepEqual(pf.essentialMissing, ['양가 혼주 성함', '교통·주차·예식 안내']);
  assert.deepEqual(pf.optionalMissing, ['연락처·축의 계좌', 'RSVP 참석 설문']);
});

test('v78: app.js and invitation-ui.js defer bgm.js, story-album-ui.js, and photo-viewer.js out of static boot imports', () => {
  const appJs = readFileSync(new URL('../assets/js/app.js', import.meta.url), 'utf8');
  const invJs = readFileSync(new URL('../assets/js/invitation-ui.js', import.meta.url), 'utf8');
  assert.ok(!/from\s+['"]\.\/bgm\.js/.test(appJs), 'app.js must not statically import bgm.js');
  assert.ok(!/from\s+['"]\.\/story-album-ui\.js/.test(appJs), 'app.js must not statically import story-album-ui.js');
  assert.ok(!/from\s+['"]\.\/photo-viewer\.js/.test(appJs), 'app.js must not statically import photo-viewer.js');
  assert.ok(!/from\s+['"]\.\/bgm\.js/.test(invJs), 'invitation-ui.js must not statically import bgm.js');
});
