import { E, button, externalLink, enhanceTablistKeyboard } from './dom.js?v=wedding-features-105';
import { readUiState, writeUiState } from './ui-shell.js?v=wedding-features-105';
import { buildDestinationPrintSheetData, printDestinationDeepGuide } from './guide-print.js?v=wedding-features-105';
import {
  BOHOL_DIRECT_META,
  BOHOL_DIRECT_OVERVIEW,
  BOHOL_DIRECT_FLIGHTS,
  BOHOL_DIRECT_SUBCOURSES,
  BOHOL_DIRECT_RESORTS,
  BOHOL_DIRECT_SPOTS,
  BOHOL_DIRECT_TRANSIT,
  BOHOL_DIRECT_DINING,
  BOHOL_DIRECT_MALLS,
  BOHOL_DIRECT_HOSPITALS,
  BOHOL_DIRECT_CHECKLIST,
  buildBoholDirectItineraryText,
  buildBoholDirectCheatSheetText
} from './bohol-direct-data.js?v=wedding-features-105';
import {
  openBoholDirectGuideState,
  getBoholDirectState as getBoholUiState,
  scrollToBoholDirectHub,
  getBoholDirectChecks,
  getBoholResortFavorites,
  getBoholResortNotes,
  buildBoholDirectPrintConfig,
  buildBoholDirectPrintSheetData,
  renderBoholDirectHub
} from './bohol-direct-ui.js?v=wedding-features-105';
export {
  buildDestinationPrintSheetData,
  printDestinationDeepGuide,
  BOHOL_DIRECT_META,
  BOHOL_DIRECT_OVERVIEW,
  BOHOL_DIRECT_FLIGHTS,
  BOHOL_DIRECT_SUBCOURSES,
  BOHOL_DIRECT_RESORTS,
  BOHOL_DIRECT_SPOTS,
  BOHOL_DIRECT_TRANSIT,
  BOHOL_DIRECT_DINING,
  BOHOL_DIRECT_MALLS,
  BOHOL_DIRECT_HOSPITALS,
  BOHOL_DIRECT_CHECKLIST,
  buildBoholDirectItineraryText,
  buildBoholDirectCheatSheetText,
  scrollToBoholDirectHub,
  getBoholDirectChecks,
  getBoholResortFavorites,
  getBoholResortNotes,
  buildBoholDirectPrintConfig,
  buildBoholDirectPrintSheetData,
  renderBoholDirectHub
};

import {
  CEBU_ZONE_OVERVIEW,
  CEBU_BOHOL_PACKAGE_PATTERNS,
  CEBU_VS_BOHOL_COMPARE,
  CEBU_PACKAGE_CHECKPOINTS,
  CEBU_ROUTE_MAP_HUBS,
  CEBU_RESORT_CATALOG,
  CEBU_SAMPLE_ITINERARIES,
  CEBU_HOPPING_ISLANDS,
  CEBU_ATTRACTIONS_INFO,
  CEBU_TOURS_AND_DINING,
  CEBU_FOOD_DICTIONARY,
  CEBU_SHOPPING_AND_SPA,
  CEBU_TRANSPORT_AND_COSTS,
  CEBU_SAFETY_AND_EMERGENCY,
  CEBU_BOOKING_TIMELINE,
  CEBU_PRACTICAL_GUIDE,
  CEBU_AGENCY_QUESTIONS,
  CEBU_PRINT_CONFIG
} from './cebu-guide-data.js?v=wedding-features-105';
export {
  CEBU_ZONE_OVERVIEW,
  CEBU_BOHOL_PACKAGE_PATTERNS,
  CEBU_VS_BOHOL_COMPARE,
  CEBU_PACKAGE_CHECKPOINTS,
  CEBU_ROUTE_MAP_HUBS,
  CEBU_RESORT_CATALOG,
  CEBU_SAMPLE_ITINERARIES,
  CEBU_HOPPING_ISLANDS,
  CEBU_ATTRACTIONS_INFO,
  CEBU_TOURS_AND_DINING,
  CEBU_FOOD_DICTIONARY,
  CEBU_SHOPPING_AND_SPA,
  CEBU_TRANSPORT_AND_COSTS,
  CEBU_SAFETY_AND_EMERGENCY,
  CEBU_BOOKING_TIMELINE,
  CEBU_PRACTICAL_GUIDE,
  CEBU_AGENCY_QUESTIONS,
  CEBU_PRINT_CONFIG
};

export function buildCebuPrintSheetData(itineraryKey = 'bohol') {
  return buildDestinationPrintSheetData(CEBU_PRINT_CONFIG, itineraryKey);
}

const VALID_TABS = ['resorts', 'itineraries', 'tours', 'dining', 'transport', 'safety', 'checklist'];

let activeTab = 'resorts';
let resortZoneFilter = 'all';
let resortAttrFilter = 'all';
let resortSortBy = 'recommended';
let resortViewMode = readUiState('cebuResortViewMode', 'table', ['table', 'cards']);
let routeMapExpanded = false;
let diningCategoryFilter = 'all';
let selectedItineraryKey = 'bohol';
let courseCSummaryExpanded = false;
let stickySearchOpen = false;
let guideSearchQuery = '';
let deepOpen = true;
let lastAutoOpenState = false;
const subDrawerOpenState = {
  zones: false,
  cebuVsBohol: false,
  hopping: false,
  attractions: false,
  food: false,
  spa: false,
  shopping: false,
  airport: false,
  routes: true,
  prices: false,
  customs: false,
  weather: false,
  phrases: false
};

let stickyNavWatchInstalled = false;
let stickyNavRaf = 0;
function syncCebuStickyNavState() {
  stickyNavRaf = 0;
  if (typeof document === 'undefined') return;
  const nav = document.querySelector('.cebu-sticky-nav');
  if (!nav) return;
  const headerH = parseFloat(getComputedStyle(document.documentElement).getPropertyValue('--site-header-h')) || 0;
  const wasStuck = nav.classList.contains('is-stuck');
  const top = nav.getBoundingClientRect().top;
  const stuck = window.scrollY > 0 && top <= headerH + (wasStuck ? 4 : 2);
  nav.classList.toggle('is-stuck', stuck);
}
function scheduleCebuStickyNavSync() {
  if (typeof window === 'undefined' || stickyNavRaf) return;
  stickyNavRaf = window.requestAnimationFrame(syncCebuStickyNavState);
}
function installCebuStickyNavWatch() {
  if (stickyNavWatchInstalled || typeof window === 'undefined') return;
  stickyNavWatchInstalled = true;
  window.addEventListener('scroll', scheduleCebuStickyNavSync, { passive: true });
  window.addEventListener('resize', scheduleCebuStickyNavSync, { passive: true });
}

function parseResortMinBudgetMan(r) {
  const m = String(r?.budgetBand || '').match(/(\d+)만/);
  return m ? Number(m[1]) : 9999;
}

function parseResortMaxAirportMin(r) {
  const txt = String(r?.airportTime || '');
  if (txt.includes('오션젯') || txt.includes('보홀공항')) return 150;
  const nums = txt.match(/\d+/g);
  return nums && nums.length ? Math.max(...nums.map(Number)) : 99;
}

export function filterAndSortCebuResorts({ zone = 'all', attr = 'all', sort = 'recommended' } = {}) {
  let list = zone === 'all' ? [...CEBU_RESORT_CATALOG] : CEBU_RESORT_CATALOG.filter(r => r.zone === zone);
  if (attr === 'villa') list = list.filter(r => /풀빌라/.test(r.hasVilla || ''));
  else if (attr === 'beach') list = list.filter(r => /비치|해변/.test(r.beachPool || '') && !/전용 비치 없음/.test(r.hasVilla || ''));
  else if (attr === 'near30') list = list.filter(r => parseResortMaxAirportMin(r) <= 30);
  if (sort === 'budget') list.sort((a, b) => parseResortMinBudgetMan(a) - parseResortMinBudgetMan(b));
  else if (sort === 'airport') list.sort((a, b) => parseResortMaxAirportMin(a) - parseResortMaxAirportMin(b));
  return list;
}

export function buildCebuDDayProgress(todayIso = '', checkedIds) {
  const departIso = '2027-06-06';
  const baseIso = todayIso || new Intl.DateTimeFormat('sv-SE', { timeZone: 'Asia/Seoul' }).format(new Date());
  const departMs = Date.parse(`${departIso}T00:00:00+09:00`);
  const todayMs = Date.parse(`${baseIso}T00:00:00+09:00`);
  const daysLeft = Number.isFinite(todayMs) ? Math.ceil((departMs - todayMs) / 86400000) : 180;
  const milestones = [
    { id: 'cebu-rm-d180', stage: 'D-180', label: '패키지·객실 선점', maxDays: 9999, minDays: 91 },
    { id: 'cebu-rm-d90', stage: 'D-90', label: 'NO쇼핑·오션젯 확정', maxDays: 90, minDays: 31 },
    { id: 'cebu-rm-d30', stage: 'D-30', label: '여권·eSIM·Grab', maxDays: 30, minDays: 15 },
    { id: 'cebu-rm-d14', stage: 'D-14', label: '확정서·6/10 0.5박', maxDays: 14, minDays: 4 },
    { id: 'cebu-rm-d3', stage: 'D-3', label: '무료 eTravel QR', maxDays: 3, minDays: 1 },
    { id: 'cebu-rm-depart', stage: '6/6 출발', label: '인천→세부·보홀', maxDays: 0, minDays: -999 }
  ];
  const tracking = Array.isArray(checkedIds);
  const checked = new Set(tracking ? checkedIds : []);
  const steps = milestones.map(m => {
    let dateStatus = 'upcoming';
    if (daysLeft < m.minDays) dateStatus = 'done';
    else if (daysLeft <= m.maxDays) dateStatus = 'current';
    let status = dateStatus;
    if (tracking) {
      if (checked.has(m.id)) status = 'checked';
      else if (dateStatus === 'done') status = 'overdue';
    }
    return { ...m, status, dateStatus };
  });
  const current = steps.find(s => s.dateStatus === 'current') || steps[0];
  const doneCount = steps.filter(s => checked.has(s.id)).length;
  const overdueCount = steps.filter(s => s.status === 'overdue').length;
  return { departIso, daysLeft, current, steps, doneCount, overdueCount, total: steps.length };
}

export function setCebuActiveTab(tabKey = 'resorts') {
  if (VALID_TABS.includes(tabKey)) activeTab = tabKey;
}

export function getCebuActiveTab() {
  return activeTab;
}

export function openBoholDirectGuide(subTab = 'courses', variant = '') {
  activeTab = 'itineraries';
  selectedItineraryKey = 'bohol-direct';
  openBoholDirectGuideState(subTab, variant);
  deepOpen = true;
}

export function getBoholDirectState() {
  const ui = getBoholUiState();
  return { subTab: ui.boholSubTab, variant: ui.boholCourseVariant, resortArea: ui.boholResortArea, selectedItineraryKey };
}

