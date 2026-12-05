import { E } from './dom.js?v=wedding-features-87';

const PRINT_SHEET_CLASSES = [
  'print-guest-sheet',
  'print-gift-sheet',
  'print-dayops-sheet',
  'print-shoot-sheet',
  'print-dest-guide-sheet',
  'print-packing-sheet'
];

export function buildDestinationPrintSheetData(guide, itineraryKey = '') {
  const itineraries = Array.isArray(guide?.itineraries) ? guide.itineraries : [];
  const itinerary = itineraries.find(it => it.key === itineraryKey) || itineraries[0] || { key: 'default', title: '추천 일정', summary: '', days: [] };
  return {
    title: guide?.title || '허니문 딥가이드',
    subtitle: guide?.subtitle || '',
    itinerary,
    lastDayTitle: guide?.lastDayTitle || '마지막 날 귀국 동선',
    lastDayTimeline: Array.isArray(guide?.lastDayTimeline) ? guide.lastDayTimeline : [],
    essentials: Array.isArray(guide?.essentials) ? guide.essentials : [],
    emergencyContacts: Array.isArray(guide?.emergencyContacts) ? guide.emergencyContacts : [],
    bookingTimeline: Array.isArray(guide?.bookingTimeline) ? guide.bookingTimeline : [],
    questions: Array.isArray(guide?.questions) ? guide.questions : [],
    footerNote: guide?.footerNote || '※ 항공·리조트 요금 및 입국 규정은 예약 전 공식 사이트에서 최종 재확인하세요.'
  };
}

export function printDestinationDeepGuide(guide, itineraryKey = '') {
  if (typeof document === 'undefined' || typeof window === 'undefined') return;
  const data = buildDestinationPrintSheetData(guide, itineraryKey);
  document.querySelectorAll('.print-only-sheet').forEach(el => el.remove());
  document.body.classList.remove(...PRINT_SHEET_CLASSES);

  const sheet = E('section', { class: 'print-only-sheet print-dayops-root', 'aria-label': `${data.title} A4 인쇄본` },
    E('h1', {}, data.title),
    data.subtitle ? E('p', { class: 'small' }, data.subtitle) : null,
    E('h2', {}, `1. 선택한 일정표 — ${data.itinerary.title}`),
    data.itinerary.summary ? E('p', { class: 'small' }, data.itinerary.summary) : null,
    E('ol', {}, (data.itinerary.days || []).map(d => E('li', {},
      E('strong', {}, `${d.day} — ${d.title}`),
      E('div', { class: 'small' }, d.detail)))),
    E('h2', {}, `2. ${data.lastDayTitle}`),
    E('ol', {}, data.lastDayTimeline.map(step => E('li', {}, step))),
    E('h2', {}, '3. 입국 · 현지 핵심 체크'),
    E('ul', {}, data.essentials.map(item => E('li', {}, E('strong', {}, `${item.title}: `), item.body))),
    data.emergencyContacts.length ? E('h2', {}, '4. 현지 긴급 연락처 · 24시간 병원') : null,
    data.emergencyContacts.length ? E('ul', {}, data.emergencyContacts.map(c => E('li', {}, E('strong', {}, `${c.name}: `), `${c.phone}${c.detail ? ` — ${c.detail}` : ''}`))) : null,
    E('h2', {}, `${data.emergencyContacts.length ? '5' : '4'}. 전용 상담 필수 질문 (${data.questions.length}가지)`),
    E('ol', {}, data.questions.map(q => E('li', {}, q))),
    E('p', { class: 'print-sheet-foot' }, data.footerNote));

  document.body.append(sheet);
  document.body.classList.add('print-dest-guide-sheet');
  let cleaned = false;
  const cleanup = () => {
    if (cleaned) return;
    cleaned = true;
    document.body.classList.remove('print-dest-guide-sheet');
    sheet.remove();
    window.removeEventListener('afterprint', cleanup);
  };
  window.addEventListener('afterprint', cleanup, { once: true });
  window.print();
  setTimeout(cleanup, 1500);
}

