import { E, button, externalLink, enhanceTablistKeyboard } from './dom.js?v=wedding-features-105';
import { printDestinationDeepGuide } from './guide-print.js?v=wedding-features-105';

const REGION_GUIDE_LOADERS = {
  bali: () => import('./deep-guide-bali.js?v=wedding-features-105'),
  hawaii: () => import('./deep-guide-hawaii.js?v=wedding-features-105'),
  guam: () => import('./deep-guide-guam.js?v=wedding-features-105'),
  nhatrang: () => import('./deep-guide-nhatrang.js?v=wedding-features-105'),
  danang: () => import('./deep-guide-danang.js?v=wedding-features-105')
};

export const EXTRA_DEEP_GUIDE_KEYS = Object.keys(REGION_GUIDE_LOADERS);

const loadedGuides = {};
const pendingLoads = {};

export function getLoadedDestDeepGuide(regionKey) {
  return loadedGuides[regionKey] || null;
}

export async function loadDestDeepGuide(regionKey) {
  if (loadedGuides[regionKey]) return loadedGuides[regionKey];
  const loader = REGION_GUIDE_LOADERS[regionKey];
  if (!loader) throw new Error(`지원하지 않는 여행지 딥가이드입니다: ${regionKey}`);
  if (!pendingLoads[regionKey]) {
    pendingLoads[regionKey] = loader()
      .then(mod => {
        const guide = mod.DEEP_GUIDE || mod.default;
        loadedGuides[regionKey] = guide;
        return guide;
      })
      .catch(err => {
        delete pendingLoads[regionKey];
        throw err;
      });
  }
  return pendingLoads[regionKey];
}

const deepTabByRegion = {};
const deepZoneByRegion = {};
const deepCourseByRegion = {};

function resolveGuide(guideOrKey) {
  if (!guideOrKey) return null;
  if (typeof guideOrKey === 'object') return guideOrKey;
  return loadedGuides[guideOrKey] || null;
}

export function buildExtraGuideItineraryText(guideOrKey, itineraryKey = '') {
  const guide = resolveGuide(guideOrKey);
  if (!guide) return '';
  const selectedKey = itineraryKey || deepCourseByRegion[guide.key] || guide.itineraries[0]?.key;
  const plan = guide.itineraries.find(it => it.key === selectedKey) || guide.itineraries[0];
  if (!plan) return '';
  return [
    `[${guide.flag} ${plan.title}]`,
    plan.summary,
    '',
    ...plan.days.map(d => `• ${d.day} — ${d.title}\n  ${d.detail}`)
  ].join('\n');
}

export function buildExtraGuideQuestionsText(guideOrKey) {
  const guide = resolveGuide(guideOrKey);
  if (!guide) return '';
  const regionLabel = guide.name.split('·')[0].trim();
  return [
    `[${guide.flag} ${regionLabel} 신혼여행 여행사·리조트 상담 필수 질문 ${guide.questions.length}가지 (2027-06-06~13)]`,
    '',
    ...guide.questions.map((q, idx) => `${idx + 1}. ${q}`)
  ].join('\n');
}

