import { E, button } from './dom.js?v=wedding-features-107';
import { PACKING_CATEGORIES } from './preferences.js?v=wedding-features-107';
import { printPackingChecklistSheet } from './guide-print.js?v=wedding-features-107';
import {
  CORE_DESTINATION_GUIDES,
  REGION_DEFS,
  REGION_PACKING_SUGGESTIONS,
  BOHOL_DIRECT_PACKING_PRESET,
  HONEYMOON_AGENCY_QUESTIONS,
  CONFIRMED_HONEYMOON_REGION,
  isConfirmedHoneymoonTrip,
  tripRegionInfo,
  isBundledPackageTrip,
  recommendHoneymoonTrips,
  calculateLocalSpending,
  stayReview
} from './travel.js?v=wedding-features-107';
import {
  HANATOUR_OPTIONAL_SIM_ITEMS,
  calculateHanaOptionalTotal
} from './bohol-direct-data.js?v=wedding-features-107';
const won = value => (value === null || value === undefined ? '미확인' : `${value.toLocaleString('ko-KR')}원`);
const man = value => (value === null || value === undefined ? '미정' : `${Math.round(value / 10000).toLocaleString('ko-KR')}만`);

let packingRegionOverride = '';
let hanaOptSelected = new Set();
let hanaUsdRate = 1400;

const ALL_DEEP_GUIDE_KEYS = ['cebu', 'bali', 'hawaii', 'guam', 'nhatrang', 'danang'];
const deepOpenByRegion = { cebu: true, bali: false, hawaii: false, guam: false, nhatrang: false, danang: false };
const deepAutoOpenSeen = { cebu: true, bali: false, hawaii: false, guam: false, nhatrang: false, danang: false };
const deepGuideMods = {};
const deepGuidePromises = {};
const deepGuideErrors = {};
let boholDirectMod = null;
let boholDirectPromise = null;
let boholDirectError = '';

const DEEP_GUIDE_SUMMARIES = {
  cebu: '📖 보홀 단독 · 하나투어 4박 6일 완전정복 가이드 (하나팩 4등급 · 선택관광 USD · T라운지 · 리조트 10 · 24시 병원 · A4 인쇄)',
  bali: '📖 발리 참고 딥가이드',
  hawaii: '📖 하와이 참고 딥가이드',
  guam: '📖 괌 참고 딥가이드',
  nhatrang: '📖 나트랑 참고 딥가이드',
  danang: '📖 다낭 참고 딥가이드'
};

function loadBoholDirectModule() {
  if (boholDirectMod) return Promise.resolve(boholDirectMod);
  if (!boholDirectPromise) {
    boholDirectError = '';
    boholDirectPromise = import('./bohol-direct-ui.js?v=wedding-features-107')
      .then(mod => {
        boholDirectMod = mod;
        return mod;
      })
      .catch(error => {
        boholDirectPromise = null;
        boholDirectError = error?.message || '보홀 · 하나투어 가이드를 불러오지 못했습니다. 네트워크 연결을 확인해 주세요.';
        throw error;
      });
  }
  return boholDirectPromise;
}

function ensureBoholDirectLoaded(ctx) {
  if (boholDirectMod) return;
  loadBoholDirectModule()
    .then(() => { ctx?.render?.(); })
    .catch(() => { ctx?.render?.(); });
}

function loadDeepGuideModule(regionKey = 'cebu') {
  const key = ALL_DEEP_GUIDE_KEYS.includes(regionKey) ? regionKey : 'cebu';
  if (deepGuideMods[key]) return Promise.resolve(deepGuideMods[key]);
  if (!deepGuidePromises[key]) {
    deepGuideErrors[key] = '';
    deepGuidePromises[key] = (key === 'cebu'
      ? import('./cebu-guide.js?v=wedding-features-107').then(mod => ({ mod, guide: null }))
      : import('./dest-deep-guides.js?v=wedding-features-107').then(async mod => ({ mod, guide: await mod.loadDestDeepGuide(key) })))
      .then(entry => {
        deepGuideMods[key] = entry;
        return entry;
      })
      .catch(error => {
        deepGuidePromises[key] = null;
        deepGuideErrors[key] = error?.message || '상세 딥가이드를 불러오지 못했습니다. 네트워크 연결을 확인해 주세요.';
        throw error;
      });
  }
  return deepGuidePromises[key];
}

function ensureDeepGuideLoaded(regionKey, ctx) {
  if (deepGuideMods[regionKey]) return;
  loadDeepGuideModule(regionKey)
    .then(() => { ctx?.render?.(); })
    .catch(() => { ctx?.render?.(); });
}

function mapTabKeyToBoholSubTab(tabKey = '') {
  const raw = String(tabKey || '').trim();
  if (raw.startsWith('bohol-direct:')) {
    const parts = raw.split(':');
    return { subTab: parts[1] || 'courses', variant: parts[2] || '' };
  }
  if (raw === 'bohol-direct' || !raw) return { subTab: 'courses', variant: '' };
  if (['courses', 'flights', 'resorts', 'spots', 'transit', 'safety'].includes(raw)) return { subTab: raw, variant: '' };
  if (raw === 'transport') return { subTab: 'flights', variant: '' };
  if (raw === 'dining') return { subTab: 'transit', variant: '' };
  if (raw === 'tours') return { subTab: 'spots', variant: '' };
  return { subTab: 'courses', variant: '' };
}

export async function openCoreDestinationDeepGuide(ctx, regionKey = 'cebu', tabKey = '') {
  if (ctx?.isGuestMode?.()) return;
  const targetKey = regionKey === 'cebu' || !ALL_DEEP_GUIDE_KEYS.includes(regionKey) ? 'cebu' : regionKey;
  packingRegionOverride = '';
  deepOpenByRegion[targetKey] = true;
  deepAutoOpenSeen[targetKey] = true;
  if (targetKey === 'cebu') {
    let mod = null;
    try {
      mod = await loadBoholDirectModule();
      const mapped = mapTabKeyToBoholSubTab(tabKey);
      mod?.openBoholDirectGuideState?.(mapped.subTab, mapped.variant);
    } catch {}
    ctx.render();
    mod?.scrollToBoholDirectHub?.('smooth');
    return;
  }
  try {
    await loadDeepGuideModule(targetKey);
  } catch {
    // Error UI will render inside the disclosure
  }
  ctx.render();
  const el = document.querySelector(`.dest-deep-guide[data-deep-guide="${targetKey}"]`);
  if (el) {
    if (el.tagName === 'DETAILS') el.open = true;
    el.scrollIntoView({ behavior: 'smooth', block: 'start' });
  }
}

let recommenderExpanded = false;
let recMaxBudget = 4500000;
let recStyle = 'any';
let recPriority = 'balanced';

let localCalcExpanded = true;
const localSpendState = {
  nights: 4,
  dailyFood: 80000,
  activities: 250000,
  spa: 120000,
  transport: 50000,
  tips: 100000,
  shopping: 150000,
  regionKey: CONFIRMED_HONEYMOON_REGION,
  fxRate: ''
};
let lastSyncedTripId = '';

let packingExpanded = true;
let packingPendingOnly = false;

