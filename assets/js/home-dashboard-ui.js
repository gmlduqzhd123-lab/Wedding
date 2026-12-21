import { $, E, button, linkButton, downloadText, actionOverflowMenu, formatPartner } from './dom.js?v=wedding-features-107';
import { formatDate, weddingDday } from './content.js?v=wedding-features-107';
import { CHECKLIST_STAGES, pruneContentPreferences } from './preferences.js?v=wedding-features-107';
import { dateSpan, isConfirmedHoneymoonTrip } from './travel.js?v=wedding-features-107';
import { multiScheduleCalendar } from './calendar.js?v=wedding-features-107';
import {
  weddingBudgetSummary,
  guestListSummary,
  giftLedgerSummary,
  prenatalDeadlineSummary,
  homeItemsSummary,
  CEREMONY_PREP_ITEMS,
  PRENATAL_CHECK_ITEMS,
  WEDDING_BUDGET_CATEGORIES,
  activeVendorSchedules,
  collectMasterTimeline,
  weddingPhaseInfo,
  activeFieldOpsBanner
} from './planning.js?v=wedding-features-107';
import { renderWeddingJourneyDiagram, openDiagramZoomModal } from './charts.js?v=wedding-features-107';

const won = value => (value === null ? '미확인' : `${value.toLocaleString('ko-KR')}원`);
let checklistIncompleteOnly = false;
let checklistExpandAll = false;
let timelineShowAll = false;
let timelineExpanded = false;

export function renderHomeSectionNav(ctx) {
  if (ctx.isGuestMode()) return null;
  const jump = (id, drawerId = '') => {
    if (drawerId) {
      const det = document.getElementById(drawerId);
      if (det && det.tagName === 'DETAILS') det.open = true;
    }
    const el = document.getElementById(id);
    if (el) el.scrollIntoView({ behavior: 'smooth', block: 'start' });
  };
  return E('nav', { class: 'home-section-nav', 'aria-label': '홈 섹션 빠른 이동' },
    button('📍 지금 할 일', () => jump('home-phase-focus'), 'button quiet home-jump-chip'),
    button('📊 현황 요약', () => jump('home-dashboard-title'), 'button quiet home-jump-chip'),
    button('🗓️ 일정', () => jump('home-timeline-title'), 'button quiet home-jump-chip'),
    button('✅ 체크리스트', () => jump('home-checklist-title', 'home-checklist-drawer'), 'button quiet home-jump-chip'),
    button('🗂️ 전체 메뉴', () => jump('home-menu-title', 'home-menu-drawer'), 'button quiet home-jump-chip'));
}

const WEDDING_CHECKLIST = [
  ['D-180 이전', '웨딩홀 · 스드메 · 신혼여행 큰 틀 잡기', [
    ['d180-hall', '예식장(순천아모르웨딩컨벤션) 홀·식대·보증인원 조건 정리'],
    ['d180-sdm', '스튜디오 최종 선택 (라크마 · 2027-02-03 수 12:00 촬영 확정) 및 드레스·메이크업 샵 결정'],
    ['d180-trip', '신혼여행 확정 (🇵🇭 보홀 단독 · 하나투어 4박 6일 패키지 · 2027-06-06~06-11) 및 5종 견적 비교'],
    ['d180-budget', '두 사람의 전체 결혼 예산 배분표 작성']
  ]],
  ['D-120 ~ D-90', '웨딩 촬영 · 예복 · 예물 · 본식스냅', [
    ['d120-shoot', '라크마 스튜디오 웨딩촬영 (2027-02-03 수 12:00 · 루나메이크업→중앙로 117 이동) 헬퍼비 현금 25만 원·시안·누브라·긴 양말·간식 준비'],
    ['d120-rings', '웨딩밴드(예물)·예복·한복 맞춤 및 대여 결정'],
    ['d120-snap', '본식 스냅·DVD·아이폰 스냅 업체 예약'],
    ['d120-passport', '여권 만료일(6개월 이상) 확인 및 항공권 영문명 점검']
  ]],
  ['D-60 ~ D-30', '청첩장 · 하객 명단 · 본식 식순', [
    ['d60-card', '종이·모바일 청첩장 문구 확정 및 모임 일정 잡기'],
    ['d60-mc', '순천아모르 12단계 식순 · 사회자(김희엽 친구) 대본 · 혼인서약서 · 성혼선언문·축사(교장선생님) · 축가(아카펠라) 확정'],
    ['d60-bouquet', '본식 드레스 셀렉 및 부케·부토니에·코사지 지정'],
    ['d60-living', '신혼집 가전·가구 배치 및 입주·이사 일정 조율']
  ]],
  ['D-14 ~ D-Day', '최종 리허설 · 본식 당일 체크', [
    ['d14-meal', '하객 최종 예상 인원 및 식권·답례품 수량 확정'],
    ['d14-bag', '혼주 간식·비상약·헬퍼 및 업체 잔금 봉투 준비'],
    ['d14-pack', '신혼여행 짐 싸기·환전·로밍·바우처 출력'],
    ['d14-ring', '본식 반지 · 혼인서약서/성혼선언문 인쇄본 · 연회홀 층수 · 식전영상/BGM 최종 확인']
  ]]
];

function allChecklistStages(prefs) {
  const customs = prefs.customChecklist || [];
  return WEDDING_CHECKLIST.map(([stage, subtitle, items]) => [
    stage,
    subtitle,
    [
      ...items.map(([id, label]) => ({ id, label, custom: false })),
      ...customs.filter(c => c.stage === stage).map(c => ({ id: c.id, label: c.title, custom: true }))
    ]
  ]);
}

function openCustomChecklistEditor(ctx, existing = null) {
  if (ctx.isGuestMode()) return;
  const prefs = ctx.getPrefs();
  const isEdit = Boolean(existing && existing.id);
  const form = E('form', { class: 'editor-form' });
  form.append(E('p', { class: 'form-note' }, '추가·수정한 할 일은 이 기기의 개인 설정에만 저장되며 방문자용 청첩장에는 노출되지 않습니다.'));
  const stageSelect = E('select', { id: 'custom-chk-stage' }, CHECKLIST_STAGES.map(s => E('option', { value: s }, s)));
  if (isEdit && CHECKLIST_STAGES.includes(existing.stage)) stageSelect.value = existing.stage;
  const titleInput = E('input', { type: 'text', id: 'custom-chk-title', maxlength: '160', required: true, placeholder: '예: 양가 혼주 메이크업 예약 확인' });
  if (isEdit) titleInput.value = existing.title || '';
  const noteInput = E('input', { type: 'text', id: 'custom-chk-note', maxlength: '300', placeholder: '예: 12월 초 예약금 입금 예정 (선택)' });
  if (isEdit) noteInput.value = prefs.checklistNotes?.[existing.id] || '';
  form.append(
    E('label', { class: 'field', for: stageSelect.id }, '준비 시기 단계', stageSelect),
    E('label', { class: 'field', for: titleInput.id }, '할 일 내용', titleInput),
    E('label', { class: 'field', for: noteInput.id }, '진행 메모 (선택)', noteInput));
  const submit = E('button', { class: 'button', type: 'submit' }, isEdit ? '할 일 저장' : '할 일 추가');
  form.append(E('div', { class: 'form-actions' }, button('취소', ctx.requestClose, 'button quiet'), submit));
  let saving = false;
  form.addEventListener('submit', async event => {
    event.preventDefault();
    if (saving) return;
    saving = true;
    submit.disabled = true;
    try {
      const title = titleInput.value.trim(), note = noteInput.value.trim(), stage = stageSelect.value;
      if (!title) throw new Error('할 일 내용을 입력해 주세요.');
      const latestPrefs = ctx.getPrefs();
      const curList = [...(latestPrefs.customChecklist || [])];
      if (!isEdit && curList.length >= 50) throw new Error('직접 추가한 할 일은 50개까지 보관할 수 있습니다.');
      const id = isEdit ? existing.id : 'custom-' + crypto.randomUUID().slice(0, 8);
      const nextCustom = isEdit ? curList.map(c => (c.id === id ? { id, stage, title } : c)) : [...curList, { id, stage, title }];
      const nextNotes = { ...(latestPrefs.checklistNotes || {}) };
      if (note) nextNotes[id] = note; else delete nextNotes[id];
      const saved = await ctx.queuePreference(() => ctx.savePrefs({ ...ctx.getPrefs(), customChecklist: nextCustom, checklistNotes: nextNotes }));
      if (saved) { ctx.closeDialog(); ctx.render(); ctx.toast(isEdit ? '우리만의 할 일을 수정했습니다.' : '우리만의 할 일을 체크리스트에 추가했습니다.'); }
    } catch (error) { ctx.toast(error.message, true); } finally { saving = false; submit.disabled = false; }
  });
  const initial = JSON.stringify([stageSelect.value, titleInput.value, noteInput.value]);
  if (ctx.showDialog(isEdit ? '우리만의 할 일 수정' : '우리만의 할 일 추가', form)) {
    ctx.setEditorState({ isDirty: () => saving || JSON.stringify([stageSelect.value, titleInput.value, noteInput.value]) !== initial, isSaving: () => saving });
  }
}

