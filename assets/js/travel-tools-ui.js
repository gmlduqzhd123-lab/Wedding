import { E, button, enhanceTablistKeyboard } from './dom.js?v=wedding-features-83';
import { PACKING_CATEGORIES } from './preferences.js?v=wedding-features-83';
import { printPackingChecklistSheet } from './guide-print.js?v=wedding-features-83';
import {
  CORE_REGION_KEYS,
  CORE_DESTINATION_GUIDES,
  REGION_DEFS,
  REGION_PACKING_SUGGESTIONS,
  HONEYMOON_AGENCY_QUESTIONS,
  tripRegionInfo,
  isBundledPackageTrip,
  isPoolvillaTrip,
  isNoShoppingTrip,
  isSemiPackageTrip,
  buildRegionMatrix,
  recommendHoneymoonTrips,
  calculateLocalSpending,
  stayReview
} from './travel.js?v=wedding-features-83';
const won = value => (value === null || value === undefined ? '미확인' : `${value.toLocaleString('ko-KR')}원`);
const man = value => (value === null || value === undefined ? '미정' : `${Math.round(value / 10000).toLocaleString('ko-KR')}만`);

let selectedGuideRegion = 'cebu';
let guideViewMode = 'single';
let lastSyncedFilterRegion = 'all';
let packingRegionOverride = '';

const ALL_DEEP_GUIDE_KEYS = ['cebu', 'bali', 'hawaii', 'guam', 'nhatrang', 'danang'];
const deepOpenByRegion = { cebu: false, bali: false, hawaii: false, guam: false, nhatrang: false, danang: false };
const deepAutoOpenSeen = { cebu: false, bali: false, hawaii: false, guam: false, nhatrang: false, danang: false };
const deepGuideMods = {};
const deepGuidePromises = {};
const deepGuideErrors = {};

const DEEP_GUIDE_SUMMARIES = {
  cebu: '📖 세부 허니문 완전정복 딥가이드 (리조트 8선 · 6박7일 일정 3종 · 투어·맛집 · 입국·심야귀국 · A4 인쇄)',
  bali: '📖 발리 허니문 완전정복 딥가이드 (리조트 6선 · 6박7일 일정 3종 · 투어·맛집 · e-VOA·관광세 · A4 인쇄)',
  hawaii: '📖 하와이 허니문 완전정복 딥가이드 (리조트 6선 · 6박7일 일정 3종 · 투어·맛집 · ESTA·리조트피 · A4 인쇄)',
  guam: '📖 괌 허니문 완전정복 딥가이드 (리조트 6선 · 7박 일정 3종 · 투어·맛집 · ETA·EDF·렌터카 · A4 인쇄)',
  nhatrang: '📖 나트랑 · 깜라인 허니문 완전정복 딥가이드 (리조트 6선 · 6박7일 일정 3종 · 호핑·머드 · 45일 무비자 · A4 인쇄)',
  danang: '📖 다낭 · 호이안 허니문 완전정복 딥가이드 (리조트 6선 · 7박 일정 3종 · 호이안·바나힐 · 45일 무비자 · A4 인쇄)'
};