export function isPackingExpanded() { return packingExpanded; }
export function setPackingExpanded(val) { packingExpanded = Boolean(val); }
export function setLocalCalcExpanded(val) { localCalcExpanded = Boolean(val); }
export function setPackingRegionOverride(regionKey = '') {
  packingRegionOverride = REGION_PACKING_SUGGESTIONS[regionKey] ? regionKey : '';
}

export async function openCebuEmergencyQuickModal(ctx) {
  if (ctx?.isGuestMode?.()) return;
  try {
    const mod = await loadBoholDirectModule();
    mod?.openBoholEmergencyModal?.(ctx);
  } catch {
    ctx?.toast?.('보홀·하나투어 긴급 연락처 정보를 불러오지 못했습니다.', true);
  }
}

export async function openCebuCheatSheetQuickModal(ctx) {
  if (ctx?.isGuestMode?.()) return;
  try {
    const mod = await loadBoholDirectModule();
    mod?.openBoholCheatSheetModal?.(ctx);
  } catch {
    ctx?.toast?.('보홀·하나투어 치트시트 정보를 불러오지 못했습니다.', true);
  }
}

export async function printCebuQuickGuide(ctx) {
  if (ctx?.isGuestMode?.()) return;
  try {
    const mod = await loadBoholDirectModule();
    mod?.printBoholDirectGuide?.();
  } catch {
    ctx?.toast?.('인쇄용 가이드를 불러오지 못했습니다.', true);
  }
}

export function renderDestinationDeepGuideDisclosure(ctx, regKey, { activeRegion = 'all', onFocusTrip, onOpenPacking, onToggleCompareTrip, onOpenBohol } = {}) {
  if (ctx?.isGuestMode?.()) return null;
  const summaryText = DEEP_GUIDE_SUMMARIES[regKey];
  if (!summaryText) return null;
  const isFlatCebu = regKey === 'cebu';
  const autoOpen = isFlatCebu || activeRegion === regKey;
  if (autoOpen && !deepAutoOpenSeen[regKey]) deepOpenByRegion[regKey] = true;
  deepAutoOpenSeen[regKey] = Boolean(autoOpen);
  const isOpen = isFlatCebu ? true : Boolean(deepOpenByRegion[regKey]);
  const entry = deepGuideMods[regKey];
  const err = deepGuideErrors[regKey];
  if (isOpen && !entry && !err) ensureDeepGuideLoaded(regKey, ctx);
  const openPackingForGuide = onOpenPacking ? () => onOpenPacking(regKey) : null;

  let bodyNode = null;
  if (isOpen) {
    if (entry) {
      bodyNode = regKey === 'cebu'
        ? entry.mod.renderCebuDeepGuideBody(ctx, { onFocusTrip, onOpenPacking: openPackingForGuide, onToggleCompareTrip, onOpenBohol })
        : entry.mod.renderExtraDeepGuideBody(ctx, regKey, { onFocusTrip, onOpenPacking: openPackingForGuide, guide: entry.guide });
    } else if (err) {
      bodyNode = E('div', { class: 'cebu-deep-body' },
        E('p', { class: 'small muted' }, err),
        button('다시 불러오기', () => {
          deepGuideErrors[regKey] = '';
          ensureDeepGuideLoaded(regKey, ctx);
          ctx.render();
        }, 'button quiet small-copy-btn'));
    } else {
      bodyNode = E('div', { class: 'cebu-deep-body' },
        E('p', { class: 'small muted dest-guide-loading' }, '상세 참고 가이드를 불러오는 중입니다…'));
    }
  }

  if (isFlatCebu) {
    return E('section', {
      class: 'dest-deep-guide cebu-deep-guide is-flat',
      'data-deep-guide': 'cebu',
      'data-view-key': 'cebu-deep-guide',
      'aria-label': '보홀 · 하나투어 신혼여행 가이드'
    }, bodyNode);
  }

  return E('details', {
    class: 'disclosure dest-deep-guide',
    'data-deep-guide': regKey,
    'data-view-key': `${regKey}-deep-guide`,
    'data-managed-open': 'true',
    open: isOpen,
    ontoggle: ev => {
      if (!ev.currentTarget.isConnected) return;
      const nextOpen = ev.currentTarget.open;
      const prevOpen = Boolean(deepOpenByRegion[regKey]);
      if (nextOpen === prevOpen) return;
      deepOpenByRegion[regKey] = nextOpen;
      if (nextOpen) {
        ensureDeepGuideLoaded(regKey, ctx);
        ctx.render();
      }
    }
  },
    E('summary', {}, summaryText),
    bodyNode);
}