function openChecklistNoteModal(ctx, id, label) {
  if (ctx.isGuestMode()) return;
  const prefs = ctx.getPrefs();
  const form = E('form', { class: 'editor-form' });
  const currentNote = prefs.checklistNotes?.[id] || '';
  const input = E('input', { type: 'text', id: 'chk-note-input', maxlength: '300', placeholder: '예: 계약금 50만 원 완료 / 11월 20일 방문 예정' });
  input.value = currentNote;
  form.append(E('p', { class: 'form-note' }, `‘${label}’ 항목에 대한 진행 상황이나 일정 메모를 이 기기에 남깁니다.`), E('label', { class: 'field', for: input.id }, '항목 메모', input));
  const submit = E('button', { class: 'button', type: 'submit' }, '메모 저장');
  form.append(E('div', { class: 'form-actions' }, button('취소', ctx.requestClose, 'button quiet'), submit));
  let saving = false;
  form.addEventListener('submit', async event => {
    event.preventDefault();
    if (saving) return;
    saving = true;
    submit.disabled = true;
    try {
      const nextNotes = { ...(ctx.getPrefs().checklistNotes || {}) };
      if (input.value.trim()) nextNotes[id] = input.value.trim(); else delete nextNotes[id];
      const saved = await ctx.queuePreference(() => ctx.savePrefs({ ...ctx.getPrefs(), checklistNotes: nextNotes }));
      if (saved) { ctx.closeDialog(); ctx.render(); ctx.toast('체크리스트 메모를 저장했습니다.'); }
    } catch (error) { ctx.toast(error.message, true); } finally { saving = false; submit.disabled = false; }
  });
  if (ctx.showDialog('체크리스트 메모 편집', form)) {
    ctx.setEditorState({ isDirty: () => saving || input.value !== currentNote, isSaving: () => saving });
  }
}

export async function copyPreparationSummary(ctx) {
  const content = ctx.getContent();
  const prefs = ctx.getPrefs();
  const info = content.invitation || {};
  const names = [info.partner1, info.partner2].filter(Boolean).join(' & ') || '우리 커플';
  const dday = weddingDday(info.date);
  const selectedStudio = ctx.getStudiosState().activeLachma;
  const selectedTrip = content.honeymoon.find(t => t.id === prefs.tripSelected);
  const bPlan = prefs.budgetPlan || {};
  const budget = weddingBudgetSummary(bPlan, WEDDING_BUDGET_CATEGORIES.map(([key]) => key));
  const bHas = Object.keys(bPlan).length > 0;
  const gSummary = guestListSummary(prefs.guestList || []);
  const giftSummary = giftLedgerSummary(prefs.giftLedger || []);
  const pSched = prenatalDeadlineSummary(prefs.prenatalSchedule);
  const hSum = homeItemsSummary(prefs.homeItems || []);
  const stages = allChecklistStages(prefs);
  const allItems = stages.flatMap(g => g[2]);
  const checkedSet = new Set(prefs.checklist || []);
  const doneCount = allItems.filter(it => checkedSet.has(it.id)).length;
  const nextItem = allItems.find(it => !checkedSet.has(it.id));
  const vList = activeVendorSchedules(prefs).filter(v => !v.done).sort((a, b) => (a.date || '9999').localeCompare(b.date || '9999'));
  const nextVendor = vList[0];
  const shootInfo = selectedStudio?.deepGuide?.schedule ? ` (${selectedStudio.deepGuide.schedule.label} 촬영 확정 · ${weddingDday(selectedStudio.deepGuide.schedule.date)})` : '';
  const outfitCount = (prefs.shootBrief?.outfits || []).length;
  const bgmReady = Object.values(prefs.ceremonyBgm || {}).filter(v => v?.ready).length;
  const quoteCount = Object.keys(prefs.tripQuotes || {}).length;
  const attireFavCount = (prefs.attireFavorites || []).length;
  const attireCheckCount = (prefs.attireChecks || []).length;
  const attireQuoteValues = Object.values(prefs.attireQuotes || {}).map(q => q?.total).filter(v => typeof v === 'number' && v >= 0);
  const attireQuoteSum = attireQuoteValues.length ? attireQuoteValues.reduce((a, b) => a + b, 0) : null;
  const lines = [
    `💍 [${names} 결혼 준비 현황 요약]`,
    `• 예식 일정: ${info.date ? formatDate(info.date) : '미정'}${info.time ? ` ${info.time}` : ''}${dday ? ` (${dday})` : ''}`,
    `• 예식 장소: ${info.venue || '미정'}`,
    `• 스튜디오: ${selectedStudio ? `${selectedStudio.name}${shootInfo}` : `라크마 (2027-02-03 수요일 12:00 촬영 확정 · ${weddingDday('2027-02-03')})`}${outfitCount ? ` · 착장 시안 ${outfitCount}벌` : ''}`,
    `• 한복·맞춤예복: 목포·순천 29곳 · 관심 ${attireFavCount}곳 · 준비 체크 ${attireCheckCount}/10${attireQuoteValues.length ? ` · 실견적 ${attireQuoteValues.length}곳(합계 ${won(attireQuoteSum)})` : ''}`,
    `• 신혼여행: ${selectedTrip ? `${selectedTrip.title} (2인 계획예산 ${won(selectedTrip.budget)})` : `🇵🇭 보홀 단독 · 하나투어 4박 6일 패키지 확정 (2027-06-06~06-11 · 관심 ${(prefs.tripFavorites || []).length}곳)`}${quoteCount ? ` · 실견적 ${quoteCount}건` : ''}`,
    ...(bgmReady ? [`• 본식 BGM: 9구간 중 ${bgmReady}곡 음원 준비 완료`] : []),
    `• 통합 예산: ${bHas ? `목표 ${budget.planned.known === null ? '미입력' : won(budget.planned.known)} / 실제·견적 ${budget.actual.known === null ? '미입력' : won(budget.actual.known)}` : '미입력'}`,
    ...(hSum.totalCount ? [`• 신혼집·혼수: ${hSum.totalCount}품목 (완료 ${hSum.doneCount} · 실제 ${hSum.actualTotal === null ? '미입력' : won(hSum.actualTotal)})`] : []),
    ...(pSched.status !== 'empty' ? [`• 산전검사 일정: ${pSched.statusLabel}${pSched.claimDeadline && !pSched.claimed ? ` (청구 마감 ${pSched.claimDeadline})` : pSched.examDeadline && !pSched.examDate ? ` (검사 마감 ${pSched.examDeadline})` : pSched.visitDate ? ` (예약 ${pSched.visitDate})` : ''}`] : []),
    ...(gSummary.totalRecords ? [`• 하객 명단: ${gSummary.totalRecords}건 · 참석 확정 ${gSummary.attendingHeadcount}명 (불참 제외 예상 ${gSummary.possibleHeadcount}명 · 발송 ${gSummary.sentCount}/${gSummary.totalRecords})`] : []),
    ...(giftSummary.totalRecords ? [`• 축의금 장부: ${giftSummary.totalRecords}건 · 총 ${won(giftSummary.totalAmount)} · 식권 ${giftSummary.totalMealTickets}매`] : []),
    `• 다가오는 업체 일정: ${nextVendor ? `${nextVendor.category} ${nextVendor.name}${nextVendor.date ? ` (${nextVendor.date} · ${weddingDday(nextVendor.date)})` : ''}` : '등록된 미완료 일정 없음'}`,
    `• 체크리스트: 전체 ${allItems.length}개 중 ${doneCount}개 완료 (${Math.round((doneCount / allItems.length) * 100)}%)`,
    `• 다음 할 일: ${nextItem ? nextItem.label : '모든 할 일 완료 🎉'}`
  ];
  const summaryText = lines.join('\n');
  await ctx.copyTextToClipboard(summaryText, '결혼 준비 현황 요약을 복사했습니다. 카카오톡 등에 붙여넣어 공유해 보세요.', '결혼 준비 현황 요약 복사');
}

export function renderPhaseFocusCard(ctx) {
  if (ctx.isGuestMode()) return null;
  const phase = weddingPhaseInfo({
    content: ctx.getContent(),
    prefs: ctx.getPrefs(),
    studio: ctx.getStudiosState().activeLachma
  });
  const fieldOpsBtn = phase.phase === 'shoot'
    ? button('⚡ 촬영 당일 현장 모드', () => ctx.openShootDayMode?.(), 'button quiet')
    : (phase.phase === 'ceremony' || phase.phase === 'final')
      ? button('⚡ 본식 당일 현장 모드', () => ctx.openWeddingDayHub?.(), 'button quiet')
      : null;
  return E('section', { class: `phase-focus-card is-phase-${phase.phase} is-compact-focus`, id: 'home-phase-focus', 'aria-label': '현재 시기 집중 웨딩 가이드' },
    E('div', { class: 'phase-focus-head' },
      E('div', {},
        E('span', { class: 'phase-focus-badge' }, phase.badge),
        E('h2', { class: 'phase-focus-title' }, phase.title)),
      E('div', { class: 'phase-focus-actions' },
        ...phase.actions.map(act => button(act.label, () => {
          ctx.navigateToRoute(act.route, act.subTab || '', act.action || '');
        }, act.primary ? 'button' : 'button quiet')),
        fieldOpsBtn)));
}

export function homeMenuStatuses(ctx) {
  const content = ctx.getContent();
  const prefs = ctx.getPrefs();
  const info = content.invitation;
  const ceremonyDone = (prefs.ceremonyChecks || []).filter(id => CEREMONY_PREP_ITEMS.some(([cid]) => cid === id)).length;
  const prenatalDone = (prefs.prenatalChecks || []).filter(id => PRENATAL_CHECK_ITEMS.some(([pid]) => pid === id)).length;
  const pSched = prenatalDeadlineSummary(prefs.prenatalSchedule);
  const gCount = (prefs.guestList || []).length;
  const dayOpsCount = (prefs.weddingDayRoles || []).length + (prefs.weddingDayEnvelopes || []).length;
  const hCount = (prefs.homeItems || []).length;
  const attireFavCount = (prefs.attireFavorites || []).length;
  const attireCheckCount = (prefs.attireChecks || []).length;
  const cebuTrips = (content.honeymoon || []).filter(isConfirmedHoneymoonTrip);
  return {
    invitation: info.date ? '예식 일시·장소 안내' : '첫 인사를 준비해요',
    story: `${content.stories.length}개의 이야기`,
    albums: `${content.albums.length}개의 앨범`,
    studios: '2/3(수) 12:00 촬영 안내',
    attire: attireFavCount || attireCheckCount ? `목포·순천 29곳 · 관심 ${attireFavCount} · 체크 ${attireCheckCount}/10` : '목포·순천 한복 16 · 양복 13',
    honeymoon: cebuTrips.length ? `🇵🇭 보홀(하나투어) · ${cebuTrips.length}패키지` : `${content.honeymoon.length}개의 여행 후보`,
    ceremony: gCount ? `체크 ${ceremonyDone}/${CEREMONY_PREP_ITEMS.length} · 하객 ${gCount}건` : (dayOpsCount ? `12단계 식순 · 당일 역할/봉투 ${dayOpsCount}건` : `준비 체크 ${ceremonyDone}/${CEREMONY_PREP_ITEMS.length} · 12단계 식순`),
    prenatal: pSched.status !== 'empty' ? `${pSched.statusLabel} · 체크 ${prenatalDone}/${PRENATAL_CHECK_ITEMS.length}` : `순천현대병원 · 준비 체크 ${prenatalDone}/${PRENATAL_CHECK_ITEMS.length}`,
    tips: hCount ? `꿀팁 ${content.tips.length}개 · 혼수 ${hCount}품목` : `꿀팁 ${content.tips.length}개 · 혼수·신혼혜택`
  };
}