export function buildPackingPrintSheetData({ cats = [], checkedSet = new Set(), regionLabel = '', selectedTripTitle = '' } = {}) {
  const checked = checkedSet instanceof Set ? checkedSet : new Set(checkedSet || []);
  let totalCount = 0;
  let doneCount = 0;
  const groups = (Array.isArray(cats) ? cats : []).map(([category, items = []]) => {
    const mapped = items.map(([id, label]) => {
      const isChecked = checked.has(id);
      totalCount += 1;
      if (isChecked) doneCount += 1;
      return { id, label, checked: isChecked };
    });
    const catDone = mapped.filter(it => it.checked).length;
    return {
      category,
      doneCount: catDone,
      totalCount: mapped.length,
      items: mapped
    };
  }).filter(g => g.totalCount > 0);
  const remainingCount = totalCount - doneCount;
  const pct = totalCount ? Math.round((doneCount / totalCount) * 100) : 0;
  const metaParts = ['2027-06-06 ~ 2027-06-13 · 성인 2인'];
  if (selectedTripTitle) metaParts.push(`선택 일정: ${selectedTripTitle}`);
  else if (regionLabel) metaParts.push(`기준 지역: ${regionLabel.replace(/^\S+\s*/, '')}`);
  return {
    title: '🧳 세부 신혼여행 출국 · 짐 싸기 체크리스트',
    subtitle: metaParts.join(' · '),
    totalCount,
    doneCount,
    remainingCount,
    pct,
    groups,
    footerNote: '※ 공항 출발 전 여권(잔여 유효기간 6개월+)·무료 공식 eTravel(etravel.gov.ph) QR·상비약·보조배터리(기내)를 최종 점검하세요.'
  };
}

export function printPackingChecklistSheet(options = {}) {
  if (typeof document === 'undefined' || typeof window === 'undefined') return;
  const data = buildPackingPrintSheetData(options);
  document.querySelectorAll('.print-only-sheet').forEach(el => el.remove());
  document.body.classList.remove(...PRINT_SHEET_CLASSES);

  const sheet = E('section', { class: 'print-only-sheet print-dayops-root print-packing-sheet-root', 'aria-label': '신혼여행 짐 싸기 체크리스트 A4 인쇄본' },
    E('div', { class: 'print-sheet-header' },
      E('div', {},
        E('p', { class: 'print-sheet-eyebrow' }, 'HONEYMOON PACKING CHECKLIST · A4'),
        E('h1', {}, data.title),
        E('p', { class: 'print-sheet-meta' }, data.subtitle)),
      E('div', { class: 'print-sheet-kpis' },
        E('span', {}, `전체 ${data.totalCount}건`),
        E('span', {}, `완료 ${data.doneCount}건 (${data.pct}%)`),
        E('span', {}, `미챙김 ${data.remainingCount}건`))),
    E('div', { class: 'print-packing-grid' }, data.groups.map(group => E('article', { class: 'print-packing-card' },
      E('div', { class: 'print-packing-card-head' },
        E('h2', {}, group.category),
        E('span', { class: 'print-packing-count' }, `${group.doneCount}/${group.totalCount}`)),
      E('ul', { class: 'print-packing-list' }, group.items.map(it => E('li', { class: 'print-packing-item' + (it.checked ? ' is-done' : '') },
        E('span', { class: 'print-packing-box', 'aria-hidden': 'true' }, it.checked ? '☑' : '☐'),
        E('span', { class: 'print-packing-label' }, it.label))))))),
    E('p', { class: 'print-sheet-foot' }, data.footerNote));

  document.body.append(sheet);
  document.body.classList.add('print-packing-sheet');
  let cleaned = false;
  const cleanup = () => {
    if (cleaned) return;
    cleaned = true;
    document.body.classList.remove('print-packing-sheet');
    sheet.remove();
    window.removeEventListener('afterprint', cleanup);
  };
  window.addEventListener('afterprint', cleanup, { once: true });
  window.print();
  setTimeout(cleanup, 1500);
}