export function renderCebuGlanceBoard(ctx, { selectedTrip = null, activeMode = 'plans', onSwitchMode, onOpenQuestions, onCompareTrips } = {}) {
  if (ctx.isGuestMode()) return null;
  const prefs = ctx.getPrefs();
  const allTrips = ctx.getContent()?.honeymoon || [];
  const boholTrips = allTrips.filter(isConfirmedHoneymoonTrip);
  const budgets = boholTrips.map(t => t.budget).filter(b => typeof b === 'number' && Number.isFinite(b));
  const minBudget = budgets.length ? Math.min(...budgets) : null;
  const maxBudget = budgets.length ? Math.max(...budgets) : null;

  const picks = [];
  for (const p of boholTrips.filter(isBundledPackageTrip)) {
    if (picks.length >= 3) break;
    if (!picks.includes(p.id)) picks.push(p.id);
  }

  const checked = new Set(prefs.packingList || []);
  const allPackItems = allPackingCategories(prefs).flatMap(([, items]) => items);
  const packDone = allPackItems.filter(([id]) => checked.has(id)).length;
  const packTotal = allPackItems.length;
  const packPct = packTotal ? Math.round((packDone / packTotal) * 100) : 0;
  const customTitles = new Set((prefs.customPackingList || []).map(c => c.title.trim()));
  const missingBoholPack = (REGION_PACKING_SUGGESTIONS.cebu?.items || []).filter(it => !customTitles.has(it.title.trim())).length;

  const selQuote = selectedTrip ? prefs.tripQuotes?.[selectedTrip.id] : null;
  const selQuoteAmt = selQuote && (selQuote.total != null || selQuote.airfare != null || selQuote.lodging != null)
    ? (selQuote.total ?? ((selQuote.airfare || 0) + (selQuote.lodging || 0)))
    : null;

  const isBoholMode = activeMode === 'bohol';
  const quickBar = E('div', { class: 'cebu-quick-bar', role: 'toolbar', 'aria-label': '보홀 · 하나투어 핵심 퀵 도구' },
    !isBoholMode ? button('✈️ 보홀·하나투어 가이드', () => {
      onSwitchMode?.('bohol');
      openCoreDestinationDeepGuide(ctx, 'cebu', 'bohol-direct');
    }, 'button quiet small-copy-btn') : E('span', { class: 'spec-chip highlight' }, '📅 2027.06.06(일)~06.11(금) · 하나투어 보홀'),
    button('🚨 하나투어·병원 카드', () => openCebuEmergencyQuickModal(ctx), 'button quiet small-copy-btn'),
    button('🎟️ 선택관광 USD·T라운지', () => openCebuCheatSheetQuickModal(ctx), 'button quiet small-copy-btn'),
    onOpenQuestions ? button('💬 하나투어 질문 10', onOpenQuestions, 'button quiet small-copy-btn') : null,
    button('🖨️ 보홀 A4 인쇄', () => printCebuQuickGuide(ctx), 'button quiet small-copy-btn'),
    onCompareTrips && picks.length ? button(`⚖️ 대표 ${picks.length}패키지 비교`, () => {
      onSwitchMode?.('plans');
      onCompareTrips(picks, `하나투어 보홀 대표 ${picks.length}개 패키지를 비교함에 담았습니다.`);
    }, 'button quiet small-copy-btn') : null);

  if (isBoholMode) {
    return E('section', { class: 'cebu-glance-board confirmed-cebu-hero is-slim is-bohol-compact', 'data-guide-region': 'cebu', 'aria-label': '보홀 하나투어 퀵 도구 바' },
      quickBar);
  }

  return E('section', { class: 'cebu-glance-board confirmed-cebu-hero is-slim', 'data-guide-region': 'cebu', 'aria-label': '보홀 단독 하나투어 패키지 신혼여행 한눈에 요약 보드' },
    E('div', { class: 'cebu-kpi-grid' },
      E('article', { class: 'cebu-kpi-card' },
        E('span', { class: 'cebu-kpi-label' }, '📅 확정 일정 · 보홀 단독'),
        E('strong', { class: 'cebu-kpi-value is-date-value' },
          E('span', { class: 'cebu-kpi-date-main' }, '06.06(일)~06.11(금)'),
          E('span', { class: 'cebu-kpi-subtag' }, '4박 6일')),
        E('p', { class: 'small muted' }, '2027 · 제주항공 TAG 직항 · 페리 ZERO')),
      E('article', { class: 'cebu-kpi-card' },
        E('span', { class: 'cebu-kpi-label' }, '📦 하나투어 패키지 · 예산'),
        E('strong', { class: 'cebu-kpi-value' }, selectedTrip ? selectedTrip.title : `${boholTrips.length}종 (${man(minBudget)}~${man(maxBudget)}원)`),
        E('div', { class: 'cebu-kpi-foot' },
          E('span', { class: 'small muted' }, selectedTrip
            ? (selQuoteAmt != null ? `실견적 ${man(selQuoteAmt)}원` : `예산 ${man(selectedTrip.budget)}원`)
            : '하나팩 2.0 · 스마트초이스 · 에어텔+'),
          onSwitchMode ? button(selectedTrip ? '패키지 →' : `${boholTrips.length}개 비교 →`, () => onSwitchMode('plans'), 'text-button') : null)),
      E('article', { class: 'cebu-kpi-card' },
        E('span', { class: 'cebu-kpi-label' }, '🛋️ T라운지 · TAG 공항세'),
        E('strong', { class: 'cebu-kpi-value' }, '공항 1분 · 900 PHP 포함'),
        E('p', { class: 'small muted' }, '무비자·eTravel 72h · 출국 도장 필수')),
      E('article', { class: 'cebu-kpi-card' },
        E('span', { class: 'cebu-kpi-label' }, '🧳 보홀 준비 · 짐 싸기'),
        E('strong', { class: 'cebu-kpi-value' }, `${packDone}/${packTotal} (${packPct}%)`),
        E('div', { class: 'cebu-kpi-foot' },
          E('span', { class: 'small muted' }, missingBoholPack ? `맞춤 ${missingBoholPack}건 추천` : '맞춤 반영됨'),
          onSwitchMode ? button('경비·짐 →', () => onSwitchMode('tools'), 'text-button') : null))),
    quickBar);
}

export function renderBoholDirectPanel(ctx, { onFocusTrip } = {}) {
  if (ctx.isGuestMode()) return null;
  if (!boholDirectMod && !boholDirectError) ensureBoholDirectLoaded(ctx);
  if (boholDirectMod?.renderBoholDirectHub) {
    return E('section', { class: 'confirmed-cebu-hub bohol-direct-standalone', 'aria-label': '보홀 단독 하나투어 4박 6일 신혼여행 가이드' },
      boholDirectMod.renderBoholDirectHub(ctx, { onFocusTrip }));
  }
  if (boholDirectError) {
    return E('div', { class: 'cebu-deep-body' },
      E('p', { class: 'small muted' }, boholDirectError),
      button('다시 불러오기', () => {
        boholDirectError = '';
        ensureBoholDirectLoaded(ctx);
        ctx.render();
      }, 'button quiet small-copy-btn'));
  }
  return E('div', { class: 'cebu-deep-body' },
    E('p', { class: 'small muted dest-guide-loading' }, '보홀 · 하나투어 가이드를 불러오는 중입니다…'));
}

export function renderConfirmedCebuHub(ctx, opts = {}) {
  return renderBoholDirectPanel(ctx, opts);
}

export async function openAgencyQuestionsModal(ctx, item = null) {
  const titleLabel = item ? `${item.title}` : '하나투어 보홀 4박 6일 패키지';
  const regionInfo = item ? tripRegionInfo(item) : REGION_DEFS[0];
  const regionKey = regionInfo && ALL_DEEP_GUIDE_KEYS.includes(regionInfo.key) ? regionInfo.key : 'cebu';
  const regionLabel = regionKey === 'cebu' ? '하나투어 보홀 패키지' : (regionInfo?.label || '보홀');
  const flag = regionInfo?.flag || '🇵🇭';
  let extraQuestions = [];
  let extraCopyText = '';

  if (regionKey === 'cebu') {
    try {
      const mod = await loadBoholDirectModule();
      extraQuestions = mod?.HANATOUR_BOHOL_INFO?.questions || [];
      extraCopyText = mod?.buildHanaBoholQuestionsText?.() || '';
    } catch {
      extraQuestions = [];
    }
  } else if (regionKey) {
    try {
      const entry = await loadDeepGuideModule(regionKey);
      extraQuestions = entry.guide?.questions || [];
      extraCopyText = entry.mod.buildExtraGuideQuestionsText?.(entry.guide || regionKey) || '';
    } catch {
      extraQuestions = [];
    }
  }

  const copyPayload = [
    `[하나투어 보홀 4박 6일 상담 질문 체크리스트 · ${titleLabel}]`,
    item ? `• 일정: ${item.startDate || '미정'} ~ ${item.endDate || '미정'} · 목표 예산 ${won(item.budget)}` : '• 일정: 2027-06-06(일) ~ 2027-06-11(금) (4박 6일 · 성인 2명)',
    '• 고객센터: 1577-1233 (평일 09:00~18:00)',
    '',
    ...(extraQuestions.length
      ? extraQuestions.map((q, i) => `${i + 1}. ${q}`)
      : HONEYMOON_AGENCY_QUESTIONS.map((q, i) => `${i + 1}. ${q}`))
  ].filter(Boolean).join('\n');

  const displayQuestions = extraQuestions.length ? extraQuestions : HONEYMOON_AGENCY_QUESTIONS;

  const body = E('div', { class: 'editor-form' },
    E('p', { class: 'form-note' }, '하나투어 고객센터(1577-1233)·카톡·대리점 상담 시 빠뜨리기 쉬운 보홀 4박 6일 필수 확인 질문입니다. 복사해서 상담 채팅방에 바로 붙여넣어 질문해 보세요.'),
    E('ol', { class: 'agency-question-list' }, displayQuestions.map(q => E('li', {}, q))),
    E('div', { class: 'form-actions' },
      button('닫기', ctx.closeDialog, 'button quiet'),
      button(`📋 ${flag} ${regionLabel} 질문 ${displayQuestions.length}가지 복사`, () => ctx.copyTextToClipboard(
        extraCopyText || copyPayload,
        `${regionLabel} 상담 질문 ${displayQuestions.length}가지를 복사했습니다.`,
        `${regionLabel} 상담 질문 복사`
      ), 'button')));
  ctx.showDialog('💬 하나투어 보홀 4박 6일 상담 질문 체크리스트', body);
}