export function countShortlistItems(prefs = {}) {
  const tripIds = new Set([
    ...(prefs.tripSelected ? [prefs.tripSelected] : []),
    ...(prefs.tripFavorites || []),
    ...Object.keys(prefs.tripQuotes || {})
  ]);
  const boholIds = new Set([
    ...(prefs.boholResortFavorites || []),
    ...Object.entries(prefs.boholResortNotes || {}).filter(([, v]) => typeof v === 'string' && v.trim()).map(([k]) => k)
  ]);
  const attireIds = new Set([
    ...(prefs.attireFavorites || []),
    ...Object.keys(prefs.attireQuotes || {})
  ]);
  const studioIds = new Set(prefs.favorites || []);
  const tipIds = new Set(prefs.tipFavorites || []);
  const trips = tripIds.size;
  const boholResorts = boholIds.size;
  const attire = attireIds.size;
  const studios = studioIds.size;
  const tips = tipIds.size;
  return { trips, boholResorts, attire, studios, tips, total: trips + boholResorts + attire + studios + tips };
}

export function buildShortlistSummaryText(prefs = {}, { trips = [], boholResorts = [], attireShops = [], studios = [], tips = [] } = {}) {
  const counts = countShortlistItems(prefs);
  if (!counts.total) return '⭐ 아직 찜·실견적 항목이 없습니다. 각 탭에서 관심(♥)이나 실견적을 저장하면 한곳에 모아볼 수 있어요.';
  const lines = [`⭐ [우리 커플 찜·견적 모아보기 · 총 ${counts.total}건]`];
  const tripMap = new Map((trips || []).map(t => [t.id, t]));
  const tripIds = [...new Set([
    ...(prefs.tripSelected ? [prefs.tripSelected] : []),
    ...(prefs.tripFavorites || []),
    ...Object.keys(prefs.tripQuotes || {})
  ])];
  if (tripIds.length) {
    lines.push('', `✈️ 하나투어 보홀 패키지 (${tripIds.length}건)`);
    for (const id of tripIds) {
      const item = tripMap.get(id);
      const tags = [];
      if (prefs.tripSelected === id) tags.push('최종선택');
      if ((prefs.tripFavorites || []).includes(id)) tags.push('관심');
      const q = prefs.tripQuotes?.[id];
      if (q?.total != null) tags.push(`실견적 ${won(q.total)}`);
      const note = prefs.tripNotes?.[id]?.trim();
      lines.push(`• ${item?.title || id}${tags.length ? ` [${tags.join(' · ')}]` : ''}${note ? ` — ${note}` : ''}`);
    }
  }
  const boholMap = new Map((boholResorts || []).map(r => [r.id, r]));
  const boholIds = [...new Set([
    ...(prefs.boholResortFavorites || []),
    ...Object.entries(prefs.boholResortNotes || {}).filter(([, v]) => typeof v === 'string' && v.trim()).map(([k]) => k)
  ])];
  if (boholIds.length) {
    lines.push('', `🏝️ 보홀 팡라오 리조트 (${boholIds.length}건)`);
    for (const id of boholIds) {
      const item = boholMap.get(id);
      const isFav = (prefs.boholResortFavorites || []).includes(id);
      const note = prefs.boholResortNotes?.[id]?.trim();
      lines.push(`• ${item?.name || id}${item?.areaLabel ? ` (${item.areaLabel})` : ''}${isFav ? ' [♥ 찜]' : ''}${note ? ` — ${note}` : ''}`);
    }
  }
  const attireMap = new Map((attireShops || []).map(s => [s.id, s]));
  const attireIds = [...new Set([
    ...(prefs.attireFavorites || []),
    ...Object.keys(prefs.attireQuotes || {})
  ])];
  if (attireIds.length) {
    lines.push('', `👘 목포·순천 한복·예복 (${attireIds.length}건)`);
    for (const id of attireIds) {
      const item = attireMap.get(id);
      const tags = [];
      if ((prefs.attireFavorites || []).includes(id)) tags.push('관심');
      const q = prefs.attireQuotes?.[id];
      if (q?.total != null) tags.push(`실견적 ${won(q.total)}`);
      const note = prefs.attireNotes?.[id]?.trim() || q?.note?.trim();
      lines.push(`• ${item?.name || id}${item?.city ? ` (${item.city})` : ''}${tags.length ? ` [${tags.join(' · ')}]` : ''}${note ? ` — ${note}` : ''}`);
    }
  }
  const studioMap = new Map((studios || []).map(s => [s.id, s]));
  const studioIds = [...new Set(prefs.favorites || [])];
  if (studioIds.length) {
    lines.push('', `📸 참고 스튜디오 (${studioIds.length}건)`);
    for (const id of studioIds) {
      const item = studioMap.get(id);
      const note = prefs.notes?.[id]?.trim();
      lines.push(`• ${item?.name || id}${note ? ` — ${note}` : ''}`);
    }
  }
  const tipMap = new Map((tips || []).map(t => [t.id, t]));
  const tipIds = [...new Set(prefs.tipFavorites || [])];
  if (tipIds.length) {
    lines.push('', `💡 결혼 꿀팁 북마크 (${tipIds.length}건)`);
    for (const id of tipIds) {
      const item = tipMap.get(id);
      const note = prefs.tipNotes?.[id]?.trim();
      lines.push(`• ${item?.title || id}${note ? ` — ${note}` : ''}`);
    }
  }
  return lines.join('\n');
}

export function summarizeShortlistQuotes(prefs = {}) {
  const tripQuotes = prefs.tripQuotes || {};
  const tripAmt = q => (typeof q?.total === 'number' && q.total >= 0)
    ? q.total
    : (typeof q?.airfare === 'number' && typeof q?.lodging === 'number' ? q.airfare + q.lodging : null);
  const pricedTrips = Object.entries(tripQuotes)
    .map(([id, q]) => ({ id, amount: tripAmt(q) }))
    .filter(x => x.amount !== null);
  const selTripEntry = prefs.tripSelected ? pricedTrips.find(x => x.id === prefs.tripSelected) : null;
  const tripQuoteTotal = selTripEntry
    ? selTripEntry.amount
    : (pricedTrips.length ? Math.min(...pricedTrips.map(x => x.amount)) : 0);
  const attireQuotes = Object.values(prefs.attireQuotes || {})
    .map(q => q?.total)
    .filter(v => typeof v === 'number' && v >= 0);
  const attireQuoteTotal = attireQuotes.reduce((sum, v) => sum + v, 0);
  const pricedCount = (pricedTrips.length ? 1 : 0) + attireQuotes.length;
  return {
    tripQuoteTotal,
    tripQuoteCount: pricedTrips.length,
    attireQuoteTotal,
    attireQuoteCount: attireQuotes.length,
    combinedTotal: tripQuoteTotal + attireQuoteTotal,
    pricedCount
  };
}

