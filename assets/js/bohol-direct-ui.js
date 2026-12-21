import { E, S, button, externalLink, enhanceTablistKeyboard } from './dom.js?v=wedding-features-107';
import { readUiState, writeUiState } from './ui-shell.js?v=wedding-features-107';
import { multiScheduleCalendar } from './calendar.js?v=wedding-features-107';
import { buildDestinationPrintSheetData, printDestinationDeepGuide } from './guide-print.js?v=wedding-features-107';
import { openDiagramZoomModal } from './charts.js?v=wedding-features-107';
import {
  BOHOL_DIRECT_META,
  BOHOL_DIRECT_OVERVIEW,
  HANATOUR_BOHOL_INFO,
  BOHOL_DIRECT_FLIGHTS,
  BOHOL_DIRECT_SUBCOURSES,
  BOHOL_DIRECT_RESORTS,
  BOHOL_RESORT_NOTE,
  BOHOL_DIRECT_SPOTS,
  BOHOL_DIRECT_TRANSIT,
  BOHOL_DIRECT_DINING,
  BOHOL_DIRECT_MALLS,
  BOHOL_DIRECT_HOSPITALS,
  BOHOL_DIRECT_CHECKLIST,
  BOHOL_DIRECT_OFFICIAL_LINKS,
  buildHanaBoholQuestionsText,
  buildBoholDirectItineraryText,
  buildBoholDirectCheatSheetText,
  buildBoholFavoriteResortsText,
  buildHanaContractMilestones,
  searchBoholDirectGuide
} from './bohol-direct-data.js?v=wedding-features-107';

export { HANATOUR_BOHOL_INFO, buildHanaBoholQuestionsText, buildBoholFavoriteResortsText, buildHanaContractMilestones, searchBoholDirectGuide };

const BOHOL_SUB_TABS = ['courses', 'flights', 'resorts', 'spots', 'transit', 'safety'];

const BOHOL_HANATOUR_EMERGENCY_CONTACT = {
  name: '📞 하나투어 고객센터 · H-care 24시간 긴급지원',
  phone: `${HANATOUR_BOHOL_INFO.contact.mainPhone} · 해외항공 ${HANATOUR_BOHOL_INFO.contact.airPhone}`,
  detail: `${HANATOUR_BOHOL_INFO.contact.hours} · ${HANATOUR_BOHOL_INFO.contact.hCare} · ${HANATOUR_BOHOL_INFO.contact.safetyPay}`
};

const BOHOL_SHARED_EMERGENCY_FALLBACKS = [
  BOHOL_HANATOUR_EMERGENCY_CONTACT,
  {
    name: '주세부 대한민국 분관 (보홀 관할 · 긴급/여권)',
    phone: '+63-32-231-1516~9',
    detail: '근무시간 외 긴급전화 +63-917-808-3907 · 영사콜센터 +82-2-3210-0404 (24시간) · 보홀 관할 재외공관',
    mapQuery: 'Consulate of the Republic of Korea in Cebu Chinabank Corporate Center'
  },
  {
    name: '필리핀 통합 긴급번호 (경찰·구급·화재)',
    phone: '911',
    detail: '영어로 “Emergency, Bohol Panglao / Alona Beach”와 리조트명 전달 · 필리핀 관광경찰(DOT) +63-2-8524-1728'
  }
];

let boholSubTab = 'courses';
let boholCourseVariant = readUiState('boholCourseVariant', 'balance', ['balance', 'luxury-split', 'active']);
let boholCourseDetailMode = false;
let boholResortArea = 'all';
let boholResortFavOnly = false;
let boholResortViewMode = readUiState('boholResortViewMode', null, ['table', 'cards']);
let boholHighlighted = false;
let boholMapManualOverride = null;
let boholSearchQuery = '';