export function renderTripRecommenderSection(ctx, { onFocusTrip, onCompareTrips }) {
  if (ctx.isGuestMode()) return null;
  const boholTrips = (ctx.getContent()?.honeymoon || []).filter(isConfirmedHoneymoonTrip);
  if (boholTrips.length < 3) return null;

  const top3 = recommendHoneymoonTrips(boholTrips, {
    maxBudget: recMaxBudget,
    style: recStyle,
    priority: recPriority,
    region: CONFIRMED_HONEYMOON_REGION
  });

  const makeSelect = (id, label, options, current, onChange) => {
    const sel = E('select', { id, 'aria-label': label }, options.map(([v, txt]) => E('option', { value: String(v) }, txt)));
    sel.value = String(current);
    sel.addEventListener('change', () => { recommenderExpanded = true; onChange(sel.value); ctx.render(); });
    return E('label', { class: 'rec-field', for: id }, E('span', { class: 'small muted' }, label), sel);
  };

  return E('details', {
    class: 'disclosure honeymoon-recommender',
    open: recommenderExpanded,
    ontoggle: ev => { if (ev.currentTarget.isConnected) recommenderExpanded = ev.currentTarget.open; }
  },
    E('summary', {}, '🧭 30초 맞춤 하나투어 보홀 패키지 추천기 · 우리 조건 TOP 3 찾기'),
    E('div', { class: 'recommender-body' },
      E('div', { class: 'recommender-controls' },
        makeSelect('rec-budget', '2인 예산 상한', [[3800000, '380만 원 이하'], [4200000, '420만 원 이하'], [4600000, '460만 원 이하']], recMaxBudget, v => { recMaxBudget = Number(v); }),
        makeSelect('rec-style', '선호 하나투어 형태', [['any', '상관없음'], ['package', '📦 하나팩 2.0 풀패키지'], ['semi', '✨ 2일 자유 · 에어텔+']], recStyle, v => { recStyle = v; }),
        makeSelect('rec-priority', '가장 중요한 조건', [['balanced', '⚖️ 균형 추천'], ['tlounge', '🛋️ 보홀 T라운지 포함'], ['noshopping', '🚫 NO쇼핑·NO팁'], ['value', '💸 300만 원대 가성비']], recPriority, v => { recPriority = v; })),
      top3.length ? E('div', { class: 'recommender-results' },
        E('div', { class: 'recommender-results-head' },
          E('strong', { class: 'small' }, `✨ 조건에 가장 잘 맞는 하나투어 보홀 패키지 TOP ${top3.length}`),
          button(`TOP ${top3.length} 한 번에 비교함 담기`, () => {
            onCompareTrips(top3.map(r => r.trip.id), `하나투어 보홀 추천 TOP ${top3.length} 패키지를 비교함에 담았습니다.`);
          }, 'button small-copy-btn')),
        E('div', { class: 'recommender-grid' }, top3.map((entry, idx) => E('article', { class: 'recommender-card' },
          E('div', { class: 'recommender-card-head' },
            E('span', { class: 'badge' }, `추천 #${idx + 1}`),
            E('strong', { class: 'recommender-price' }, won(entry.trip.budget))),
          E('strong', { class: 'recommender-title' }, entry.trip.title),
          E('div', { class: 'region-matrix-tags' }, entry.reasons.map(r => E('span', { class: 'spec-chip direct' }, `✓ ${r}`))),
          E('div', { class: 'recommender-card-actions' },
            button('상세 카드 보기 →', () => onFocusTrip(entry.trip.id), 'button quiet small-copy-btn')))))) : null));
}