export async function openShortlistHubModal(ctx, { initialFilter = 'all' } = {}) {
  if (ctx.isGuestMode()) return;
  const initCounts = countShortlistItems(ctx.getPrefs());
  let attireShops = [];
  let boholResorts = [];
  const needAttire = initCounts.attire > 0;
  const needBohol = initCounts.boholResorts > 0;
  const needStudios = initCounts.studios > 0 && ctx.getStudiosState?.().status !== 'ready';
  await Promise.all([
    needAttire ? import('./attire-data.js?v=wedding-features-107').then(m => { attireShops = m.ATTIRE_SHOPS || []; }).catch(() => {}) : Promise.resolve(),
    needBohol ? import('./bohol-direct-data.js?v=wedding-features-107').then(m => { boholResorts = m.BOHOL_DIRECT_RESORTS || []; }).catch(() => {}) : Promise.resolve(),
    needStudios ? ctx.loadStudios?.().catch(() => {}) : Promise.resolve()
  ]);

  let activeFilter = ['all', 'trips', 'bohol', 'attire', 'studios', 'tips'].includes(initialFilter) ? initialFilter : 'all';
  const root = E('div', { class: 'shortlist-hub-modal' });

  const goTo = (route, subTab = '') => {
    ctx.closeDialog();
    ctx.navigateToRoute(route, subTab);
  };

  const removeFavorite = (domain, itemId, label) => {
    const prevPrefs = structuredClone(ctx.getPrefs());
    const nextPrefs = structuredClone(prevPrefs);
    if (domain === 'trips') {
      nextPrefs.tripFavorites = (nextPrefs.tripFavorites || []).filter(id => id !== itemId);
      if (nextPrefs.tripSelected === itemId) delete nextPrefs.tripSelected;
    } else if (domain === 'bohol') {
      nextPrefs.boholResortFavorites = (nextPrefs.boholResortFavorites || []).filter(id => id !== itemId);
    } else if (domain === 'attire') {
      nextPrefs.attireFavorites = (nextPrefs.attireFavorites || []).filter(id => id !== itemId);
    } else if (domain === 'studios') {
      nextPrefs.favorites = (nextPrefs.favorites || []).filter(id => id !== itemId);
    } else if (domain === 'tips') {
      nextPrefs.tipFavorites = (nextPrefs.tipFavorites || []).filter(id => id !== itemId);
    }
    ctx.queuePreference(async () => {
      const ok = await ctx.savePrefs(nextPrefs);
      if (ok) {
        ctx.render();
        renderBody();
        ctx.toast(`‘${label}’ 찜을 해제했습니다.`, {
          undoLabel: '되돌리기',
          onUndo: () => ctx.queuePreference(async () => {
            const restored = await ctx.savePrefs(prevPrefs);
            if (restored) {
              ctx.render();
              if (root.isConnected) renderBody();
              ctx.toast(`‘${label}’ 찜을 복구했습니다.`);
            }
            return restored;
          })
        });
      }
      return ok;
    });
  };

  const renderBody = () => {
    const prefs = ctx.getPrefs();
    const content = ctx.getContent();
    const counts = countShortlistItems(prefs);
    const quoteTotals = summarizeShortlistQuotes(prefs);
    const studiosList = ctx.getStudiosList?.() || [];
    const tripMap = new Map((content.honeymoon || []).map(t => [t.id, t]));
    const boholMap = new Map(boholResorts.map(r => [r.id, r]));
    const attireMap = new Map(attireShops.map(s => [s.id, s]));
    const studioMap = new Map(studiosList.map(s => [s.id, s]));
    const tipMap = new Map((content.tips || []).map(t => [t.id, t]));

    const renderGroup = (key, icon, title, route, subTab, items) => {
      if (!items.length) return null;
      if (activeFilter !== 'all' && activeFilter !== key) return null;
      return E('section', { class: 'shortlist-group-card', 'data-shortlist-group': key },
        E('div', { class: 'shortlist-group-head' },
          E('strong', {}, `${icon} ${title} (${items.length})`),
          button('탭으로 이동 →', () => goTo(route, subTab), 'text-button small')),
        E('ul', { class: 'shortlist-item-list' }, items.map(it => E('li', { class: 'shortlist-item-row' },
          E('div', { class: 'shortlist-item-copy' },
            E('div', { class: 'shortlist-item-title-line' },
              E('strong', {}, it.name),
              ...it.badges.map(([cls, text]) => E('span', { class: `spec-chip ${cls}` }, text))),
            it.meta ? E('span', { class: 'small muted' }, it.meta) : null,
            it.note ? E('p', { class: 'shortlist-item-note small' }, `📝 ${it.note}`) : null),
          E('div', { class: 'shortlist-row-actions' },
            button('보기', () => goTo(it.route || route, it.subTab ?? subTab), 'button quiet small-copy-btn'),
            it.canRemove ? E('button', {
              type: 'button',
              class: 'button quiet small-copy-btn shortlist-remove-btn',
              'data-shortlist-remove': `${key}:${it.id}`,
              'aria-label': `${it.name} 찜 해제`,
              title: '찜 해제',
              onclick: () => removeFavorite(key, it.id, it.name)
            }, '✕') : null)))));
    };

    const tripItems = [...new Set([
      ...(prefs.tripSelected ? [prefs.tripSelected] : []),
      ...(prefs.tripFavorites || []),
      ...Object.keys(prefs.tripQuotes || {})
    ])].map(id => {
      const t = tripMap.get(id);
      const q = prefs.tripQuotes?.[id];
      const badges = [];
      if (prefs.tripSelected === id) badges.push(['direct', '⭐ 최종 선택']);
      if ((prefs.tripFavorites || []).includes(id)) badges.push(['', '♥ 관심']);
      if (q?.total != null) badges.push(['highlight', `💰 실견적 ${won(q.total)}`]);
      return {
        id,
        name: t?.title || id,
        meta: t?.budget ? `계획예산 ${won(t.budget)}${q?.agency ? ` · ${q.agency}` : ''}` : (q?.agency || ''),
        note: prefs.tripNotes?.[id]?.trim() || q?.perks?.trim() || '',
        badges,
        canRemove: prefs.tripSelected === id || (prefs.tripFavorites || []).includes(id)
      };
    });

    const boholItems = [...new Set([
      ...(prefs.boholResortFavorites || []),
      ...Object.entries(prefs.boholResortNotes || {}).filter(([, v]) => typeof v === 'string' && v.trim()).map(([k]) => k)
    ])].map(id => {
      const r = boholMap.get(id);
      const isFav = (prefs.boholResortFavorites || []).includes(id);
      const badges = [];
      if (isFav) badges.push(['highlight', '♥ 리조트 찜']);
      if (r?.areaLabel) badges.push(['', r.areaLabel]);
      return {
        id,
        name: r?.name || id,
        meta: r ? `${r.tier} · ${r.fromTag}` : '',
        note: prefs.boholResortNotes?.[id]?.trim() || '',
        badges,
        canRemove: isFav
      };
    });

    const attireItems = [...new Set([
      ...(prefs.attireFavorites || []),
      ...Object.keys(prefs.attireQuotes || {})
    ])].map(id => {
      const s = attireMap.get(id);
      const q = prefs.attireQuotes?.[id];
      const isFav = (prefs.attireFavorites || []).includes(id);
      const badges = [];
      if (isFav) badges.push(['', '♥ 관심']);
      if (q?.total != null) badges.push(['highlight', `💰 실견적 ${won(q.total)}`]);
      return {
        id,
        name: s?.name || id,
        meta: s ? `${s.city} · ${s.district} · ${s.category === 'hanbok' ? '한복' : '맞춤예복'}` : '',
        note: prefs.attireNotes?.[id]?.trim() || q?.note?.trim() || '',
        badges,
        subTab: s?.category === 'hanbok' ? 'hanbok' : (s?.category === 'suit' ? 'suit' : 'all'),
        canRemove: isFav
      };
    });

    const studioItems = [...new Set(prefs.favorites || [])].map(id => {
      const s = studioMap.get(id);
      return {
        id,
        name: s?.name || id,
        meta: s?.location || '',
        note: prefs.notes?.[id]?.trim() || '',
        badges: [['', '♥ 참고 찜']],
        canRemove: true
      };
    });

    const tipItems = [...new Set(prefs.tipFavorites || [])].map(id => {
      const t = tipMap.get(id);
      return {
        id,
        name: t?.title || id,
        meta: t?.category || '',
        note: prefs.tipNotes?.[id]?.trim() || '',
        badges: [['', '⭐ 북마크']],
        canRemove: true
      };
    });

    const filterEntries = [
      ['all', `전체 ${counts.total}건`],
      ['trips', `✈️ 패키지 ${counts.trips}`],
      ['bohol', `🏝️ 보홀 리조트 ${counts.boholResorts}`],
      ['attire', `👘 한복·예복 ${counts.attire}`],
      ['studios', `📸 스튜디오 ${counts.studios}`],
      ['tips', `💡 꿀팁 ${counts.tips}`]
    ];

    const groups = [
      renderGroup('trips', '✈️', '하나투어 보홀 패키지', 'honeymoon', 'plans', tripItems),
      renderGroup('bohol', '🏝️', '보홀 팡라오 리조트', 'honeymoon', 'bohol', boholItems),
      renderGroup('attire', '👘', '목포·순천 한복·예복', 'attire', 'all', attireItems),
      renderGroup('studios', '📸', '참고 스튜디오', 'studios', 'archive', studioItems),
      renderGroup('tips', '💡', '결혼 꿀팁 북마크', 'tips', 'tips', tipItems)
    ].filter(Boolean);

    const summaryText = buildShortlistSummaryText(prefs, {
      trips: content.honeymoon || [],
      boholResorts,
      attireShops,
      studios: studiosList,
      tips: content.tips || []
    });

    const quoteBreakdown = [
      quoteTotals.tripQuoteTotal ? `신혼여행 ${won(quoteTotals.tripQuoteTotal)}` : '',
      quoteTotals.attireQuoteTotal ? `한복·예복 ${won(quoteTotals.attireQuoteTotal)}` : ''
    ].filter(Boolean).join(' + ');

    const quoteTotalBar = quoteTotals.combinedTotal > 0 ? E('div', { class: 'shortlist-quote-total-bar', role: 'region', 'aria-label': '기록된 실견적 합계' },
      E('div', { class: 'shortlist-quote-total-copy' },
        E('strong', {}, `💰 기록된 실견적 합계 ${won(quoteTotals.combinedTotal)}`),
        quoteBreakdown ? E('span', { class: 'small muted' }, quoteBreakdown) : null),
      button('📊 통합 예산표 →', () => goTo('tips', 'budget'), 'button quiet small-copy-btn')) : null;

    root.replaceChildren(
      E('div', { class: 'shortlist-summary-strip', role: 'group', 'aria-label': '찜·견적 카테고리 필터' },
        ...filterEntries.map(([key, label]) => E('button', {
          type: 'button',
          class: 'button quiet trip-filter-chip shortlist-filter-btn' + (activeFilter === key ? ' is-active' : ''),
          'data-shortlist-filter': key,
          'aria-pressed': String(activeFilter === key),
          onclick: () => { activeFilter = key; renderBody(); }
        }, label))),
      quoteTotalBar,
      groups.length
        ? E('div', { class: 'shortlist-section-stack' }, ...groups)
        : (counts.total
          ? E('div', { class: 'shortlist-empty-box' },
            E('p', { class: 'small muted' }, '선택한 분류에 저장된 항목이 없습니다. 상단 [전체] 버튼을 눌러 다른 찜·견적 항목을 확인해 보세요.'),
            button('전체 항목 보기', () => { activeFilter = 'all'; renderBody(); }, 'button quiet small-copy-btn'))
          : E('div', { class: 'shortlist-empty-box' },
            E('p', { class: 'small muted' }, '아직 찜하거나 실견적을 저장한 항목이 없습니다. 아래 탭에서 관심(♥)이나 실견적을 저장하면 이곳에 자동으로 모여 한눈에 비교·공유할 수 있어요.'),
            E('div', { class: 'page-actions' },
              button('✈️ 하나투어 보홀 패키지 보기', () => goTo('honeymoon', 'plans'), 'button quiet small-copy-btn'),
              button('🏝️ 보홀 리조트 10곳', () => goTo('honeymoon', 'bohol'), 'button quiet small-copy-btn'),
              button('👘 목포·순천 한복·예복', () => goTo('attire', 'all'), 'button quiet small-copy-btn')))),
      E('div', { class: 'form-actions shortlist-modal-actions' },
        counts.total
          ? button('📋 전체 찜·견적 카톡 복사', () => ctx.copyTextToClipboard(summaryText, '전체 찜·견적 요약을 복사했습니다. 카카오톡 등에 붙여넣어 공유해 보세요.', '전체 찜·견적 요약 복사'), 'button')
          : null,
        button('닫기', () => ctx.closeDialog(), 'button quiet'))
    );
  };

  renderBody();
  ctx.showDialog('⭐ 우리 커플 찜·견적 모아보기', root);
}