function loadDeepGuideModule(regionKey = 'cebu') {
  const key = ALL_DEEP_GUIDE_KEYS.includes(regionKey) ? regionKey : 'cebu';
  if (deepGuideMods[key]) return Promise.resolve(deepGuideMods[key]);
  if (!deepGuidePromises[key]) {
    deepGuideErrors[key] = '';
    deepGuidePromises[key] = (key === 'cebu'
      ? import('./cebu-guide.js?v=wedding-features-83').then(mod => ({ mod, guide: null }))
      : import('./dest-deep-guides.js?v=wedding-features-83').then(async mod => ({ mod, guide: await mod.loadDestDeepGuide(key) })))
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

export async function openCoreDestinationDeepGuide(ctx, regionKey = 'cebu') {
  if (ctx?.isGuestMode?.()) return;
  const targetKey = ALL_DEEP_GUIDE_KEYS.includes(regionKey) ? regionKey : 'cebu';
  if (CORE_REGION_KEYS.includes(targetKey)) {
    guideViewMode = 'single';
    selectedGuideRegion = targetKey;
  }
  packingRegionOverride = '';
  deepOpenByRegion[targetKey] = true;
  deepAutoOpenSeen[targetKey] = true;
  try {
    await loadDeepGuideModule(targetKey);
  } catch {
    // Error UI will render inside the disclosure
  }
  ctx.render();
  const el = document.querySelector(`.dest-deep-guide[data-deep-guide="${targetKey}"]`);
  if (el) {
    el.open = true;
    el.scrollIntoView({ behavior: 'smooth', block: 'start' });
  }
}

let matrixExpanded = false;
let matrixIncludeMore = false;
let selectedMatrixRegion = 'cebu';
let recommenderExpanded = false;
let recMaxBudget = 8000000;
let recStyle = 'any';
let recPriority = 'balanced';
let recRegion = 'core';

let localCalcExpanded = false;
const localSpendState = {
  nights: 6,
  dailyFood: 150000,
  activities: 400000,
  spa: 250000,
  transport: 180000,
  tips: 150000,
  shopping: 300000,
  regionKey: 'cebu',
  fxRate: ''
};
let lastSyncedTripId = '';

let packingExpanded = false;
let packingPendingOnly = false;

export function isPackingExpanded() { return packingExpanded; }
export function setPackingExpanded(val) { packingExpanded = Boolean(val); }
export function setPackingRegionOverride(regionKey = '') {
  packingRegionOverride = REGION_PACKING_SUGGESTIONS[regionKey] ? regionKey : '';
}

export function renderDestinationDeepGuideDisclosure(ctx, regKey, { activeRegion = 'all', onFocusTrip, onOpenPacking } = {}) {
  if (ctx?.isGuestMode?.()) return null;
  const summaryText = DEEP_GUIDE_SUMMARIES[regKey];
  if (!summaryText) return null;
  const autoOpen = activeRegion === regKey;
  if (autoOpen && !deepAutoOpenSeen[regKey]) deepOpenByRegion[regKey] = true;
  deepAutoOpenSeen[regKey] = Boolean(autoOpen);
  const isOpen = Boolean(deepOpenByRegion[regKey]);
  const entry = deepGuideMods[regKey];
  const err = deepGuideErrors[regKey];
  if (isOpen && !entry && !err) ensureDeepGuideLoaded(regKey, ctx);
  const openPackingForGuide = onOpenPacking ? () => onOpenPacking(regKey) : null;

  let bodyNode = null;
  if (isOpen) {
    if (entry) {
      bodyNode = regKey === 'cebu'
        ? entry.mod.renderCebuDeepGuideBody(ctx, { onFocusTrip, onOpenPacking: openPackingForGuide })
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
        E('p', { class: 'small muted dest-guide-loading' }, '딥가이드를 불러오는 중입니다…'));
    }
  }

  return E('details', {
    class: 'disclosure dest-deep-guide' + (regKey === 'cebu' ? ' cebu-deep-guide' : ''),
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

export function renderCoreDestinationGuide(ctx, { activeRegion = 'all', onSelectRegion, onCompareTrips, onFocusTrip, onOpenPacking } = {}) {
  if (ctx.isGuestMode()) return null;
  const trips = ctx.getContent()?.honeymoon || [];
  const coreMatrix = buildRegionMatrix(trips, { coreOnly: true });
  if (!coreMatrix.length) return null;

  if (activeRegion !== lastSyncedFilterRegion) {
    lastSyncedFilterRegion = activeRegion;
    packingRegionOverride = '';
    if (CORE_REGION_KEYS.includes(activeRegion)) selectedGuideRegion = activeRegion;
  }
  if (!coreMatrix.some(r => r.key === selectedGuideRegion)) selectedGuideRegion = coreMatrix[0].key;

  const renderDeepGuideDisclosure = regKey => renderDestinationDeepGuideDisclosure(ctx, regKey, {
    activeRegion,
    onFocusTrip,
    onOpenPacking
  });

  const renderGuideCard = (reg, compact = false) => {
    const g = CORE_DESTINATION_GUIDES[reg.key];
    if (!g) return null;
    const isFiltered = activeRegion === reg.key;
    const picks = [];
    if (reg.fitTrip) picks.push(reg.fitTrip.id);
    for (const p of reg.pkgTrips) {
      if (picks.length >= 3) break;
      if (!picks.includes(p.id)) picks.push(p.id);
    }
    return E('article', { class: 'core-guide-panel' + (compact ? ' is-all-card' : ''), 'data-guide-region': reg.key },
      E('div', { class: 'core-guide-panel-head' },
        E('div', { class: 'core-guide-panel-title' },
          E('h3', {}, `${g.flag} ${g.name}`),
          E('p', { class: 'core-guide-tagline' }, g.tagline)),
        E('div', { class: 'core-guide-panel-actions' },
          E('span', { class: 'spec-chip highlight' }, `💰 ${man(reg.minBudget)}~${man(reg.maxBudget)}원 · ${reg.count}곳`),
          onSelectRegion ? button(
            isFiltered ? `${reg.label} 필터 적용 중 (전체 보기)` : `${reg.label} 후보 ${reg.count}곳 보기 ↓`,
            () => onSelectRegion(isFiltered ? 'all' : reg.key),
            isFiltered ? 'button small-copy-btn' : 'button quiet small-copy-btn'
          ) : null,
          !compact && onCompareTrips && picks.length ? button(`대표 ${picks.length}곳 비교함 담기`, () => {
            onCompareTrips(picks, `${reg.label} 대표 ${picks.length}곳을 비교함에 담았습니다.`);
          }, 'button quiet small-copy-btn') : null)),
      E('p', { class: 'core-guide-vibe' }, g.vibe),
      E('div', { class: 'core-guide-grid' },
        E('div', { class: 'core-guide-cell' },
          E('h4', {}, '🏖️ 주요 숙소 권역 · 동선'),
          E('p', {}, g.areas)),
        E('div', { class: 'core-guide-cell' },
          E('h4', {}, '✨ 추천 핵심 경험 · 미식'),
          E('ul', { class: 'core-guide-list' }, g.highlights.map(item => E('li', {}, item)))),
        E('div', { class: 'core-guide-cell' },
          E('h4', {}, '✈️ 비행 · 6월 날씨 · 입국'),
          E('ul', { class: 'core-guide-meta-list' },
            E('li', {}, g.flightTime),
            E('li', {}, g.stayPattern),
            E('li', {}, g.juneWeather),
            E('li', {}, g.entryRule))),
        E('div', { class: 'core-guide-cell' },
          E('h4', {}, '💡 추천 커플 · 출발 전 체크'),
          E('p', {}, E('strong', {}, '추천: '), g.bestFor),
          E('p', { class: 'core-guide-caution' }, E('strong', {}, '유의: '), g.caution))),
      !compact ? renderDeepGuideDisclosure(reg.key) : null);
  };

  const renderGuideComparisonTable = () => {
    const rows = [
      ['✈️ 비행 · 시차', reg => CORE_DESTINATION_GUIDES[reg.key]?.flightTime || '—'],
      ['🛏️ 현지 숙박', reg => CORE_DESTINATION_GUIDES[reg.key]?.stayPattern || '—'],
      ['🌤️ 6월 공식 날씨', reg => CORE_DESTINATION_GUIDES[reg.key]?.juneWeather || '—'],
      ['🛂 입국 · 통화', reg => CORE_DESTINATION_GUIDES[reg.key]?.entryRule || '—'],
      ['💰 2인 계획예산', reg => `${man(reg.minBudget)}~${man(reg.maxBudget)}원 (후보 ${reg.count}곳)`],
      ['💑 추천 커플', reg => CORE_DESTINATION_GUIDES[reg.key]?.bestFor || '—']
    ];
    return E('div', { class: 'core-guide-table-wrap', role: 'region', 'aria-label': '4대 핵심 신혼여행지 1장 비교표' },
      E('table', { class: 'core-guide-table' },
        E('thead', {},
          E('tr', {},
            E('th', { scope: 'col' }, '비교 항목'),
            ...coreMatrix.map(reg => E('th', { scope: 'col' },
              E('div', { class: 'core-table-col-head' },
                E('strong', {}, `${reg.flag} ${reg.label}`),
                onSelectRegion ? button(
                  activeRegion === reg.key ? '필터 해제' : `${reg.count}곳 보기 ↓`,
                  () => onSelectRegion(activeRegion === reg.key ? 'all' : reg.key),
                  activeRegion === reg.key ? 'button small-copy-btn' : 'button quiet small-copy-btn'
                ) : null))))),
        E('tbody', {}, rows.map(([label, getter]) =>
          E('tr', {},
            E('th', { scope: 'row' }, label),
            ...coreMatrix.map(reg => E('td', {}, getter(reg))))))));
  };

  const activeReg = coreMatrix.find(r => r.key === selectedGuideRegion) || coreMatrix[0];

  return E('section', { class: 'core-dest-guide', 'aria-label': '4대 핵심 신혼여행지 가이드' },
    E('div', { class: 'core-guide-header' },
      E('div', {},
        E('h2', { class: 'core-guide-title' }, '✨ 세부 · 발리 · 하와이 · 괌 핵심 가이드'),
        E('p', { class: 'small muted' }, '4대 주력 여행지의 분위기·숙소 권역·6월 날씨·추천 포인트를 먼저 비교해 보세요. 나머지 여행지는 아래 더보기란에 정리해 두었어요.')),
      E('div', { class: 'core-guide-header-actions' },
        E('button', {
          type: 'button',
          class: guideViewMode === 'table' ? 'button small-copy-btn' : 'button quiet small-copy-btn',
          'data-guide-view': 'table',
          'aria-pressed': String(guideViewMode === 'table'),
          onclick: () => {
            guideViewMode = guideViewMode === 'table' ? 'single' : 'table';
            ctx.render();
          }
        }, '📊 4곳 1장 비교표'),
        button(guideViewMode === 'all' ? '선택 지역만 간결히 보기' : '4곳 설명 한 번에 펼치기', () => {
          guideViewMode = guideViewMode === 'all' ? 'single' : 'all';
          ctx.render();
        }, guideViewMode === 'all' ? 'button small-copy-btn' : 'button quiet small-copy-btn'))),
    guideViewMode === 'table'
      ? renderGuideComparisonTable()
      : guideViewMode === 'all'
        ? E('div', { class: 'core-guide-all-grid' }, coreMatrix.map(reg => renderGuideCard(reg, true)))
        : [
          enhanceTablistKeyboard(E('div', { class: 'core-guide-tabs', role: 'tablist', 'aria-label': '핵심 여행지 4곳 선택' },
            coreMatrix.map(reg => {
              const g = CORE_DESTINATION_GUIDES[reg.key];
              const isSelected = reg.key === activeReg.key;
              const weatherShort = reg.key === 'bali' ? '☀️ 6월 건기' : reg.key === 'hawaii' ? '🌴 6월 여름' : '🌦️ 6월 전환기';
              const flightShort = reg.key === 'hawaii' ? '✈️ 8~9시간' : reg.key === 'bali' ? '✈️ 7시간' : '✈️ 4.5시간';
              return E('button', {
                type: 'button',
                role: 'tab',
                class: 'core-guide-tab' + (isSelected ? ' is-active' : ''),
                'data-guide-tab': reg.key,
                'aria-selected': String(isSelected),
                tabindex: isSelected ? '0' : '-1',
                onclick: () => { selectedGuideRegion = reg.key; packingRegionOverride = ''; ctx.render(); }
              },
                E('div', { class: 'core-guide-tab-head' },
                  E('strong', {}, `${reg.flag} ${reg.label}`),
                  E('span', { class: 'badge' }, `${reg.count}곳`)),
                E('span', { class: 'core-guide-tab-price' }, `${man(reg.minBudget)}~${man(reg.maxBudget)}원`),
                E('span', { class: 'core-guide-tab-tag' }, g?.tagline || ''),
                E('div', { class: 'core-guide-tab-chips' },
                  E('span', { class: 'spec-chip' }, flightShort),
                  E('span', { class: 'spec-chip' + (reg.key === 'bali' ? ' direct' : '') }, weatherShort)));
            }))),
          renderGuideCard(activeReg, false)
        ]);
}

export async function openAgencyQuestionsModal(ctx, item = null) {
  const titleLabel = item ? `${item.title}` : '신혼여행 후보';
  const regionInfo = item ? tripRegionInfo(item) : null;
  const regionKey = regionInfo && ALL_DEEP_GUIDE_KEYS.includes(regionInfo.key) ? regionInfo.key : '';
  const regionLabel = regionInfo?.label || '';
  const flag = regionInfo?.flag || '';
  let extraQuestions = [];
  let extraCopyText = '';

  if (regionKey) {
    try {
      const entry = await loadDeepGuideModule(regionKey);
      if (regionKey === 'cebu') {
        extraQuestions = entry.mod.CEBU_AGENCY_QUESTIONS || [];
        extraCopyText = entry.mod.buildCebuQuestionsText?.() || '';
      } else {
        extraQuestions = entry.guide?.questions || [];
        extraCopyText = entry.mod.buildExtraGuideQuestionsText?.(entry.guide || regionKey) || '';
      }
    } catch {
      extraQuestions = [];
    }
  }

  const copyPayload = [
    `[신혼여행 여행사·리조트 상담 질문 체크리스트 · ${titleLabel}]`,
    item ? `• 일정: ${item.startDate || '미정'} ~ ${item.endDate || '미정'} · 목표 예산 ${won(item.budget)}` : '',
    '',
    ...HONEYMOON_AGENCY_QUESTIONS.map((q, i) => `${i + 1}. ${q}`),
    ...(extraQuestions.length ? ['', `[${flag} ${regionLabel} 전용 추가 확인 질문]`, ...extraQuestions.map((q, i) => `• ${i + 1}. ${q}`)] : [])
  ].filter(Boolean).join('\n');

  const extraBlock = extraQuestions.length ? E('details', { class: 'disclosure cebu-modal-extra', open: true },
    E('summary', {}, `${flag} ${regionLabel} 전용 추가 확인 질문 (${extraQuestions.length}가지)`),
    E('ol', { class: 'cebu-questions-list' }, extraQuestions.map(q => E('li', { class: 'small' }, q)))) : null;

  const body = E('div', { class: 'editor-form' },
    E('p', { class: 'form-note' }, '여행사 카톡·방문 상담 시 빠뜨리기 쉬운 필수 확인 항목입니다. 복사해서 상담 채팅방에 바로 붙여넣어 질문해 보세요.'),
    E('ol', { class: 'agency-question-list' }, HONEYMOON_AGENCY_QUESTIONS.map(q => E('li', {}, q))),
    extraBlock,
    E('div', { class: 'form-actions' },
      button('닫기', ctx.closeDialog, 'button quiet'),
      extraQuestions.length && extraCopyText
        ? button(`${flag} ${regionLabel} 질문 ${extraQuestions.length}가지 복사`, () => ctx.copyTextToClipboard(extraCopyText, `${regionLabel} 상담 질문 ${extraQuestions.length}가지를 복사했습니다.`, `${regionLabel} 상담 질문 복사`), 'button quiet')
        : null,
      button('📋 상담 질문 7가지 복사', () => ctx.copyTextToClipboard(copyPayload, '여행사 상담 질문 체크리스트를 복사했습니다.', '상담 질문 복사'), 'button')));
  ctx.showDialog('💬 여행사 상담 필수 질문 체크리스트', body);
}

export function renderRegionMatrixSection(ctx, { onSelectRegion, onCompareTrips, onFocusTrip }) {
  if (ctx.isGuestMode()) return null;
  const trips = ctx.getContent()?.honeymoon || [];
  const allMatrix = buildRegionMatrix(trips, { coreOnly: false });
  const hasMoreRegions = allMatrix.some(r => !r.core);
  const matrix = buildRegionMatrix(trips, { coreOnly: !matrixIncludeMore });
  if (matrix.length < 2) return null;
  if (!matrix.some(r => r.key === selectedMatrixRegion)) selectedMatrixRegion = matrix[0].key;
  const active = matrix.find(r => r.key === selectedMatrixRegion) || matrix[0];
  const maxRegionBudget = Math.max(...active.items.map(t => t.budget || 0), 1);
  const shownTripCount = matrix.reduce((sum, r) => sum + r.count, 0);

  const shortProvider = item => {
    if (!isBundledPackageTrip(item)) return '🧳 자유여행';
    const m = (item.title || '').match(/^\[([^\]]{1,20})\]/);
    if (!m) return '📦 패키지';
    return '📦 ' + m[1].replace(/\s*(허니문|시그니처|세미패키지|패키지|직판|특전|단독|TOP\s*PICK).*$/i, '').trim();
  };

  const moreToggleCheck = hasMoreRegions ? E('input', {
    type: 'checkbox',
    id: 'matrix-include-more',
    checked: matrixIncludeMore,
    onchange: ev => {
      matrixIncludeMore = ev.target.checked;
      matrixExpanded = true;
      ctx.render();
    }
  }) : null;

  return E('details', {
    class: 'disclosure honeymoon-matrix-section',
    open: matrixExpanded,
    ontoggle: ev => { if (ev.currentTarget.isConnected) matrixExpanded = ev.currentTarget.open; }
  },
    E('summary', {},
      matrixIncludeMore
        ? `🗺️ 전체 ${matrix.length}개 지역 한눈에 비교 (${shownTripCount}곳)`
        : `🗺️ ${matrix.length}개 핵심 지역(세부·발리·하와이·괌) 한눈에 비교 (${shownTripCount}곳)`),
    E('div', { class: 'matrix-body' },
      E('div', { class: 'matrix-intro-row' },
        E('p', { class: 'small muted' }, '지역 카드를 누르면 해당 지역의 자유여행 가안과 5대 여행사 패키지의 2인 계획예산·특전을 가로 막대로 바로 비교할 수 있습니다.'),
        moreToggleCheck ? E('label', { class: 'check-label small', for: 'matrix-include-more' }, moreToggleCheck, '나머지 지역(나트랑·다낭) 함께 비교') : null),
      E('div', { class: 'region-matrix-cards', role: 'group', 'aria-label': '신혼여행 핵심 지역 요약' },
        matrix.map(reg => {
          const isCurrent = reg.key === active.key;
          const diffText = reg.fitVsPkgDiff === null
            ? '구성 비교'
            : reg.fitVsPkgDiff > 0
              ? `자유가 ${man(reg.fitVsPkgDiff)}원 저렴`
              : reg.fitVsPkgDiff < 0
                ? `패키지가 ${man(-reg.fitVsPkgDiff)}원 저렴`
                : '자유·패키지 동일';
          return E('button', {
            type: 'button',
            class: 'region-matrix-card' + (isCurrent ? ' is-selected' : ''),
            'data-matrix-region': reg.key,
            'aria-pressed': String(isCurrent),
            onclick: () => { selectedMatrixRegion = reg.key; matrixExpanded = true; ctx.render(); }
          },
            E('div', { class: 'region-matrix-card-head' },
              E('strong', {}, `${reg.flag} ${reg.label}`),
              E('span', { class: 'badge' }, `${reg.count}곳`)),
            E('strong', { class: 'region-matrix-price' }, `${man(reg.minBudget)} ~ ${man(reg.maxBudget)}원`),
            E('span', { class: 'small muted' }, diffText),
            E('div', { class: 'region-matrix-tags' },
              reg.dryCount > 0 ? E('span', { class: 'spec-chip direct' }, '☀️ 6월 건기') : null,
              reg.poolvillaCount > 0 ? E('span', { class: 'spec-chip' }, `🏡 풀빌라 ${reg.poolvillaCount}`) : null,
              reg.noshoppingCount > 0 ? E('span', { class: 'spec-chip' }, `🚫 노쇼핑 ${reg.noshoppingCount}`) : null));
        })),
      E('div', { class: 'region-matrix-detail' },
        E('div', { class: 'region-matrix-detail-head' },
          E('div', {},
            E('strong', {}, `${active.flag} ${active.label} ${active.count}곳 예산 · 조건 비교`),
            E('p', { class: 'small muted' }, `평균 ${man(active.avgBudget)}원 · 자유여행 ${active.fitTrip ? `${man(active.fitTrip.budget)}원` : '없음'} · 패키지 최저 ${man(active.pkgMinBudget)}원`)),
          E('div', { class: 'page-actions' },
            button(`${active.label}만 아래 목록에 보기`, () => onSelectRegion(active.key), 'button quiet small-copy-btn'),
            button(`대표 ${Math.min(3, active.items.length)}곳 비교함 담기`, () => {
              const picks = [];
              if (active.fitTrip) picks.push(active.fitTrip.id);
              for (const p of active.pkgTrips) {
                if (picks.length >= 3) break;
                if (!picks.includes(p.id)) picks.push(p.id);
              }
              onCompareTrips(picks.slice(0, 3), `${active.label} 자유·패키지 대표 ${picks.length}곳을 비교함에 담았습니다.`);
            }, 'button small-copy-btn'))),
        E('ul', { class: 'region-bar-list' }, active.items.map(item => {
          const pct = item.budget ? Math.max(16, Math.round((item.budget / maxRegionBudget) * 100)) : 0;
          const isFit = !isBundledPackageTrip(item);
          return E('li', { class: 'region-bar-row' },
            E('div', { class: 'region-bar-meta' },
              button(shortProvider(item), () => onFocusTrip(item.id), 'text-button small'),
              E('span', { class: 'region-bar-tags' },
                isPoolvillaTrip(item) ? E('span', { class: 'spec-chip' }, '풀빌라') : null,
                isNoShoppingTrip(item) ? E('span', { class: 'spec-chip' }, '노쇼핑') : null,
                isSemiPackageTrip(item) ? E('span', { class: 'spec-chip' }, '반자유') : null),
              E('strong', { class: 'region-bar-val' }, `${man(item.budget)}원`)),
            E('div', { class: 'region-bar-track', 'aria-hidden': 'true' },
              E('span', { class: 'region-bar-fill' + (isFit ? ' is-fit' : ''), style: `width:${pct}%` })));
        })))));
}

export function renderTripRecommenderSection(ctx, { onFocusTrip, onCompareTrips }) {
  if (ctx.isGuestMode()) return null;
  const trips = ctx.getContent()?.honeymoon || [];
  if (trips.length < 3) return null;
  const coreRegions = REGION_DEFS.filter(r => r.core);
  const moreRegions = REGION_DEFS.filter(r => !r.core && r.key !== 'other' && trips.some(t => tripRegionInfo(t).key === r.key));

  const top3 = recommendHoneymoonTrips(trips, {
    maxBudget: recMaxBudget,
    style: recStyle,
    priority: recPriority,
    region: recRegion
  });

  const makeSelect = (id, label, options, current, onChange) => {
    const sel = E('select', { id, 'aria-label': label }, options.map(([v, txt]) => E('option', { value: String(v) }, txt)));
    sel.value = String(current);
    sel.addEventListener('change', () => { recommenderExpanded = true; onChange(sel.value); ctx.render(); });
    return E('label', { class: 'rec-field', for: id }, E('span', { class: 'small muted' }, label), sel);
  };

  const regionOptions = [
    ['core', `🌏 핵심 ${coreRegions.length}개 지역 (세부·발리·하와이·괌)`],
    ...coreRegions.map(r => [r.key, `${r.flag} ${r.label}`]),
    ...(moreRegions.length ? [
      ['all', `🌏 나머지 포함 전체 ${coreRegions.length + moreRegions.length}개 지역`],
      ...moreRegions.map(r => [r.key, `${r.flag} ${r.label} (더보기)`])
    ] : [])
  ];

  return E('details', {
    class: 'disclosure honeymoon-recommender',
    open: recommenderExpanded,
    ontoggle: ev => { if (ev.currentTarget.isConnected) recommenderExpanded = ev.currentTarget.open; }
  },
    E('summary', {}, '🧭 30초 맞춤 신혼여행 추천기 · 우리 조건 TOP 3 찾기'),
    E('div', { class: 'recommender-body' },
      E('div', { class: 'recommender-controls' },
        makeSelect('rec-budget', '2인 예산 상한', [[6000000, '600만 원 이하'], [8000000, '800만 원 이하'], [10000000, '1,000만 원 이하']], recMaxBudget, v => { recMaxBudget = Number(v); }),
        makeSelect('rec-style', '선호 여행 형태', [['any', '상관없음'], ['fit', '🧳 자유여행'], ['semi', '✨ 반자유·세미패키지'], ['package', '📦 패키지 전체']], recStyle, v => { recStyle = v; }),
        makeSelect('rec-priority', '가장 중요한 조건', [['balanced', '⚖️ 균형 추천'], ['poolvilla', '🏡 풀빌라 우선'], ['noshopping', '🚫 노쇼핑·노옵션'], ['dry', '☀️ 6월 건기 우선'], ['value', '💸 가성비 우선']], recPriority, v => { recPriority = v; }),
        makeSelect('rec-region', '희망 지역', regionOptions, recRegion, v => { recRegion = v; })),
      top3.length ? E('div', { class: 'recommender-results' },
        E('div', { class: 'recommender-results-head' },
          E('strong', { class: 'small' }, `✨ 조건에 가장 잘 맞는 추천 후보 TOP ${top3.length}`),
          button(`TOP ${top3.length} 한 번에 비교함 담기`, () => {
            onCompareTrips(top3.map(r => r.trip.id), `추천 TOP ${top3.length} 후보를 비교함에 담았습니다.`);
          }, 'button small-copy-btn')),
        E('div', { class: 'recommender-grid' }, top3.map((entry, idx) => E('article', { class: 'recommender-card' },
          E('div', { class: 'recommender-card-head' },
            E('span', { class: 'badge' }, `추천 #${idx + 1}`),
            E('strong', { class: 'recommender-price' }, won(entry.trip.budget))),
          E('strong', { class: 'recommender-title' }, entry.trip.title),
          E('div', { class: 'region-matrix-tags' }, entry.reasons.map(r => E('span', { class: 'spec-chip direct' }, `✓ ${r}`))),
          E('div', { class: 'recommender-card-actions' },
            button('카드 보기 →', () => onFocusTrip(entry.trip.id), 'button quiet small-copy-btn')))))) : null));
}

export function renderLocalSpendingSimulator(ctx, selectedTrip = null) {
  if (ctx.isGuestMode()) return null;
  const knownRegions = REGION_DEFS.filter(r => r.key !== 'other');
  if (selectedTrip && selectedTrip.id !== lastSyncedTripId) {
    lastSyncedTripId = selectedTrip.id;
    const nights = stayReview(selectedTrip).nights;
    if (nights >= 1 && nights <= 30) localSpendState.nights = nights;
    localSpendState.regionKey = tripRegionInfo(selectedTrip).key;
  }
  const regionDef = knownRegions.find(r => r.key === localSpendState.regionKey) || knownRegions[0];
  const calc = calculateLocalSpending({ ...localSpendState, currencyUnit: regionDef.currencyUnit });
  const poolBudget = selectedTrip?.plan?.costs
    ? (selectedTrip.plan.costs.other || 0) + (selectedTrip.plan.costs.reserve || 0)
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

  const regionSel = E('select', { id: 'local-calc-region', 'aria-label': '현지 통화 지역 선택' },
    knownRegions.map(r => E('option', { value: r.key }, `${r.flag} ${r.label} (${r.currencyCode})${r.core ? '' : ' · 더보기'}`)));
  regionSel.value = regionDef.key;
  regionSel.addEventListener('change', () => {
    localSpendState.regionKey = regionSel.value;
    localSpendState.fxRate = '';
    localCalcExpanded = true;
    ctx.render();
  });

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

  const copyLocalPlan = () => {
    const lines = [
      `[2인 신혼여행 현지 경비 계획 · ${regionDef.label} ${calc.stayNights}박]`,
      `• 식비 (${calc.stayNights}박 × ${won(localSpendState.dailyFood)}): ${won(calc.foodTotal)}`,
      `• 투어·액티비티: ${won(localSpendState.activities)}`,
      `• 스파·마사지: ${won(localSpendState.spa)}`,
      `• 현지 교통·픽업: ${won(localSpendState.transport)}`,
      `• 팁·비자·부담금: ${won(localSpendState.tips)}`,
      `• 쇼핑·기념품: ${won(localSpendState.shopping)}`,
      `▶ 합계 (2인): ${won(calc.totalKrw)} (1일 평균 ${won(calc.perDayKrw)} · 1인당 ${won(calc.perPersonKrw)})`,
      calc.foreignTotal !== null ? `▶ 입력 환율 기준 환산: 약 ${calc.foreignTotal.toLocaleString('ko-KR')} ${regionDef.currencyCode}` : ''
    ].filter(Boolean);
    ctx.copyTextToClipboard(lines.join('\n'), '2인 현지 경비 요약을 복사했습니다.', '현지 경비 요약 복사');
  };

  return E('details', {
    class: 'disclosure honeymoon-local-calc',
    open: localCalcExpanded,
    ontoggle: ev => { if (ev.currentTarget.isConnected) localCalcExpanded = ev.currentTarget.open; }
  },
    E('summary', {}, `💱 2인 현지 경비 쪼개기 · 직접 환율 계산기 (현재 합계 ${won(calc.totalKrw)})`),
    E('div', { class: 'local-calc-body' },
      E('p', { class: 'small muted' }, '항공·숙박을 제외한 2인 현지 식비·마사지·투어·팁·쇼핑 경비를 가볍게 시뮬레이션합니다. 환율은 최신 시세를 직접 입력해 환산해 보세요.'),
      E('div', { class: 'local-calc-grid' },
        numField('lc-nights', '현지 체류 박 수', 'nights', 1),
        numField('lc-food', '1일 식비 · 카페 (2인, 원)', 'dailyFood', 10000),
        numField('lc-act', '투어 · 액티비티 (원)', 'activities', 50000),
        numField('lc-spa', '스파 · 마사지 (원)', 'spa', 50000),
        numField('lc-trans', '현지 교통 · 택시 (원)', 'transport', 10000),
        numField('lc-tips', '팁 · 비자 · 부담금 (원)', 'tips', 10000),
        numField('lc-shop', '쇼핑 · 기념품 (원)', 'shopping', 50000),
        E('label', { class: 'local-calc-field', for: 'local-calc-region' }, E('span', { class: 'small muted' }, '통화 기준 지역'), regionSel),
        E('label', { class: 'local-calc-field', for: 'local-calc-fx' }, E('span', { class: 'small muted' }, `직접 환율 (${regionDef.currencyUnit} ${regionDef.currencyCode}당 원)`), fxInput)),
      E('div', { class: 'local-calc-summary' },
        E('div', { class: 'local-calc-stat' }, E('span', { class: 'small muted' }, `2인 현지 경비 (${calc.stayNights}박)`), E('strong', {}, won(calc.totalKrw))),
        E('div', { class: 'local-calc-stat' }, E('span', { class: 'small muted' }, '1일 평균 / 1인당'), E('strong', {}, `${man(calc.perDayKrw)}원 / ${man(calc.perPersonKrw)}원`)),
        calc.foreignTotal !== null
          ? E('div', { class: 'local-calc-stat' }, E('span', { class: 'small muted' }, `입력 환율 환산 (${regionDef.currencyCode})`), E('strong', {}, `${calc.foreignTotal.toLocaleString('ko-KR')} ${regionDef.currencyCode}`))
          : (poolDiff !== null
            ? E('div', { class: 'local-calc-stat' }, E('span', { class: 'small muted' }, '선택 여행지 기타+예비비 대비'), E('strong', {}, poolDiff >= 0 ? `여유 ${won(poolDiff)}` : `초과 ${won(-poolDiff)}`))
            : E('div', { class: 'local-calc-stat' }, E('span', { class: 'small muted' }, '현지 통화 환산'), E('strong', {}, '환율 입력 시 자동 계산')))),
      E('div', { class: 'page-actions' },
        button('📋 현지 경비 요약 복사', copyLocalPlan, 'button quiet small-copy-btn'))));
}

const HONEYMOON_PACKING_LIST = [
  ['📄 필수 서류·결제', [
    ['pack-passport', '여권 (유효기간 6개월 이상) · 비자·전자입국신고서 확인'],
    ['pack-voucher', '항공권 이티켓 · 호텔·리조트 바우처 · 청첩장 사본 (허니문 특전용)'],
    ['pack-cards', '해외결제 카드 (트래블월렛/트래블로그 등) · 현지 비상 현금·달러'],
    ['pack-insurance', '해외여행자보험 가입 증서 · 국제운전면허증 (렌터카 이용 시)']
  ]],
  ['🔌 전자기기·통신', [
    ['pack-roaming', '유심(USIM) · 이심(eSIM) · 통신사 로밍 설정'],
    ['pack-adapter', '해외용 멀티어댑터 · 멀티탭 · 보조배터리 (기내 반입)'],
    ['pack-camera', '카메라 · 삼각대/셀카봉 · 방수팩 · 여분 충전 케이블'],
    ['pack-offline', '오프라인 지도·번역 앱 다운로드']
  ]],
  ['🏖️ 의류·해변 용품', [
    ['pack-swim', '수영복 · 래쉬가드 · 아쿠아슈즈 · 비치타월'],
    ['pack-couple', '커플 스냅 촬영용 의상 · 디너 드레스코드 의상 · 편한 신발'],
    ['pack-sun', '선글라스 · 챙 넓은 모자 · 우양산 · 얇은 겉옷 (기내·실내 냉방용)'],
    ['pack-laundry', '지퍼백 · 세탁망 · 휴대용 세제 · 접이식 보조가방']
  ]],
  ['💊 상비약·세면·기타', [
    ['pack-meds', '상비약 (진통제·소화제·지사제·멀미약·밴드·모기기피제)'],
    ['pack-sunblock', '자외선 차단제 (선크림·알로에 수딩젤) · 개인 기초화장품'],
    ['pack-shower', '여행용 샤워기 필터 · 칫솔·치약 · 미니 헤어용품'],
    ['pack-snack', '컵라면·튜브 고추장·김 등 비상 간식 (입국 반입 규정 확인)']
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
  const titleInput = E('input', { type: 'text', maxlength: '160', id: 'custom-pack-title', required: 'true', placeholder: '예: 다이슨 에어랩 (변압기 확인) / 커플 필름카메라' });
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
        ctx.toast(isEdit ? '신혼여행 준비물 항목을 수정했습니다.' : '신혼여행 준비물 항목을 추가했습니다.');
      }
    } catch (error) {
      ctx.toast(ctx.storageMessage(error), true);
    } finally {
      saving = false;
      submit.disabled = false;
    }
  });
  const snapshot = () => JSON.stringify([catSelect.value, titleInput.value]), initial = snapshot();
  if (ctx.showDialog(isEdit ? '신혼여행 우리만의 준비물 수정' : '신혼여행 우리만의 준비물 추가', form)) {
    ctx.setEditorState({ isDirty: () => saving || snapshot() !== initial, isSaving: () => saving });
  }
}

export function renderHoneymoonPackingList(ctx, { selectedTrip = null, activeRegion = 'all' } = {}) {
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

  const selectedKey = selectedTrip ? tripRegionInfo(selectedTrip).key : '';
  let targetRegionKey = 'cebu';
  let regionSourceNote = '';
  if (packingRegionOverride && REGION_PACKING_SUGGESTIONS[packingRegionOverride]) {
    targetRegionKey = packingRegionOverride;
    regionSourceNote = ' (딥가이드 선택 지역 기준)';
  } else if (selectedKey && REGION_PACKING_SUGGESTIONS[selectedKey]) {
    targetRegionKey = selectedKey;
    regionSourceNote = ' (최종 선택 여행지 기준)';
  } else if (activeRegion !== 'all' && REGION_PACKING_SUGGESTIONS[activeRegion]) {
    targetRegionKey = activeRegion;
    regionSourceNote = ' (지역 필터 기준)';
  } else if (REGION_PACKING_SUGGESTIONS[selectedGuideRegion]) {
    targetRegionKey = selectedGuideRegion;
    regionSourceNote = ' (핵심 가이드 선택 지역 기준)';
  }
  const regionPack = REGION_PACKING_SUGGESTIONS[targetRegionKey] || null;
  const existingTitles = new Set((prefs.customPackingList || []).map(c => c.title.trim()));
  const missingRegionItems = regionPack ? regionPack.items.filter(it => !existingTitles.has(it.title.trim())) : [];

  const addRegionPackingPreset = () => {
    if (!missingRegionItems.length) return;
    ctx.queuePreference(async () => {
      const curList = [...(ctx.getPrefs().customPackingList || [])];
      const existing = new Set(curList.map(c => c.title.trim()));
      const additions = [];
      for (const item of missingRegionItems) {
        if (existing.has(item.title.trim())) continue;
        if (curList.length + additions.length >= 80) break;
        additions.push({ id: 'cpack-' + crypto.randomUUID().slice(0, 8), category: item.category, title: item.title });
      }
      if (!additions.length) { ctx.toast('이미 모든 지역 맞춤 준비물이 추가되어 있습니다.'); return true; }
      const saved = await ctx.savePrefs({ ...ctx.getPrefs(), customPackingList: [...curList, ...additions] });
      if (saved) {
        packingExpanded = true;
        ctx.render();
        ctx.toast(`${regionPack.label} ${additions.length}개를 체크리스트에 추가했습니다.`);
      }
      return saved;
    });
  };

  const copyRemainingPacking = () => {
    const lines = [`[신혼여행 남은 준비물 · ${remainingCount}개 미챙김]`, ''];
    for (const [cat, items] of uncheckedGroups) {
      lines.push(`■ ${cat} (${items.length})`);
      for (const [, label] of items) lines.push(`- ${label}`);
      lines.push('');
    }
    ctx.copyTextToClipboard(lines.join('\n').trim(), `남은 신혼여행 준비물 ${remainingCount}개를 복사했습니다.`, '신혼여행 남은 준비물 복사');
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

  const details = E('details', { class: 'disclosure honeymoon-packing', 'data-view-key': 'honeymoon-packing', 'data-managed-open': 'true' },
    E('summary', {}, `🧳 신혼여행 출국·짐 싸기 체크리스트 (${doneCount}/${totalCount} 완료 · ${pct}%)`),
    E('div', { class: 'packing-body' },
      E('div', { class: 'packing-toolbar' },
        E('p', { class: 'small muted' }, '출국 전 꼭 챙겨야 할 필수 서류·로밍·스냅 의상·상비약 체크리스트입니다. 체크 상태와 직접 추가한 준비물은 이 기기에 자동 저장됩니다.'),
        E('div', { class: 'page-actions' },
          button('+ 우리만의 준비물 추가', () => openCustomPackingEditor(ctx), 'button quiet'),
          button('🖨️ 체크리스트 A4 인쇄 / PDF', () => printPackingChecklistSheet({
            cats,
            checkedSet: checked,
            regionLabel: regionPack?.label || '',
            selectedTripTitle: selectedTrip?.title || ''
          }), 'button quiet'),
          doneCount > 0 ? button('짐 체크 초기화', async () => {
            if (!await ctx.confirmAction({ title: '짐 체크 초기화', message: '신혼여행 짐 싸기 체크 기록을 모두 초기화할까요?', confirmLabel: '초기화', danger: true })) return;
            ctx.queuePreference(async () => { const saved = await ctx.savePrefs({ ...ctx.getPrefs(), packingList: [] }); if (saved) { ctx.render(); ctx.toast('신혼여행 짐 체크를 초기화했습니다.'); } return saved; });
          }, 'button quiet') : null)),
      regionPack && missingRegionItems.length > 0 ? E('div', { class: 'region-packing-banner', 'data-packing-region': targetRegionKey },
        E('span', { class: 'small' }, `${regionPack.label} ${missingRegionItems.length}건이 준비되어 있어요.${regionSourceNote}`),
        button(`+ ${regionPack.label.replace(/^\S+\s*/, '')} ${missingRegionItems.length}건 한 번에 추가`, addRegionPackingPreset, 'button quiet small-copy-btn')) : null,
      E('div', { class: 'packing-filter-row' },
        E('label', { class: 'check-label', for: 'packing-pending-only' }, pendingBox, `미챙긴 항목만 보기 (${remainingCount}개 남음)`),
        remainingCount > 0
          ? button('📋 남은 짐 카톡 복사', copyRemainingPacking, 'button quiet small-copy-btn')
          : E('span', { class: 'badge' }, '🎉 모든 준비물 완료!')),
      displayCats.length
        ? E('div', { class: 'checklist-grid' }, displayCats.map(([cat, items]) => E('article', { class: 'checklist-stage-card' },
          E('div', { class: 'checklist-stage-head' },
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