export function renderLocalSpendingSimulator(ctx, selectedTrip = null) {
  if (ctx.isGuestMode()) return null;
  if (selectedTrip && isConfirmedHoneymoonTrip(selectedTrip) && selectedTrip.id !== lastSyncedTripId) {
    lastSyncedTripId = selectedTrip.id;
    const nights = stayReview(selectedTrip).nights;
    if (nights >= 1 && nights <= 30) localSpendState.nights = nights;
  }
  const regionDef = REGION_DEFS.find(r => r.key === CONFIRMED_HONEYMOON_REGION) || REGION_DEFS[0];
  const calc = calculateLocalSpending({ ...localSpendState, currencyUnit: regionDef.currencyUnit });
  const optSim = calculateHanaOptionalTotal([...hanaOptSelected], hanaUsdRate);
  const activeTrip = selectedTrip && isConfirmedHoneymoonTrip(selectedTrip) ? selectedTrip : null;
  const poolBudget = activeTrip?.plan?.costs
    ? (activeTrip.plan.costs.other || 0) + (activeTrip.plan.costs.reserve || 0)
    : null;
  const poolDiff = poolBudget !== null ? poolBudget - calc.totalKrw : null;

  const numField = (id, label, key, step = 10000) => {
    const input = E('input', { type: 'number', id, min: '0', max: '50000000', step: String(step), value: String(localSpendState[key]) });
    input.addEventListener('change', () => {
      localSpendState[key] = Math.max(0, Math.round(Number(input.value) || 0));
      localCalcExpanded = true;
      ctx.render();
    });
    return E('label', { class: 'local-calc-field', for: id }, E('span', { class: 'small muted' }, label), input);
  };

  const fxInput = E('input', {
    type: 'number',
    id: 'local-calc-fx',
    min: '0',
    step: '0.1',
    placeholder: regionDef.rateHint,
    value: localSpendState.fxRate
  });
  fxInput.addEventListener('change', () => {
    localSpendState.fxRate = fxInput.value.trim();
    localCalcExpanded = true;
    ctx.render();
  });

  const usdRateInput = E('input', {
    type: 'number',
    id: 'hana-usd-rate',
    min: '500',
    max: '3000',
    step: '10',
    value: String(hanaUsdRate),
    'aria-label': '선택관광 USD 참고 환율 (1달러당 원)'
  });
  usdRateInput.addEventListener('change', () => {
    const n = Number(usdRateInput.value);
    if (Number.isFinite(n) && n >= 500) hanaUsdRate = Math.round(n);
    localCalcExpanded = true;
    ctx.render();
  });

  const applyHanaOptionals = () => {
    if (!optSim.count) {
      ctx?.toast?.('먼저 추가할 하나투어 선택관광 또는 가이드 경비를 선택해 주세요.', true);
      return;
    }
    if (optSim.activitiesKrw > 0) localSpendState.activities = optSim.activitiesKrw;
    if (optSim.spaKrw > 0) localSpendState.spa = optSim.spaKrw;
    if (optSim.tipsKrw > 0) localSpendState.tips = optSim.tipsKrw;
    localCalcExpanded = true;
    ctx.render();
    ctx?.toast?.(`💵 선택관광 ${optSim.count}종 (2인 USD ${optSim.coupleUsd} · 약 ${won(optSim.coupleKrw)})을 현지 경비에 반영했습니다.`);
  };

  const copyLocalPlan = () => {
    const lines = [
      `[🇵🇭 보홀 · 하나투어 2인 현지 경비 계획 · ${calc.stayNights}박]`,
      `• 식비·카페 (${calc.stayNights}박 × ${won(localSpendState.dailyFood)}): ${won(calc.foodTotal)}`,
      `• 선택관광·호핑·액티비티: ${won(localSpendState.activities)}`,
      `• 스파·마사지·T라운지 유료옵션: ${won(localSpendState.spa)}`,
      `• 자유시간 툭툭·Grab 교통: ${won(localSpendState.transport)}`,
      `• 매너팁·가이드경비(선택)·디포짓 예비: ${won(localSpendState.tips)}`,
      `• 로빈슨 마트·기념품 쇼핑: ${won(localSpendState.shopping)}`,
      `▶ 합계 (2인): ${won(calc.totalKrw)} (1일 평균 ${won(calc.perDayKrw)} · 1인당 ${won(calc.perPersonKrw)})`,
      optSim.count ? `▶ 선택관광 USD 시뮬레이션 (${optSim.picked.map(i => i.name).join(', ')}): 2인 USD ${optSim.coupleUsd} (참고 약 ${won(optSim.coupleKrw)})` : '',
      calc.foreignTotal !== null ? `▶ 입력 환율 기준 환산: 약 ${calc.foreignTotal.toLocaleString('ko-KR')} ${regionDef.currencyCode}` : ''
    ].filter(Boolean);
    ctx.copyTextToClipboard(lines.join('\n'), '보홀 2인 현지 경비 요약을 복사했습니다.', '보홀 현지 경비 요약 복사');
  };

  const spendParts = [
    { label: '식비·카페', val: calc.foodTotal, cls: 'is-food' },
    { label: '선택관광', val: Number(localSpendState.activities) || 0, cls: 'is-act' },
    { label: '스파·라운지', val: Number(localSpendState.spa) || 0, cls: 'is-spa' },
    { label: '툭툭·교통', val: Number(localSpendState.transport) || 0, cls: 'is-trans' },
    { label: '팁·예비', val: Number(localSpendState.tips) || 0, cls: 'is-tips' },
    { label: '마트·쇼핑', val: Number(localSpendState.shopping) || 0, cls: 'is-shop' }
  ];
  const parsedFx = Number(String(localSpendState.fxRate || '').replace(/,/g, ''));
  const hasCustomFx = Number.isFinite(parsedFx) && parsedFx > 0;
  const displayFx = hasCustomFx ? parsedFx : 25;
  const quickPhpAmounts = [100, 500, 1000, 2000, 5000];

  return E('details', {
    class: 'disclosure honeymoon-local-calc',
    open: localCalcExpanded,
    ontoggle: ev => { if (ev.currentTarget.isConnected) localCalcExpanded = ev.currentTarget.open; }
  },
    E('summary', {}, `💱 보홀 2인 현지 경비 쪼개기 · 선택관광 USD · PHP 계산기 (현재 합계 ${won(calc.totalKrw)})`),
    E('div', { class: 'local-calc-body' },
      E('p', { class: 'small muted' }, '하나투어 패키지 요금 외 보홀 현지 자유 식비·선택관광(호핑/데이투어/반딧불이)·스파·툭툭·매너팁·로빈슨 마트 쇼핑 경비를 시뮬레이션합니다. 1 PHP당 최신 원화 환율을 입력하면 페소 총액을 자동 환산합니다.'),
      E('div', { class: 'hana-opt-sim-box', 'data-hana-opt-sim': 'true', role: 'region', 'aria-label': '하나투어 선택관광 USD 및 가이드 경비 2인 자동 합산기' },
        E('div', { class: 'hana-opt-sim-head' },
          E('div', {},
            E('strong', {}, '💵 하나투어 공식 선택관광 USD · 가이드경비 2인 자동 합산기'),
            E('p', { class: 'small muted' }, '원하는 선택관광을 눌러 2인 총 USD와 원화(참고 환율)를 바로 합산하고, 아래 경비표에 한 번에 반영하세요.')),
          E('label', { class: 'hana-usd-rate-field', for: 'hana-usd-rate' },
            E('span', { class: 'small muted' }, '참고 1 USD ='),
            usdRateInput,
            E('span', { class: 'small muted' }, '원'))),
        E('div', { class: 'hana-opt-chip-grid', role: 'group', 'aria-label': '하나투어 보홀 선택관광 선택' },
          HANATOUR_OPTIONAL_SIM_ITEMS.map(item => {
            const active = hanaOptSelected.has(item.id);
            return E('button', {
              type: 'button',
              class: 'button quiet small-copy-btn hana-opt-chip' + (active ? ' is-active' : ''),
              'data-hana-opt': item.id,
              'aria-pressed': String(active),
              title: item.note,
              onclick: () => {
                if (hanaOptSelected.has(item.id)) hanaOptSelected.delete(item.id);
                else hanaOptSelected.add(item.id);
                localCalcExpanded = true;
                ctx.render();
              }
            },
              E('span', { class: 'hana-opt-chip-name' }, `${active ? '✓ ' : ''}${item.name}`),
              E('span', { class: 'hana-opt-chip-price' }, `USD ${item.usdPerPerson}/인`));
          })),
        E('div', { class: 'hana-opt-sim-foot' },
          E('div', { class: 'hana-opt-sim-total', 'aria-live': 'polite' },
            optSim.count
              ? E('span', {}, `선택 ${optSim.count}종 · 1인 USD ${optSim.perPersonUsd} → `, E('strong', {}, `2인 USD ${optSim.coupleUsd} (약 ${won(optSim.coupleKrw)})`))
              : E('span', { class: 'small muted' }, '선택한 항목 없음 (하나팩 2.0 프리미엄은 핵심 4종+가이드경비 이미 포함)')),
          E('div', { class: 'hana-opt-sim-actions' },
            E('button', {
              type: 'button',
              class: 'button small-copy-btn',
              'data-hana-opt-apply': 'true',
              disabled: !optSim.count,
              onclick: applyHanaOptionals
            }, '⚡ 아래 현지 경비에 반영'),
            optSim.count ? button('초기화', () => { hanaOptSelected.clear(); localCalcExpanded = true; ctx.render(); }, 'button quiet small-copy-btn') : null))),
      E('div', { class: 'cebu-php-quick-bar', role: 'region', 'aria-label': '자주 쓰는 필리핀 페소 퀵 환산' },
        E('div', { class: 'cebu-php-quick-head' },
          E('span', { class: 'small' }, hasCustomFx
            ? `⚡ 입력 환율 (1 PHP = ${displayFx}원) 빠른 감각표`
            : '⚡ 자주 쓰는 PHP 빠른 감각표 (참고 1 PHP ≈ 25원 · 헤난 디포짓 2,000 PHP/박 참고)'),
          !hasCustomFx ? button('25원 바로 적용', () => {
            localSpendState.fxRate = '25';
            localCalcExpanded = true;
            ctx.render();
          }, 'text-button small') : null),
        E('div', { class: 'cebu-php-quick-chips' }, quickPhpAmounts.map(php => E('span', { class: 'cebu-php-chip' },
          E('strong', {}, `${php.toLocaleString('ko-KR')} PHP`),
          E('span', { class: 'small muted' }, `≈ ${Math.round(php * displayFx).toLocaleString('ko-KR')}원`))))),
      E('div', { class: 'local-calc-grid' },
        numField('lc-nights', '보홀 체류 박 수', 'nights', 1),
        numField('lc-food', '1일 자유 식비 · 카페 (2인, 원)', 'dailyFood', 10000),
        numField('lc-act', '선택관광 · 호핑 · 투어 (원)', 'activities', 50000),
        numField('lc-spa', '스파 · 마사지 · 라운지 유료 (원)', 'spa', 50000),
        numField('lc-trans', '자유시간 툭툭 · Grab (원)', 'transport', 10000),
        numField('lc-tips', '매너팁 · 가이드경비(해당시) (원)', 'tips', 10000),
        numField('lc-shop', '로빈슨 마트 · 기념품 (원)', 'shopping', 50000),
        E('div', { class: 'local-calc-field local-calc-currency-badge' },
          E('span', { class: 'small muted' }, '확정 현지 통화'),
          E('strong', {}, `${regionDef.flag} 필리핀 보홀 (${regionDef.currencyCode})`)),
        E('label', { class: 'local-calc-field', for: 'local-calc-fx' }, E('span', { class: 'small muted' }, `직접 환율 (${regionDef.currencyUnit} ${regionDef.currencyCode}당 원)`), fxInput)),
      calc.totalKrw > 0 ? E('div', { class: 'cebu-spend-bar-wrap', 'aria-label': '현지 경비 항목별 비중 막대' },
        E('div', { class: 'cebu-spend-bar-track', 'aria-hidden': 'true' },
          spendParts.filter(p => p.val > 0).map(p => {
            const pct = Math.max(4, Math.round((p.val / calc.totalKrw) * 100));
            return E('span', { class: `cebu-spend-seg ${p.cls}`, style: `width:${pct}%`, title: `${p.label}: ${won(p.val)} (${Math.round((p.val / calc.totalKrw) * 100)}%)` });
          })),
        E('div', { class: 'cebu-spend-legend' }, spendParts.filter(p => p.val > 0).map(p => E('span', { class: 'cebu-spend-legend-item' },
          E('span', { class: `cebu-spend-dot ${p.cls}`, 'aria-hidden': 'true' }),
          E('span', { class: 'small muted' }, `${p.label} ${Math.round((p.val / calc.totalKrw) * 100)}%`))))) : null,
      E('div', { class: 'local-calc-summary' },
        E('div', { class: 'local-calc-stat' }, E('span', { class: 'small muted' }, `보홀 2인 현지 경비 (${calc.stayNights}박)`), E('strong', {}, won(calc.totalKrw))),
        E('div', { class: 'local-calc-stat' }, E('span', { class: 'small muted' }, '1일 평균 / 1인당'), E('strong', {}, `${man(calc.perDayKrw)}원 / ${man(calc.perPersonKrw)}원`)),
        calc.foreignTotal !== null
          ? E('div', { class: 'local-calc-stat' }, E('span', { class: 'small muted' }, `입력 환율 환산 (${regionDef.currencyCode})`), E('strong', {}, `${calc.foreignTotal.toLocaleString('ko-KR')} ${regionDef.currencyCode}`))
          : (poolDiff !== null
            ? E('div', { class: 'local-calc-stat' }, E('span', { class: 'small muted' }, '선택 하나투어 플랜 기타+예비비 대비'), E('strong', {}, poolDiff >= 0 ? `여유 ${won(poolDiff)}` : `초과 ${won(-poolDiff)}`))
            : E('div', { class: 'local-calc-stat' }, E('span', { class: 'small muted' }, '필리핀 페소(PHP) 환산'), E('strong', {}, '환율 입력 시 자동 계산')))),
      E('div', { class: 'page-actions' },
        button('📋 보홀 현지 경비 요약 복사', copyLocalPlan, 'button quiet small-copy-btn'))));
}