export function renderHomeDashboard(ctx) {
  if (ctx.isGuestMode()) return null;
  const content = ctx.getContent();
  const prefs = ctx.getPrefs();
  const shortlistCount = countShortlistItems(prefs);
  const selectedStudio = ctx.getStudiosState().activeLachma;
  const hasLachmaMemo = Boolean(prefs.notes?.['studio-09']?.trim());
  const donePrepCount = (prefs.shootChecklist || []).length;
  const totalPrepCount = (selectedStudio?.deepGuide?.prepChecklist || []).reduce((sum, grp) => sum + (grp.items?.length || 0), 0);
  const selectedTrip = content.honeymoon.find(t => t.id === prefs.tripSelected);
  const cebuTrips = (content.honeymoon || []).filter(isConfirmedHoneymoonTrip);
  const cebuIds = new Set(cebuTrips.map(t => t.id));
  const tripFavCount = (prefs.tripFavorites || []).filter(id => !cebuIds.size || cebuIds.has(id)).length;
  const bPlan = prefs.budgetPlan || {};
  const budget = weddingBudgetSummary(bPlan, WEDDING_BUDGET_CATEGORIES.map(([key]) => key));
  const bHas = Object.keys(bPlan).length > 0;
  const gSummary = guestListSummary(prefs.guestList || []);
  const giftSummary = giftLedgerSummary(prefs.giftLedger || []);
  const pSched = prenatalDeadlineSummary(prefs.prenatalSchedule);
  const hSum = homeItemsSummary(prefs.homeItems || []);
  const stages = allChecklistStages(prefs);
  const allItems = stages.flatMap(g => g[2]);
  const checkedSet = new Set(prefs.checklist || []);
  const doneCount = allItems.filter(it => checkedSet.has(it.id)).length;
  const nextItem = allItems.find(it => !checkedSet.has(it.id));
  const vList = activeVendorSchedules(prefs).filter(v => !v.done).sort((a, b) => (a.date || '9999').localeCompare(b.date || '9999'));
  const nextVendor = vList[0];
  const shootSched = selectedStudio?.deepGuide?.schedule;
  const prenatalStrip = pSched.status !== 'empty' ? E('div', { class: 'dashboard-prenatal-strip' + (pSched.urgent ? ' is-urgent' : '') },
    E('div', { class: 'dashboard-prenatal-info' },
      E('strong', {}, `🩺 산전검사 지원금 · ${pSched.statusLabel}`),
      E('span', { class: 'small muted' }, [
        pSched.visitDate ? `현대여성아동병원 예약 ${pSched.visitDate}` : '',
        pSched.examDeadline && !pSched.examDate ? `검사 마감 ${pSched.examDeadline}` : '',
        pSched.claimDeadline && !pSched.claimed ? `청구 마감 ${pSched.claimDeadline}` : ''
      ].filter(Boolean).join(' · ') || '산전검사 탭에서 일정과 구비서류를 확인하세요.')),
    linkButton('산전검사 일정 보기 →', '#/prenatal/subsidy', true)) : null;
  const backupRem = ctx.backupReminderInfo(prefs);
  const backupStrip = backupRem ? E('div', { class: 'dashboard-backup-strip', role: 'region', 'aria-label': '개인 백업 알림' },
    E('div', { class: 'dashboard-prenatal-info' },
      E('strong', {}, '💾 개인 기록 백업 · 2인 동기화 권장'),
      E('span', { class: 'small muted' }, backupRem.message)),
    E('div', { class: 'page-actions' },
      button('💑 3초 동기화 코드', () => ctx.openCoupleSync?.(), 'button small-copy-btn'),
      button('📥 파일 백업', () => ctx.downloadPrivate(), 'button quiet small-copy-btn'),
      ctx.canShareBackupFiles() ? button('📤 파일 공유', () => ctx.sharePrivateBackup(), 'button quiet small-copy-btn') : null,
      button('일주일 숨기기', () => { ctx.writeBackupMeta({ snoozeUntil: Date.now() + 7 * 86400000 }); ctx.render(); ctx.toast('백업 알림을 일주일간 숨겼습니다. 내용 관리에서 언제든 백업할 수 있어요.'); }, 'text-button small'))) : null;
  const ddayOps = activeFieldOpsBanner({ content, studio: selectedStudio });
  const ddayOpsStrip = ddayOps ? E('div', { class: 'dashboard-prenatal-strip is-urgent dday-fieldops-banner', role: 'region', 'aria-label': ddayOps.title },
    E('div', { class: 'dashboard-prenatal-info' },
      E('strong', {}, ddayOps.title),
      E('span', { class: 'small muted' }, ddayOps.detail)),
    button(ddayOps.actionLabel, () => (ddayOps.kind === 'wedding' ? ctx.openWeddingDayHub?.() : ctx.openShootDayMode?.()), 'button small-copy-btn')) : null;
  return E('section', { class: 'home-dashboard', 'aria-labelledby': 'home-dashboard-title' },
    E('div', { class: 'section-heading' },
      E('div', {},
        E('p', { class: 'eyebrow' }, 'OUR SELECTION & BUDGET BOARD'),
        E('h2', { id: 'home-dashboard-title' }, '우리의 선택 & 예산 한눈에 보기'),
        E('p', {}, '스튜디오·한복/예복·보홀(하나투어) 신혼여행·통합 예산·산전검사·하객·체크리스트 현황을 바로 확인하세요.')),
      E('div', { class: 'page-actions' },
        E('button', {
          type: 'button',
          class: 'button quiet',
          'data-open-shortlist': 'true',
          onclick: () => openShortlistHubModal(ctx)
        }, shortlistCount.total ? `⭐ 찜·견적 (${shortlistCount.total})` : '⭐ 찜·견적 모아보기'),
        button('💑 2인 동기화', () => ctx.openCoupleSync?.(), 'button quiet'),
        button('📋 준비 현황 요약 복사', () => copyPreparationSummary(ctx), 'button quiet'),
        actionOverflowMenu([
          ['📸 촬영 당일 현장 브리핑 모드', () => ctx.openShootDayMode?.()],
          ['💍 본식 당일 현장 통합 모드', () => ctx.openWeddingDayHub?.()],
          ['🖨️ 요약 인쇄 / PDF', () => window.print()],
          ['📥 개인 백업 JSON 저장', () => ctx.downloadPrivate()]
        ], { ariaLabel: '홈 대시보드 추가 도구' }))),
    ddayOpsStrip,
    backupStrip,
    prenatalStrip,
    renderWeddingJourneyDiagram({
      todayIso: new Date().toISOString().slice(0, 10),
      milestones: [
        { key: 'start', date: '2026-10-01', shortDate: '준비 시작', label: '결혼 준비', route: 'home' },
        { key: 'shoot', date: shootSched?.date || '2027-02-03', shortDate: '2/3(수)', label: '📸 라크마 촬영', dday: weddingDday(shootSched?.date || '2027-02-03'), route: 'studios' },
        { key: 'wedding', date: content.invitation?.date || '2027-06-05', shortDate: '6/5(토)', label: '💍 순천아모르 본식', dday: weddingDday(content.invitation?.date || '2027-06-05'), route: 'ceremony' },
        { key: 'honeymoon', date: '2027-06-06', shortDate: '6/6~11', label: '✈️ 보홀 (하나투어)', dday: weddingDday('2027-06-06'), route: 'honeymoon' }
      ],
      areas: [
        { key: 'studios', label: '📸 촬영 준비', done: donePrepCount, total: totalPrepCount || 14, route: 'studios', subTab: 'prep' },
        { key: 'attire', label: '👘 한복·예복', done: (prefs.attireChecks || []).length, total: 10, route: 'attire', subTab: 'guide' },
        { key: 'honeymoon', label: '✈️ 보홀·하나투어', done: (prefs.boholDirectChecks || []).length, total: 8, route: 'honeymoon', subTab: 'bohol' },
        { key: 'ceremony', label: '💍 본식 준비', done: (prefs.ceremonyChecks || []).filter(id => CEREMONY_PREP_ITEMS.some(([cid]) => cid === id)).length, total: CEREMONY_PREP_ITEMS.length, route: 'ceremony', subTab: 'rundown' },
        { key: 'prenatal', label: '🩺 산전검사', done: (prefs.prenatalChecks || []).filter(id => PRENATAL_CHECK_ITEMS.some(([pid]) => pid === id)).length, total: PRENATAL_CHECK_ITEMS.length, route: 'prenatal', subTab: 'guide' },
        { key: 'checklist', label: '✅ 체크리스트', done: doneCount, total: allItems.length, route: 'home' }
      ],
      onZoom: svg => openDiagramZoomModal(ctx, '결혼 준비 여정 타임라인', svg, '준비 시작부터 라크마 촬영(2/3), 순천아모르 본식(6/5), 보홀 하나투어 신혼여행(6/6~11)까지의 현재 위치입니다.'),
      onNavigate: (route, subTab) => {
        if (route === 'home') {
          const det = document.getElementById('home-checklist-drawer');
          if (det && det.tagName === 'DETAILS') det.open = true;
          document.getElementById('home-checklist-title')?.scrollIntoView({ behavior: 'smooth', block: 'start' });
          return;
        }
        ctx.navigateToRoute(route, subTab);
      }
    }),
    E('div', { class: 'dashboard-grid' },
      E('article', { class: 'dashboard-card' },
        E('span', { class: 'small muted' }, '📸 웨딩 스튜디오'),
        E('strong', {}, selectedStudio ? `⭐ ${selectedStudio.name}${shootSched ? ' (2/3 수 12:00 촬영)' : ''}` : '⭐ 라크마 (2/3 수 12:00 촬영)'),
        E('p', { class: 'small muted' }, shootSched ? `🗓️ ${shootSched.date} (${shootSched.weekday}) ${shootSched.time} (${weddingDday(shootSched.date)})${totalPrepCount ? ` · 준비물 ${donePrepCount}/${totalPrepCount}` : ''}${hasLachmaMemo ? ' · 메모 있음' : ''}` : '광주 남구 중앙로 117 · 공식 촬영 가이드'),
        linkButton('라크마 촬영 안내 보기 →', '#/studios', true)),
      (() => {
        const attireFavs = (prefs.attireFavorites || []).length;
        const attireChecks = (prefs.attireChecks || []).length;
        const attireNotes = Object.keys(prefs.attireNotes || {}).length;
        const attireQuoteVals = Object.values(prefs.attireQuotes || {}).map(q => q?.total).filter(v => typeof v === 'number' && v >= 0);
        const attireQuoteCount = Object.keys(prefs.attireQuotes || {}).length;
        const attireQuoteSum = attireQuoteVals.length ? attireQuoteVals.reduce((a, b) => a + b, 0) : null;
        const attireBooked = (prefs.vendorSchedules || []).filter(s => s?.id?.startsWith('vsched-attire-') && !s.done).length;
        return E('article', { class: 'dashboard-card' },
          E('span', { class: 'small muted' }, '👘 한복 · 맞춤예복'),
          E('strong', {}, attireQuoteSum !== null
            ? `실견적 ${attireQuoteVals.length}곳 · ${won(attireQuoteSum)}`
            : `목포·순천 29곳${attireFavs ? ` · 관심 ${attireFavs}곳` : ''}`),
          E('p', { class: 'small muted' }, [
            attireQuoteCount && attireQuoteSum === null ? `실견적 ${attireQuoteCount}곳` : (attireFavs && attireQuoteSum !== null ? `관심 ${attireFavs}곳` : '순천 16 · 목포/남악 13'),
            attireBooked ? `피팅 예약 ${attireBooked}건` : '',
            `준비 체크 ${attireChecks}/10`,
            attireNotes ? `메모 ${attireNotes}곳` : ''
          ].filter(Boolean).join(' · ')),
          linkButton('한복·예복 비교 보기 →', '#/attire', true));
      })(),
      (() => {
        const boholChecks = (prefs.boholDirectChecks || []).length;
        const boholFavs = (prefs.boholResortFavorites || []).length;
        const boholExtra = [boholFavs ? `보홀 관심 리조트 ${boholFavs}곳` : '', boholChecks ? `보홀 체크 ${boholChecks}/8` : ''].filter(Boolean).join(' · ');
        return E('article', { class: 'dashboard-card' },
          E('span', { class: 'small muted' }, '🇵🇭 신혼여행 (보홀 단독 · 하나투어)'),
          E('strong', {}, selectedTrip ? selectedTrip.title : '⭐ 하나투어 보홀 4박 6일 (5종)'),
          E('p', { class: 'small muted' }, selectedTrip ? `2인 계획예산 ${won(selectedTrip.budget)} · 관심 ${tripFavCount}곳` : `2027.06.06(일)~06.11(금) · ${cebuTrips.length || content.honeymoon.length}개 패키지 · 관심 ${tripFavCount}곳`),
          boholExtra ? E('p', { class: 'small muted' }, `✈️ ${boholExtra}`) : null,
          linkButton('하나투어 보홀 패키지 · 가이드 →', '#/honeymoon', true));
      })(),
      E('article', { class: 'dashboard-card' },
        E('span', { class: 'small muted' }, '💰 통합 예산 & 축의금·혼수'),
        E('strong', {}, bHas ? `목표 ${budget.planned.complete ? '합계' : '입력 소계'} ${budget.planned.known === null ? '미입력' : won(budget.planned.known)}` : '6대 예산 미입력'),
        E('p', { class: 'small muted' }, bHas ? `실제·견적 ${budget.actual.complete ? '합계' : '입력 소계'} ${budget.actual.known === null ? '미입력' : won(budget.actual.known)} (${budget.difference === null ? '차액 미확인' : budget.difference >= 0 ? `여유 ${won(budget.difference)}` : `초과 ${won(-budget.difference)}`})` : '웨딩홀·스드메·신혼여행 통합 관리'),
        hSum.totalCount ? E('p', { class: 'small muted' }, `🏠 혼수·가전: ${hSum.totalCount}품목 (완료 ${hSum.doneCount} · 실제 ${hSum.actualTotal === null ? '미입력' : won(hSum.actualTotal)})`) : null,
        giftSummary.totalRecords ? E('p', { class: 'small muted' }, `💌 축의금 장부: ${giftSummary.totalRecords}건 · ${won(giftSummary.totalAmount)} · 식권 ${giftSummary.totalMealTickets}매`) : (!hSum.totalCount && bHas ? E('p', { class: 'small muted' }, `미입력: 목표 ${budget.planned.missing}개 · 실제·견적 ${budget.actual.missing}개`) : null),
        button('예산 계산기 이동 →', () => ctx.navigateToRoute('tips', 'budget'), 'button quiet')),
      E('article', { class: 'dashboard-card' },
        E('span', { class: 'small muted' }, '💍 본식 식순 · 하객·당일 운영'),
        E('strong', {}, gSummary.totalRecords ? `하객 ${gSummary.totalRecords}건 · 참석 ${gSummary.attendingHeadcount}명` : '순천아모르 12단계 주례 없는 식순'),
        E('p', { class: 'small muted' }, gSummary.totalRecords ? `불참 제외 예상 ${gSummary.possibleHeadcount}명 · 발송 ${gSummary.sentCount}/${gSummary.totalRecords}` : `본식 체크 ${(prefs.ceremonyChecks || []).length}/${CEREMONY_PREP_ITEMS.length} · BGM ${Object.values(prefs.ceremonyBgm || {}).filter(v => v?.ready).length}/9곡 준비`),
        button('본식 식순·하객 이동 →', () => ctx.navigateToRoute('ceremony', gSummary.totalRecords ? 'guests' : 'rundown'), 'button quiet')),
      E('article', { class: 'dashboard-card' },
        E('span', { class: 'small muted' }, '✅ 다음 할 일 & 일정'),
        E('strong', {}, nextItem ? nextItem.label : '모든 할 일 완료 🎉'),
        nextVendor ? E('p', { class: 'small' }, `📅 다가오는 일정: ${nextVendor.name}${nextVendor.date ? ` (${nextVendor.date} · ${weddingDday(nextVendor.date)})` : ''}`) : null,
        E('p', { class: 'small muted' }, `체크리스트 전체 ${allItems.length}개 중 ${doneCount}개 완료 (${Math.round((doneCount / allItems.length) * 100)}%)`),
        button('체크리스트 보기 ↓', () => {
          const drawer = document.getElementById('home-checklist-drawer');
          if (drawer) drawer.open = true;
          $('#home-checklist-title')?.scrollIntoView({ behavior: 'smooth', block: 'start' });
        }, 'button quiet'))));
}