export function searchCebuEncyclopedia(query = '') {
  const q = String(query || '').trim().toLocaleLowerCase();
  if (!q) return [];
  const tokens = q.split(/\s+/).filter(Boolean);
  const hit = text => {
    const lower = String(text || '').toLocaleLowerCase();
    return tokens.every(tok => lower.includes(tok));
  };
  const out = [];
  const push = (tab, badge, title, detail, drawerKey = '', extra = null) => {
    const titleLower = String(title || '').toLocaleLowerCase();
    const primaryTitle = titleLower.replace(/\([^)]*\)/g, ' ');
    const score = tokens.every(tok => primaryTitle.includes(tok))
      ? 3
      : (tokens.every(tok => titleLower.includes(tok)) ? 2 : 1);
    out.push({ tab, badge, title, detail, drawerKey, score, ...(extra || {}) });
  };

  for (const r of CEBU_RESORT_CATALOG) {
    if (hit(`${r.name} ${r.zoneLabel} ${r.tags.join(' ')} ${r.roomPick} ${r.diningSpa} ${r.strength} ${r.beachPool}`)) {
      push('resorts', `🏨 리조트 · ${r.zoneLabel}`, r.name, `${r.airportTime} · ${r.beachPool}`);
    }
  }
  for (const p of CEBU_BOHOL_PACKAGE_PATTERNS) {
    if (hit(`${p.badge} ${p.title} ${p.route} ${p.pros} ${p.caution} 패키지 다구간 보홀`)) {
      push('itineraries', '📦 4박6일 패턴', p.title, p.route);
    }
  }
  for (const it of CEBU_SAMPLE_ITINERARIES) {
    const dayHay = it.days.map(d => `${d.title} ${d.detail}`).join(' ');
    if (hit(`${it.tabLabel} ${it.title} ${it.summary} ${dayHay} 4박6일 패키지`)) {
      push('itineraries', '🗓️ 4박6일 코스', it.title, it.summary);
    }
  }
  for (const cp of CEBU_PACKAGE_CHECKPOINTS) {
    if (hit(`${cp.label} ${cp.detail} 패키지 체크 가이드팁 노쇼핑 노옵션`)) {
      push('checklist', '✅ 패키지 체크', cp.label, cp.detail);
    }
  }
  for (const t of CEBU_TOURS_AND_DINING.tours) {
    if (hit(`${t.name} ${t.area} ${t.costHint} ${t.tip} ${t.squallBackup}`)) {
      push('tours', '🤿 투어', t.name, `${t.area} · ${t.duration}`);
    }
  }
  for (const isl of CEBU_HOPPING_ISLANDS) {
    if (hit(`${isl.island} ${isl.highlight} ${isl.bestFor} ${isl.note} 호핑섬`)) {
      push('tours', '🏝️ 호핑 섬', isl.island, `${isl.boatTime} · ${isl.highlight}`, 'hopping');
    }
  }
  for (const att of CEBU_ATTRACTIONS_INFO) {
    if (hit(`${att.name} ${att.area} ${att.hours} ${att.fee} ${att.tip} 입장료`)) {
      push('tours', '🎟️ 입장료·명소', att.name, `${att.fee} · ${att.hours}`, 'attractions');
    }
  }
  for (const d of CEBU_TOURS_AND_DINING.dining) {
    if (hit(`${d.name} ${d.badge || ''} ${d.area} ${d.note} 미쉐린 맛집`)) {
      push('dining', d.badge || '🍽️ 맛집', d.name, `${d.area} · ${d.hours}`);
    }
  }
  for (const f of CEBU_FOOD_DICTIONARY) {
    if (hit(`${f.name} ${f.taste} ${f.tip} 음식 메뉴`)) {
      push('dining', '🥘 필리핀 음식', f.name, f.taste, 'food');
    }
  }
  for (const m of CEBU_SHOPPING_AND_SPA.malls) {
    if (hit(`${m.name} ${m.area} ${m.note} 쇼핑몰`)) {
      push('dining', '🛍️ 쇼핑몰', m.name, `${m.area}`, 'shopping');
    }
  }
  for (const s of CEBU_SHOPPING_AND_SPA.souvenirs) {
    if (hit(`${s.name} ${s.tip} 기념품 선물`)) {
      push('dining', '🎁 기념품', s.name, s.tip, 'shopping');
    }
  }
  for (const r of CEBU_TRANSPORT_AND_COSTS.routes) {
    if (hit(`${r.route} ${r.mode} ${r.cost} 교통 오션젯 그랩 cclex`)) {
      push('transport', '🚕 이동 구간', r.route, `${r.time} · ${r.cost}`, 'routes');
    }
  }
  for (const tel of CEBU_TRANSPORT_AND_COSTS.telecom) {
    if (hit(`${tel.title} ${tel.body} esim 유심 통신 globe smart`)) {
      push('transport', '📶 통신·eSIM', tel.title, tel.body, 'routes');
    }
  }
  for (const p of CEBU_TRANSPORT_AND_COSTS.localPrices) {
    if (hit(`${p.item} ${p.price} ${p.note} 물가 가격`)) {
      push('transport', '💵 현지 물가', p.item, `${p.price} · ${p.note}`, 'prices');
    }
  }
  for (const t of CEBU_TRANSPORT_AND_COSTS.tippingTable) {
    if (hit(`${t.item} ${t.amount} ${t.note} 팁`)) {
      push('transport', '🪙 적정 팁', t.item, `${t.amount} · ${t.note}`, 'prices');
    }
  }
  for (const k of CEBU_SAFETY_AND_EMERGENCY.koreaCustoms) {
    if (hit(`${k.item} ${k.rule} ${k.note} 면세 세관 관세 주류 담배`)) {
      push('safety', '🛃 한국 귀국 면세', k.item, `${k.rule} · ${k.note}`, 'customs');
    }
  }
  for (const c of CEBU_SAFETY_AND_EMERGENCY.emergencyContacts) {
    if (hit(`${c.name} ${c.phone} ${c.detail} 긴급 영사관 병원 응급실`)) {
      push('safety', '🚨 긴급·병원', c.name, `${c.phone} · ${c.detail}`);
    }
  }
  for (const ph of CEBU_SAFETY_AND_EMERGENCY.phrases) {
    if (hit(`${ph.phrase} ${ph.pron} ${ph.meaning} 회화 세부아노`)) {
      push('safety', '🗣️ 현지 회화', ph.phrase, `${ph.pron} · ${ph.meaning}`, 'phrases');
    }
  }
  for (const b of CEBU_BOOKING_TIMELINE) {
    if (hit(`${b.stage} ${b.title} ${b.detail} 로드맵 예약`)) {
      push('checklist', `📅 ${b.stage}`, b.title, b.detail);
    }
  }
  for (const c of BOHOL_DIRECT_SUBCOURSES) {
    const slotHay = c.days.map(d => `${d.title} ${d.slots.map(([, txt]) => txt).join(' ')}`).join(' ');
    if (hit(`${c.label} ${c.badge} ${c.stay} ${c.summary} ${slotHay} 보홀직항 보홀 직항 tag 4박6일`)) {
      push('itineraries', '✈️ 보홀직항 코스', c.label, `${c.stay} · ${c.ratio}`, '', { boholSubTab: 'courses', boholVariant: c.key });
    }
  }
  for (const a of BOHOL_DIRECT_FLIGHTS.airlines) {
    if (hit(`${a.carrier} ${a.route} ${a.schedule} ${a.status} ${a.note} 보홀직항 보홀 직항 tag 항공 부산 김해`)) {
      push('itineraries', '✈️ 보홀직항 항공', a.carrier, `${a.schedule} · ${a.status}`, '', { boholSubTab: 'flights' });
    }
  }
  for (const r of BOHOL_DIRECT_RESORTS) {
    if (hit(`${r.name} ${r.areaLabel} ${r.tier} ${r.highlight} ${r.roomTip} ${r.bestFor} 보홀직항 리조트 팡라오`)) {
      push('itineraries', `🏨 보홀 · ${r.areaLabel}`, r.name, `${r.fromTag} · ${r.tier}`, '', { boholSubTab: 'resorts' });
    }
  }
  for (const sp of BOHOL_DIRECT_SPOTS) {
    if (hit(`${sp.name} ${sp.kind} ${sp.hours} ${sp.fee} ${sp.status} ${sp.tip} 보홀직항 투어 입장료 2026`)) {
      push('itineraries', '🐢 보홀 투어·규정', sp.name, `${sp.status} · ${sp.fee}`, '', { boholSubTab: 'spots' });
    }
  }
  for (const rt of BOHOL_DIRECT_TRANSIT.routes) {
    if (hit(`${rt.route} ${rt.mode} ${rt.cost} 보홀직항 교통 툭툭 트라이시클 그랩`)) {
      push('itineraries', '🚕 보홀 교통', rt.route, `${rt.time} · ${rt.cost}`, '', { boholSubTab: 'transit' });
    }
  }
  for (const d of BOHOL_DIRECT_DINING) {
    if (hit(`${d.name} ${d.area} ${d.tag} ${d.note} 보홀직항 맛집 알로나`)) {
      push('itineraries', '🍽️ 보홀 맛집', d.name, `${d.area} · ${d.tag}`, '', { boholSubTab: 'transit' });
    }
  }
  for (const m of BOHOL_DIRECT_MALLS) {
    if (hit(`${m.name} ${m.area} ${m.note} 보홀직항 쇼핑 마트`)) {
      push('itineraries', '🛍️ 보홀 쇼핑', m.name, `${m.area} · ${m.hours}`, '', { boholSubTab: 'transit' });
    }
  }
  for (const h of BOHOL_DIRECT_HOSPITALS) {
    if (hit(`${h.name} ${h.phone} ${h.detail} 보홀직항 병원 응급실 긴급`)) {
      push('itineraries', '🏥 보홀 병원', h.name, `${h.phone}`, '', { boholSubTab: 'safety' });
    }
  }
  return out.sort((a, b) => b.score - a.score).slice(0, 18);
}

export function buildCebuItineraryText(key = selectedItineraryKey) {
  const plan = CEBU_SAMPLE_ITINERARIES.find(it => it.key === key) || CEBU_SAMPLE_ITINERARIES[0];
  return [
    `[🇵🇭 세부 신혼여행 추천 일정 · ${plan.title}]`,
    plan.summary,
    '',
    ...plan.days.map(d => `• ${d.day} | ${d.title}\n  - ${d.detail}`),
    '',
    '※ 항공편 시각·6월 현지 날씨(일출 05:22 / 일몰 18:05 · 오후 스콜)에 맞춰 세부 순서를 탄력적으로 조정하세요.'
  ].join('\n');
}

export function buildCebuQuestionsText() {
  return [
    `[🇵🇭 세부 신혼여행 예약 전 필수 상담 질문 ${CEBU_AGENCY_QUESTIONS.length}가지]`,
    ...CEBU_AGENCY_QUESTIONS.map((q, i) => `${i + 1}. ${q}`)
  ].join('\n');
}

export function extractCebuDialNumbers(text = '') {
  const out = [];
  const src = String(text || '');
  for (const m of src.matchAll(/\+\d[\d-]{6,}\d/g)) out.push({ label: m[0], tel: m[0].replace(/-/g, '') });
  if (!out.length) {
    for (const m of src.matchAll(/(?<![\d+])(\d{3})(?!\d)/g)) out.push({ label: m[1], tel: m[1] });
  }
  return out;
}

export function cebuMapSearchUrl(query = '') {
  const q = String(query || '').trim();
  return q ? `https://www.google.com/maps/search/?api=1&query=${encodeURIComponent(q)}` : '';
}

function renderCebuEmergencyCard(c, cardClass = 'cebu-emergency-card') {
  const primary = extractCebuDialNumbers(c.phone);
  const secondary = extractCebuDialNumbers(c.detail).filter(n => n.tel.startsWith('+'));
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
        c.mapQuery ? externalLink('🗺️ 지도·길찾기 ↗', cebuMapSearchUrl(c.mapQuery), 'cebu-tel-chip is-map') : null)
      : null);
}