export function renderExtraDeepGuideBody(ctx, regionKey, { onFocusTrip, onOpenPacking, guide } = {}) {
  const activeGuide = guide || loadedGuides[regionKey];
  if (!activeGuide || ctx.isGuestMode()) return null;

  if (!deepTabByRegion[regionKey]) deepTabByRegion[regionKey] = 'resorts';
  if (!deepZoneByRegion[regionKey]) deepZoneByRegion[regionKey] = 'all';
  if (!deepCourseByRegion[regionKey]) deepCourseByRegion[regionKey] = activeGuide.itineraries[0]?.key || '';

  const activeTab = deepTabByRegion[regionKey];
  const activeZone = deepZoneByRegion[regionKey];
  const activeCourseKey = deepCourseByRegion[regionKey] || activeGuide.itineraries[0].key;
  const regionShort = activeGuide.name.split('·')[0].trim();
  const daysChip = (regionKey === 'guam' || regionKey === 'danang') ? '🗓️ 7박 추천 일정 3종' : '🗓️ 6박7일 추천 일정 3종';

  const tabs = [
    ['resorts', `🏨 대표 리조트 ${activeGuide.resorts.length}선`],
    ['itineraries', daysChip],
    ['tours', '🤿 투어 · 맛집'],
    ['practical', '🛂 입국 · 비행 · 귀국'],
    ['questions', `💬 ${regionShort} 상담 질문 ${activeGuide.questions.length}`]
  ];

  const renderResortsTab = () => {
    const filtered = activeZone === 'all'
      ? activeGuide.resorts
      : activeGuide.resorts.filter(r => r.zone === activeZone);
    return E('div', { class: 'cebu-deep-pane' },
      E('div', { class: 'trip-quick-filters cebu-zone-filters', role: 'group', 'aria-label': `${regionShort} 리조트 권역 필터` },
        activeGuide.zones.map(([key, label]) => E('button', {
          type: 'button',
          class: 'button quiet trip-filter-chip',
          'data-dest-zone': key,
          'data-dest-region': regionKey,
          'aria-pressed': String(activeZone === key),
          onclick: () => { deepZoneByRegion[regionKey] = key; ctx.render(); }
        }, label))),
      E('div', { class: 'cebu-resort-grid' }, filtered.map(r => E('article', { class: 'cebu-resort-card', 'data-dest-resort': r.id, 'data-dest-region': regionKey },
        E('div', { class: 'cebu-resort-head' },
          E('div', {},
            E('strong', { class: 'cebu-resort-name' }, r.name),
            E('span', { class: 'small muted cebu-resort-sub' }, `${r.zoneLabel} · ${r.airportTime}`)),
          E('div', { class: 'region-matrix-tags' }, r.tags.map(t => E('span', { class: 'spec-chip' }, t)))),
        E('p', { class: 'small cebu-resort-budget' }, r.budgetBand),
        E('p', { class: 'small cebu-resort-line' }, E('strong', {}, '추천 객실: '), r.roomPick),
        E('p', { class: 'small cebu-resort-line' }, E('strong', {}, '식음·스파: '), r.diningSpa),
        E('p', { class: 'small cebu-resort-line' }, E('strong', {}, '강점: '), r.strength),
        E('p', { class: 'small muted cebu-resort-line' }, E('strong', {}, '체크: '), r.caution),
        E('div', { class: 'cebu-resort-actions' },
          externalLink('공식 홈페이지 ↗', r.url, 'button quiet small-copy-btn'),
          onFocusTrip && r.linkedTripId
            ? button('연결 후보 보기 →', () => onFocusTrip(r.linkedTripId), 'button quiet small-copy-btn')
            : null)))));
  };

  const renderItinerariesTab = () => {
    const activePlan = activeGuide.itineraries.find(it => it.key === activeCourseKey) || activeGuide.itineraries[0];
    return E('div', { class: 'cebu-deep-pane' },
      E('div', { class: 'cebu-itinerary-head' },
        E('div', { class: 'trip-quick-filters', role: 'group', 'aria-label': `${regionShort} 추천 코스 선택` },
          activeGuide.itineraries.map(it => E('button', {
            type: 'button',
            class: 'button quiet trip-filter-chip',
            'data-dest-course': it.key,
            'data-dest-region': regionKey,
            'aria-pressed': String(it.key === activePlan.key),
            onclick: () => { deepCourseByRegion[regionKey] = it.key; ctx.render(); }
          }, it.tabLabel))),
        E('div', { class: 'cebu-itinerary-actions' },
          button(`📋 이 ${regionShort} 일정표 복사`, () => ctx.copyTextToClipboard(buildExtraGuideItineraryText(activeGuide, activePlan.key), `${activePlan.tabLabel} 일정표를 복사했습니다.`, `${regionShort} 일정표 복사`), 'button quiet small-copy-btn'),
          button(`🖨️ ${regionShort} 가이드 A4 인쇄 / PDF`, () => printDestinationDeepGuide(activeGuide, activePlan.key), 'button quiet small-copy-btn'))),
      E('div', { class: 'cebu-itinerary-box' },
        E('strong', { class: 'cebu-itinerary-title' }, activePlan.title),
        E('p', { class: 'small muted' }, activePlan.summary),
        E('ol', { class: 'cebu-itinerary-days' }, activePlan.days.map(d => E('li', { class: 'cebu-day-row' },
          E('div', { class: 'cebu-day-head' },
            E('span', { class: 'spec-chip highlight' }, d.day),
            E('strong', {}, d.title)),
          E('p', { class: 'small' }, d.detail))))));
  };

  const renderToursTab = () => E('div', { class: 'cebu-deep-pane' },
    E('h4', { class: 'cebu-subhead' }, activeGuide.toursTitle),
    E('div', { class: 'cebu-tour-grid' }, activeGuide.tours.map(t => E('article', { class: 'cebu-info-card' },
      E('div', { class: 'cebu-info-card-head' },
        E('strong', {}, t.name),
        E('span', { class: 'badge' }, t.stamina)),
      E('p', { class: 'small muted' }, `${t.area} · ${t.duration} · ${t.pickup}`),
      E('p', { class: 'small' }, E('strong', {}, '날씨·예약 대비: '), t.squallBackup),
      E('p', { class: 'small' }, E('strong', {}, '허니문 팁: '), t.tip)))),
    E('h4', { class: 'cebu-subhead' }, activeGuide.diningTitle),
    E('div', { class: 'cebu-dining-grid' }, activeGuide.dining.map(d => E('article', { class: 'cebu-info-card' },
      E('div', { class: 'cebu-info-card-head' },
        E('strong', {}, d.name),
        E('span', { class: 'spec-chip' }, d.hours)),
      E('p', { class: 'small muted' }, d.area),
      E('p', { class: 'small' }, d.note)))),
    E('p', { class: 'small cebu-tip-callout' }, activeGuide.spaNote));

  const renderPracticalTab = () => E('div', { class: 'cebu-deep-pane' },
    E('div', { class: 'cebu-flight-callout' },
      E('strong', {}, activeGuide.practicalTitle),
      E('p', { class: 'small' }, activeGuide.flights)),
    E('div', { class: 'cebu-timeline-box' },
      E('strong', {}, activeGuide.lastDayTitle),
      E('ol', { class: 'cebu-timeline-strip' }, activeGuide.lastDayTimeline.map(step => E('li', { class: 'small' }, step)))),
    E('div', { class: 'cebu-practical-grid' }, activeGuide.essentials.map(item => E('article', { class: 'cebu-info-card' },
      E('strong', {}, item.title),
      E('p', { class: 'small' }, item.body)))),
    E('div', { class: 'cebu-official-links' },
      E('span', { class: 'small muted' }, '공식 확인 링크: '),
      ...activeGuide.officialLinks.map(([label, href]) => externalLink(`${label} ↗`, href, 'button quiet small-copy-btn'))),
    E('div', { class: 'cebu-deep-toolbar' },
      button(`🖨️ ${regionShort} 가이드 A4 인쇄 / PDF`, () => printDestinationDeepGuide(activeGuide, activeCourseKey), 'button quiet small-copy-btn'),
      onOpenPacking ? button(`🧳 ${regionShort} 맞춤 준비물 추가·확인 ↓`, onOpenPacking, 'button quiet small-copy-btn') : null));

  const renderQuestionsTab = () => E('div', { class: 'cebu-deep-pane' },
    E('p', { class: 'small muted' }, `${regionShort} 예약 전 여행사·리조트에 꼭 확인해야 할 핵심 체크 질문 ${activeGuide.questions.length}가지입니다.`),
    E('ol', { class: 'cebu-questions-list' }, activeGuide.questions.map(q => E('li', { class: 'small' }, q))),
    E('div', { class: 'page-actions' },
      button(`📋 ${regionShort} 상담 질문 ${activeGuide.questions.length}가지 복사`, () => ctx.copyTextToClipboard(buildExtraGuideQuestionsText(activeGuide), `${regionShort} 상담 질문 ${activeGuide.questions.length}가지를 복사했습니다.`, `${regionShort} 상담 질문 복사`), 'button small-copy-btn'),
      button(`🖨️ ${regionShort} 가이드 A4 인쇄 / PDF`, () => printDestinationDeepGuide(activeGuide, activeCourseKey), 'button quiet small-copy-btn'),
      onOpenPacking ? button(`🧳 ${regionShort} 맞춤 준비물 추가·확인 ↓`, onOpenPacking, 'button quiet small-copy-btn') : null));

  const tabContent = activeTab === 'resorts'
    ? renderResortsTab()
    : activeTab === 'itineraries'
      ? renderItinerariesTab()
      : activeTab === 'tours'
        ? renderToursTab()
        : activeTab === 'practical'
          ? renderPracticalTab()
          : renderQuestionsTab();

  const tabBar = enhanceTablistKeyboard(E('div', { class: 'cebu-deep-tabs', role: 'tablist', 'aria-label': `${regionShort} 허니문 상세 가이드 탭` },
    tabs.map(([key, label]) => {
      const selected = activeTab === key;
      return E('button', {
        type: 'button',
        role: 'tab',
        class: 'cebu-deep-tab' + (selected ? ' is-active' : ''),
        'data-dest-tab': key,
        'data-dest-region': regionKey,
        'aria-selected': String(selected),
        onclick: () => { deepTabByRegion[regionKey] = key; ctx.render(); }
      }, label);
    })));

  return E('div', { class: 'cebu-deep-body' }, tabBar, tabContent);
}