export function renderHomeMasterTimeline(ctx) {
  if (ctx.isGuestMode()) return null;
  const allEvents = collectMasterTimeline({ content: ctx.getContent(), prefs: ctx.getPrefs(), studio: ctx.getStudiosState().activeLachma });
  if (!allEvents.length) return null;
  const upcoming = allEvents.filter(item => (!item.done && item.daysLeft >= 0) || item.urgent);
  const visible = timelineShowAll ? allEvents : (upcoming.length ? upcoming : allEvents);
  const exportTargets = upcoming.length ? upcoming : allEvents;
  const monthLabel = key => {
    const [y, m] = key.split('-');
    return `${Number(y)}년 ${Number(m)}월`;
  };
  const ddayText = item => {
    if (item.done) return '완료';
    if (item.daysLeft === 0) return 'D-Day';
    if (item.daysLeft > 0) return `D-${item.daysLeft}`;
    return `D+${Math.abs(item.daysLeft)}`;
  };
  const downloadMasterIcs = () => {
    try {
      const ics = multiScheduleCalendar(exportTargets.map(item => ({
        id: item.id,
        title: `[${item.category.replace(/^\S+\s*/, '')}] ${item.title}`,
        date: item.date,
        endDate: item.endDate || '',
        time: item.time || '',
        location: item.location || '',
        description: item.detail || ''
      })));
      downloadText(ics, 'wedding-master-schedule.ics', 'text/calendar;charset=utf-8');
      ctx.toast(`결혼 준비 핵심 일정 ${exportTargets.length}건을 .ics 파일 1개로 저장했습니다.`);
    } catch (error) { ctx.toast(error.message || '일정 파일을 만들지 못했습니다.', true); }
  };
  const copyMasterTimeline = () => {
    const lines = [
      '🗓️ [우리의 결혼 준비 통합 마스터 일정]',
      ...visible.map(item => `• ${item.date}${item.endDate ? `~${item.endDate}` : ''}${item.time ? ` ${item.time}` : ''} (${ddayText(item)}) · ${item.category} ${item.title}${item.detail ? ` — ${item.detail}` : ''}`)
    ];
    ctx.copyTextToClipboard(lines.join('\n'), '통합 마스터 일정을 복사했습니다.', '통합 마스터 일정 복사');
  };
  const showAllCheck = E('input', { type: 'checkbox', id: 'timeline-show-all' });
  showAllCheck.checked = timelineShowAll;
  showAllCheck.addEventListener('change', () => { timelineShowAll = showAllCheck.checked; ctx.render(); $('#timeline-show-all')?.focus({ preventScroll: true }); });

  const displayList = timelineExpanded ? visible : visible.slice(0, 3);
  const groups = [];
  for (const item of displayList) {
    let g = groups[groups.length - 1];
    if (!g || g.monthKey !== item.monthKey) { g = { monthKey: item.monthKey, items: [] }; groups.push(g); }
    g.items.push(item);
  }

  return E('section', { class: 'home-timeline', 'aria-labelledby': 'home-timeline-title' },
    E('div', { class: 'section-heading' },
      E('div', {},
        E('p', { class: 'eyebrow' }, 'MASTER WEDDING CALENDAR · PRIVATE'),
        E('h2', { id: 'home-timeline-title' }, '🗓️ 통합 결혼 마스터 캘린더')),
      E('div', { class: 'page-actions' },
        button(`📥 .ics 일괄 저장 (${exportTargets.length}건)`, downloadMasterIcs, 'button'),
        button('📋 일정 복사', copyMasterTimeline, 'button quiet'))),
    E('div', { class: 'checklist-controls' },
      E('span', { class: 'small muted' }, `다가오는 핵심 ${displayList.length}건 / 전체 ${allEvents.length}건`),
      allEvents.length !== upcoming.length ? E('label', { class: 'check-label', for: showAllCheck.id }, showAllCheck, '완료·지난 일정 함께 보기') : null),
    E('div', { class: 'master-timeline-groups' }, groups.map(group => E('div', { class: 'master-timeline-month' },
      E('h3', { class: 'master-month-label' }, monthLabel(group.monthKey)),
      E('ul', { class: 'master-timeline-list' }, group.items.map(item => E('li', { class: 'master-timeline-row' + (item.done ? ' is-done' : '') + (item.urgent ? ' is-urgent' : '') },
        E('div', { class: 'master-row-date' },
          E('strong', {}, item.date.slice(5).replace('-', '.')),
          item.time ? E('span', { class: 'small muted' }, item.time) : null,
          E('span', { class: 'spec-chip ' + (item.urgent ? 'highlight' : item.done ? '' : 'direct') }, ddayText(item))),
        E('div', { class: 'master-row-main' },
          E('div', { class: 'master-row-head' },
            E('span', { class: 'badge' }, item.category),
            E('strong', {}, item.title)),
          item.detail ? E('p', { class: 'small muted' }, item.detail) : null),
        button('이동 →', () => ctx.navigateToRoute(item.route, item.subTab || ''), 'button quiet small-copy-btn'))))))),
    visible.length > 3 ? E('div', { class: 'timeline-expand-bar' },
      button(timelineExpanded ? '요약(3건)으로 접기 ▲' : `전체 일정 ${visible.length}건 모두 펼치기 ▼`, () => {
        timelineExpanded = !timelineExpanded;
        ctx.render();
      }, 'button quiet')) : null);
}