export function buildCebuEmergencyCardText() {
  return [
    '[🚨 필리핀 세부·보홀 신혼여행 긴급 연락처 · 24시간 병원]',
    ...CEBU_SAFETY_AND_EMERGENCY.emergencyContacts.map(c => `• ${c.name}: ${c.phone} (${c.detail})`),
    '',
    '[🐢 보홀 탁빌라란 24시간 병원]',
    ...BOHOL_DIRECT_HOSPITALS.map(c => `• ${c.name}: ${c.phone} (${c.detail})`),
    '',
    '• 필리핀 무료 공식 eTravel: https://etravel.gov.ph/ (입국 72시간 내 · 외국인 출국 불필요)'
  ].join('\n');
}

export function buildCebuCheatSheetText() {
  return [
    '[🎟️ 필리핀 세부·보홀 신혼여행 핵심 치트시트 (2026-12 검증 · 참고가)]',
    '• 6월 일출 05:22 / 일몰 18:05 (시차 -1시간 · 220V · PHP)',
    '• 입국: 30일 무비자 · 무료 eTravel (etravel.gov.ph, 입국 72h 전 / 외국인 출국 불필요)',
    '• 공항세/통행/항구비: 보홀 TAG 출국 공항세 900 PHP(포함돼도 확인 데스크 필수) · CCLEX 통행료 107 PHP · 오션젯 터미널피 세부 25 PHP / 보홀 30 PHP / 대형캐리어 ~100 PHP',
    '• 주요 입장료: TOPS 100 PHP(IT Park 왕복셔틀+입장 200 PHP) · 레아신전 120/150 PHP · 시라오 140 PHP · 산페드로 50 PHP · 오슬롭 고래상어 1,000+100 PHP · 보홀 초콜릿힐 150 PHP · 나팔링 300 PHP · 히낙다난 50/125 PHP',
    '• 적정 팁: 벨보이/청소 50~100 PHP · 로컬 마사지/호핑 헬퍼 100~200 PHP · 전용차 기사 200~500 PHP · 식당 봉사료 10% 포함 확인',
    '• 한국 귀국 면세: 기본 $800 · 주류 병 수 제한 폐지(총 2L 이하 & $400 이하) · 담배 1보루 · 향수 100mL (생망고·육류 반입 금지)'
  ].join('\n');
}

export function openCebuEmergencyModal(ctx) {
  if (!ctx?.showDialog) return;
  const body = E('div', { class: 'cebu-modal-stack' },
    E('p', { class: 'small muted' }, '현지에서 위급 상황이나 병원 방문이 필요할 때 바로 확인할 수 있는 검증된 세부·보홀 연락처입니다. 출국 전 카톡 나에게 보내기로 복사해 두세요.'),
    E('div', { class: 'cebu-emergency-grid' }, CEBU_SAFETY_AND_EMERGENCY.emergencyContacts.map(c => renderCebuEmergencyCard(c))),
    E('strong', { class: 'bohol-emergency-label' }, '🐢 보홀 팡라오 체류 시 · 탁빌라란 24시간 병원 (차량 30~40분)'),
    E('div', { class: 'cebu-emergency-grid bohol-emergency-grid' }, BOHOL_DIRECT_HOSPITALS.map(c => renderCebuEmergencyCard(c, 'bohol-hospital-card'))),
    E('div', { class: 'page-actions' },
      button('📋 긴급 연락처 복사 (세부 6+보홀 3)', () => ctx.copyTextToClipboard(buildCebuEmergencyCardText(), '세부·보홀 긴급 연락처·병원 정보를 복사했습니다.', '세부·보홀 긴급 연락처 복사'), 'button small-copy-btn'),
      externalLink('무료 공식 eTravel ↗', 'https://etravel.gov.ph/', 'button quiet small-copy-btn'),
      externalLink('주세부 분관 ↗', 'https://overseas.mofa.go.kr/ph-cebu-ko/index.do', 'button quiet small-copy-btn')));
  ctx.showDialog('🚨 필리핀 세부·보홀 긴급 연락처 · 24시 병원', body);
}

export function openCebuCheatSheetModal(ctx) {
  if (!ctx?.showDialog) return;
  const boholExtras = ['나팔링', '히낙다난']
    .map(kw => BOHOL_DIRECT_SPOTS.find(s => s.name.includes(kw)))
    .filter(Boolean)
    .map(s => ({ name: s.name, hours: s.hours, fee: s.fee }));
  const cheatRows = [...CEBU_ATTRACTIONS_INFO, ...boholExtras];
  const body = E('div', { class: 'cebu-modal-stack' },
    E('p', { class: 'small muted' }, '현지에서 자주 꺼내 보는 세부·보홀 입장료·TAG 공항세·적정 팁·한국 귀국 면세 핵심만 1장에 압축했습니다. (2026 기준 · 확정가 아님)'),
    E('p', { class: 'small bohol-alert-banner' }, '🧾 보홀 팡라오(TAG) 출국 공항세: 1인 900 PHP (국내선 350 PHP · 항공권 포함돼도 체크인 후 왼편 확인 데스크 도장·티켓 부착 필수) · 오션젯 터미널피 세부 25 / 보홀 30 PHP'),
    E('h2', { class: 'cebu-subhead' }, `🎟️ 세부·보홀 주요 관광지 입장료 (${cheatRows.length}곳 · 현금)`),
    E('div', { class: 'cebu-table-wrap' },
      E('table', { class: 'cebu-data-table' },
        E('thead', {}, E('tr', {}, E('th', { scope: 'col' }, '명소'), E('th', { scope: 'col' }, '운영'), E('th', { scope: 'col' }, '참고 입장료'))),
        E('tbody', {}, cheatRows.map(a => E('tr', {},
          E('th', { scope: 'row' }, a.name),
          E('td', {}, a.hours),
          E('td', {}, E('strong', {}, a.fee))))))),
    E('h2', { class: 'cebu-subhead' }, '🪙 필리핀 적정 팁 & 한국 귀국 면세'),
    E('div', { class: 'cebu-practical-grid' },
      E('article', { class: 'cebu-info-card' },
        E('strong', {}, '🪙 현지 적정 팁 (PHP)'),
        E('ul', { class: 'core-guide-list' }, CEBU_TRANSPORT_AND_COSTS.tippingTable.map(t => E('li', { class: 'small' }, `${t.item}: `, E('strong', {}, t.amount))))),
      E('article', { class: 'cebu-info-card' },
        E('strong', {}, '🛃 한국 귀국 면세 · 검역'),
        E('ul', { class: 'core-guide-list' }, CEBU_SAFETY_AND_EMERGENCY.koreaCustoms.map(k => E('li', { class: 'small' }, `${k.item}: `, E('strong', {}, k.rule)))))),
    E('div', { class: 'page-actions' },
      button('📋 핵심 치트시트 복사', () => ctx.copyTextToClipboard(buildCebuCheatSheetText(), '세부·보홀 핵심 치트시트를 복사했습니다.', '세부·보홀 치트시트 복사'), 'button small-copy-btn'),
      button('🖨️ 세부·보홀 가이드 A4 인쇄 / PDF', () => printDestinationDeepGuide(CEBU_PRINT_CONFIG, selectedItineraryKey), 'button quiet small-copy-btn')));
  ctx.showDialog('🎟️ 세부·보홀 입장료 · 팁 · 면세 1장 치트시트', body);
}

function svgEl(tag, attrs = {}, text = '') {
  const el = document.createElementNS('http://www.w3.org/2000/svg', tag);
  for (const [k, v] of Object.entries(attrs)) el.setAttribute(k, String(v));
  if (text) el.textContent = text;
  return el;
}

function renderCebuGoldenClockBar() {
  const slots = [
    { cls: 'is-dawn', time: '05:22', label: '일출·조식', flex: 12 },
    { cls: 'is-sea', time: '08~13시', label: '맑은 오전 · 호핑·해양투어', flex: 34 },
    { cls: 'is-squall', time: '14~16시', label: '스콜 · 스파·휴식·몰', flex: 20 },
    { cls: 'is-sunset', time: '17~18시', label: '18:05 선셋·스냅', flex: 14 },
    { cls: 'is-night', time: '19~21시', label: '미쉐린·TOPS 야경', flex: 20 }
  ];
  return E('div', { class: 'cebu-visual-strip cebu-clock-strip', 'aria-label': '6월 세부 하루 골든타임 리듬' },
    E('div', { class: 'cebu-strip-head' },
      E('strong', { class: 'small' }, '☀️ 6월 세부 하루 골든타임 시계 (낮 12.7시간 · 오후 스콜 회피)'),
      E('span', { class: 'small muted' }, '해양은 오전 · 스파/쇼핑은 14~16시')),
    E('div', { class: 'cebu-clock-bar' },
      slots.map(s => E('div', { class: `cebu-clock-seg ${s.cls}`, style: `flex:${s.flex}` },
        E('span', { class: 'cebu-clock-time' }, s.time),
        E('span', { class: 'cebu-clock-label' }, s.label)))));
}

function renderCebu6n7dStrip(activePlan) {
  return E('div', { class: 'cebu-visual-strip cebu-6n7d-strip', 'aria-label': `${activePlan.tabLabel} 4박 6일 한눈에 흐름` },
    E('div', { class: 'cebu-strip-head' },
      E('strong', { class: 'small' }, `🗓️ ${activePlan.tabLabel} · 4박 6일 한눈에 흐름`),
      E('span', { class: 'spec-chip highlight' }, `${activePlan.staySplit} · ${activePlan.ratio}`)),
    E('ol', { class: 'cebu-6n7d-track is-6day' }, activePlan.days.map((d, idx) => {
      const shortDay = d.day.split(' ')[0];
      const shortTitle = d.title.split('·')[0].trim();
      const tone = idx === 0 || idx === activePlan.days.length - 1 ? 'is-flight' : idx === activePlan.days.length - 2 ? 'is-lastday' : 'is-stay';
      return E('li', { class: `cebu-6n7d-cell ${tone}` },
        E('span', { class: 'cebu-6n7d-day' }, shortDay),
        E('strong', { class: 'cebu-6n7d-title' }, shortTitle));
    })));
}

function getCebuRoadmapChecks(ctx) {
  const list = ctx?.getPrefs?.()?.cebuRoadmapChecks;
  return Array.isArray(list) ? list : [];
}

async function toggleCebuRoadmapCheck(ctx, stepId) {
  if (!ctx?.savePrefs || !ctx?.getPrefs) return;
  const prefs = ctx.getPrefs();
  const next = new Set(getCebuRoadmapChecks(ctx));
  if (next.has(stepId)) next.delete(stepId);
  else next.add(stepId);
  const ok = await ctx.savePrefs({ ...prefs, cebuRoadmapChecks: [...next] });
  ctx.render();
  if (ok) {
    requestAnimationFrame(() => document.querySelector(`[data-cebu-roadmap="${stepId}"]`)?.focus({ preventScroll: true }));
  } else {
    ctx.toast?.('예약 진행 체크를 저장하지 못했습니다. 브라우저 저장 공간을 확인해 주세요.', true);
  }
}