const HONEYMOON_PACKING_LIST = [
  ['📄 필수 서류·결제', [
    ['pack-passport', '여권 (유효기간 6개월 이상) · 필리핀 무료 공식 eTravel(etravel.gov.ph) 72h 전 QR 캡처'],
    ['pack-voucher', '하나투어 확정 일정표 · 제주항공 이티켓(TAG 900 PHP 포함 확인) · 리조트 바우처 · 청첩장 사본'],
    ['pack-cards', '해외결제 카드 (트래블월렛/트래블로그 등) · 헤난 현금 디포짓(2,000 PHP/박) · 소액 PHP·USD'],
    ['pack-insurance', '하나투어 여행자보험(3억/1억) 영문 가입 증서 · 하나투어 1577-1233 / H-care 오프라인 메모']
  ]],
  ['🔌 전자기기·통신', [
    ['pack-roaming', '필리핀 eSIM(Globe/Smart) · 통신사 로밍 및 Grab/Maxim 앱 사전 카드 등록'],
    ['pack-adapter', '해외용 멀티어댑터(220V A/C 겸용) · 멀티탭 · 보조배터리 (기내 반입)'],
    ['pack-camera', '카메라 · 방수팩 · 액션캠/부력봉 · 여분 충전 케이블 (나팔링 고프로 전달용 카톡 확인)'],
    ['pack-offline', '보홀 팡라오 오프라인 구글맵 · 번역 앱 다운로드']
  ]],
  ['🏖️ 의류·해변 용품', [
    ['pack-swim', '수영복 2벌+ · 래쉬가드 · 아쿠아슈즈 · 발리카삭/나팔링용 방수 드라이백'],
    ['pack-couple', '커플 스냅 촬영용 의상 · 리조트 디너 의상 · 편한 샌들/운동화'],
    ['pack-sun', '선글라스 · 챙 넓은 모자 · 접이식 우양산 · 얇은 긴팔 (반딧불이·공항·기내·T라운지 대비)'],
    ['pack-laundry', '6/10 보홀 T라운지 샤워용 여벌 옷·지퍼백 · 세탁망 · 접이식 보조가방(로빈슨 마트 기념품용)']
  ]],
  ['💊 상비약·세면·기타', [
    ['pack-meds', '상비약 (방카 호핑용 배멀미약·지사제·소화제·진통제·방수밴드·모기기피제)'],
    ['pack-sunblock', '산호친화(Reef-Safe) 선크림 (2026 버진아일랜드 필수 검사!) · 알로에 수딩젤 · 개인 기초화장품'],
    ['pack-shower', '여행용 샤워기 필터·리필 · 칫솔·치약 · T라운지용 미니 세면 파우치'],
    ['pack-snack', '버진아일랜드 모래톱용 식수·간식·텀블러 (모래톱 상점 금지 · 육가공품/생과일 세관 주의)']
  ]]
];