function activeFocusStageName(content, stages, checkedSet) {
  const invDate = content?.invitation?.date;
  const today = new Intl.DateTimeFormat('sv-SE', { timeZone: 'Asia/Seoul' }).format(new Date());
  const days = invDate ? dateSpan(today, invDate) : null;
  let preferred = 'D-180 이전';
  if (days !== null) {
    if (days <= 21) preferred = 'D-14 ~ D-Day';
    else if (days <= 75) preferred = 'D-60 ~ D-30';
    else if (days <= 150) preferred = 'D-120 ~ D-90';
  }
  const prefStage = stages.find(([s, , items]) => s === preferred && items.some(it => !checkedSet.has(it.id)));
  if (prefStage) return prefStage[0];
  const firstIncomplete = stages.find(([, , items]) => items.some(it => !checkedSet.has(it.id)));
  return firstIncomplete ? firstIncomplete[0] : preferred;
}

export function renderHomeChecklist(ctx) {
  if (ctx.isGuestMode()) return null;
  const content = ctx.getContent();
  const prefs = ctx.getPrefs();
  const stages = allChecklistStages(prefs);
  const allItems = stages.flatMap(g => g[2]);
  const checkedSet = new Set(prefs.checklist || []);
  const doneCount = allItems.filter(it => checkedSet.has(it.id)).length;
  const pct = Math.round((doneCount / allItems.length) * 100);
  const focusStage = activeFocusStageName(content, stages, checkedSet);
  const nextThree = allItems.filter(it => !checkedSet.has(it.id)).slice(0, 3);
  const toggleItem = id => ctx.queuePreference(async () => {
    const latest = ctx.getPrefs();
    const nextSet = new Set(latest.checklist || []);
    nextSet.has(id) ? nextSet.delete(id) : nextSet.add(id);
    const saved = await ctx.savePrefs({ ...latest, checklist: [...nextSet] });
    if (saved && ctx.currentRoute() === 'home') ctx.render();
    return saved;
  });
  const deleteCustom = (id, label) => {
    ctx.queuePreference(async () => {
      const latest = ctx.getPrefs();
      const curCustom = latest.customChecklist || [];
      const removedIndex = curCustom.findIndex(c => c.id === id);
      if (removedIndex < 0) return true;
      const snapshot = structuredClone(curCustom[removedIndex]);
      const wasChecked = (latest.checklist || []).includes(id);
      const prevNote = latest.checklistNotes?.[id] || '';
      const nextCustom = curCustom.filter(c => c.id !== id);
      const nextSet = (latest.checklist || []).filter(cid => cid !== id);
      const nextNotes = { ...(latest.checklistNotes || {}) };
      delete nextNotes[id];
      const saved = await ctx.savePrefs({ ...latest, customChecklist: nextCustom, checklist: nextSet, checklistNotes: nextNotes });
      if (saved && ctx.currentRoute() === 'home') {
        ctx.render();
        ctx.toast(`‘${label}’ 할 일을 삭제했습니다.`, {
          undoLabel: '되돌리기',
          onUndo: () => ctx.queuePreference(async () => {
            const cur = ctx.getPrefs();
            const restoredCustom = [...(cur.customChecklist || [])];
            if (restoredCustom.some(c => c.id === snapshot.id)) return true;
            restoredCustom.splice(Math.min(removedIndex, restoredCustom.length), 0, snapshot);
            const restoredChecks = wasChecked ? [...new Set([...(cur.checklist || []), snapshot.id])] : (cur.checklist || []);
            const restoredNotes = { ...(cur.checklistNotes || {}) };
            if (prevNote) restoredNotes[snapshot.id] = prevNote;
            const restored = await ctx.savePrefs({ ...cur, customChecklist: restoredCustom, checklist: restoredChecks, checklistNotes: restoredNotes });
            if (restored) { ctx.render(); ctx.toast(`‘${snapshot.title}’ 할 일을 복구했습니다.`); }
            return restored;
          })
        });
      }
      return saved;
    });
  };
  const filterCheck = E('input', { type: 'checkbox', id: 'chk-incomplete-only' });
  filterCheck.checked = checklistIncompleteOnly;
  filterCheck.addEventListener('change', () => { checklistIncompleteOnly = filterCheck.checked; checklistExpandAll = true; ctx.render(); $('#chk-incomplete-only')?.focus({ preventScroll: true }); });
  const fullDrawer = E('details', { id: 'home-checklist-drawer', class: 'disclosure home-fold-drawer', open: Boolean(checklistExpandAll || checklistIncompleteOnly) },
    E('summary', {}, `📋 4단계 전체 체크리스트 펼쳐 보기 (${doneCount}/${allItems.length} 완료 · 현재 집중: ${focusStage})`),
    E('div', { class: 'home-fold-body' },
      E('div', { class: 'checklist-controls' },
        E('label', { class: 'check-label', for: filterCheck.id }, filterCheck, '남은 할 일만 보기'),
        button(checklistExpandAll ? '현재 시기만 펼치기' : '전체 4단계 펼치기', () => {
          checklistExpandAll = !checklistExpandAll;
          ctx.render();
        }, 'button quiet small-copy-btn')),
      E('div', { class: 'checklist-grid' }, stages.map(([stage, subtitle, items]) => {
        const visible = checklistIncompleteOnly ? items.filter(it => !checkedSet.has(it.id)) : items;
        const stageDone = items.filter(it => checkedSet.has(it.id)).length;
        const isFocus = stage === focusStage;
        const details = E('details', { class: 'checklist-stage-card checklist-stage-details' + (isFocus ? ' is-focus-stage' : '') },
          E('summary', { class: 'stage-head' },
            E('div', { class: 'stage-head-main' },
              E('span', { class: 'badge' }, stage),
              isFocus ? E('span', { class: 'spec-chip highlight focus-stage-badge' }, '📍 지금 집중') : null,
              E('span', { class: 'small muted stage-progress-count' }, `${stageDone}/${items.length}`)),
            E('h3', {}, subtitle)),
          visible.length ? E('ul', { class: 'checklist-items' }, visible.map(({ id, label, custom }) => {
            const input = E('input', { type: 'checkbox', id: `chk-${id}` });
            input.checked = checkedSet.has(id);
            input.addEventListener('change', () => toggleItem(id));
            const note = prefs.checklistNotes?.[id] || '';
            return E('li', { class: input.checked ? 'done' : '' },
              E('div', { class: 'checklist-row-main' },
                E('label', { for: input.id, class: 'checklist-label' }, input, E('span', {}, label)),
                E('div', { class: 'checklist-item-actions' },
                  button(note ? '메모 수정' : '메모', () => openChecklistNoteModal(ctx, id, label), 'text-button small checklist-note-btn'),
                  custom ? button('수정', () => openCustomChecklistEditor(ctx, { id, stage, title: label }), 'text-button small checklist-note-btn') : null,
                  custom ? button('삭제', () => deleteCustom(id, label), 'text-button small') : null)),
              note ? E('p', { class: 'checklist-item-note small' }, `📝 ${note}`) : null);
          })) : E('p', { class: 'small muted' }, '이 단계의 남은 할 일이 없습니다. 🎉'));
        if (isFocus || checklistExpandAll || checklistIncompleteOnly) details.open = true;
        return details;
      }))));

  return E('section', { class: 'home-checklist', 'aria-labelledby': 'home-checklist-title' },
    E('div', { class: 'section-heading' },
      E('div', {},
        E('p', { class: 'eyebrow' }, 'WEDDING ROADMAP · PRIVATE'),
        E('h2', { id: 'home-checklist-title' }, '✅ 지금 할 일 · 결혼 준비 체크리스트')),
      E('div', { class: 'checklist-head-actions' },
        E('div', { class: 'checklist-summary-pill' },
          E('strong', {}, `진행률 ${pct}%`),
          E('span', { class: 'small muted' }, ` (${doneCount}/${allItems.length})`)),
        button('+ 할 일 추가', () => openCustomChecklistEditor(ctx), 'button quiet'))),
    E('div', { class: 'checklist-progress-track', 'aria-hidden': 'true' },
      E('span', { class: 'checklist-progress-fill', style: `width:${pct}%` })),
    nextThree.length
      ? E('ul', { class: 'home-checklist-preview', 'aria-label': '다음 할 일 상위 3건' }, nextThree.map(({ id, label }) => {
        const box = E('input', { type: 'checkbox', id: `chk-preview-${id}` });
        box.checked = false;
        box.addEventListener('change', () => toggleItem(id));
        return E('li', {}, E('label', { for: box.id, class: 'checklist-label' }, box, E('span', {}, label)));
      }))
      : E('p', { class: 'small muted' }, '모든 결혼 준비 체크리스트를 완료했습니다. 🎉'),
    fullDrawer);
}