function downloadBoholMilestonesIcs(ctx) {
  try {
    const items = buildHanaContractMilestones();
    const ics = multiScheduleCalendar(items.map(ms => ({
      id: ms.id,
      date: ms.date,
      summary: ms.icsSummary,
      location: '필리핀 보홀 · 하나투어 (1577-1233)',
      description: `${ms.stage} (${ms.date} ${ms.weekday}) · ${ms.title}\n${ms.detail}`
    })));
    const blob = new Blob([ics], { type: 'text/calendar;charset=utf-8' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = 'hanatour-bohol-deadlines.ics';
    document.body.appendChild(a);
    a.click();
    a.remove();
    setTimeout(() => URL.revokeObjectURL(url), 1000);
    ctx?.toast?.('📅 하나투어 보홀 계약·출국 마감일 4건 캘린더(.ics)를 저장했습니다.');
  } catch (err) {
    ctx?.toast?.(err?.message || '캘린더(.ics) 파일을 생성하지 못했습니다.', true);
  }
}

export function setBoholSubTab(subTab = 'courses', variant = '') {
  boholSubTab = BOHOL_SUB_TABS.includes(subTab) ? subTab : 'courses';
  boholMapManualOverride = null;
  if (variant && BOHOL_DIRECT_SUBCOURSES.some(c => c.key === variant)) {
    boholCourseVariant = variant;
    writeUiState('boholCourseVariant', variant);
  }
}

export function openBoholDirectGuideState(subTab = 'courses', variant = '') {
  setBoholSubTab(subTab, variant);
  boholHighlighted = true;
}

export function getBoholDirectState() {
  return {
    boholSubTab,
    boholCourseVariant,
    boholCourseDetailMode,
    boholResortArea,
    boholResortFavOnly,
    boholResortViewMode
  };
}

export function scrollToBoholDirectHub(behavior = 'smooth') {
  if (typeof document === 'undefined' || typeof requestAnimationFrame === 'undefined') return;
  requestAnimationFrame(() => {
    document.getElementById('bohol-direct-hub')?.scrollIntoView({ behavior, block: 'start' });
  });
}

function extractDialNumbers(text) {
  const out = [];
  const src = String(text || '');
  for (const m of src.matchAll(/\+\d[\d-]{6,}\d/g)) out.push({ label: m[0], tel: m[0].replace(/-/g, '') });
  if (!out.length) {
    for (const m of src.matchAll(/(?<!\d)(1\d{3}-\d{4})(?!\d)/g)) out.push({ label: m[1], tel: m[1].replace(/-/g, '') });
  }
  if (!out.length) {
    for (const m of src.matchAll(/(?<![\d+])(\d{3})(?!\d)/g)) out.push({ label: m[1], tel: m[1] });
  }
  return out;
}

function mapSearchUrl(query = '') {
  const q = String(query || '').trim();
  return q ? `https://www.google.com/maps/search/?api=1&query=${encodeURIComponent(q)}` : '';
}

function renderBoholEmergencyCard(c, cardClass = 'bohol-hospital-card') {
  const primary = extractDialNumbers(c.phone);
  const secondary = extractDialNumbers(c.detail).filter(n => n.tel.startsWith('+'));
  return E('article', { class: `cebu-info-card ${cardClass}` },
    E('strong', {}, c.name),
    E('p', { class: 'cebu-emergency-phone' },
      primary.length
        ? primary.map(n => E('a', { class: 'cebu-tel-link', href: `tel:${n.tel}`, 'aria-label': `${c.name} ${n.label} 전화 걸기` }, `📞 ${n.label}`))
        : c.phone),
    E('p', { class: 'small muted' }, c.detail),
    secondary.length || c.mapQuery
      ? E('div', { class: 'cebu-emergency-actions' },
        secondary.map(n => E('a', { class: 'cebu-tel-chip', href: `tel:${n.tel}`, 'aria-label': `${n.label} 전화 걸기` }, `📞 ${n.label}`)),
        c.mapQuery ? externalLink('🗺️ 지도·길찾기 ↗', mapSearchUrl(c.mapQuery), 'cebu-tel-chip is-map') : null)
      : null);
}

export function openBoholEmergencyModal(ctx) {
  if (!ctx?.showDialog) return;
  const contacts = [...BOHOL_SHARED_EMERGENCY_FALLBACKS, ...BOHOL_DIRECT_HOSPITALS];
  const copyText = [
    '[🚨 보홀 · 하나투어 긴급 연락처 & 24시 병원 카드]',
    ...contacts.map(c => `• ${c.name}: ${c.phone} (${c.detail})`),
    '',
    '※ 병원 방문 시 영문 진단서·진료비 세부내역서·영수증을 꼭 챙겨 귀국 후 하나투어 여행자보험(3억/1억) 청구에 사용하세요.'
  ].join('\n');
  const body = E('div', { class: 'cebu-quick-modal' },
    E('p', { class: 'form-note' }, '보홀 팡라오 현지에서 응급 상황·여권 분실·패키지 긴급 문의 시 바로 전화·지도 길찾기할 수 있는 오프라인 카드입니다.'),
    E('div', { class: 'cebu-emergency-grid bohol-emergency-grid' },
      contacts.map(c => renderBoholEmergencyCard(c, 'bohol-hospital-card'))),
    E('div', { class: 'form-actions' },
      button('📋 보홀 긴급 연락처 복사', () => ctx.copyTextToClipboard(copyText, '보홀·하나투어 긴급 연락처를 복사했습니다.', '보홀 긴급 연락처 복사'), 'button quiet'),
      button('닫기', ctx.closeDialog, 'button')));
  ctx.showDialog('🚨 보홀 · 하나투어 긴급 연락처 & 24시 병원', body);
}

export function openBoholCheatSheetModal(ctx) {
  if (!ctx?.showDialog) return;
  const body = E('div', { class: 'cebu-quick-modal' },
    E('p', { class: 'form-note' }, '하나투어 보홀 공식 선택관광 USD 요금, 보홀 T라운지, TAG 출국 공항세 900 PHP, 2026 현지 핵심 규정을 1장으로 모았습니다.'),
    E('div', { class: 'cebu-info-card bohol-hana-tlounge-card' },
      E('strong', {}, HANATOUR_BOHOL_INFO.tLounge.title),
      E('p', { class: 'small' }, HANATOUR_BOHOL_INFO.tLounge.freeBenefit),
      E('p', { class: 'small muted' }, HANATOUR_BOHOL_INFO.tLounge.flow)),
    E('div', { class: 'cebu-table-wrap', role: 'region', 'aria-label': '하나투어 보홀 공식 선택관광 USD 요금표' },
      E('table', { class: 'cebu-data-table' },
        E('thead', {}, E('tr', {},
          E('th', { scope: 'col' }, '하나투어 선택관광'),
          E('th', { scope: 'col' }, '공식 요금 (참고)'),
          E('th', { scope: 'col' }, '기상 불가 시 대체'))),
        E('tbody', {}, HANATOUR_BOHOL_INFO.optionalTours.map(o => E('tr', {},
          E('th', { scope: 'row' }, o.name),
          E('td', {}, E('strong', {}, o.price)),
          E('td', {}, o.weatherFallback)))))),
    E('p', { class: 'small muted' }, '• 헤난 프리미어 디포짓: 현금 2,000 PHP/박 권장 (카드 3,000 PHP 취소 1~2개월) · TAG 출국 공항세 900 PHP 포함 시에도 왼편 확인 데스크 도장 필수! · 버진아일랜드 2026 재개장: 상점 금지(물·간식 지참), 산호친화 선크림'),
    E('div', { class: 'form-actions' },
      button('📋 보홀·하나투어 치트시트 복사', () => ctx.copyTextToClipboard(
        buildBoholDirectCheatSheetText(),
        '보홀·하나투어 1장 치트시트를 복사했습니다.',
        '보홀 치트시트 복사'
      ), 'button'),
      button('닫기', ctx.closeDialog, 'button quiet')));
  ctx.showDialog('🎟️ 보홀 · 하나투어 선택관광·T라운지 치트시트', body);
}

export function buildBoholDirectPrintConfig() {
  const virginSpot = BOHOL_DIRECT_SPOTS.find(s => s.name.includes('버진아일랜드'));
  const whaleSpot = BOHOL_DIRECT_SPOTS.find(s => s.name.includes('고래상어'));
  return {
    title: '✈️ 보홀 단독 · 하나투어 4박 6일 신혼여행 완전정복 가이드',
    subtitle: `${BOHOL_DIRECT_META.windowLabel} · 페리 없이 공항 10~15분 직행 · ${BOHOL_DIRECT_META.verifiedDate} 검증`,
    itineraries: BOHOL_DIRECT_SUBCOURSES.map(c => ({
      key: c.key,
      title: `${c.label} (${c.ratio})`,
      summary: `${c.stay} — ${c.summary}`,
      days: c.days.map(d => ({
        day: d.day,
        title: d.title,
        detail: `${d.slots.map(([time, text]) => `${time} ${text}`).join(' / ')} · 우천 대안: ${d.rainPlan}`
      }))
    })),
    lastDayTitle: '하나투어 보홀 T라운지 & TAG 공항 입·출국 5단계 절차 (900 PHP 확인 데스크 필수!)',
    lastDayTimeline: [
      ...BOHOL_DIRECT_FLIGHTS.arrivalSteps.map(s => `[입국] ${s}`),
      ...BOHOL_DIRECT_FLIGHTS.departureSteps.map(s => `[출국] ${s}`)
    ],
    essentials: [
      { title: HANATOUR_BOHOL_INFO.tLounge.title, body: `${HANATOUR_BOHOL_INFO.tLounge.freeBenefit} · ${HANATOUR_BOHOL_INFO.tLounge.flow}` },
      ...HANATOUR_BOHOL_INFO.tiers.map(t => ({ title: `📦 ${t.name} (${t.priceBand})`, body: `${t.shopping} · ${t.options} · ${t.guideTip} · 보험 ${t.insurance} · ${t.summary}` })),
      ...HANATOUR_BOHOL_INFO.contractTerms.map(c => ({ title: `📜 계약·약관 · ${c.label}`, body: c.detail })),
      ...BOHOL_DIRECT_FLIGHTS.airportFacts,
      ...(virginSpot ? [{ title: `🏝️ ${virginSpot.name} (${virginSpot.status})`, body: virginSpot.tip }] : []),
      ...(whaleSpot ? [{ title: `🐋 ${whaleSpot.name} (${whaleSpot.status})`, body: whaleSpot.tip }] : []),
      { title: '🚕 보홀 교통 · 환전·디포짓 핵심', body: `${BOHOL_DIRECT_TRANSIT.ruleCallout} ${BOHOL_DIRECT_TRANSIT.moneyTip}` }
    ],
    emergencyContacts: [
      ...BOHOL_SHARED_EMERGENCY_FALLBACKS,
      ...BOHOL_DIRECT_HOSPITALS
    ],
    questionsHeading: '하나투어 보홀 4박 6일 출발·계약 체크리스트',
    questions: BOHOL_DIRECT_CHECKLIST,
    footerNote: BOHOL_DIRECT_META.disclaimer
  };
}

export function printBoholDirectGuide(variantKey = boholCourseVariant) {
  return printDestinationDeepGuide(buildBoholDirectPrintConfig(), variantKey);
}

export function buildBoholDirectPrintSheetData(variantKey = 'balance') {
  return buildDestinationPrintSheetData(buildBoholDirectPrintConfig(), variantKey);
}

export function getBoholDirectChecks(ctx) {
  const list = ctx?.getPrefs?.()?.boholDirectChecks;
  return Array.isArray(list) ? list : [];
}

async function toggleBoholDirectCheck(ctx, checkId) {
  if (!ctx?.savePrefs || !ctx?.getPrefs) return;
  const prefs = ctx.getPrefs();
  const next = new Set(getBoholDirectChecks(ctx));
  if (next.has(checkId)) next.delete(checkId);
  else next.add(checkId);
  const ok = await ctx.savePrefs({ ...prefs, boholDirectChecks: [...next] });
  ctx.render();
  if (ok) {
    requestAnimationFrame(() => document.querySelector(`[data-bohol-check="${checkId}"]`)?.focus({ preventScroll: true }));
  } else {
    ctx.toast?.('보홀 직항 체크를 저장하지 못했습니다. 브라우저 저장 공간을 확인해 주세요.', true);
  }
}

export function getBoholResortFavorites(ctx) {
  const list = ctx?.getPrefs?.()?.boholResortFavorites;
  return Array.isArray(list) ? list : [];
}

export function getBoholResortNotes(ctx) {
  const map = ctx?.getPrefs?.()?.boholResortNotes;
  return map && typeof map === 'object' && !Array.isArray(map) ? map : {};
}

async function toggleBoholResortFavorite(ctx, resort) {
  if (!ctx?.savePrefs || !ctx?.getPrefs) return;
  const prevFavs = getBoholResortFavorites(ctx);
  const next = new Set(prevFavs);
  const added = !next.has(resort.id);
  if (added) next.add(resort.id);
  else next.delete(resort.id);
  const ok = await ctx.savePrefs({ ...ctx.getPrefs(), boholResortFavorites: [...next] });
  ctx.render();
  if (ok) {
    ctx.toast?.(
      added ? `‘${resort.name}’을 보홀 관심 리조트에 저장했습니다.` : `‘${resort.name}’ 관심 표시를 해제했습니다.`,
      added ? false : {
        undoLabel: '되돌리기',
        onUndo: async () => {
          const restored = await ctx.savePrefs({ ...ctx.getPrefs(), boholResortFavorites: prevFavs });
          if (restored) ctx.render();
        }
      }
    );
    requestAnimationFrame(() => document.querySelector(`[data-bohol-resort-fav="${resort.id}"]`)?.focus({ preventScroll: true }));
  } else {
    ctx.toast?.('보홀 관심 리조트를 저장하지 못했습니다. 브라우저 저장 공간을 확인해 주세요.', true);
  }
}

function openBoholResortNoteModal(ctx, resort) {
  if (!ctx?.showDialog || ctx.isGuestMode?.()) return;
  const currentNote = getBoholResortNotes(ctx)[resort.id] || '';
  const form = E('form', { class: 'editor-form' });
  const input = E('textarea', {
    rows: '4',
    id: 'bohol-resort-note-input',
    maxlength: '500',
    placeholder: '예: 풀빌라 2박 + 알로나 2박 분박 견적 비교 / 허니문 스파 포함 여부 문의'
  });
  input.value = currentNote;
  form.append(
    E('p', { class: 'form-note' }, `‘${resort.name}’에 대한 견적·객실·허니문 특전 메모는 이 기기 개인 설정(wedding:v1:preferences)에만 저장되며 2인 동기화에 함께 반영됩니다.`),
    E('label', { class: 'field', for: input.id }, '보홀 리조트 메모 (최대 500자)', input)
  );
  const submit = E('button', { class: 'button', type: 'submit' }, '메모 저장');
  form.append(E('div', { class: 'form-actions' }, button('취소', ctx.requestClose, 'button quiet'), submit));
  let saving = false;
  form.addEventListener('submit', async event => {
    event.preventDefault();
    if (saving) return;
    saving = true;
    submit.disabled = true;
    try {
      const nextNotes = { ...getBoholResortNotes(ctx) };
      const val = input.value.trim();
      if (val) nextNotes[resort.id] = val;
      else delete nextNotes[resort.id];
      const saved = await ctx.queuePreference(() => ctx.savePrefs({ ...ctx.getPrefs(), boholResortNotes: nextNotes }));
      if (saved) {
        ctx.closeDialog();
        ctx.render();
        ctx.toast(val ? `‘${resort.name}’ 메모를 저장했습니다.` : `‘${resort.name}’ 메모를 지웠습니다.`);
      }
    } catch (error) {
      ctx.toast(error.message, true);
    } finally {
      saving = false;
      submit.disabled = false;
    }
  });
  if (ctx.showDialog(`📝 ${resort.name} 개인 메모`, form)) {
    ctx.setEditorState({ isDirty: () => saving || input.value !== currentNote, isSaving: () => saving });
  }
}

function openBoholResortCompareModal(ctx, favResorts, noteMap) {
  if (!ctx?.showDialog || !favResorts.length) return;
  const cols = favResorts.slice(0, 3);
  const rows = [
    ['권역 · TAG 거리', r => `${r.areaLabel} (${r.fromTag})`],
    ['등급 · 타입', r => r.tier],
    ['핵심 시설 · 특징', r => r.highlight],
    ['객실 · 추천 포인트', r => `${r.roomTip} — ${r.bestFor}`],
    ['내 개인 메모', r => String(noteMap?.[r.id] || '').trim() || '미입력'],
    ['공식 링크', r => externalLink('공식 홈페이지 ↗', r.url, 'text-button small')]
  ];
  const body = E('div', { class: 'bohol-compare-modal' },
    E('p', { class: 'form-note' }, favResorts.length > 3
      ? `관심 리조트 ${favResorts.length}곳 중 상위 3곳을 나란히 비교합니다. 다른 후보를 비교하려면 관심 표시를 조정해 주세요.`
      : `선택한 보홀 팡라오 관심 리조트 ${cols.length}곳의 위치·등급·특징·개인 메모를 한눈에 비교합니다.`),
    E('div', { class: 'cebu-table-wrap', role: 'region', 'aria-label': '보홀 관심 리조트 나란히 비교표' },
      E('table', { class: 'cebu-data-table bohol-compare-table' },
        E('thead', {}, E('tr', {},
          E('th', { scope: 'col' }, '비교 항목'),
          ...cols.map(r => E('th', { scope: 'col', 'data-bohol-compare-col': r.id }, r.name)))),
        E('tbody', {}, rows.map(([label, getter]) => E('tr', {},
          E('th', { scope: 'row' }, label),
          ...cols.map(r => E('td', {}, getter(r)))))))),
    E('div', { class: 'form-actions' },
      button('📋 관심 리조트 카톡·여행사 복사', () => ctx.copyTextToClipboard(
        buildBoholFavoriteResortsText(cols.map(r => r.id), noteMap),
        `보홀 관심 리조트 ${cols.length}곳 비교 요약을 복사했습니다.`,
        '보홀 관심 리조트 복사'
      ), 'button'),
      button('닫기', ctx.closeDialog, 'button quiet')));
  ctx.showDialog(`⚖️ 보홀 팡라오 관심 리조트 비교 (${cols.length}곳)`, body);
}

export function renderBoholDirectHub(ctx, { onFocusTrip } = {}) {
  const favSet = new Set(getBoholResortFavorites(ctx));
  const noteMap = getBoholResortNotes(ctx);
  const subTabs = [
    ['courses', '🗓️ 4박6일 · 하나팩 4등급'],
    ['flights', '✈️ 직항·T라운지·TAG'],
    ['resorts', `🏨 팡라오 리조트 (${BOHOL_DIRECT_RESORTS.length})${favSet.size ? ` · ♥${favSet.size}` : ''}`],
    ['spots', '🐢 선택관광 USD·2026규정'],
    ['transit', '🚕 교통·맛집·쇼핑'],
    ['safety', `🏥 고객센터·병원·체크 (${BOHOL_DIRECT_CHECKLIST.length})`]
  ];

  const renderHanaTierDrawer = () => E('details', { class: 'cebu-sub-drawer bohol-sub-drawer', 'data-bohol-hana-tiers': 'true', open: true },
    E('summary', { class: 'cebu-sub-drawer-summary' },
      E('span', {}, '📦 하나투어 보홀 4등급 한눈에 비교 (프리미엄 · 스탠다드 · 스마트초이스 · 에어텔+)'),
      E('span', { class: 'spec-chip highlight' }, '2026-12 공식 기준')),
    E('div', { class: 'cebu-sub-drawer-body' },
      E('div', { class: 'cebu-table-wrap is-sticky-first-col', role: 'region', 'aria-label': '하나투어 보홀 패키지 4등급 비교표' },
        E('table', { class: 'cebu-data-table bohol-hana-tier-table' },
          E('thead', {}, E('tr', {},
            E('th', { scope: 'col' }, '하나투어 상품 등급'),
            E('th', { scope: 'col' }, '참고 2인 예산'),
            E('th', { scope: 'col' }, '쇼핑 · 옵션 · 가이드경비'),
            E('th', { scope: 'col' }, '여행자보험 · T라운지'),
            E('th', { scope: 'col' }, '핵심 특징'))),
          E('tbody', {}, HANATOUR_BOHOL_INFO.tiers.map(t => E('tr', { 'data-hana-tier': t.key },
            E('th', { scope: 'row' }, t.name, E('div', { class: 'small muted' }, t.badge)),
            E('td', {}, E('strong', {}, t.priceBand)),
            E('td', {}, `${t.shopping} · ${t.options}`, E('div', { class: 'small muted' }, t.guideTip)),
            E('td', {}, t.insurance, E('div', { class: 'small muted' }, t.tLounge)),
            E('td', {}, t.summary)))))),
      E('p', { class: 'small muted' }, '※ 위 금액은 2026-12-21 하나투어 공개 보홀 4박 6일 상품 기반 참고 범위(확정 견적 아님)입니다. 실제 2027년 6월 출발가·특전은 고객센터(1577-1233) 또는 공식 홈페이지에서 확인하세요.')));

  const renderHanaDeadlinesBlock = () => {
    const milestones = buildHanaContractMilestones();
    return E('div', { class: 'bohol-deadlines-box', 'data-bohol-deadlines': 'true', role: 'region', 'aria-label': '하나투어 보홀 계약 및 출국 마감일 D-Day 타임라인' },
      E('div', { class: 'bohol-deadlines-head' },
        E('div', {},
          E('strong', {}, '⏰ 2027-06-06 출발 기준 · 계약·취소·출국 핵심 마감일 4단계'),
          E('p', { class: 'small muted' }, '무료 취소 기한(D-121)·잔금(D-30)·고래상어 사전신청(D-7)·eTravel(D-3)을 캘린더에 한 번에 등록해 두세요.')),
        E('button', {
          type: 'button',
          class: 'button quiet small-copy-btn',
          'data-bohol-deadlines-ics': 'true',
          onclick: () => downloadBoholMilestonesIcs(ctx)
        }, '📅 마감일 4건 캘린더(.ics)')),
      E('div', { class: 'bohol-deadlines-grid' }, milestones.map(ms => E('article', {
        class: 'bohol-deadline-card' + (ms.status === 'urgent' ? ' is-urgent' : ms.status === 'passed' ? ' is-passed' : ''),
        'data-bohol-deadline': ms.id
      },
        E('div', { class: 'bohol-deadline-top' },
          E('span', { class: 'spec-chip highlight' }, `${ms.stage} · ${ms.date.slice(5).replace('-', '.')}(${ms.weekday})`),
          E('strong', { class: 'bohol-deadline-dday' }, ms.ddayText)),
        E('strong', { class: 'small' }, ms.title),
        E('p', { class: 'small muted' }, ms.detail)))));
  };

  const renderHanaContractDrawer = (openByDefault = false) => E('details', { class: 'cebu-sub-drawer bohol-sub-drawer', 'data-bohol-hana-contract': 'true', open: openByDefault },
    E('summary', { class: 'cebu-sub-drawer-summary' },
      E('span', {}, '📜 하나투어 계약금(30만/인) · 특별약관 · 핵심 마감일 D-Day (121일 전 환급)'),
      E('span', { class: 'spec-chip' }, '2027.02.05 마감')),
    E('div', { class: 'cebu-sub-drawer-body' },
      renderHanaDeadlinesBlock(),
      E('div', { class: 'bohol-hana-contract-grid' }, HANATOUR_BOHOL_INFO.contractTerms.map(c => E('article', { class: 'cebu-info-card' },
        E('strong', {}, c.label),
        E('p', { class: 'small' }, c.detail)))),
      E('p', { class: 'small bohol-alert-banner' }, `${HANATOUR_BOHOL_INFO.contact.safetyPay} · ${HANATOUR_BOHOL_INFO.contact.hCare}`)));

  const renderCoursesPane = () => {
    const active = BOHOL_DIRECT_SUBCOURSES.find(c => c.key === boholCourseVariant) || BOHOL_DIRECT_SUBCOURSES[0];
    return E('div', { class: 'bohol-pane' },
      renderHanaTierDrawer(),
      renderHanaContractDrawer(false),
      E('div', { class: 'bohol-variant-tabs', role: 'group', 'aria-label': '보홀 4박 6일 테마 일정 선택' },
        BOHOL_DIRECT_SUBCOURSES.map(c => {
          const pressed = c.key === active.key;
          return E('button', {
            type: 'button',
            class: 'bohol-variant-btn' + (pressed ? ' is-active' : ''),
            'data-bohol-variant': c.key,
            'aria-pressed': String(pressed),
            onclick: () => { boholCourseVariant = c.key; writeUiState('boholCourseVariant', c.key); ctx.render(); }
          },
            E('strong', {}, c.label),
            E('span', { class: 'small' }, `${c.ratio} · ${c.stay}`));
        })),
      E('div', { class: 'bohol-course-summary' },
        E('div', {},
          E('div', { class: 'bohol-course-head-line' },
            E('h3', { class: 'bohol-itinerary-title' }, active.label),
            E('span', { class: 'spec-chip highlight' }, active.badge)),
          E('p', { class: 'small muted' }, `${active.stay} · ${active.ratio} · 추천: ${active.bestFor}`)),
        E('div', { class: 'bohol-direct-actions' },
          E('button', {
            type: 'button',
            class: 'button quiet small-copy-btn bohol-detail-toggle',
            'data-bohol-course-expand': 'true',
            'aria-pressed': String(boholCourseDetailMode),
            onclick: () => { boholCourseDetailMode = !boholCourseDetailMode; ctx.render(); }
          }, boholCourseDetailMode ? '요약으로 접기 ▲' : '전체 시간표 펼치기 ▼'),
          button('📋 이 테마 일정표 복사', () => ctx.copyTextToClipboard(
            buildBoholDirectItineraryText(active.key),
            `보홀 하나투어 ${active.label} 일정표를 복사했습니다.`,
            '보홀 일정표 복사'
          ), 'button quiet small-copy-btn'))),
      E('ol', { class: 'bohol-day-grid' }, active.days.map(d => {
        const firstTime = d.slots[0]?.[0] || '';
        const lastTime = d.slots[d.slots.length - 1]?.[0] || '';
        const timeRange = firstTime && lastTime && firstTime !== lastTime ? `${firstTime.split('~')[0]}~${lastTime.split('~').pop()}` : firstTime;
        return E('li', { class: 'bohol-day-card' },
          E('details', { class: 'bohol-day-details', open: boholCourseDetailMode },
            E('summary', { class: 'bohol-day-summary' },
              E('div', { class: 'bohol-day-head' },
                E('span', { class: 'spec-chip highlight' }, d.day),
                E('strong', {}, d.title)),
              E('div', { class: 'bohol-day-preview small muted' },
                E('span', {}, `${timeRange ? `🕒 ${timeRange} · ` : ''}일정 ${d.slots.length}구간 · 🌧️ 우천 대안 포함`),
                E('span', { class: 'bohol-day-chevron', 'aria-hidden': 'true' }, '시간표 ▾'))),
            E('div', { class: 'bohol-day-body' },
              E('ul', { class: 'bohol-slot-list' }, d.slots.map(([time, text]) => E('li', { class: 'bohol-slot-card' },
                E('span', { class: 'bohol-slot-time' }, time),
                E('span', { class: 'small' }, text)))),
              E('p', { class: 'small muted bohol-rain-note' }, `🌧️ 우천 대안: ${d.rainPlan}`))));
      })));
  };

  const renderFlightsPane = () => E('div', { class: 'bohol-pane' },
    E('div', { class: 'bohol-alert-stack' }, BOHOL_DIRECT_FLIGHTS.alerts.map(msg =>
      E('p', { class: 'small bohol-alert-banner' }, msg))),
    E('article', { class: 'cebu-info-card bohol-hana-tlounge-card', 'data-bohol-tlounge': 'true' },
      E('div', { class: 'cebu-info-card-head' },
        E('strong', {}, HANATOUR_BOHOL_INFO.tLounge.title),
        E('span', { class: 'spec-chip direct' }, '가이드 일괄 예약 · 공항 1분')),
      E('p', { class: 'small' }, E('strong', {}, '무료 혜택: '), HANATOUR_BOHOL_INFO.tLounge.freeBenefit),
      E('p', { class: 'small' }, E('strong', {}, '이용 동선: '), HANATOUR_BOHOL_INFO.tLounge.flow),
      E('p', { class: 'small muted' }, `${HANATOUR_BOHOL_INFO.tLounge.paidExtras} · ${HANATOUR_BOHOL_INFO.tLounge.note}`)),
    E('h3', { class: 'bohol-subhead' }, '🛫 하나투어 보홀(TAG) 직항 항공사 · 미팅 장소 비교 (참고)'),
    E('div', { class: 'cebu-table-wrap is-sticky-first-col', role: 'region', 'aria-label': '한국 보홀 직항 항공사 비교표' },
      E('table', { class: 'cebu-data-table bohol-flights-table' },
        E('thead', {}, E('tr', {},
          E('th', { scope: 'col' }, '항공사 · 출발'),
          E('th', { scope: 'col' }, '노선 · 편명'),
          E('th', { scope: 'col' }, '참고 운항 시각'),
          E('th', { scope: 'col' }, '수하물 (참고)'),
          E('th', { scope: 'col' }, '2026-12 상태 · 미팅 팁'))),
        E('tbody', {}, BOHOL_DIRECT_FLIGHTS.airlines.map(a => E('tr', {},
          E('th', { scope: 'row' }, a.carrier),
          E('td', {}, a.route),
          E('td', {}, a.schedule),
          E('td', {}, a.baggage),
          E('td', {}, E('strong', {}, a.status), ' — ', a.note)))))),
    E('h3', { class: 'bohol-subhead' }, '🏢 보홀 팡라오 국제공항(TAG) 핵심 3가지'),
    E('div', { class: 'cebu-budget-tier-grid' }, BOHOL_DIRECT_FLIGHTS.airportFacts.map(f => E('article', { class: 'cebu-info-card' },
      E('strong', {}, f.title),
      E('p', { class: 'small' }, f.body)))),
    E('details', { class: 'cebu-sub-drawer bohol-sub-drawer' },
      E('summary', { class: 'cebu-sub-drawer-summary' },
        E('span', {}, '🛬 TAG 공항 입국 5단계 & 출국 5단계 절차 (900 PHP 확인 데스크 필수!)'),
        E('span', { class: 'spec-chip' }, '10단계 보기')),
      E('div', { class: 'cebu-sub-drawer-body' },
        E('div', { class: 'cebu-practical-grid' },
          E('div', { class: 'cebu-timeline-box' },
            E('strong', {}, '🛬 TAG 도착 · 입국 5단계'),
            E('ol', { class: 'cebu-timeline-strip' }, BOHOL_DIRECT_FLIGHTS.arrivalSteps.map(s => E('li', { class: 'small' }, s)))),
          E('div', { class: 'cebu-timeline-box' },
            E('strong', {}, '🛫 TAG 출국 5단계 (900 PHP 확인 데스크 필수!)'),
            E('ol', { class: 'cebu-timeline-strip' }, BOHOL_DIRECT_FLIGHTS.departureSteps.map(s => E('li', { class: 'small' }, s))))))),
    E('details', { class: 'cebu-sub-drawer bohol-sub-drawer' },
      E('summary', { class: 'cebu-sub-drawer-summary' },
        E('span', {}, '🌙 6/10(목) 12시 체크아웃 ~ 새벽 출국 (T라운지 · 레이트체크아웃 · 스파 비교)'),
        E('span', { class: 'spec-chip' }, '3가지 옵션')),
      E('div', { class: 'cebu-sub-drawer-body' },
        E('div', { class: 'cebu-budget-tier-grid' }, BOHOL_DIRECT_FLIGHTS.halfDayOptions.map(o => E('article', { class: 'cebu-info-card' },
          E('strong', {}, o.title),
          E('p', { class: 'small cebu-resort-budget' }, o.cost),
          E('p', { class: 'small muted' }, `추천: ${o.bestFor}`),
          E('p', { class: 'small' }, o.detail)))))));

  const renderResortsPane = () => {
    const areas = [
      ['all', `전체 (${BOHOL_DIRECT_RESORTS.length})`],
      ['alona', `알로나 (${BOHOL_DIRECT_RESORTS.filter(r => r.area === 'alona').length})`],
      ['dumaluan', `두말루안·볼로드 (${BOHOL_DIRECT_RESORTS.filter(r => r.area === 'dumaluan').length})`],
      ['doljo', `돌호 (${BOHOL_DIRECT_RESORTS.filter(r => r.area === 'doljo').length})`],
      ['danao', `다나오 (${BOHOL_DIRECT_RESORTS.filter(r => r.area === 'danao').length})`]
    ];
    const favResorts = BOHOL_DIRECT_RESORTS.filter(r => favSet.has(r.id));
    const rows = BOHOL_DIRECT_RESORTS.filter(r =>
      (boholResortArea === 'all' || r.area === boholResortArea) &&
      (!boholResortFavOnly || favSet.has(r.id))
    );
    const activeView = boholResortViewMode || (typeof window !== 'undefined' && window.innerWidth <= 680 ? 'cards' : 'table');
    const favBtn = r => {
      const isFav = favSet.has(r.id);
      return E('button', {
        type: 'button',
        class: 'button quiet small-copy-btn bohol-resort-fav-btn' + (isFav ? ' is-active' : ''),
        'data-bohol-resort-fav': r.id,
        'aria-pressed': String(isFav),
        'aria-label': `${r.name} 관심 리조트 ${isFav ? '해제' : '저장'}`,
        onclick: () => toggleBoholResortFavorite(ctx, r)
      }, isFav ? '♥ 관심' : '♡ 관심');
    };
    const noteBtn = r => {
      const hasNote = Boolean((noteMap[r.id] || '').trim());
      return E('button', {
        type: 'button',
        class: 'button quiet small-copy-btn bohol-resort-note-btn' + (hasNote ? ' is-active' : ''),
        'data-bohol-resort-note': r.id,
        onclick: () => openBoholResortNoteModal(ctx, r)
      }, hasNote ? '📝 메모 수정' : '📝 메모');
    };
    return E('div', { class: 'bohol-pane' },
      E('div', { class: 'bohol-resort-toolbar' },
        E('div', { class: 'trip-quick-filters bohol-area-filters', role: 'group', 'aria-label': '보홀 팡라오 리조트 권역 필터' },
          ...areas.map(([key, label]) => E('button', {
            type: 'button',
            class: 'button quiet trip-filter-chip',
            'data-bohol-area': key,
            'aria-pressed': String(boholResortArea === key),
            onclick: () => { boholResortArea = key; ctx.render(); }
          }, label)),
          E('button', {
            type: 'button',
            class: 'button quiet trip-filter-chip',
            'data-bohol-fav-filter': 'true',
            'aria-pressed': String(boholResortFavOnly),
            onclick: () => { boholResortFavOnly = !boholResortFavOnly; ctx.render(); }
          }, `♥ 관심만 (${favSet.size})`)),
        E('div', { class: 'density-toggle', role: 'group', 'aria-label': '보홀 리조트 보기 방식' },
          E('button', {
            type: 'button',
            class: 'density-btn' + (activeView === 'table' ? ' is-active' : ''),
            'data-bohol-resort-view': 'table',
            'aria-pressed': String(activeView === 'table'),
            onclick: () => { boholResortViewMode = 'table'; writeUiState('boholResortViewMode', 'table'); ctx.render(); }
          }, '📊 비교표'),
          E('button', {
            type: 'button',
            class: 'density-btn' + (activeView === 'cards' ? ' is-active' : ''),
            'data-bohol-resort-view': 'cards',
            'aria-pressed': String(activeView === 'cards'),
            onclick: () => { boholResortViewMode = 'cards'; writeUiState('boholResortViewMode', 'cards'); ctx.render(); }
          }, '🃏 카드'))),
      favResorts.length
        ? E('div', { class: 'bohol-fav-summary-bar', role: 'region', 'aria-label': '보홀 관심 리조트 비교 및 공유 도구' },
          E('span', { class: 'small' }, E('strong', {}, `♥ 관심 리조트 ${favResorts.length}곳 선택됨`), ` · ${favResorts.slice(0, 3).map(r => r.name.split(' (')[0]).join(' / ')}${favResorts.length > 3 ? ` 외 ${favResorts.length - 3}곳` : ''}`),
          E('div', { class: 'bohol-direct-actions' },
            favResorts.length >= 2
              ? E('button', {
                type: 'button',
                class: 'button small-copy-btn',
                'data-bohol-fav-compare': 'true',
                onclick: () => openBoholResortCompareModal(ctx, favResorts, noteMap)
              }, `⚖️ ${Math.min(favResorts.length, 3)}곳 나란히 비교`)
              : E('span', { class: 'small muted' }, '1곳 더 관심 표시하면 나란히 비교 가능'),
            E('button', {
              type: 'button',
              class: 'button quiet small-copy-btn',
              'data-bohol-fav-copy': 'true',
              onclick: () => ctx.copyTextToClipboard(
                buildBoholFavoriteResortsText(favResorts.map(r => r.id), noteMap),
                `보홀 관심 리조트 ${favResorts.length}곳 요약을 복사했습니다.`,
                '보홀 관심 리조트 복사'
              )
            }, '📋 관심 후보 카톡 복사')))
        : null,
      !rows.length
        ? E('div', { class: 'no-results-box' },
          E('p', { class: 'no-results' }, boholResortFavOnly ? '아직 관심 표시한 보홀 리조트가 없습니다. ♡ 관심 버튼으로 후보를 모아 보세요.' : '조건에 맞는 보홀 리조트가 없습니다.'),
          button('전체 리조트 보기', () => { boholResortArea = 'all'; boholResortFavOnly = false; ctx.render(); }, 'button quiet'))
        : activeView === 'table'
          ? E('div', { class: 'cebu-table-wrap is-sticky-first-col', role: 'region', 'aria-label': '보홀 팡라오 10대 리조트 비교표' },
            E('table', { class: 'cebu-data-table bohol-resort-table' },
              E('thead', {}, E('tr', {},
                E('th', { scope: 'col' }, '리조트명'),
                E('th', { scope: 'col' }, '권역 · TAG 거리'),
                E('th', { scope: 'col' }, '등급 · 하나투어 연계'),
                E('th', { scope: 'col' }, '핵심 시설 · 디포짓/유의'),
                E('th', { scope: 'col' }, '객실 · 추천 포인트'))),
              E('tbody', {}, rows.map(r => {
                const savedNote = (noteMap[r.id] || '').trim();
                const pkgJumpBtn = r.hanaPackageId && onFocusTrip
                  ? E('button', {
                    type: 'button',
                    class: 'text-button small bohol-resort-pkg-btn',
                    'data-bohol-resort-pkg': r.hanaPackageId,
                    onclick: () => onFocusTrip(r.hanaPackageId)
                  }, `📦 ${r.hanaPackageLabel || '하나투어 패키지'} 보기 →`)
                  : null;
                return E('tr', { 'data-bohol-resort': r.id, class: favSet.has(r.id) ? 'is-bohol-fav' : '' },
                  E('th', { scope: 'row' },
                    E('div', { class: 'cebu-resort-row-name' }, r.name),
                    E('div', { class: 'cebu-table-links bohol-resort-table-actions' },
                      externalLink('공식 ↗', r.url, 'text-button'),
                      favBtn(r),
                      noteBtn(r))),
                  E('td', {}, `${r.areaLabel} (${r.fromTag})`),
                  E('td', {},
                    E('div', {}, r.tier),
                    pkgJumpBtn ? E('div', { class: 'bohol-resort-pkg-wrap' }, pkgJumpBtn) : null),
                  E('td', {}, r.highlight),
                  E('td', {},
                    r.roomTip,
                    E('div', { class: 'small muted' }, r.bestFor),
                    savedNote ? E('div', { class: 'small bohol-resort-note-preview' }, `📝 ${savedNote}`) : null));
              }))))
          : E('div', { class: 'cebu-resort-grid bohol-resort-grid' }, rows.map(r => {
            const savedNote = (noteMap[r.id] || '').trim();
            return E('article', { class: 'cebu-info-card bohol-resort-card' + (favSet.has(r.id) ? ' is-bohol-fav' : ''), 'data-bohol-resort': r.id },
              E('div', { class: 'cebu-info-card-head' },
                E('strong', {}, r.name),
                E('span', { class: 'spec-chip' }, r.fromTag)),
              E('p', { class: 'small cebu-resort-budget' }, `${r.areaLabel} · ${r.tier}`),
              E('p', { class: 'small' }, E('strong', {}, '특징: '), r.highlight),
              E('p', { class: 'small muted' }, E('strong', {}, '객실·추천: '), `${r.roomTip} — ${r.bestFor}`),
              savedNote ? E('p', { class: 'small bohol-resort-note-preview' }, `📝 내 메모: ${savedNote}`) : null,
              E('div', { class: 'cebu-resort-actions bohol-resort-actions' },
                favBtn(r),
                noteBtn(r),
                r.hanaPackageId && onFocusTrip
                  ? E('button', {
                    type: 'button',
                    class: 'button quiet small-copy-btn bohol-resort-pkg-btn',
                    'data-bohol-resort-pkg': r.hanaPackageId,
                    onclick: () => onFocusTrip(r.hanaPackageId)
                  }, `📦 ${r.hanaPackageLabel || '패키지'} →`)
                  : null,
                externalLink('공식 홈페이지 ↗', r.url, 'button quiet small-copy-btn')));
          })),
      E('p', { class: 'small bohol-alert-banner' }, BOHOL_RESORT_NOTE));
  };

  const renderSpotsPane = () => E('div', { class: 'bohol-pane' },
    E('details', { class: 'cebu-sub-drawer bohol-sub-drawer', 'data-bohol-hana-options': 'true', open: true },
      E('summary', { class: 'cebu-sub-drawer-summary' },
        E('span', {}, `💵 하나투어 공식 보홀 선택관광 USD 요금표 (${HANATOUR_BOHOL_INFO.optionalTours.length}종 · 미참여 시 자유일정)`),
        E('span', { class: 'spec-chip highlight' }, '2026-12 공식 기준')),
      E('div', { class: 'cebu-sub-drawer-body' },
        E('div', { class: 'cebu-table-wrap is-sticky-first-col', role: 'region', 'aria-label': '하나투어 보홀 공식 선택관광 USD 가격표' },
          E('table', { class: 'cebu-data-table bohol-hana-options-table' },
            E('thead', {}, E('tr', {},
              E('th', { scope: 'col' }, '선택관광'),
              E('th', { scope: 'col' }, '1인 공식가 (참고)'),
              E('th', { scope: 'col' }, '소요 시간'),
              E('th', { scope: 'col' }, '구성 · 유의'),
              E('th', { scope: 'col' }, '기상 불가 시 대체'))),
            E('tbody', {}, HANATOUR_BOHOL_INFO.optionalTours.map(opt => E('tr', {},
              E('th', { scope: 'row' }, opt.name),
              E('td', {}, E('strong', {}, opt.price)),
              E('td', {}, opt.duration),
              E('td', {}, opt.detail),
              E('td', {}, opt.weatherFallback)))))),
        E('p', { class: 'small muted' }, HANATOUR_BOHOL_INFO.optionalRule))),
    E('p', { class: 'small bohol-alert-banner' },
      '🆕 2026 보홀 핵심 변경 2가지: ① 버진아일랜드(Puntod) 2026.02.03 재개장 — 모래톱 상점 금지(물·간식 지참), 2시간당 250명 제한, 산호친화 선크림 검사. ② 보홀 고래상어(릴라 등) 2026.11 재개 추진 — 하나투어 선택 시 출발 7일 전 사전신청 필수!'),
    E('div', { class: 'cebu-table-wrap is-sticky-first-col', role: 'region', 'aria-label': '보홀 핵심 투어 및 명소 11곳 최신 표' },
      E('table', { class: 'cebu-data-table bohol-spots-table' },
        E('thead', {}, E('tr', {},
          E('th', { scope: 'col' }, '명소 · 투어'),
          E('th', { scope: 'col' }, '운영 시간'),
          E('th', { scope: 'col' }, '하나투어 / 참고 요금'),
          E('th', { scope: 'col' }, '2026 상태'),
          E('th', { scope: 'col' }, '실전 팁 · 규정'))),
        E('tbody', {}, BOHOL_DIRECT_SPOTS.map(sp => E('tr', {},
          E('th', { scope: 'row' }, sp.name, E('div', { class: 'small muted' }, sp.kind)),
          E('td', {}, sp.hours),
          E('td', {}, E('strong', {}, sp.fee)),
          E('td', {}, sp.status),
          E('td', {}, sp.tip)))))));

  const renderTransitPane = () => E('div', { class: 'bohol-pane' },
    E('p', { class: 'small cebu-tip-callout' }, BOHOL_DIRECT_TRANSIT.ruleCallout),
    E('div', { class: 'cebu-table-wrap is-sticky-first-col', role: 'region', 'aria-label': '보홀 팡라오 주요 이동 구간 참고 요금표' },
      E('table', { class: 'cebu-data-table' },
        E('thead', {}, E('tr', {},
          E('th', { scope: 'col' }, '이동 구간'),
          E('th', { scope: 'col' }, '소요 시간'),
          E('th', { scope: 'col' }, '이동 수단'),
          E('th', { scope: 'col' }, '패키지 포함 / 참고 요금'))),
        E('tbody', {}, BOHOL_DIRECT_TRANSIT.routes.map(rt => E('tr', {},
          E('th', { scope: 'row' }, rt.route),
          E('td', {}, rt.time),
          E('td', {}, rt.mode),
          E('td', {}, rt.cost)))))),
    E('p', { class: 'small bohol-alert-banner' }, BOHOL_DIRECT_TRANSIT.moneyTip),
    E('h3', { class: 'bohol-subhead' }, `🍽️ 보홀 팡라오 검증 맛집 ${BOHOL_DIRECT_DINING.length}선 (2026-12 영업 확인)`),
    E('div', { class: 'cebu-dining-grid' }, BOHOL_DIRECT_DINING.map(d => E('article', { class: 'cebu-info-card' },
      E('div', { class: 'cebu-info-card-head' },
        E('strong', {}, d.name),
        E('span', { class: 'spec-chip' }, d.tag)),
      E('p', { class: 'small muted' }, `${d.area} · ${d.hours}`),
      E('p', { class: 'small' }, d.note)))),
    E('details', { class: 'cebu-sub-drawer bohol-sub-drawer', open: true },
      E('summary', { class: 'cebu-sub-drawer-summary' },
        E('span', {}, `🛍️ 보홀 쇼핑 · 마트 거점 ${BOHOL_DIRECT_MALLS.length}곳 (🆕 2026.09 로빈슨 마트 · 모아토 · 알투라스 · ICM · BQ몰)`),
        E('span', { class: 'spec-chip' }, `${BOHOL_DIRECT_MALLS.length}곳`)),
      E('div', { class: 'cebu-sub-drawer-body' },
        E('div', { class: 'cebu-practical-grid' }, BOHOL_DIRECT_MALLS.map(m => E('article', { class: 'cebu-info-card' },
          E('div', { class: 'cebu-info-card-head' },
            E('strong', {}, m.name),
            E('span', { class: 'spec-chip' }, `${m.area} · ${m.hours}`)),
          E('p', { class: 'small' }, m.note)))))));

  const renderBoholSafetyPane = () => {
    const checkedSet = new Set(getBoholDirectChecks(ctx));
    const doneCount = BOHOL_DIRECT_CHECKLIST.filter((_, idx) => checkedSet.has(`bohol-chk-${idx + 1}`)).length;
    return E('div', { class: 'bohol-pane' },
      E('h3', { class: 'bohol-subhead' }, '📞 하나투어 고객센터 · H-care 24h & 보홀 긴급 연락처'),
      E('div', { class: 'cebu-emergency-grid bohol-emergency-grid' },
        BOHOL_SHARED_EMERGENCY_FALLBACKS.map(c => renderBoholEmergencyCard(c, 'bohol-hospital-card'))),
      renderHanaContractDrawer(true),
      E('h3', { class: 'bohol-subhead' }, '🏥 보홀 탁빌라란 24시간 병원 3곳 (팡라오 30~40분)'),
      E('div', { class: 'cebu-emergency-grid bohol-emergency-grid' }, BOHOL_DIRECT_HOSPITALS.map(c => renderBoholEmergencyCard(c, 'bohol-hospital-card'))),
      E('div', { class: 'bohol-checklist-head' },
        E('h3', { class: 'bohol-subhead' }, `✅ 하나투어 · 보홀 4박 6일 출발·계약 체크리스트 ${BOHOL_DIRECT_CHECKLIST.length}선`),
        E('span', { class: 'spec-chip highlight' }, `${doneCount}/${BOHOL_DIRECT_CHECKLIST.length} 완료`)),
      E('p', { class: 'small muted' }, '체크 상태는 이 브라우저 개인 설정(wedding:v1:preferences)에만 저장되며 2인 동기화에 함께 반영됩니다. 공개 사이트에는 올라가지 않습니다.'),
      E('ol', { class: 'bohol-checklist' }, BOHOL_DIRECT_CHECKLIST.map((item, idx) => {
        const checkId = `bohol-chk-${idx + 1}`;
        const inputId = `bohol-direct-${checkId}`;
        const isChecked = checkedSet.has(checkId);
        return E('li', { class: 'bohol-checklist-row' + (isChecked ? ' is-checked' : '') },
          E('input', {
            type: 'checkbox',
            id: inputId,
            class: 'cebu-roadmap-checkbox',
            checked: isChecked,
            'data-bohol-check': checkId,
            onchange: () => toggleBoholDirectCheck(ctx, checkId)
          }),
          E('label', { for: inputId, class: 'small' }, `${idx + 1}. ${item}`));
      })),
      E('div', { class: 'bohol-official-links' },
        E('span', { class: 'small muted' }, '하나투어 · 보홀 공식 링크: '),
        ...BOHOL_DIRECT_OFFICIAL_LINKS.map(([label, href]) => externalLink(`${label} ↗`, href, 'button quiet small-copy-btn'))));
  };

  const paneNode = boholSubTab === 'flights'
    ? renderFlightsPane()
    : boholSubTab === 'resorts'
      ? renderResortsPane()
      : boholSubTab === 'spots'
        ? renderSpotsPane()
        : boholSubTab === 'transit'
          ? renderTransitPane()
          : boholSubTab === 'safety'
            ? renderBoholSafetyPane()
            : renderCoursesPane();

  const renderPanglaoRouteMap = () => {
    const areaCounts = {
      alona: BOHOL_DIRECT_RESORTS.filter(r => r.area === 'alona').length,
      dumaluan: BOHOL_DIRECT_RESORTS.filter(r => r.area === 'dumaluan').length,
      doljo: BOHOL_DIRECT_RESORTS.filter(r => r.area === 'doljo').length,
      danao: BOHOL_DIRECT_RESORTS.filter(r => r.area === 'danao').length
    };
    const jumpZone = (tab, area = '') => {
      boholSubTab = tab;
      boholMapManualOverride = null;
      if (area) {
        boholResortArea = area;
        boholResortFavOnly = false;
      }
      ctx.render();
      document.querySelector(`.bohol-sub-tab[data-bohol-tab="${tab}"]`)?.scrollIntoView({ behavior: 'instant', inline: 'center', block: 'nearest' });
    };
    const makePin = ({ zone, tab, area, x, y, title, sub, active = false, hub = false }) => {
      const w = hub ? 132 : 124;
      const h = 38;
      const g = S('g', {
        class: 'bohol-map-pin' + (active ? ' is-active' : '') + (hub ? ' is-hub' : ''),
        role: 'button',
        tabindex: '0',
        'data-bohol-map-zone': zone,
        'aria-label': `${title} (${sub}) 보기`
      },
        S('rect', { x: String(x - w / 2), y: String(y - h / 2), width: String(w), height: String(h), rx: '10', class: 'bohol-pin-box' }),
        S('text', { x: String(x), y: String(y - 2), 'text-anchor': 'middle', class: 'bohol-pin-title' }, title),
        S('text', { x: String(x), y: String(y + 12), 'text-anchor': 'middle', class: 'bohol-pin-sub' }, sub)
      );
      const go = () => jumpZone(tab, area);
      g.addEventListener('click', go);
      g.addEventListener('keydown', ev => { if (ev.key === 'Enter' || ev.key === ' ') { ev.preventDefault(); go(); } });
      return g;
    };

    const svg = S('svg', {
      class: 'bohol-panglao-svg',
      viewBox: '0 0 680 184',
      role: 'img',
      'aria-label': '보홀 팡라오 섬 TAG 공항 기준 4대 리조트 권역 및 해양·육상 투어 동선 미니맵'
    },
      S('rect', { x: '4', y: '4', width: '672', height: '176', rx: '14', class: 'bohol-map-ocean' }),
      S('rect', { x: '132', y: '20', width: '356', height: '144', rx: '46', class: 'bohol-map-island' }),
      S('rect', { x: '518', y: '18', width: '148', height: '148', rx: '24', class: 'bohol-map-mainland' }),
      S('circle', { cx: '66', cy: '134', r: '24', class: 'bohol-map-islet' }),
      S('line', { x1: '488', y1: '86', x2: '518', y2: '86', class: 'bohol-map-bridge' }),
      S('text', { x: '310', y: '158', 'text-anchor': 'middle', class: 'bohol-map-watermark' }, 'PANGLAO ISLAND · 팡라오 섬'),
      S('text', { x: '592', y: '158', 'text-anchor': 'middle', class: 'bohol-map-watermark' }, 'BOHOL 본섬'),
      S('line', { x1: '310', y1: '48', x2: '200', y2: '52', class: 'bohol-map-route' }),
      S('line', { x1: '310', y1: '48', x2: '214', y2: '120', class: 'bohol-map-route' }),
      S('line', { x1: '310', y1: '48', x2: '326', y2: '122', class: 'bohol-map-route' }),
      S('line', { x1: '310', y1: '48', x2: '434', y2: '116', class: 'bohol-map-route' }),
      S('line', { x1: '214', y1: '120', x2: '72', y2: '130', class: 'bohol-map-route is-sea' }),
      S('line', { x1: '376', y1: '48', x2: '590', y2: '78', class: 'bohol-map-route' }),
      makePin({ zone: 'flights', tab: 'flights', x: 310, y: 44, title: '✈️ TAG · T라운지', sub: '공항 1분 · 900 PHP', active: boholSubTab === 'flights', hub: true }),
      makePin({ zone: 'doljo', tab: 'resorts', area: 'doljo', x: 184, y: 50, title: `🌅 돌호 (${areaCounts.doljo}곳)`, sub: '차 15~20분 · 선셋', active: boholSubTab === 'resorts' && boholResortArea === 'doljo' }),
      makePin({ zone: 'danao', tab: 'resorts', area: 'danao', x: 204, y: 120, title: `🌿 다나오 (${areaCounts.danao}곳)`, sub: '차 10분 · 비그랜드', active: boholSubTab === 'resorts' && boholResortArea === 'danao' }),
      makePin({ zone: 'alona', tab: 'resorts', area: 'alona', x: 326, y: 120, title: `🏖️ 알로나 (${areaCounts.alona}곳)`, sub: '차 10분 · 헤난', active: boholSubTab === 'resorts' && boholResortArea === 'alona' }),
      makePin({ zone: 'dumaluan', tab: 'resorts', area: 'dumaluan', x: 448, y: 112, title: `🌴 두말루안 (${areaCounts.dumaluan}곳)`, sub: '차 15분 · 사우스팜', active: boholSubTab === 'resorts' && boholResortArea === 'dumaluan' }),
      makePin({ zone: 'balicasag', tab: 'spots', x: 70, y: 128, title: '🐢 발리카삭', sub: '보트 30분 · 호핑', active: boholSubTab === 'spots' }),
      makePin({ zone: 'inland', tab: 'spots', x: 592, y: 80, title: '🐒 육상 투어', sub: '차 1~1.5h · 초콜릿힐', active: boholSubTab === 'spots' })
    );

    const isMobileVp = typeof window !== 'undefined' && window.innerWidth <= 680;
    const autoMapOpen = !isMobileVp && (boholSubTab === 'courses' || boholSubTab === 'resorts');
    const isMapOpen = boholMapManualOverride !== null ? boholMapManualOverride : autoMapOpen;
    const mapDrawer = E('details', { class: 'cebu-sub-drawer bohol-map-drawer', open: isMapOpen },
      E('summary', { class: 'cebu-sub-drawer-summary' },
        E('span', {}, '🗺️ 팡라오 섬 동선 & 4대 리조트 권역 미니맵 (권역 클릭 시 리조트 바로 필터)'),
        E('span', { class: 'spec-chip direct' }, isMapOpen ? '공항 → 10~15분' : '클릭해 미니맵 펼치기')),
      E('div', { class: 'cebu-sub-drawer-body bohol-map-body' },
        E('div', { class: 'diagram-toolbar-row bohol-map-toolbar' },
          E('p', { class: 'diagram-scroll-hint small muted', 'aria-hidden': 'true' }, '← 좌우로 밀어 전체 보기 →'),
          E('button', {
            type: 'button',
            class: 'button quiet small-copy-btn diagram-zoom-btn',
            'data-diagram-zoom': 'bohol-map',
            'aria-label': '팡라오 섬 동선 미니맵 크게 보기',
            onclick: () => openDiagramZoomModal(ctx, '보홀 팡라오 섬 동선 & 4대 리조트 권역 미니맵', svg, 'TAG 공항·T라운지 기준으로 돌호·다나오·알로나·두말루안 리조트와 발리카삭·육상 투어 동선을 한눈에 볼 수 있어요.')
          }, '🔍 크게 보기')),
        E('div', { class: 'diagram-svg-wrap' }, svg)));
    mapDrawer.addEventListener('toggle', () => {
      if (!mapDrawer.isConnected) return;
      if (mapDrawer.open !== isMapOpen) boholMapManualOverride = mapDrawer.open;
    });
    return mapDrawer;
  };

  const renderBoholSearchBar = () => {
    const hits = boholSearchQuery.trim() ? searchBoholDirectGuide(boholSearchQuery) : [];
    const input = E('input', {
      type: 'search',
      id: 'bohol-guide-search',
      class: 'bohol-guide-search-input',
      value: boholSearchQuery,
      placeholder: '보홀·하나투어 가이드 빠른 검색 (예: T라운지, 디포짓, 로빈슨, 고래상어, 1577, 121일)…',
      'aria-label': '보홀 하나투어 완전정복 가이드 내부 검색'
    });
    input.addEventListener('input', () => {
      const pos = input.selectionStart ?? input.value.length;
      boholSearchQuery = input.value;
      ctx.render();
      requestAnimationFrame(() => {
        const el = document.getElementById('bohol-guide-search');
        if (el) {
          el.focus({ preventScroll: true });
          try { el.setSelectionRange(pos, pos); } catch {}
        }
      });
    });
    const quickTerms = ['T라운지', '디포짓', '로빈슨', '고래상어', '1577'];
    return E('div', { class: 'bohol-guide-search-bar', role: 'search', 'aria-label': '보홀 하나투어 가이드 빠른 검색' },
      E('div', { class: 'bohol-guide-search-row' },
        input,
        boholSearchQuery.trim() ? button('✕ 지우기', () => {
          boholSearchQuery = '';
          ctx.render();
          document.getElementById('bohol-guide-search')?.focus({ preventScroll: true });
        }, 'button quiet small-copy-btn') : null,
        E('div', { class: 'bohol-guide-search-chips', role: 'group', 'aria-label': '추천 검색 키워드' },
          quickTerms.map(term => E('button', {
            type: 'button',
            class: 'button quiet small-copy-btn bohol-search-chip' + (boholSearchQuery.trim() === term ? ' is-active' : ''),
            'data-bohol-quick-term': term,
            onclick: () => {
              boholSearchQuery = boholSearchQuery.trim() === term ? '' : term;
              ctx.render();
              document.getElementById('bohol-guide-search')?.focus({ preventScroll: true });
            }
          }, `#${term}`)))),
      boholSearchQuery.trim()
        ? E('div', { class: 'bohol-search-results', role: 'region', 'aria-label': '보홀 가이드 검색 결과', 'aria-live': 'polite' },
          hits.length
            ? hits.map(h => E('button', {
              type: 'button',
              class: 'bohol-search-hit-item',
              'data-bohol-hit-tab': h.tab,
              onclick: () => {
                boholSubTab = h.tab;
                boholMapManualOverride = null;
                if (h.variant) {
                  boholCourseVariant = h.variant;
                  writeUiState('boholCourseVariant', h.variant);
                }
                if (h.resortArea) {
                  boholResortArea = h.resortArea;
                  boholResortFavOnly = false;
                }
                boholSearchQuery = '';
                ctx.render();
                requestAnimationFrame(() => {
                  const target = h.resortId
                    ? document.querySelector(`[data-bohol-resort="${h.resortId}"]`)
                    : document.querySelector(`.bohol-sub-tab[data-bohol-tab="${h.tab}"]`);
                  target?.scrollIntoView({ behavior: 'smooth', block: 'center' });
                });
              }
            },
              E('span', { class: 'spec-chip' }, h.tabLabel),
              E('strong', {}, h.title),
              E('span', { class: 'small muted' }, h.detail)))
            : E('p', { class: 'small muted bohol-search-empty' }, `“${boholSearchQuery.trim()}”와 일치하는 보홀·하나투어 항목이 없습니다.`))
        : null);
  };

  const subTabBar = enhanceTablistKeyboard(E('div', {
    class: 'bohol-sub-tabs',
    role: 'tablist',
    'aria-label': '보홀 · 하나투어 완전정복 가이드 세부 탭'
  }, subTabs.map(([key, label]) => {
    const selected = boholSubTab === key;
    return E('button', {
      type: 'button',
      role: 'tab',
      class: 'bohol-sub-tab' + (selected ? ' is-active' : ''),
      'data-bohol-tab': key,
      'aria-selected': String(selected),
      tabindex: selected ? '0' : '-1',
      onclick: () => {
        boholSubTab = key;
        boholMapManualOverride = null;
        ctx.render();
        document.querySelector(`.bohol-sub-tab[data-bohol-tab="${key}"]`)?.scrollIntoView({ behavior: 'instant', inline: 'center', block: 'nearest' });
      }
    }, label);
  })));

  return E('section', {
    id: 'bohol-direct-hub',
    class: 'bohol-direct-hub' + (boholHighlighted ? ' is-highlighted' : ''),
    'aria-label': '보홀 단독 · 하나투어 4박 6일 신혼여행 완전정복 가이드'
  },
    E('div', { class: 'bohol-direct-head' },
      E('div', {},
        E('h2', { class: 'cebu-subhead' }, '✈️ 보홀 단독 · 하나투어 4박 6일 완전정복 가이드'),
        E('p', { class: 'small muted' }, `${BOHOL_DIRECT_META.windowLabel} · 페리 없이 공항 10~15분 직행 · ${BOHOL_DIRECT_META.verifiedDate} 검증`)),
      E('div', { class: 'bohol-direct-actions' },
        button('📋 보홀·하나투어 치트시트 복사', () => ctx.copyTextToClipboard(
          buildBoholDirectCheatSheetText(),
          '보홀·하나투어 1장 치트시트를 복사했습니다.',
          '보홀·하나투어 치트시트 복사'
        ), 'button quiet small-copy-btn'),
        button('🖨️ 보홀·하나투어 A4 인쇄', () => printBoholDirectGuide(boholCourseVariant), 'button quiet small-copy-btn'))),
    E('div', { class: 'bohol-kpi-grid' }, BOHOL_DIRECT_OVERVIEW.map(k => E('article', { class: 'bohol-kpi-card' },
      E('span', { class: 'cebu-kpi-label' }, k.label),
      E('strong', { class: 'bohol-kpi-val' }, k.value),
      E('p', { class: 'small muted' }, k.sub)))),
    renderBoholSearchBar(),
    renderPanglaoRouteMap(),
    subTabBar,
    paneNode,
    E('p', { class: 'small muted bohol-disclaimer' }, BOHOL_DIRECT_META.disclaimer));
}