function allPackingCategories(prefs) {
  const custom = prefs.customPackingList || [];
  return HONEYMOON_PACKING_LIST.map(([cat, items]) => [cat, [
    ...items.map(([id, label]) => [id, label, false]),
    ...custom.filter(c => c.category === cat).map(c => [c.id, c.title, true])
  ]]);
}

function openCustomPackingEditor(ctx, existing = null) {
  if (ctx.isGuestMode()) return;
  const isEdit = Boolean(existing && existing.id);
  const form = E('form', { class: 'editor-form' });
  const catSelect = E('select', { id: 'custom-pack-cat' }, PACKING_CATEGORIES.map(c => E('option', { value: c }, c)));
  if (isEdit && PACKING_CATEGORIES.includes(existing.category)) catSelect.value = existing.category;
  const titleInput = E('input', { type: 'text', maxlength: '160', id: 'custom-pack-title', required: 'true', placeholder: '예: 다이슨 에어랩 (220V 확인) / 커플 필름카메라' });
  if (isEdit) titleInput.value = existing.title || '';
  form.append(
    E('p', { class: 'form-note' }, '추가·수정한 준비물은 이 기기의 개인 설정에만 저장됩니다.'),
    E('label', { class: 'field', for: catSelect.id }, '준비물 분류', catSelect),
    E('label', { class: 'field', for: titleInput.id }, '준비물 이름', titleInput),
    E('div', { class: 'form-actions' }, button('취소', ctx.requestClose, 'button quiet'), E('button', { class: 'button', type: 'submit' }, isEdit ? '준비물 저장' : '준비물 추가'))
  );
  const submit = form.querySelector('[type="submit"]');
  let saving = false;
  form.addEventListener('submit', async event => {
    event.preventDefault();
    if (saving) return;
    const title = titleInput.value.trim();
    if (!title) return;
    const curList = [...(ctx.getPrefs().customPackingList || [])];
    if (!isEdit && curList.length >= 80) { ctx.toast('사용자 정의 준비물은 80개까지 추가할 수 있습니다.', true); return; }
    const id = isEdit ? existing.id : 'cpack-' + crypto.randomUUID().slice(0, 8);
    const list = isEdit ? curList.map(c => (c.id === id ? { id, category: catSelect.value, title } : c)) : [...curList, { id, category: catSelect.value, title }];
    saving = true;
    submit.disabled = true;
    try {
      const saved = await ctx.queuePreference(() => ctx.savePrefs({ ...ctx.getPrefs(), customPackingList: list }));
      if (saved) {
        packingExpanded = true;
        ctx.closeDialog();
        ctx.render();
        ctx.toast(isEdit ? '보홀 준비물 항목을 수정했습니다.' : '보홀 준비물 항목을 추가했습니다.');
      }
    } catch (error) {
      ctx.toast(ctx.storageMessage(error), true);
    } finally {
      saving = false;
      submit.disabled = false;
    }
  });
  const snapshot = () => JSON.stringify([catSelect.value, titleInput.value]), initial = snapshot();
  if (ctx.showDialog(isEdit ? '보홀 신혼여행 우리만의 준비물 수정' : '보홀 신혼여행 우리만의 준비물 추가', form)) {
    ctx.setEditorState({ isDirty: () => saving || snapshot() !== initial, isSaving: () => saving });
  }
}