export function renderPlannerHome(ctx, { menus = [], menuIcons = {} } = {}) {
  const content = ctx.getContent();
  const prefs = ctx.getPrefs();
  const info = content.invitation;
  const names = [info.partner1, info.partner2].filter(Boolean).join(' & ');
  const roleNames = [formatPartner(info.partner1, '신랑'), formatPartner(info.partner2, '신부')].filter(Boolean).join(' · ');
  const dday = weddingDday(info.date);
  const datePillText = info.date ? `${formatDate(info.date)}${info.time ? ` · ${info.time}` : ''}` : (roleNames || 'OUR WEDDING DIARY');
  const venueBase = info.venue ? info.venue.replace(/\s+\d+층$/, '').trim() : '';
  const venueFloor = info.venue?.match(/(\d+층)$/)?.[1] ? `${info.venue.match(/(\d+층)$/)[1]} 예식홀` : '';
  const shootSched = ctx.getStudiosState().activeLachma?.deepGuide?.schedule;
  const cebuCount = (content.honeymoon || []).filter(isConfirmedHoneymoonTrip).length;
  const selectedTrip = (content.honeymoon || []).find(t => t.id === prefs.tripSelected);
  const milestoneStrip = E('div', { class: 'hero-milestones-strip', 'aria-label': '결혼 준비 3대 핵심 일정' },
    E('a', { class: 'hero-milestone-pill is-studio', href: '#/studios' },
      E('span', { class: 'small muted' }, `1 · ${shootSched?.date ? shootSched.date.slice(5).replace('-', '/') : '02/03'}`),
      E('strong', {}, '📸 라크마 촬영'),
      E('span', { class: 'small muted' }, weddingDday(shootSched?.date || '2027-02-03') || '12:00')),
    E('a', { class: 'hero-milestone-pill is-ceremony', href: '#/ceremony' },
      E('span', { class: 'small muted' }, `2 · ${info.date ? info.date.slice(5).replace('-', '/') : '06/05'}`),
      E('strong', {}, '💍 순천아모르 본식'),
      E('span', { class: 'small muted' }, [info.time, dday].filter(Boolean).join(' · '))),
    E('a', { class: 'hero-milestone-pill is-honeymoon', href: '#/honeymoon', title: selectedTrip ? selectedTrip.title : '2027-06-06~06-11 보홀 단독 하나투어 4박 6일' },
      E('span', { class: 'small muted' }, '3 · 06/06~11'),
      E('strong', {}, selectedTrip ? `✈️ ${selectedTrip.title}` : '✈️ 보홀 (하나투어)'),
      E('span', { class: 'small muted' }, selectedTrip ? '확정' : `하나투어 ${cebuCount}종·직항`)));
  const hero = E('section', { class: 'hero is-planner-compact' },
    E('div', { class: 'hero-copy' },
      E('div', { class: 'hero-badges' },
        E('span', { class: 'hero-date-pill' }, datePillText),
        dday ? E('span', { class: 'arch-date-chip is-inline-dday' }, dday) : null,
        venueBase ? E('span', { class: 'hero-role-caption' }, `${venueBase}${venueFloor ? ` · ${venueFloor}` : ''}`) : null),
      E('h1', {}, names ? `${names}, 결혼 준비 대시보드` : '함께 준비하는 우리의 결혼 기록')),
    E('div', { class: 'hero-actions is-planner-actions' },
      linkButton(info.date ? '모바일 청첩장 보기' : '예식 정보 채우기', '#/invitation'),
      linkButton('본식 식순 · 하객', '#/ceremony', true),
      linkButton('통합 예산 · 일정', '#/tips/budget', true)),
    milestoneStrip);
  const statuses = homeMenuStatuses(ctx);
  return [
    hero,
    renderHomeSectionNav(ctx),
    renderPhaseFocusCard(ctx),
    renderHomeDashboard(ctx),
    renderHomeMasterTimeline(ctx),
    renderHomeChecklist(ctx),
    E('section', { class: 'home-menu-section', 'aria-labelledby': 'home-menu-title' },
      E('details', { id: 'home-menu-drawer', class: 'disclosure home-fold-drawer' },
        E('summary', { id: 'home-menu-title' }, `🗂️ 전체 ${menus.length}개 메뉴 빠른 이동 펼쳐 보기`),
        E('div', { class: 'home-fold-body' },
          E('div', { class: 'menu-grid is-planner-compact' }, menus.map(([route, title, description]) =>
            E('a', { class: 'menu-card is-compact', href: `#/${route}` },
              E('div', { class: 'menu-compact-top' },
                E('span', { class: 'menu-compact-icon', 'aria-hidden': 'true' }, menuIcons[route] || '•'),
                E('h3', {}, title),
                E('span', { class: 'menu-compact-arrow', 'aria-hidden': 'true' }, '↗')),
              E('span', { class: 'small muted menu-compact-status' }, statuses[route] || description)))))))
  ];
}

export function renderRecordActions(ctx, type, item) {
  if (ctx.isGuestMode()) return null;
  const content = ctx.getContent();
  const main = ctx.getMain();
  const reorder = [];
  if (type === 'albums' && content.albums.length > 1) {
    const index = content.albums.findIndex(album => album.id === item.id);
    const move = async (target, label) => {
      try {
        const next = structuredClone(ctx.getContent());
        [next.albums[index], next.albums[target]] = [next.albums[target], next.albums[index]];
        await ctx.setDraft(next);
        ctx.render();
        const card = [...main.querySelectorAll('[data-record-id]')].find(node => node.dataset.recordId === item.id);
        const buttonNode = card && [...card.querySelectorAll('.record-actions button')].find(node => node.textContent === label && !node.disabled);
        (buttonNode || card?.querySelector('h2') || main).focus({ preventScroll: true });
      } catch (error) { ctx.toast(error.message, true); }
    };
    const makeCoverAlbum = async () => {
      try {
        const next = structuredClone(ctx.getContent());
        const [picked] = next.albums.splice(index, 1);
        next.albums.unshift(picked);
        await ctx.setDraft(next);
        ctx.render();
        ctx.toast(`‘${item.title}’을 청첩장 대표 앨범으로 지정했습니다.`);
      } catch (error) { ctx.toast(error.message, true); }
    };
    if (index > 0 && item.images?.length) reorder.push(button('⭐ 대표 앨범으로', makeCoverAlbum, 'text-button'));
    const prev = button('앨범 앞으로', () => move(index - 1, '앨범 앞으로'), 'text-button');
    prev.disabled = index === 0;
    const nextBtn = button('앨범 뒤로', () => move(index + 1, '앨범 뒤로'), 'text-button');
    nextBtn.disabled = index === content.albums.length - 1;
    reorder.push(prev, nextBtn);
  }
  return E('div', { class: 'record-actions' }, ...reorder, button('수정', () => ctx.openEditor(type, item), 'text-button'), button('삭제', async () => {
    if (!await ctx.confirmAction({ title: '초안 기록 삭제', message: `‘${item.title}’ 기록을 이 기기의 초안에서 삭제할까요?`, confirmLabel: '삭제', danger: true })) return;
    try {
      const ids = ctx.displayedRecords(type).map(record => record.id), index = ids.indexOf(item.id);
      const neighbors = [...ids.slice(index + 1), ...ids.slice(0, index).reverse()];
      const next = structuredClone(ctx.getContent());
      next[type] = next[type].filter(value => value.id !== item.id);
      await ctx.setDraft(next);
      ctx.render();
      const remaining = ctx.displayedRecords(type);
      ctx.focusRecord(type, neighbors.find(id => remaining.some(record => record.id === id)) || remaining[0]?.id);
      const cleaned = (type === 'honeymoon' || type === 'tips') ? await ctx.queuePreference(async () => {
        const storedBase = ctx.readRawPrefs(), nextPrefs = pruneContentPreferences(storedBase, ctx.getContent());
        if (JSON.stringify(nextPrefs) === JSON.stringify(storedBase)) { ctx.syncMemoryPrefs(nextPrefs); return true; }
        const saved = await ctx.savePrefs(nextPrefs, storedBase);
        if (saved && type === 'honeymoon') ctx.updateTripChoices?.();
        return saved;
      }) : true;
      if (cleaned) ctx.toast('초안에서 삭제했습니다.');
    } catch (error) { ctx.toast(error.message, true); }
  }, 'text-button'));
}