function renderCebuDDayBar(ctx) {
  const prog = buildCebuDDayProgress('', getCebuRoadmapChecks(ctx));
  const dLabel = prog.daysLeft > 0 ? `D-${prog.daysLeft}` : prog.daysLeft === 0 ? 'D-DAY' : `D+${Math.abs(prog.daysLeft)}`;
  const statusText = { checked: '완료', overdue: '시기 지남 · 미완료', current: '지금 할 단계', upcoming: '예정', done: '지난 단계' };
  return E('div', { class: 'cebu-visual-strip cebu-dday-strip', 'aria-label': '세부·보홀 출발 D-Day 6단계 진행 바' },
    E('div', { class: 'cebu-strip-head' },
      E('strong', { class: 'small' }, `⏱️ 2027-06-06 출발 준비 로드맵 (${dLabel})`),
      E('span', { class: 'spec-chip highlight' }, `지금 단계: ${prog.current.stage} · ${prog.current.label}`),
      E('span', { class: 'spec-chip cebu-dday-count' + (prog.doneCount === prog.total ? ' is-complete' : '') }, `✅ 예약 완료 ${prog.doneCount}/${prog.total}`),
      prog.overdueCount ? E('span', { class: 'spec-chip cebu-dday-overdue-chip' }, `⚠️ 놓친 단계 ${prog.overdueCount}`) : null),
    E('ol', { class: 'cebu-dday-track' }, prog.steps.map(step => E('li', {
      class: `cebu-dday-step is-${step.status}${step.dateStatus === 'current' ? ' is-now' : ''}`,
      title: `${step.stage} · ${step.label} — ${statusText[step.status] || ''}`
    },
      E('span', { class: 'cebu-dday-stage' }, step.status === 'checked' ? `✓ ${step.stage}` : step.status === 'overdue' ? `⚠️ ${step.stage}` : step.stage),
      E('span', { class: 'cebu-dday-label' }, step.label)))));
}

export function renderCebuRouteMap(ctx, { onSelectHub, onOpenBohol } = {}) {
  const activateHub = hub => {
    if (!hub) return;
    if (hub.zone) {
      activeTab = 'resorts';
      resortZoneFilter = resortZoneFilter === hub.zone ? 'all' : hub.zone;
    } else if (hub.course) {
      activeTab = 'itineraries';
      selectedItineraryKey = hub.course;
    }
    deepOpen = true;
    onSelectHub?.(hub);
    ctx.render();
    document.querySelector('.cebu-sticky-nav')?.scrollIntoView({ behavior: 'smooth', block: 'nearest' });
  };

  const svg = svgEl('svg', {
    class: 'cebu-route-svg',
    viewBox: '0 0 760 232',
    role: 'img',
    'aria-label': '세부·보홀 5대 핵심 권역 소요시간 동선 요약 지도 (권역 핀 클릭 가능)'
  });

  svg.append(
    svgEl('rect', { x: 0, y: 0, width: 760, height: 232, rx: 14, class: 'cebu-map-sea' }),
    svgEl('path', { d: 'M150,20 C215,20 252,60 250,114 C248,162 218,208 148,216 C108,220 86,196 92,158 C98,118 112,66 150,20 Z', class: 'cebu-map-land' }),
    svgEl('path', { d: 'M338,62 C392,46 468,50 494,84 C514,110 486,144 426,144 C368,144 320,120 338,62 Z', class: 'cebu-map-land is-mactan' }),
    svgEl('path', { d: 'M576,118 C628,100 712,110 726,152 C738,188 688,218 624,212 C572,206 544,154 576,118 Z', class: 'cebu-map-land is-bohol' }),
    svgEl('line', { x1: 398, y1: 100, x2: 472, y2: 70, class: 'cebu-map-route' }),
    svgEl('line', { x1: 398, y1: 100, x2: 454, y2: 130, class: 'cebu-map-route' }),
    svgEl('line', { x1: 398, y1: 100, x2: 222, y2: 88, class: 'cebu-map-route is-bridge' }),
    svgEl('path', { d: 'M234,106 Q415,164 594,162', fill: 'none', class: 'cebu-map-route is-ferry' }),
    svgEl('path', { d: 'M398,100 Q282,178 154,190', fill: 'none', class: 'cebu-map-route is-long' })
  );

  const routeBadges = [
    [306, 86, 'CCLEX 30~45분'],
    [438, 162, '오션젯 페리 2시간'],
    [258, 176, '보홀 직항·연계']
  ];
  for (const [bx, by, label] of routeBadges) {
    svg.append(
      svgEl('rect', { x: bx - 52, y: by - 10, width: 104, height: 19, rx: 9.5, class: 'cebu-map-pill-bg' }),
      svgEl('text', { x: bx, y: by + 3, 'text-anchor': 'middle', class: 'cebu-map-pill-txt' }, label)
    );
  }

  svg.append(
    svgEl('circle', { cx: 398, cy: 100, r: 10, class: 'cebu-map-pin is-airport' }),
    svgEl('text', { x: 398, y: 104, 'text-anchor': 'middle', class: 'cebu-map-pin-icon' }, '✈'),
    svgEl('text', { x: 398, y: 80, 'text-anchor': 'middle', class: 'cebu-map-hub-title' }, 'MCIA 공항(CEB)')
  );

  const pins = [
    { id: 'punta', x: 474, y: 70, lx: 570, ly: 58, title: '푼타엔가뇨', sub: '20~25분 · 샹그릴라/쉐라톤' },
    { id: 'maribago', x: 456, y: 130, lx: 536, ly: 120, title: '마리바고', sub: '20~30분 · 크림슨/플랜테이션' },
    { id: 'city', x: 214, y: 88, lx: 118, ly: 68, title: '세부시티·TOPS', sub: '누스타·미쉐린·아얄라' },
    { id: 'bohol', x: 610, y: 162, lx: 676, ly: 174, title: '보홀 팡라오 (TAG)', sub: '사우스팜·아모리타·헤난·비그랜드' },
    { id: 'south', x: 152, y: 190, lx: 152, ly: 212, title: '오슬롭·보홀 연계', sub: '고래상어·발리카삭' }
  ];
  for (const p of pins) {
    const hub = CEBU_ROUTE_MAP_HUBS.find(h => h.id === p.id);
    const isActive = (activeTab === 'resorts' && resortZoneFilter === p.id) || (activeTab === 'itineraries' && p.id === 'south' && selectedItineraryKey === 'bohol-direct');
    const g = svgEl('g', {
      class: 'cebu-map-node' + (isActive ? ' is-active' : ''),
      role: 'button',
      tabindex: '0',
      'data-cebu-svg-hub': p.id,
      'aria-label': `${p.title} (${p.sub}) 필터 적용`
    });
    g.append(
      svgEl('circle', { cx: p.x, cy: p.y, r: 15, class: 'cebu-map-hit' }),
      svgEl('circle', { cx: p.x, cy: p.y, r: isActive ? 8 : 6.5, class: 'cebu-map-pin' + (isActive ? ' is-active' : '') }),
      svgEl('text', { x: p.lx, y: p.ly, 'text-anchor': 'middle', class: 'cebu-map-node-title' }, p.title),
      svgEl('text', { x: p.lx, y: p.ly + 13, 'text-anchor': 'middle', class: 'cebu-map-node-sub' }, p.sub)
    );
    g.addEventListener('click', () => activateHub(hub));
    g.addEventListener('keydown', ev => {
      if (ev.key === 'Enter' || ev.key === ' ') {
        ev.preventDefault();
        activateHub(hub);
      }
    });
    svg.append(g);
  }

  const dday = buildCebuDDayProgress();
  const dTag = dday.daysLeft > 0 ? `D-${dday.daysLeft}` : 'D-DAY';

  return E('section', { class: 'cebu-route-map-card' + (routeMapExpanded ? '' : ' is-collapsed'), 'aria-label': '세부·보홀 5대 권역 동선 한눈에 지도' },
    E('div', { class: 'cebu-route-map-head' },
      E('div', { class: 'cebu-route-map-head-left' },
        E('strong', { class: 'cebu-route-map-title' }, '🗺️ 세부 · 보홀 5대 권역 한눈에 동선 지도'),
        E('span', { class: 'small muted' }, '핀·권역 클릭 시 해당 리조트·4박 6일 일정으로 즉시 필터')),
      E('div', { class: 'cebu-route-map-head-right' },
        E('span', { class: 'spec-chip highlight' }, `${dTag} · ${dday.current.stage} ${dday.current.label}`),
        button(routeMapExpanded ? '지도 접기 ▲' : '동선 지도 펼치기 ▼', () => {
          routeMapExpanded = !routeMapExpanded;
          ctx.render();
        }, 'text-button small cebu-map-toggle-btn'))),
    routeMapExpanded
      ? E('div', { class: 'cebu-route-map-layout' },
        E('div', { class: 'cebu-route-svg-wrap' }, svg),
        E('div', { class: 'cebu-route-hub-chips', role: 'group', 'aria-label': '세부·보홀 권역 바로 이동' },
          CEBU_ROUTE_MAP_HUBS.map(h => {
            const pressed = (h.zone && activeTab === 'resorts' && resortZoneFilter === h.zone)
              || (h.course && activeTab === 'itineraries' && selectedItineraryKey === h.course);
            return E('button', {
              type: 'button',
              class: 'cebu-route-hub-btn' + (pressed ? ' is-active' : ''),
              'data-cebu-map-hub': h.id,
              'aria-pressed': String(Boolean(pressed)),
              onclick: () => activateHub(h)
            },
              E('div', { class: 'cebu-route-hub-top' },
                E('strong', {}, h.label),
                E('span', { class: 'cebu-route-hub-time' }, h.time)),
              E('span', { class: 'small' }, h.spots));
          })))
      : null,
    E('div', { class: 'cebu-mini-rhythm-strip' },
      E('span', { class: 'small' }, '☀️ ', E('strong', {}, '6월 세부·보홀 하루 리듬'), ' · 05:22 일출 → 08~13시 해양(맑음) → 14~16시 스콜(스파·몰) → 18:05 선셋 → 19~21시 야경'),
      E('div', { class: 'bohol-rhythm-links' },
        button('✈️ 보홀 직항(TAG) 가이드 →', () => {
          if (onOpenBohol) { onOpenBohol('courses'); return; }
          openBoholDirectGuide('courses');
          ctx.render();
          scrollToBoholDirectHub('smooth');
        }, 'text-button small'),
        button('🗓️ 4박6일 패키지 동선 →', () => {
          activeTab = 'itineraries';
          ctx.render();
          document.querySelector('.cebu-sticky-nav')?.scrollIntoView({ behavior: 'smooth', block: 'nearest' });
        }, 'text-button small'))));
}