export function renderHoneymoonPackingList(ctx, { selectedTrip = null } = {}) {
  if (ctx.isGuestMode()) return null;
  const prefs = ctx.getPrefs();
  const checked = new Set(prefs.packingList || []);
  const cats = allPackingCategories(prefs);
  const allItems = cats.flatMap(([, items]) => items);
  const doneCount = allItems.filter(([id]) => checked.has(id)).length;
  const totalCount = allItems.length;
  const remainingCount = totalCount - doneCount;
  const pct = Math.round((doneCount / totalCount) * 100);
  const uncheckedGroups = cats
    .map(([cat, items]) => [cat, items.filter(([id]) => !checked.has(id))])
    .filter(([, items]) => items.length > 0);
  const displayCats = packingPendingOnly ? uncheckedGroups : cats;

  const targetRegionKey = packingRegionOverride && REGION_PACKING_SUGGESTIONS[packingRegionOverride]
    ? packingRegionOverride
    : CONFIRMED_HONEYMOON_REGION;
  const regionSourceNote = ' (확정 여행지 보홀·하나투어 기준)';
  const regionPack = REGION_PACKING_SUGGESTIONS[targetRegionKey] || null;
  const existingTitles = new Set((prefs.customPackingList || []).map(c => c.title.trim()));
  const missingRegionItems = regionPack ? regionPack.items.filter(it => !existingTitles.has(it.title.trim())) : [];
  const missingBoholItems = BOHOL_DIRECT_PACKING_PRESET.items.filter(it => !existingTitles.has(it.title.trim()));

  const addPackingPresetList = (presetLabel, items) => {
    if (!items.length) return;
    ctx.queuePreference(async () => {
      const curList = [...(ctx.getPrefs().customPackingList || [])];
      const existing = new Set(curList.map(c => c.title.trim()));
      const additions = [];
      for (const item of items) {
        if (existing.has(item.title.trim())) continue;
        if (curList.length + additions.length >= 80) break;
        additions.push({ id: 'cpack-' + crypto.randomUUID().slice(0, 8), category: item.category, title: item.title });
      }
      if (!additions.length) { ctx.toast('이미 모든 맞춤 준비물이 추가되어 있습니다.'); return true; }
      const saved = await ctx.savePrefs({ ...ctx.getPrefs(), customPackingList: [...curList, ...additions] });
      if (saved) {
        packingExpanded = true;
        ctx.render();
        ctx.toast(`${presetLabel} ${additions.length}개를 체크리스트에 추가했습니다.`);
      }
      return saved;
    });
  };
  const addRegionPackingPreset = () => addPackingPresetList(regionPack?.label || '보홀 맞춤 준비물', missingRegionItems);
  const addBoholPackingPreset = () => addPackingPresetList(BOHOL_DIRECT_PACKING_PRESET.label, missingBoholItems);

  const copyRemainingPacking = () => {
    const lines = [`[보홀 · 하나투어 남은 준비물 · ${remainingCount}개 미챙김]`, ''];
    for (const [cat, items] of uncheckedGroups) {
      lines.push(`■ ${cat} (${items.length})`);
      for (const [, label] of items) lines.push(`- ${label}`);
      lines.push('');
    }
    ctx.copyTextToClipboard(lines.join('\n').trim(), `남은 보홀 신혼여행 준비물 ${remainingCount}개를 복사했습니다.`, '보홀 남은 준비물 복사');
  };

  const pendingBox = E('input', { type: 'checkbox', id: 'packing-pending-only' });
  pendingBox.checked = packingPendingOnly;
  pendingBox.addEventListener('change', () => {
    packingPendingOnly = pendingBox.checked;
    packingExpanded = true;
    ctx.render();
  });

  const toggleItem = (id, inputNode) => {
    const next = new Set(ctx.getPrefs().packingList || []);
    if (inputNode.checked) next.add(id);
    else next.delete(id);
    ctx.queuePreference(async () => {
      const saved = await ctx.savePrefs({ ...ctx.getPrefs(), packingList: [...next] });
      if (saved) ctx.render();
      else inputNode.checked = checked.has(id);
      return saved;
    });
  };

  const isDesktopPacking = typeof window === 'undefined' || window.innerWidth > 680;
  const details = E('details', { class: 'disclosure honeymoon-packing', 'data-view-key': 'honeymoon-packing', 'data-managed-open': 'true' },
    E('summary', {}, `🧳 보홀 · 하나투어 출국·짐 싸기 체크리스트 (${doneCount}/${totalCount} 완료 · ${pct}%)`),
    E('div', { class: 'packing-body' },
      E('div', { class: 'packing-toolbar' },
        E('p', { class: 'small muted' }, '출국 전 꼭 챙겨야 할 필수 서류·하나투어 바우처·디포짓·T라운지 여벌옷·상비약 체크리스트입니다. 체크 상태와 직접 추가한 준비물은 이 기기에 자동 저장됩니다.'),
        E('div', { class: 'page-actions' },
          button('+ 우리만의 준비물 추가', () => openCustomPackingEditor(ctx), 'button quiet'),
          button('🖨️ 체크리스트 A4 인쇄 / PDF', () => printPackingChecklistSheet({
            cats,
            checkedSet: checked,
            regionLabel: regionPack?.label || '',
            selectedTripTitle: selectedTrip?.title || ''
          }), 'button quiet'),
          doneCount > 0 ? button('짐 체크 초기화', async () => {
            if (!await ctx.confirmAction({ title: '짐 체크 초기화', message: '보홀 신혼여행 짐 싸기 체크 기록을 모두 초기화할까요?', confirmLabel: '초기화', danger: true })) return;
            ctx.queuePreference(async () => { const saved = await ctx.savePrefs({ ...ctx.getPrefs(), packingList: [] }); if (saved) { ctx.render(); ctx.toast('보홀 신혼여행 짐 체크를 초기화했습니다.'); } return saved; });
          }, 'button quiet') : null)),
      regionPack && missingRegionItems.length > 0 ? E('div', { class: 'region-packing-banner', 'data-packing-region': targetRegionKey },
        E('span', { class: 'small' }, `${regionPack.label} ${missingRegionItems.length}건이 준비되어 있어요.${regionSourceNote}`),
        button(`+ ${regionPack.label.replace(/^\S+\s*/, '')} ${missingRegionItems.length}건 한 번에 추가`, addRegionPackingPreset, 'button quiet small-copy-btn')) : null,
      missingBoholItems.length > 0 ? E('div', { class: 'region-packing-banner bohol-packing-banner', 'data-bohol-packing-banner': 'true' },
        E('span', { class: 'small' }, `${BOHOL_DIRECT_PACKING_PRESET.label} ${missingBoholItems.length}건 (TAG 900 PHP · 헤난 디포짓 · T라운지 · 산호친화 선크림)`),
        E('button', {
          type: 'button',
          class: 'button quiet small-copy-btn',
          'data-bohol-packing-preset': 'true',
          onclick: addBoholPackingPreset
        }, `+ 보홀·T라운지 핵심 ${missingBoholItems.length}건 추가`)) : null,
      E('div', { class: 'packing-filter-row' },
        E('label', { class: 'check-label', for: 'packing-pending-only' }, pendingBox, `미챙긴 항목만 보기 (${remainingCount}개 남음)`),
        remainingCount > 0
          ? button('📋 남은 짐 카톡 복사', copyRemainingPacking, 'button quiet small-copy-btn')
          : E('span', { class: 'badge' }, '🎉 모든 준비물 완료!')),
      displayCats.length
        ? E('div', { class: 'checklist-grid' }, displayCats.map(([cat, items], idx) => E('details', {
          class: 'checklist-stage-card packing-stage-card',
          open: isDesktopPacking || idx === 0 || packingPendingOnly
        },
          E('summary', { class: 'checklist-stage-head packing-stage-summary' },
            E('h3', {}, cat),
            E('span', { class: 'badge' }, packingPendingOnly ? `${items.length}개 남음` : `${items.filter(([id]) => checked.has(id)).length}/${items.length}`)),
          E('ul', { class: 'checklist-items' }, items.map(([id, label, isCustom]) => {
            const box = E('input', { type: 'checkbox', id: `pack-${id}` });
            box.checked = checked.has(id);
            box.addEventListener('change', () => toggleItem(id, box));
            return E('li', { class: 'checklist-item' + (box.checked ? ' done' : '') },
              E('div', { class: 'checklist-item-top' },
                E('label', { for: box.id }, box, E('span', {}, label)),
                isCustom ? E('div', { class: 'checklist-item-actions' },
                  button('수정', () => openCustomPackingEditor(ctx, { id, category: cat, title: label }), 'checklist-note-btn'),
                  button('삭제', () => {
                    ctx.queuePreference(async () => {
                      const latest = ctx.getPrefs();
                      const curList = latest.customPackingList || [];
                      const removedIndex = curList.findIndex(c => c.id === id);
                      if (removedIndex < 0) return true;
                      const snapshot = structuredClone(curList[removedIndex]);
                      const wasChecked = (latest.packingList || []).includes(id);
                      const nextList = curList.filter(c => c.id !== id);
                      const nextChecked = (latest.packingList || []).filter(k => k !== id);
                      const saved = await ctx.savePrefs({ ...latest, customPackingList: nextList, packingList: nextChecked });
                      if (saved) {
                        ctx.render();
                        ctx.toast(`‘${label}’ 준비물을 삭제했습니다.`, {
                          undoLabel: '되돌리기',
                          onUndo: () => ctx.queuePreference(async () => {
                            const cur = ctx.getPrefs();
                            const restoredList = [...(cur.customPackingList || [])];
                            if (restoredList.some(c => c.id === snapshot.id)) return true;
                            restoredList.splice(Math.min(removedIndex, restoredList.length), 0, snapshot);
                            const restoredChecked = wasChecked ? [...new Set([...(cur.packingList || []), snapshot.id])] : (cur.packingList || []);
                            const restored = await ctx.savePrefs({ ...cur, customPackingList: restoredList, packingList: restoredChecked });
                            if (restored) { ctx.render(); ctx.toast(`‘${snapshot.title}’ 준비물을 복구했습니다.`); }
                            return restored;
                          })
                        });
                      }
                      return saved;
                    });
                  }, 'checklist-note-btn danger-text')) : null));
          })))))
        : E('p', { class: 'small muted' }, '🎉 모든 신혼여행 출국·짐 싸기 준비물을 챙겼습니다! ‘미챙긴 항목만 보기’를 해제하면 전체 목록을 확인할 수 있어요.')));
  if (packingExpanded) details.open = true;
  details.addEventListener('toggle', () => { packingExpanded = details.open; });
  return details;
}