export function renderCebuDeepGuideBody(ctx, { onFocusTrip, onOpenPacking, onToggleCompareTrip, onOpenBohol } = {}) {
  const jumpToBohol = (subTab = 'courses', variant = '') => {
    if (onOpenBohol) {
      onOpenBohol(subTab, variant);
      return;
    }
    openBoholDirectGuide(subTab, variant);
    ctx.render();
    scrollToBoholDirectHub('smooth');
  };
  const tabs = [
    ['resorts', `🏨 리조트 (${CEBU_RESORT_CATALOG.length})`],
    ['itineraries', `🗓️ 4박6일 (${CEBU_SAMPLE_ITINERARIES.length})`],
    ['tours', `🤿 투어·섬·입장료`],
    ['dining', `🍽️ 미쉐린·음식·쇼핑`],
    ['transport', `✈️ 공항·오션젯·물가`],
    ['safety', `🛂 입국·면세·긴급`],
    ['checklist', `📅 패키지체크·질문 (${CEBU_AGENCY_QUESTIONS.length})`]
  ];

  const zoneButtons = [
    ['all', `전체 (${CEBU_RESORT_CATALOG.length})`],
    ['punta', `세부 푼타엔가뇨 (${CEBU_RESORT_CATALOG.filter(r => r.zone === 'punta').length})`],
    ['maribago', `세부 마리바고 (${CEBU_RESORT_CATALOG.filter(r => r.zone === 'maribago').length})`],
    ['city', `세부시티·SRP (${CEBU_RESORT_CATALOG.filter(r => r.zone === 'city').length})`],
    ['bohol', `🐢 보홀 팡라오 (${CEBU_RESORT_CATALOG.filter(r => r.zone === 'bohol').length})`]
  ];

  const attrButtons = [
    ['all', '속성 전체'],
    ['villa', `🏡 풀빌라 (${filterAndSortCebuResorts({ zone: resortZoneFilter, attr: 'villa' }).length})`],
    ['beach', `🏖️ 전용 비치 (${filterAndSortCebuResorts({ zone: resortZoneFilter, attr: 'beach' }).length})`],
    ['near30', `🚐 세부공항 30분 내 (${filterAndSortCebuResorts({ zone: resortZoneFilter, attr: 'near30' }).length})`]
  ];

  const subDrawer = (key, title, badgeText, ...children) => E('details', {
    class: 'cebu-sub-drawer',
    'data-cebu-drawer': key,
    'data-managed-open': 'true',
    open: Boolean(subDrawerOpenState[key]),
    ontoggle: ev => {
      if (ev.currentTarget.isConnected) subDrawerOpenState[key] = ev.currentTarget.open;
    }
  },
    E('summary', { class: 'cebu-sub-drawer-summary' },
      E('span', {}, title),
      badgeText ? E('span', { class: 'spec-chip' }, badgeText) : null),
    E('div', { class: 'cebu-sub-drawer-body' }, ...children));

  const renderResortsTab = () => {
    const filtered = filterAndSortCebuResorts({ zone: resortZoneFilter, attr: resortAttrFilter, sort: resortSortBy });
    const comparedIds = new Set(ctx.getPrefs?.()?.tripCompare || []);
    const sortSelect = E('select', {
      id: 'cebu-resort-sort',
      class: 'cebu-inline-select',
      'aria-label': '세부·보홀 리조트 정렬'
    }, [
      ['recommended', '추천순'],
      ['budget', '예산 낮은순'],
      ['airport', '공항 가까운순']
    ].map(([val, label]) => E('option', { value: val }, label)));
    sortSelect.value = resortSortBy;
    sortSelect.addEventListener('change', () => {
      resortSortBy = sortSelect.value;
      ctx.render();
    });

    const compareBtn = r => {
      if (!onToggleCompareTrip || !r.linkedTripId) return null;
      const inCmp = comparedIds.has(r.linkedTripId);
      return E('button', {
        type: 'button',
        class: 'text-button cebu-table-cmp-btn' + (inCmp ? ' is-compared' : ''),
        'data-cebu-resort-compare': r.linkedTripId,
        'aria-pressed': String(inCmp),
        onclick: () => onToggleCompareTrip(r.linkedTripId, r.name)
      }, inCmp ? '✓ 비교중' : '⚖️ 비교담기');
    };

    return E('div', { class: 'cebu-deep-pane' },
      E('div', { class: 'cebu-itinerary-head cebu-section-bar' },
        E('h2', { class: 'cebu-subhead' }, `🏨 세부 · 보홀 패키지 검증 리조트 (${filtered.length}/${CEBU_RESORT_CATALOG.length}곳)`),
        E('div', { class: 'cebu-resort-toolbar-right' },
          sortSelect,
          E('div', { class: 'density-toggle', role: 'group', 'aria-label': '세부·보홀 리조트 보기 방식' },
            E('button', {
              type: 'button',
              class: 'density-btn' + (resortViewMode === 'table' ? ' is-active' : ''),
              'data-cebu-resort-view': 'table',
              'aria-pressed': String(resortViewMode === 'table'),
              onclick: () => { resortViewMode = 'table'; writeUiState('cebuResortViewMode', 'table'); ctx.render(); }
            }, '📊 비교표'),
            E('button', {
              type: 'button',
              class: 'density-btn' + (resortViewMode === 'cards' ? ' is-active' : ''),
              'data-cebu-resort-view': 'cards',
              'aria-pressed': String(resortViewMode === 'cards'),
              onclick: () => { resortViewMode = 'cards'; writeUiState('cebuResortViewMode', 'cards'); ctx.render(); }
            }, '🃏 카드')))),
      E('div', { class: 'cebu-resort-filter-stack' },
        E('div', { class: 'trip-quick-filters cebu-zone-filters', role: 'group', 'aria-label': '세부·보홀 리조트 권역 필터' },
          zoneButtons.map(([key, label]) => E('button', {
            type: 'button',
            class: 'button quiet trip-filter-chip',
            'data-cebu-zone': key,
            'aria-pressed': String(resortZoneFilter === key),
            onclick: () => { resortZoneFilter = key; deepOpen = true; ctx.render(); }
          }, label))),
        E('div', { class: 'trip-quick-filters cebu-attr-filters', role: 'group', 'aria-label': '세부·보홀 리조트 조건 필터' },
          attrButtons.map(([key, label]) => E('button', {
            type: 'button',
            class: 'button quiet trip-filter-chip',
            'data-cebu-attr': key,
            'aria-pressed': String(resortAttrFilter === key),
            onclick: () => { resortAttrFilter = resortAttrFilter === key && key !== 'all' ? 'all' : key; deepOpen = true; ctx.render(); }
          }, label)),
          (resortZoneFilter !== 'all' || resortAttrFilter !== 'all' || resortSortBy !== 'recommended')
            ? button('✕ 초기화', () => { resortZoneFilter = 'all'; resortAttrFilter = 'all'; resortSortBy = 'recommended'; ctx.render(); }, 'filter-reset-chip')
            : null)),
      filtered.length
        ? (resortViewMode === 'table'
          ? E('div', { class: 'cebu-table-wrap is-sticky-first-col', role: 'region', 'aria-label': '세부·보홀 검증 리조트 14선 비교표' },
            E('table', { class: 'cebu-data-table cebu-resort-table' },
              E('thead', {}, E('tr', {},
                E('th', { scope: 'col' }, '리조트명'),
                E('th', { scope: 'col' }, '권역 · 이동'),
                E('th', { scope: 'col' }, '비치 · 수영장'),
                E('th', { scope: 'col' }, '객실 · 풀빌라'),
                E('th', { scope: 'col' }, '체크인/아웃'),
                E('th', { scope: 'col' }, '참고 예산 (2인 4박6일)'))),
              E('tbody', {}, filtered.map(r => E('tr', { 'data-cebu-resort': r.id },
                E('th', { scope: 'row' },
                  E('div', { class: 'cebu-resort-row-name' }, r.name),
                  E('div', { class: 'cebu-table-links' },
                    externalLink('공식 ↗', r.url, 'text-button'),
                    onFocusTrip && r.linkedTripId ? button('패키지 →', () => onFocusTrip(r.linkedTripId), 'text-button') : null,
                    compareBtn(r))),
                E('td', {}, `${r.zoneLabel} (${r.airportTime})`),
                E('td', {}, r.beachPool),
                E('td', {}, r.hasVilla),
                E('td', {}, r.checkInOut),
                E('td', {}, r.budgetBand.replace(' (확정가 아님)', '')))))))
          : E('div', { class: 'cebu-resort-grid' }, filtered.map(r => E('article', { class: 'cebu-resort-card', 'data-cebu-resort': r.id },
            E('div', { class: 'cebu-resort-head' },
              E('div', {},
                E('strong', { class: 'cebu-resort-name' }, r.name),
                E('span', { class: 'small muted cebu-resort-sub' }, `${r.zoneLabel} · ${r.airportTime} · 체크인/아웃 ${r.checkInOut}`)),
              E('div', { class: 'region-matrix-tags' }, r.tags.map(t => E('span', { class: 'spec-chip' }, t)))),
            E('p', { class: 'small cebu-resort-budget' }, r.budgetBand),
            E('p', { class: 'small cebu-resort-line' }, E('strong', {}, '규모·시설: '), `${r.beachPool} · ${r.hasVilla}`),
            E('p', { class: 'small cebu-resort-line' }, E('strong', {}, '추천 객실: '), r.roomPick),
            E('p', { class: 'small cebu-resort-line' }, E('strong', {}, '식음·스파: '), r.diningSpa),
            E('p', { class: 'small cebu-resort-line' }, E('strong', {}, '강점: '), r.strength),
            E('p', { class: 'small muted cebu-resort-line' }, E('strong', {}, '체크: '), r.caution),
            E('div', { class: 'cebu-resort-actions' },
              externalLink('공식 홈페이지 ↗', r.url, 'button quiet small-copy-btn'),
              onFocusTrip && r.linkedTripId
                ? button('연결 패키지 보기 →', () => onFocusTrip(r.linkedTripId), 'button quiet small-copy-btn')
                : null,
              onToggleCompareTrip && r.linkedTripId
                ? button(comparedIds.has(r.linkedTripId) ? '✓ 비교함에 담김' : '⚖️ 비교함에 담기', () => onToggleCompareTrip(r.linkedTripId, r.name), 'button quiet small-copy-btn')
                : null)))))
        : E('div', { class: 'no-results-box' },
          E('p', { class: 'no-results' }, '선택한 권역·속성 조건에 맞는 리조트가 없습니다.'),
          button('필터 초기화', () => { resortZoneFilter = 'all'; resortAttrFilter = 'all'; ctx.render(); }, 'button quiet')),
      subDrawer('zones', '🗺️ 세부 · 보홀 4대 권역 특징 & 허니문 특전·데이유즈 팁', '4대 권역',
        E('div', { class: 'cebu-zone-overview-grid' }, CEBU_ZONE_OVERVIEW.map(z => E('article', { class: 'cebu-info-card cebu-zone-card' },
          E('div', { class: 'cebu-info-card-head' },
            E('strong', {}, z.name),
            E('span', { class: 'spec-chip' }, z.airport)),
          E('p', { class: 'small cebu-resort-budget' }, z.vibe),
          E('p', { class: 'small' }, z.summary)))),
        E('p', { class: 'small cebu-tip-callout' }, '💍 허니문 특전 & 패키지 팁: 5성 리조트 허니문 특전(베드 데코·와인·케이크)은 예약 시 사전 요청 + 청첩장/혼인증빙 사본 지참이 필요한 경우가 많습니다. 패키지 계약서에 동급 대체 불가·객실 타입 지정을 명시해 두세요.')));
  };

  const renderItinerariesTab = () => {
    const activePlan = CEBU_SAMPLE_ITINERARIES.find(it => it.key === selectedItineraryKey) || CEBU_SAMPLE_ITINERARIES[0];
    return E('div', { class: 'cebu-deep-pane' },
      E('h2', { class: 'cebu-subhead' }, '📦 세부 · 보홀 4박 6일 (6/6 일 ~ 6/11 금) 패키지 3대 동선 패턴'),
      E('div', { class: 'cebu-budget-tier-grid' }, CEBU_BOHOL_PACKAGE_PATTERNS.map(p => E('article', { class: 'cebu-info-card' },
        E('div', { class: 'cebu-info-card-head' },
          E('strong', {}, p.title),
          E('span', { class: 'spec-chip highlight' }, p.badge)),
        E('p', { class: 'small cebu-resort-budget' }, p.route),
        E('p', { class: 'small' }, E('strong', {}, '장점: '), p.pros),
        E('p', { class: 'small muted' }, E('strong', {}, '유의: '), p.caution),
        p.id === 'bohol-direct'
          ? button('✈️ 상단 [보홀 직항(TAG)] 탭에서 자세히 보기 →', () => jumpToBohol('courses'), 'text-button small bohol-pattern-jump')
          : null))),
      renderCebuGoldenClockBar(),
      renderCebu6n7dStrip(activePlan),
      E('div', { class: 'cebu-table-wrap is-sticky-first-col', role: 'region', 'aria-label': '세부·보홀 4박 6일 5코스 한눈에 비교' },
        E('table', { class: 'cebu-data-table cebu-course-compare-table' },
          E('thead', {}, E('tr', {},
            E('th', { scope: 'col' }, '코스 (행 클릭 시 일정 선택)'),
            E('th', { scope: 'col' }, '숙박 구성'),
            E('th', { scope: 'col' }, '휴양 : 투어'),
            E('th', { scope: 'col' }, '6월 우기 대응'),
            E('th', { scope: 'col' }, '추천 성향'))),
          E('tbody', {}, CEBU_SAMPLE_ITINERARIES.map(it => E('tr', {
            class: it.key === activePlan.key ? 'is-selected-row' : '',
            onclick: () => { selectedItineraryKey = it.key; deepOpen = true; ctx.render(); }
          },
            E('th', { scope: 'row' },
              E('button', {
                type: 'button',
                class: 'text-button cebu-course-row-btn',
                'data-cebu-course': it.key,
                'aria-pressed': String(it.key === activePlan.key),
                onclick: ev => { ev.stopPropagation(); selectedItineraryKey = it.key; deepOpen = true; ctx.render(); }
              }, (it.key === activePlan.key ? '✓ ' : '') + it.tabLabel)),
            E('td', {}, it.staySplit),
            E('td', {}, it.ratio),
            E('td', {}, it.rainSafety),
            E('td', {}, it.bestFor)))))),
      activePlan.key === 'bohol-direct' && !courseCSummaryExpanded
        ? E('div', { class: 'cebu-itinerary-box is-bohol-bridge' },
          E('div', { class: 'cebu-itinerary-head' },
            E('div', {},
              E('strong', { class: 'cebu-itinerary-title' }, activePlan.title),
              E('p', { class: 'small muted' }, '보홀 직항(TAG)은 상단 [✈️ 보홀 직항(TAG)] 전용 탭에서 3테마 시간표·항공·900 PHP 공항세·리조트 10곳·24시 병원을 한눈에 볼 수 있어요.')),
            E('div', { class: 'cebu-itinerary-actions' },
              button('✈️ 보홀 직항 전용 탭 열기 →', () => jumpToBohol('courses'), 'button small-copy-btn'),
              button('요약 6일 펼치기 ▼', () => { courseCSummaryExpanded = true; ctx.render(); }, 'button quiet small-copy-btn'))))
        : E('div', { class: 'cebu-itinerary-box' },
          E('div', { class: 'cebu-itinerary-head' },
            E('div', {},
              E('strong', { class: 'cebu-itinerary-title' }, activePlan.title),
              E('p', { class: 'small muted' }, activePlan.summary)),
            E('div', { class: 'cebu-itinerary-actions' },
              activePlan.key === 'bohol-direct'
                ? button('요약 접기 ▲', () => { courseCSummaryExpanded = false; ctx.render(); }, 'button quiet small-copy-btn')
                : null,
              button('📋 이 4박 6일 일정표 복사', () => ctx.copyTextToClipboard(buildCebuItineraryText(activePlan.key), `${activePlan.tabLabel} 일정표를 복사했습니다.`, '세부·보홀 일정표 복사'), 'button quiet small-copy-btn'),
              button('🖨️ 세부·보홀 가이드 A4 인쇄', () => printDestinationDeepGuide(CEBU_PRINT_CONFIG, activePlan.key), 'button quiet small-copy-btn'))),
          E('ol', { class: 'cebu-itinerary-days' }, activePlan.days.map(d => E('li', { class: 'cebu-day-row' },
            E('div', { class: 'cebu-day-head' },
              E('span', { class: 'spec-chip highlight' }, d.day),
              E('strong', {}, d.title)),
            E('p', { class: 'small' }, d.detail))))),
      activePlan.key !== 'bohol-direct'
        ? E('div', { class: 'bohol-tab-bridge' },
          E('span', { class: 'small' }, '✈️ ', E('strong', {}, '보홀 직항(TAG) 전용 일정·항공·리조트 10곳'), '이 궁금하신가요?'),
          button('보홀 직항(TAG) 탭 바로가기 →', () => jumpToBohol('courses'), 'button quiet small-copy-btn'))
        : null,
      subDrawer('cebuVsBohol', '🏝️ 세부 막탄 vs 보홀 팡라오 한눈에 비교표 (역할 분담)', '5개 항목',
        E('div', { class: 'cebu-table-wrap is-sticky-first-col', role: 'region', 'aria-label': '세부 vs 보홀 비교표' },
          E('table', { class: 'cebu-data-table' },
            E('thead', {}, E('tr', {},
              E('th', { scope: 'col' }, '비교 항목'),
              E('th', { scope: 'col' }, '🏝️ 세부 막탄 · 시티'),
              E('th', { scope: 'col' }, '🐢 보홀 팡라오'))),
            E('tbody', {}, CEBU_VS_BOHOL_COMPARE.map(row => E('tr', {},
              E('th', { scope: 'row' }, row.aspect),
              E('td', {}, row.cebu),
              E('td', {}, row.bohol))))))));
  };

  const renderToursTab = () => E('div', { class: 'cebu-deep-pane' },
    E('h2', { class: 'cebu-subhead' }, `🤿 세부 · 보홀 대표 투어 & 액티비티 ${CEBU_TOURS_AND_DINING.tours.length}선 · 6월 스콜 대비`),
    E('div', { class: 'cebu-tour-grid' }, CEBU_TOURS_AND_DINING.tours.map(t => E('article', { class: 'cebu-info-card' },
      E('div', { class: 'cebu-info-card-head' },
        E('strong', {}, t.name),
        E('span', { class: 'badge' }, t.stamina)),
      E('p', { class: 'small muted' }, `${t.area} · ${t.duration} · ${t.pickup}`),
      t.costHint ? E('p', { class: 'small cebu-resort-budget' }, t.costHint) : null,
      E('p', { class: 'small' }, E('strong', {}, '스콜·기상 대비: '), t.squallBackup),
      E('p', { class: 'small' }, E('strong', {}, '허니문 팁: '), t.tip)))),
    subDrawer('hopping', '🏝️ 세부 · 보홀 6대 호핑 섬 비교표 (거리 · 수중특징 · 추천 대상)', `${CEBU_HOPPING_ISLANDS.length}개 섬`,
      E('div', { class: 'cebu-table-wrap is-sticky-first-col', role: 'region', 'aria-label': '세부 호핑 섬 6곳 비교표' },
        E('table', { class: 'cebu-data-table cebu-hopping-table' },
          E('thead', {}, E('tr', {},
            E('th', { scope: 'col' }, '섬 이름'),
            E('th', { scope: 'col' }, '배 소요'),
            E('th', { scope: 'col' }, '핵심 특징'),
            E('th', { scope: 'col' }, '추천 대상'),
            E('th', { scope: 'col' }, '실전 팁'))),
          E('tbody', {}, CEBU_HOPPING_ISLANDS.map(isl => E('tr', {},
            E('th', { scope: 'row' }, isl.island),
            E('td', {}, isl.boatTime),
            E('td', {}, isl.highlight),
            E('td', {}, isl.bestFor),
            E('td', {}, isl.note))))))),
    subDrawer('attractions', '🎟️ 세부 · 보홀 주요 관광지 10곳 입장료 & 운영시간표 (2026 검증 · 참고가)', `${CEBU_ATTRACTIONS_INFO.length}곳`,
      E('div', { class: 'cebu-table-wrap is-sticky-first-col', role: 'region', 'aria-label': '세부 보홀 주요 관광지 입장료 및 운영시간표' },
        E('table', { class: 'cebu-data-table cebu-attractions-table' },
          E('thead', {}, E('tr', {},
            E('th', { scope: 'col' }, '관광지 · 명소'),
            E('th', { scope: 'col' }, '운영 시간'),
            E('th', { scope: 'col' }, '참고 입장료 (현금)'),
            E('th', { scope: 'col' }, '방문 팁'))),
          E('tbody', {}, CEBU_ATTRACTIONS_INFO.map(a => E('tr', {},
            E('th', { scope: 'row' }, `${a.name} `, E('span', { class: 'small muted' }, `(${a.area})`)),
            E('td', {}, a.hours),
            E('td', {}, E('strong', {}, a.fee)),
            E('td', {}, a.tip))))))));

  const renderDiningTab = () => {
    const diningCats = [
      ['all', `전체 (${CEBU_TOURS_AND_DINING.dining.length})`],
      ['michelin', `⭐ 미쉐린 가이드 (${CEBU_TOURS_AND_DINING.dining.filter(d => d.category === 'michelin').length})`],
      ['local', `🍖 막탄·로컬 맛집 (${CEBU_TOURS_AND_DINING.dining.filter(d => d.category === 'local').length})`],
      ['sunset', `🍹 선셋바·야시장·카페 (${CEBU_TOURS_AND_DINING.dining.filter(d => d.category === 'sunset').length})`]
    ];
    const filteredDining = diningCategoryFilter === 'all'
      ? CEBU_TOURS_AND_DINING.dining
      : CEBU_TOURS_AND_DINING.dining.filter(d => d.category === diningCategoryFilter);
    return E('div', { class: 'cebu-deep-pane' },
      E('h2', { class: 'cebu-subhead' }, `🍽️ 미쉐린 가이드 필리핀 · 막탄 · 세부시티 맛집 & 선셋바 ${CEBU_TOURS_AND_DINING.dining.length}선`),
      E('div', { class: 'trip-quick-filters', role: 'group', 'aria-label': '세부 맛집 분류 필터' },
        diningCats.map(([key, label]) => E('button', {
          type: 'button',
          class: 'button quiet trip-filter-chip',
          'data-cebu-dining': key,
          'aria-pressed': String(diningCategoryFilter === key),
          onclick: () => { diningCategoryFilter = key; deepOpen = true; ctx.render(); }
        }, label))),
      E('div', { class: 'cebu-dining-grid' }, filteredDining.map(d => E('article', { class: 'cebu-info-card' },
        E('div', { class: 'cebu-info-card-head' },
          E('strong', {}, d.name),
          E('span', { class: 'spec-chip' + (d.category === 'michelin' ? ' highlight' : '') }, d.badge || d.hours)),
        E('p', { class: 'small muted' }, `${d.area}${d.badge ? ` · ${d.hours}` : ''}`),
        E('p', { class: 'small' }, d.note)))),
      subDrawer('food', '🥘 필리핀 · 세부 꼭 먹어야 할 대표 음식 & 주문 가이드', `${CEBU_FOOD_DICTIONARY.length}가지 메뉴`,
        E('div', { class: 'cebu-souvenir-grid cebu-food-grid' }, CEBU_FOOD_DICTIONARY.map(f => E('article', { class: 'cebu-info-card cebu-food-card' },
          E('strong', { class: 'small' }, f.name),
          E('p', { class: 'small cebu-resort-budget' }, f.taste),
          E('p', { class: 'small muted' }, f.tip))))),
      subDrawer('spa', '💆 5성 리조트 스파 vs 막탄 로컬 스파 · 0.5박 귀국팩', '2가지 비교',
        E('p', { class: 'small cebu-tip-callout' }, CEBU_TOURS_AND_DINING.spaNote),
        E('div', { class: 'cebu-practical-grid' }, CEBU_SHOPPING_AND_SPA.spaCompare.map(s => E('article', { class: 'cebu-info-card' },
          E('strong', {}, s.title),
          E('p', { class: 'small muted' }, s.places),
          E('p', { class: 'small cebu-resort-budget' }, s.priceHint),
          E('p', { class: 'small' }, s.features))))),
      subDrawer('shopping', `🛍️ 세부 쇼핑몰 ${CEBU_SHOPPING_AND_SPA.malls.length}곳 & 필수 기념품 ${CEBU_SHOPPING_AND_SPA.souvenirs.length}선`, '쇼핑 총정리',
        E('div', { class: 'cebu-practical-grid' }, CEBU_SHOPPING_AND_SPA.malls.map(m => E('article', { class: 'cebu-info-card' },
          E('div', { class: 'cebu-info-card-head' },
            E('strong', {}, m.name),
            E('span', { class: 'spec-chip' }, m.area)),
          E('p', { class: 'small' }, m.note)))),
        E('div', { class: 'cebu-souvenir-grid' }, CEBU_SHOPPING_AND_SPA.souvenirs.map(item => E('article', { class: 'cebu-info-card cebu-souvenir-card' },
          E('strong', { class: 'small' }, `🎁 ${item.name}`),
          E('p', { class: 'small muted' }, item.tip))))));
  };

  const renderTransportTab = () => E('div', { class: 'cebu-deep-pane' },
    E('div', { class: 'cebu-flight-callout' },
      E('strong', {}, '✈️ 인천↔세부(ICN↔CEB) · 보홀(TAG) 직항 핵심 요약'),
      E('p', { class: 'small' }, CEBU_PRACTICAL_GUIDE.flights),
      button('✈️ 보홀 직항(TAG) 항공·900 PHP 공항세·출입국 가이드 →', () => jumpToBohol('flights'), 'text-button small bohol-pattern-jump')),
    E('div', { class: 'cebu-practical-grid' }, CEBU_TRANSPORT_AND_COSTS.airlines.map(a => E('article', { class: 'cebu-info-card' },
      E('strong', {}, a.group),
      E('p', { class: 'small cebu-resort-budget' }, a.pattern),
      E('p', { class: 'small' }, a.note)))),
    subDrawer('routes', '🚕 주요 구간 이동수단 · 오션젯 보홀 시간표 · eSIM 통신 가이드', '교통·통신',
      E('div', { class: 'cebu-table-wrap is-sticky-first-col', role: 'region', 'aria-label': '세부 주요 이동 구간 표' },
        E('table', { class: 'cebu-data-table' },
          E('thead', {}, E('tr', {},
            E('th', { scope: 'col' }, '이동 구간'),
            E('th', { scope: 'col' }, '소요 시간'),
            E('th', { scope: 'col' }, '추천 이동수단'),
            E('th', { scope: 'col' }, '참고 요금 · 팁'))),
          E('tbody', {}, CEBU_TRANSPORT_AND_COSTS.routes.map(r => E('tr', {},
            E('th', { scope: 'row' }, r.route),
            E('td', {}, r.time),
            E('td', {}, r.mode),
            E('td', {}, r.cost)))))),
      E('article', { class: 'cebu-info-card cebu-oceanjet-card' },
        E('strong', {}, '⛴️ 보홀 오션젯(OceanJet) 운항 시각 · 좌석 등급 · 현장 수수료'),
        E('p', { class: 'small' }, CEBU_TRANSPORT_AND_COSTS.oceanJet.schedule),
        E('p', { class: 'small cebu-resort-budget' }, CEBU_TRANSPORT_AND_COSTS.oceanJet.classes),
        E('p', { class: 'small muted' }, CEBU_TRANSPORT_AND_COSTS.oceanJet.fees)),
      E('div', { class: 'cebu-practical-grid' }, CEBU_TRANSPORT_AND_COSTS.telecom.map(t => E('article', { class: 'cebu-info-card' },
        E('strong', {}, t.title),
        E('p', { class: 'small' }, t.body))))),
    subDrawer('airport', '🛬 MCIA 터미널 2 도착 6단계 절차 & 6/10(목) 심야 귀국 타임라인', '공항 동선',
      E('div', { class: 'cebu-timeline-box' },
        E('strong', {}, '🛬 막탄-세부 국제공항(T2) 도착 후 리조트까지 6단계'),
        E('ol', { class: 'cebu-timeline-strip cebu-airport-flow' }, CEBU_TRANSPORT_AND_COSTS.airportFlow.map(step => E('li', { class: 'small' }, step)))),
      E('div', { class: 'cebu-timeline-box' },
        E('strong', {}, '🌙 6/10(목) 심야 귀국 마지막 날 타임라인 (오션젯 복귀/TAG 출국 · 마사지 0.5박)'),
        E('ol', { class: 'cebu-timeline-strip' }, CEBU_PRACTICAL_GUIDE.lastDayTimeline.map(step => E('li', { class: 'small' }, step))))),
    subDrawer('prices', '💱 환전 · 현지 체감 물가표(8종) · 적정 팁(6종) & 4박 6일 추가 경비 가이드', '물가·팁',
      E('div', { class: 'cebu-practical-grid' }, CEBU_TRANSPORT_AND_COSTS.currencyGuide.map(c => E('article', { class: 'cebu-info-card' },
        E('strong', {}, c.title),
        E('p', { class: 'small' }, c.body)))),
      E('div', { class: 'cebu-table-wrap is-sticky-first-col', role: 'region', 'aria-label': '세부 현지 체감 물가표' },
        E('table', { class: 'cebu-data-table cebu-prices-table' },
          E('thead', {}, E('tr', {},
            E('th', { scope: 'col' }, '현지 품목 · 서비스'),
            E('th', { scope: 'col' }, '참고 가격 (2026 기준)'),
            E('th', { scope: 'col' }, '절약 · 이용 팁'))),
          E('tbody', {}, CEBU_TRANSPORT_AND_COSTS.localPrices.map(p => E('tr', {},
            E('th', { scope: 'row' }, p.item),
            E('td', {}, E('strong', {}, p.price)),
            E('td', {}, p.note)))))),
      E('div', { class: 'cebu-table-wrap is-sticky-first-col', role: 'region', 'aria-label': '세부 항목별 적정 팁 표' },
        E('table', { class: 'cebu-data-table' },
          E('thead', {}, E('tr', {},
            E('th', { scope: 'col' }, '상황 · 항목'),
            E('th', { scope: 'col' }, '적정 팁 (PHP)'),
            E('th', { scope: 'col' }, '실전 체크'))),
          E('tbody', {}, CEBU_TRANSPORT_AND_COSTS.tippingTable.map(t => E('tr', {},
            E('th', { scope: 'row' }, t.item),
            E('td', {}, E('strong', {}, t.amount)),
            E('td', {}, t.note)))))),
      E('div', { class: 'cebu-budget-tier-grid' }, CEBU_TRANSPORT_AND_COSTS.dailyBudgetGuide.map(b => E('article', { class: 'cebu-info-card' },
        E('strong', {}, b.tier),
        E('p', { class: 'small cebu-resort-budget' }, b.estimate),
        E('p', { class: 'small muted' }, b.detail))))));

  const renderSafetyTab = () => E('div', { class: 'cebu-deep-pane' },
    E('div', { class: 'cebu-emergency-box' },
      E('div', { class: 'cebu-itinerary-head' },
        E('strong', { class: 'cebu-itinerary-title' }, '🚨 세부·보홀 긴급 연락처 · 주세부 대한민국 분관 · 24시간 대형병원'),
        button('📋 긴급 연락처 복사 (세부 6+보홀 3)', () => ctx.copyTextToClipboard(buildCebuEmergencyCardText(), '세부·보홀 긴급 연락처·병원 정보를 복사했습니다.', '세부·보홀 긴급 연락처 복사'), 'button quiet small-copy-btn')),
      E('div', { class: 'cebu-emergency-grid' }, CEBU_SAFETY_AND_EMERGENCY.emergencyContacts.map(c => renderCebuEmergencyCard(c))),
      E('strong', { class: 'bohol-emergency-label' }, '🐢 보홀 팡라오 체류 시 · 탁빌라란 24시간 병원 3곳 (차량 30~40분)'),
      E('div', { class: 'cebu-emergency-grid bohol-emergency-grid' }, BOHOL_DIRECT_HOSPITALS.map(c => renderCebuEmergencyCard(c, 'bohol-hospital-card')))),
    E('h2', { class: 'cebu-subhead' }, '🛂 필리핀 입국 · eTravel · 세관 필수 수칙'),
    E('div', { class: 'cebu-practical-grid' }, CEBU_PRACTICAL_GUIDE.essentials.map(item => E('article', { class: 'cebu-info-card' },
      E('strong', {}, item.title),
      E('p', { class: 'small' }, item.body)))),
    subDrawer('customs', '🛃 한국 귀국 시 관세청 면세 한도 & 검역 주의표 (2026 최신)', '주류 2병 제한 폐지',
      E('div', { class: 'cebu-table-wrap is-sticky-first-col', role: 'region', 'aria-label': '한국 귀국 면세 한도 및 검역 표' },
        E('table', { class: 'cebu-data-table cebu-customs-table' },
          E('thead', {}, E('tr', {},
            E('th', { scope: 'col' }, '구분'),
            E('th', { scope: 'col' }, '면세 한도 · 규정'),
            E('th', { scope: 'col' }, '세부·보홀 실전 유의'))),
          E('tbody', {}, CEBU_SAFETY_AND_EMERGENCY.koreaCustoms.map(k => E('tr', {},
            E('th', { scope: 'row' }, k.item),
            E('td', {}, E('strong', {}, k.rule)),
            E('td', {}, k.note))))))),
    subDrawer('weather', '🌦️ 6월 날씨 · 옷차림 & 수질·뎅기열·이동 안전 수칙', '5개 수칙',
      E('div', { class: 'cebu-practical-grid' }, [...CEBU_SAFETY_AND_EMERGENCY.weatherCloth, ...CEBU_SAFETY_AND_EMERGENCY.safetyRules].map(item => E('article', { class: 'cebu-info-card' },
        E('strong', {}, item.title),
        E('p', { class: 'small' }, item.body))))),
    subDrawer('phrases', `🗣️ 세부·보홀 실전 세부아노(비사야) & 영어 필수 회화 ${CEBU_SAFETY_AND_EMERGENCY.phrases.length}선`, '12문장',
      E('div', { class: 'cebu-phrase-grid' }, CEBU_SAFETY_AND_EMERGENCY.phrases.map(p => E('article', { class: 'cebu-info-card cebu-phrase-card' },
        E('strong', {}, p.phrase),
        E('p', { class: 'small cebu-resort-budget' }, p.pron),
        E('p', { class: 'small muted' }, p.meaning))))),
    E('div', { class: 'cebu-official-links' },
      E('span', { class: 'small muted' }, '공식 확인 링크: '),
      ...CEBU_PRACTICAL_GUIDE.officialLinks.map(([label, href]) => externalLink(`${label} ↗`, href, 'button quiet small-copy-btn'))),
    E('div', { class: 'cebu-deep-toolbar' },
      button('🖨️ 세부·보홀 가이드 A4 인쇄 / PDF', () => printDestinationDeepGuide(CEBU_PRINT_CONFIG, selectedItineraryKey), 'button quiet small-copy-btn'),
      onOpenPacking ? button('🧳 세부·보홀 맞춤 준비물 12건 추가·확인 ↓', onOpenPacking, 'button quiet small-copy-btn') : null));

  const renderChecklistTab = () => E('div', { class: 'cebu-deep-pane' },
    renderCebuDDayBar(ctx),
    E('h2', { class: 'cebu-subhead' }, '✅ 세부 · 보홀 4박 6일 패키지 계약 전 핵심 체크 6가지'),
    E('div', { class: 'cebu-practical-grid' }, CEBU_PACKAGE_CHECKPOINTS.map(cp => E('article', { class: 'cebu-info-card' },
      E('strong', {}, cp.label),
      E('p', { class: 'small' }, cp.detail)))),
    E('h2', { class: 'cebu-subhead' }, '📅 출발 D-180 → 6/6 당일 세부·보홀 패키지 예약 로드맵'),
    E('p', { class: 'small muted' }, '단계를 마치면 체크하세요. 이 브라우저의 개인 설정(wedding:v1:preferences)에만 저장되고 공개 사이트에는 올라가지 않습니다.'),
    (() => {
      const prog = buildCebuDDayProgress('', getCebuRoadmapChecks(ctx));
      const statusById = Object.fromEntries(prog.steps.map(s => [s.id, s]));
      return E('ol', { class: 'cebu-itinerary-days cebu-roadmap-list' }, CEBU_BOOKING_TIMELINE.map(step => {
        const st = statusById[step.id] || {};
        const isChecked = st.status === 'checked';
        const isOverdue = st.status === 'overdue';
        const inputId = `cebu-roadmap-${step.id}`;
        return E('li', { class: 'cebu-day-row cebu-roadmap-row' + (isChecked ? ' is-checked' : '') + (isOverdue ? ' is-overdue' : '') + (st.dateStatus === 'current' ? ' is-now' : '') },
          E('div', { class: 'cebu-day-head' },
            E('input', {
              type: 'checkbox',
              id: inputId,
              class: 'cebu-roadmap-checkbox',
              checked: isChecked,
              'data-cebu-roadmap': step.id,
              onchange: () => toggleCebuRoadmapCheck(ctx, step.id)
            }),
            E('label', { for: inputId, class: 'cebu-roadmap-label' },
              E('span', { class: 'spec-chip highlight' }, step.stage),
              E('strong', {}, step.title)),
            isOverdue ? E('span', { class: 'spec-chip cebu-dday-overdue-chip' }, '⚠️ 시기 지남') : null,
            st.dateStatus === 'current' && !isChecked ? E('span', { class: 'spec-chip cebu-dday-count' }, '지금 할 단계') : null),
          E('p', { class: 'small' }, step.detail));
      }));
    })(),
    E('h2', { class: 'cebu-subhead' }, `💬 세부·보홀 패키지 예약 전 필수 상담 질문 ${CEBU_AGENCY_QUESTIONS.length}가지`),
    E('p', { class: 'small muted' }, '6/10 0.5박 동선·세부IN/보홀OUT 다구간·가이드 경비(USD 60)·NO쇼핑·오션젯 좌석·우기 페리 결항 대처까지 빠짐없이 확인하세요.'),
    E('ol', { class: 'cebu-questions-list' }, CEBU_AGENCY_QUESTIONS.map(q => E('li', { class: 'small' }, q))),
    E('div', { class: 'page-actions' },
      button(`📋 패키지 상담 질문 ${CEBU_AGENCY_QUESTIONS.length}가지 복사`, () => ctx.copyTextToClipboard(buildCebuQuestionsText(), `세부·보홀 패키지 상담 질문 ${CEBU_AGENCY_QUESTIONS.length}가지를 복사했습니다.`, '세부·보홀 상담 질문 복사'), 'button small-copy-btn'),
      button('🖨️ 세부·보홀 가이드 A4 인쇄 / PDF', () => printDestinationDeepGuide(CEBU_PRINT_CONFIG, selectedItineraryKey), 'button quiet small-copy-btn'),
      onOpenPacking ? button('🧳 세부·보홀 맞춤 준비물 12건 추가·확인 ↓', onOpenPacking, 'button quiet small-copy-btn') : null));

  const tabContent = activeTab === 'resorts'
    ? renderResortsTab()
    : activeTab === 'itineraries'
      ? renderItinerariesTab()
      : activeTab === 'tours'
        ? renderToursTab()
        : activeTab === 'dining'
          ? renderDiningTab()
          : activeTab === 'transport'
            ? renderTransportTab()
            : activeTab === 'safety'
              ? renderSafetyTab()
              : renderChecklistTab();

  const tabBar = enhanceTablistKeyboard(E('div', { class: 'cebu-deep-tabs', role: 'tablist', 'aria-label': '세부·보홀 신혼여행 완전정복 백과사전 탭' },
    tabs.map(([key, label]) => {
      const selected = activeTab === key;
      return E('button', {
        type: 'button',
        role: 'tab',
        class: 'cebu-deep-tab' + (selected ? ' is-active' : ''),
        'data-cebu-tab': key,
        'aria-selected': String(selected),
        tabindex: selected ? '0' : '-1',
        onclick: () => { activeTab = key; deepOpen = true; ctx.render(); }
      }, label);
    })));

  const quickSearchChips = ['보홀직항', '보홀', '다구간', '오션젯', '노쇼핑', '입장료', '미쉐린', '긴급병원'];
  const searchInput = E('input', {
    type: 'search',
    id: 'cebu-guide-search',
    class: 'cebu-guide-search-input',
    value: guideSearchQuery,
    placeholder: '세부·보홀 백과 빠른 검색 (보홀직항, 오션니카, 버진아일랜드, 나팔링, 다구간, 오션젯, 미쉐린)',
    'aria-label': '세부·보홀 백과 내 빠른 검색'
  });
  searchInput.addEventListener('input', () => {
    const start = searchInput.selectionStart, end = searchInput.selectionEnd;
    guideSearchQuery = searchInput.value;
    ctx.render();
    const target = document.getElementById('cebu-guide-search');
    if (target) {
      target.focus({ preventScroll: true });
      try { target.setSelectionRange(start, end); } catch {}
    }
  });

  const hits = searchCebuEncyclopedia(guideSearchQuery);
  const searchBoxWrap = E('div', { class: 'cebu-guide-search-bar is-compact' },
    E('div', { class: 'cebu-guide-search-inline' },
      E('div', { class: 'cebu-guide-search-row' },
        searchInput,
        guideSearchQuery.trim()
          ? button('✕ 지우기', () => { guideSearchQuery = ''; ctx.render(); document.getElementById('cebu-guide-search')?.focus({ preventScroll: true }); }, 'button quiet small-copy-btn')
          : null),
      E('div', { class: 'cebu-guide-search-chips', role: 'group', 'aria-label': '세부·보홀 백과 추천 키워드' },
        quickSearchChips.map(word => E('button', {
          type: 'button',
          class: 'cebu-quick-chip' + (guideSearchQuery.trim() === word ? ' is-active' : ''),
          onclick: () => { guideSearchQuery = guideSearchQuery.trim() === word ? '' : word; ctx.render(); }
        }, `#${word}`)))),
    guideSearchQuery.trim()
      ? E('div', { class: 'cebu-guide-search-results', role: 'region', 'aria-label': '세부·보홀 백과 검색 결과' },
        hits.length
          ? [
            E('p', { class: 'small muted' }, `세부·보홀 백과 검색 결과 ${hits.length}건 — 항목을 누르면 해당 탭·세부 표로 바로 열려요.`),
            E('div', { class: 'cebu-search-hit-list' }, hits.map(h => E('button', {
              type: 'button',
              class: 'cebu-search-hit-item',
              onclick: () => {
                guideSearchQuery = '';
                stickySearchOpen = false;
                if (h.boholSubTab) {
                  jumpToBohol(h.boholSubTab, h.boholVariant || '');
                  return;
                }
                activeTab = h.tab;
                if (h.drawerKey) subDrawerOpenState[h.drawerKey] = true;
                deepOpen = true;
                ctx.render();
                const targetSel = h.drawerKey ? `[data-cebu-drawer="${h.drawerKey}"]` : `.cebu-deep-tab[data-cebu-tab="${h.tab}"]`;
                document.querySelector(targetSel)?.scrollIntoView({ behavior: 'smooth', block: 'nearest' });
              }
            },
              E('span', { class: 'spec-chip' }, h.badge),
              E('strong', {}, h.title),
              E('span', { class: 'small muted' }, h.detail))))
          ]
          : E('p', { class: 'small muted' }, `‘${guideSearchQuery.trim()}’에 해당하는 항목이 없습니다. 다른 키워드(예: 보홀, 다구간, 리조트명, 오션젯, 면세)로 검색해 보세요.`))
      : null);

  const searchExpanded = Boolean(stickySearchOpen || guideSearchQuery.trim());
  const stickySearchToggle = E('button', {
    type: 'button',
    class: 'cebu-sticky-search-toggle' + (searchExpanded ? ' is-active' : ''),
    'aria-label': searchExpanded ? '백과 검색창 닫기' : '백과 검색창 열기',
    'aria-expanded': String(searchExpanded),
    title: searchExpanded ? '검색창 닫기' : '백과 검색',
    onclick: () => {
      stickySearchOpen = !searchExpanded;
      const nav = document.querySelector('.cebu-sticky-nav');
      if (nav) nav.classList.toggle('is-search-open', stickySearchOpen);
      ctx.render();
      if (stickySearchOpen) requestAnimationFrame(() => document.getElementById('cebu-guide-search')?.focus({ preventScroll: true }));
    }
  }, searchExpanded ? '✕' : '🔍');

  installCebuStickyNavWatch();
  scheduleCebuStickyNavSync();
  return E('div', { class: 'cebu-deep-body' },
    renderCebuRouteMap(ctx, { onOpenBohol }),
    E('div', { class: 'cebu-sticky-nav' + (searchExpanded ? ' is-search-open' : '') },
      searchBoxWrap,
      E('div', { class: 'cebu-sticky-tab-row' }, stickySearchToggle, tabBar)),
    tabContent);
}

export function renderCebuDeepGuide(ctx, { autoOpen = true, onFocusTrip, onOpenPacking, onToggleCompareTrip, onOpenBohol } = {}) {
  if (ctx.isGuestMode()) return null;
  if (autoOpen && !lastAutoOpenState) deepOpen = true;
  lastAutoOpenState = Boolean(autoOpen);

  return E('details', {
    class: 'disclosure dest-deep-guide cebu-deep-guide',
    'data-deep-guide': 'cebu',
    'data-view-key': 'cebu-deep-guide',
    'data-managed-open': 'true',
    open: deepOpen,
    ontoggle: ev => { if (ev.currentTarget.isConnected) deepOpen = ev.currentTarget.open; }
  },
    E('summary', {}, '📖 세부 · 보홀 4박 6일 패키지 완전정복 백과 (동선 지도 · 리조트 14 · 3대 패턴 · 5코스 · 오션젯 · 패키지 체크 · 입국·긴급)'),
    renderCebuDeepGuideBody(ctx, { onFocusTrip, onOpenPacking, onToggleCompareTrip, onOpenBohol }));
}
