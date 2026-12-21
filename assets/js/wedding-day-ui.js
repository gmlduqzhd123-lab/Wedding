import { E, button } from './dom.js?v=wedding-features-103';
import { formatDate, extractPhoneNumber } from './content.js?v=wedding-features-103';
import { DAY_ROLE_GROUPS, ENVELOPE_PAYEES } from './preferences.js?v=wedding-features-103';
import { weddingDaySummary, computeCashDenominations, CEREMONY_BGM_SLOTS } from './planning.js?v=wedding-features-103';

const won = value => (value === null || value === undefined ? '미입력' : `${value.toLocaleString('ko-KR')}원`);
export const PHOTO_CALL_KEY = 'wedding:v1:photoCallChecked';
let photoCallMode = false;
export function readPhotoCallChecked() {
  try {
    let raw = localStorage.getItem(PHOTO_CALL_KEY);
    if (raw === null) {
      const legacy = sessionStorage.getItem(PHOTO_CALL_KEY);
      if (legacy !== null) {
        raw = legacy;
        try { localStorage.setItem(PHOTO_CALL_KEY, legacy); sessionStorage.removeItem(PHOTO_CALL_KEY); } catch {}
      }
    }
    const parsed = JSON.parse(raw || '[]');
    return new Set(Array.isArray(parsed) ? parsed.map(v => String(v)) : []);
  } catch { return new Set(); }
}
export function writePhotoCallChecked(set) {
  const normalized = [...(set || [])].map(v => String(v));
  try {
    localStorage.setItem(PHOTO_CALL_KEY, JSON.stringify(normalized));
    sessionStorage.removeItem(PHOTO_CALL_KEY);
  } catch {}
}

const STARTER_DAY_ROLES = [
  ['축의대(신랑 측)', '신랑 측 축의대 접수 · 식권 배부 (2명 권장)'],
  ['축의대(신부 측)', '신부 측 축의대 접수 · 식권 배부 (2명 권장)'],
  ['신부 케어·가방순이', '신부 소지품·휴대폰·귀중품 보관 및 축의금 가방 관리'],
  ['진행·안내·운전', '사회자·축가자 동선 체크 및 웨딩카·짐 이동 지원'],
  ['촬영·부케·기타', '본식 부케 수령 · 부케 받을 친구 대기 안내'],
  ['촬영·부케·기타', '원판 가족·친지 사진 호명 도우미 (양가 1명씩)']
];

const STARTER_ENVELOPES = [
  ['사회자', '본식 사회자 사례비'],
  ['축가자', '본식 축가자 사례비'],
  ['촬영·본식 헬퍼', '본식 이모님(헬퍼) 수고비 (현금)'],
  ['본식 스냅·DVD', '본식 스냅·영상 잔금/수고비 (해당 시)'],
  ['혼주·기타', '가방순이·축의대·운전 도우미 감사의 마음']
];

export const DEFAULT_PHOTO_ORDER = [
  '1. 신랑 · 신부 + 양가 부모님',
  '2. 신랑 · 신부 + 양가 직계가족 (형제·자매·조카)',
  '3. 신랑 측 친가 · 외가 친척',
  '4. 신부 측 친가 · 외가 친척',
  '5. 양가 직장 동료 · 지인 (필요 시 통합)',
  '6. 신랑 · 신부 친구 (단체 컷 → 부케 던지기 컷)'
].join('\n');

function openRoleEditor(ctx, existing = null) {
  if (ctx.isGuestMode()) return;
  const isEdit = Boolean(existing?.id);
  const form = E('form', { class: 'editor-form' });
  form.append(E('p', { class: 'form-note' }, '당일 역할 담당자와 연락처는 이 기기의 개인 설정에만 저장되며 하객 화면에는 절대 노출되지 않습니다.'));

  const groupSel = E('select', { id: 'day-role-group' }, DAY_ROLE_GROUPS.map(g => E('option', { value: g }, g)));
  if (isEdit && DAY_ROLE_GROUPS.includes(existing.group)) groupSel.value = existing.group;
  const roleIn = E('input', { type: 'text', id: 'day-role-title', maxlength: '80', required: true, placeholder: '예: 신랑 측 축의대 접수' });
  roleIn.value = existing?.role || '';
  const assigneeIn = E('input', { type: 'text', id: 'day-role-assignee', maxlength: '60', placeholder: '예: 사촌형 김OO (미정이면 비워두기)' });
  assigneeIn.value = existing?.assignee || '';
  const phoneIn = E('input', { type: 'tel', id: 'day-role-phone', maxlength: '40', placeholder: '예: 010-0000-0000 (선택)' });
  phoneIn.value = existing?.phone || '';
  const noteIn = E('input', { type: 'text', id: 'day-role-note', maxlength: '300', placeholder: '예: 14:10까지 1층 로비 도착 · 현금함 인계' });
  noteIn.value = existing?.note || '';

  form.append(
    E('div', { class: 'field-row' },
      E('label', { class: 'field', for: groupSel.id }, '구역·분류', groupSel),
      E('label', { class: 'field', for: roleIn.id }, '담당 역할 *', roleIn)),
    E('div', { class: 'field-row' },
      E('label', { class: 'field', for: assigneeIn.id }, '담당자 이름 (선택)', assigneeIn),
      E('label', { class: 'field', for: phoneIn.id }, '연락처 (선택)', phoneIn)),
    E('label', { class: 'field', for: noteIn.id }, '집합 시간·전달 메모 (선택)', noteIn));

  const submit = E('button', { class: 'button', type: 'submit' }, isEdit ? '역할 저장' : '역할 추가');
  form.append(E('div', { class: 'form-actions' }, button('취소', ctx.requestClose, 'button quiet'), submit));

  const snapshot = () => JSON.stringify([groupSel.value, roleIn.value, assigneeIn.value, phoneIn.value, noteIn.value]);
  const initial = snapshot();
  let saving = false;

  form.addEventListener('submit', async event => {
    event.preventDefault();
    if (saving) return;
    saving = true;
    submit.disabled = true;
    try {
      const role = roleIn.value.trim();
      if (!role) throw new Error('담당 역할을 입력해 주세요.');
      const list = [...(ctx.getPrefs().weddingDayRoles || [])];
      if (!isEdit && list.length >= 60) throw new Error('본식 역할 분담은 60건까지 보관할 수 있습니다.');
      const entry = {
        id: isEdit ? existing.id : 'role-' + crypto.randomUUID().slice(0, 8),
        group: groupSel.value,
        role,
        ...(assigneeIn.value.trim() ? { assignee: assigneeIn.value.trim() } : {}),
        ...(phoneIn.value.trim() ? { phone: phoneIn.value.trim() } : {}),
        ...(noteIn.value.trim() ? { note: noteIn.value.trim() } : {})
      };
      const nextList = isEdit ? list.map(r => (r.id === entry.id ? entry : r)) : [...list, entry];
      const ok = await ctx.queuePreference(() => ctx.savePrefs({ ...ctx.getPrefs(), weddingDayRoles: nextList }));
      if (ok) { ctx.closeDialog(); ctx.render(); ctx.toast(isEdit ? '역할 분담을 수정했습니다.' : '본식 당일 역할을 추가했습니다.'); }
    } catch (error) {
      ctx.toast(error.message, true);
    } finally {
      saving = false;
      submit.disabled = false;
    }
  });

  if (ctx.showDialog(isEdit ? '본식 당일 역할 수정' : '본식 당일 역할 추가', form)) {
    ctx.setEditorState({ isDirty: () => saving || snapshot() !== initial, isSaving: () => saving });
  }
}

function openEnvelopeEditor(ctx, existing = null) {
  if (ctx.isGuestMode()) return;
  const isEdit = Boolean(existing?.id);
  const form = E('form', { class: 'editor-form' });
  form.append(E('p', { class: 'form-note' }, '당일 현금 봉투 준비 내역은 이 기기의 개인 설정에만 저장됩니다.'));

  const payeeSel = E('select', { id: 'day-env-payee' }, ENVELOPE_PAYEES.map(p => E('option', { value: p }, p)));
  if (isEdit && ENVELOPE_PAYEES.includes(existing.payee)) payeeSel.value = existing.payee;
  const recipientIn = E('input', { type: 'text', id: 'day-env-recipient', maxlength: '80', placeholder: '예: 사회자 이OO / 본식 헬퍼 이모님' });
  recipientIn.value = existing?.recipient || '';
  const amountIn = E('input', { type: 'number', id: 'day-env-amount', min: '0', max: '1000000000', step: '1', placeholder: '예: 200000' });
  amountIn.value = existing?.amount ?? '';
  const readyCheck = E('input', { type: 'checkbox', id: 'day-env-ready' });
  readyCheck.checked = Boolean(existing?.ready);
  const noteIn = E('input', { type: 'text', id: 'day-env-note', maxlength: '300', placeholder: '예: 신권 5만 원권 4장 · 봉투 겉면 표기 완료' });
  noteIn.value = existing?.note || '';

  form.append(
    E('div', { class: 'field-row' },
      E('label', { class: 'field', for: payeeSel.id }, '지급 대상 분류', payeeSel),
      E('label', { class: 'field', for: recipientIn.id }, '수령인·업체명 (선택)', recipientIn)),
    E('div', { class: 'field-row' },
      E('label', { class: 'field', for: amountIn.id }, '봉투 금액 (원)', amountIn),
      E('label', { class: 'check-label', for: readyCheck.id, style: 'align-self:end;padding-bottom:10px;' }, readyCheck, '✅ 현금·봉투 준비 완료')),
    E('label', { class: 'field', for: noteIn.id }, '전달 시점·담당자 메모 (선택)', noteIn));

  const submit = E('button', { class: 'button', type: 'submit' }, isEdit ? '봉투 저장' : '봉투 추가');
  form.append(E('div', { class: 'form-actions' }, button('취소', ctx.requestClose, 'button quiet'), submit));

  const snapshot = () => JSON.stringify([payeeSel.value, recipientIn.value, amountIn.value, readyCheck.checked, noteIn.value]);
  const initial = snapshot();
  let saving = false;

  form.addEventListener('submit', async event => {
    event.preventDefault();
    if (saving) return;
    saving = true;
    submit.disabled = true;
    try {
      const list = [...(ctx.getPrefs().weddingDayEnvelopes || [])];
      if (!isEdit && list.length >= 60) throw new Error('당일 현금 봉투 항목은 60건까지 보관할 수 있습니다.');
      const entry = {
        id: isEdit ? existing.id : 'env-' + crypto.randomUUID().slice(0, 8),
        payee: payeeSel.value,
        amount: amountIn.value.trim() === '' ? null : Number(amountIn.value),
        ...(recipientIn.value.trim() ? { recipient: recipientIn.value.trim() } : {}),
        ready: readyCheck.checked,
        ...(noteIn.value.trim() ? { note: noteIn.value.trim() } : {})
      };
      const nextList = isEdit ? list.map(e => (e.id === entry.id ? entry : e)) : [...list, entry];
      const ok = await ctx.queuePreference(() => ctx.savePrefs({ ...ctx.getPrefs(), weddingDayEnvelopes: nextList }));
      if (ok) { ctx.closeDialog(); ctx.render(); ctx.toast(isEdit ? '현금 봉투 내역을 수정했습니다.' : '당일 현금 봉투 항목을 추가했습니다.'); }
    } catch (error) {
      ctx.toast(error.message, true);
    } finally {
      saving = false;
      submit.disabled = false;
    }
  });

  if (ctx.showDialog(isEdit ? '당일 현금 봉투 수정' : '당일 현금 봉투 추가', form)) {
    ctx.setEditorState({ isDirty: () => saving || snapshot() !== initial, isSaving: () => saving });
  }
}

function activeBgmRows(bgmMap = {}) {
  const map = bgmMap && typeof bgmMap === 'object' ? bgmMap : {};
  return CEREMONY_BGM_SLOTS
    .map(([id, title]) => {
      const entry = map[id] || {};
      const song = (entry.song || '').trim();
      const cue = (entry.cue || '').trim();
      const ready = Boolean(entry.ready);
      if (!song && !cue && !ready) return null;
      return { id, title, song, cue, ready };
    })
    .filter(Boolean);
}

export function buildDayOpsSummaryText(inv, roles, envelopes, photoOrder, sum, bgmMap = {}) {
  const couple = [inv?.partner1, inv?.partner2].filter(Boolean).join(' & ') || '우리 결혼식';
  const bgmRows = activeBgmRows(bgmMap);
  const lines = [
    `💼 [${couple} 본식 당일 역할 · 봉투 · 원판 촬영 운영표]`,
    `• 일시/장소: ${inv?.date ? formatDate(inv.date) : '예식일'} ${inv?.time || ''} · ${inv?.venue || '순천아모르웨딩컨벤션'}`,
    '',
    `[1] 당일 역할 분담 (${sum.assignedRoles}/${sum.roleCount}명 배정)`
  ];
  if (roles.length) {
    for (const r of roles) {
      lines.push(`• [${r.group}] ${r.role} → ${r.assignee || '담당자 미정'}${r.phone ? ` (${r.phone})` : ''}${r.note ? ` · ${r.note}` : ''}`);
    }
  } else {
    lines.push('• 등록된 역할 없음');
  }
  lines.push('', `[2] 현금 봉투 준비 (총 ${sum.totalEnvelopeAmount.toLocaleString('ko-KR')}원 · 완료 ${sum.readyCount}/${sum.envelopeCount}건)`);
  if (envelopes.length) {
    for (const e of envelopes) {
      lines.push(`• [${e.ready ? '준비완료' : '미준비'}] ${e.payee}${e.recipient ? ` (${e.recipient})` : ''}: ${won(e.amount)}${e.note ? ` · ${e.note}` : ''}`);
    }
  } else {
    lines.push('• 등록된 봉투 없음');
  }
  if (photoOrder.trim()) {
    lines.push('', '[3] 원판 가족·친구 촬영 순서', photoOrder.trim());
  }
  if (bgmRows.length) {
    const readyCount = bgmRows.filter(row => row.ready).length;
    lines.push('', `[4] 본식 BGM · 음향 큐시트 (선곡 ${bgmRows.length}/${CEREMONY_BGM_SLOTS.length} · 음원 확보 ${readyCount}/${bgmRows.length})`);
    for (const row of bgmRows) {
      lines.push(`• ${row.title}: ${row.song || '곡 미정'}${row.cue ? ` [${row.cue}]` : ''} (${row.ready ? '음원 확보 ✅' : '준비 중'})`);
    }
  }
  return lines.join('\n');
}

function printDayOpsSheet(inv, roles, envelopes, photoOrder, sum, bgmMap = {}) {
  document.querySelectorAll('.print-only-sheet').forEach(el => el.remove());
  document.body.classList.remove('print-guest-sheet', 'print-gift-sheet', 'print-dayops-sheet', 'print-shoot-sheet');
  const couple = [inv?.partner1, inv?.partner2].filter(Boolean).join(' & ') || '우리의 결혼식';
  const bgmRows = activeBgmRows(bgmMap);
  const bgmReady = bgmRows.filter(row => row.ready).length;
  const sheet = E('section', { class: 'print-only-sheet', 'aria-label': '본식 당일 운영표 A4 인쇄본' },
    E('header', { class: 'print-sheet-header' },
      E('div', {},
        E('p', { class: 'print-sheet-eyebrow' }, 'WEDDING DAY OPERATIONS SHEET · PRIVATE'),
        E('h1', {}, `${couple} · 본식 당일 역할·봉투·원판 운영표`),
        E('p', { class: 'print-sheet-meta' }, `${inv?.date ? formatDate(inv.date) : '예식일'} ${inv?.time || ''} · ${inv?.venue || '순천아모르웨딩컨벤션'}`)),
      E('div', { class: 'print-sheet-kpis' },
        E('span', {}, `역할 ${sum.assignedRoles}/${sum.roleCount}`),
        E('span', {}, `봉투 ${sum.readyCount}/${sum.envelopeCount}`),
        E('span', {}, `현금 총 ${sum.totalEnvelopeAmount.toLocaleString('ko-KR')}원`),
        bgmRows.length ? E('span', {}, `BGM ${bgmReady}/${bgmRows.length} 확보`) : null)),
    E('h2', { style: 'font-size:14px;margin:10px 0 6px;' }, '1. 본식 당일 역할 분담표'),
    E('table', { class: 'print-sheet-table' },
      E('thead', {}, E('tr', {}, E('th', {}, '구역'), E('th', {}, '담당 역할'), E('th', {}, '담당자'), E('th', {}, '연락처'), E('th', {}, '전달 메모'))),
      E('tbody', {}, ...(roles.length ? roles.map(r => E('tr', {},
        E('td', {}, r.group),
        E('td', { class: 'strong' }, r.role),
        E('td', {}, r.assignee || ''),
        E('td', { class: 'num' }, r.phone || ''),
        E('td', {}, r.note || ''))) : [E('tr', { class: 'print-blank-row' }, E('td', { colspan: '5' }, '등록된 역할 없음'))]))),
    E('h2', { style: 'font-size:14px;margin:14px 0 6px;' }, '2. 당일 현금 봉투 준비표'),
    E('table', { class: 'print-sheet-table' },
      E('thead', {}, E('tr', {}, E('th', {}, '구분'), E('th', {}, '수령인·업체'), E('th', {}, '금액'), E('th', {}, '준비 여부'), E('th', {}, '비고'))),
      E('tbody', {}, ...(envelopes.length ? envelopes.map(e => E('tr', {},
        E('td', {}, e.payee),
        E('td', { class: 'strong' }, e.recipient || ''),
        E('td', { class: 'num' }, won(e.amount)),
        E('td', { class: 'num' }, e.ready ? '☑ 완료' : '☐ 미준비'),
        E('td', {}, e.note || ''))) : [E('tr', { class: 'print-blank-row' }, E('td', { colspan: '5' }, '등록된 봉투 없음'))])),
      E('tfoot', {}, E('tr', {},
        E('th', { colspan: '2' }, '합계'),
        E('td', { class: 'num strong' }, `${sum.totalEnvelopeAmount.toLocaleString('ko-KR')}원`),
        E('td', { class: 'num' }, `${sum.readyCount}/${sum.envelopeCount} 완료`),
        E('td', {}, `미준비 ${sum.pendingAmount.toLocaleString('ko-KR')}원`)))),
    E('h2', { style: 'font-size:14px;margin:14px 0 6px;' }, '3. 본식 원판 사진 호명 순서표'),
    E('pre', { style: 'white-space:pre-wrap;font-family:inherit;font-size:12px;line-height:1.75;padding:10px 12px;border:1px solid #bfc6c0;border-radius:8px;margin:0;' }, photoOrder.trim() || DEFAULT_PHOTO_ORDER),
    ...(bgmRows.length ? [
      E('h2', { style: 'font-size:14px;margin:14px 0 6px;' }, '4. 본식 BGM · 음향 큐시트'),
      E('table', { class: 'print-sheet-table' },
        E('thead', {}, E('tr', {}, E('th', {}, '구간'), E('th', {}, '선곡 · 아티스트'), E('th', {}, '재생 큐 메모'), E('th', {}, '음원 확보'))),
        E('tbody', {}, ...bgmRows.map(row => E('tr', {},
          E('td', { class: 'strong' }, row.title),
          E('td', {}, row.song || '곡 미정'),
          E('td', {}, row.cue || ''),
          E('td', { class: 'num' }, row.ready ? '☑ 완료' : '☐ 확인 필요')))))
    ] : []),
    E('p', { class: 'print-sheet-foot' }, '※ 신랑·신부 및 본식 현장 도우미 전용 운영표입니다. 예식 종료 후 분실에 유의해 주세요.'));

  document.body.appendChild(sheet);
  document.body.classList.add('print-dayops-sheet');
  let cleaned = false;
  const cleanup = () => {
    if (cleaned) return;
    cleaned = true;
    document.body.classList.remove('print-dayops-sheet');
    sheet.remove();
    window.removeEventListener('afterprint', cleanup);
  };
  window.addEventListener('afterprint', cleanup, { once: true });
  window.print();
  setTimeout(cleanup, 1500);
}

export function renderWeddingDayOpsBoard(ctx) {
  if (ctx.isGuestMode()) return null;
  const prefs = ctx.getPrefs();
  const inv = ctx.getContent()?.invitation || {};
  const roles = prefs.weddingDayRoles || [];
  const envelopes = prefs.weddingDayEnvelopes || [];
  const photoOrder = prefs.photoOrderNote ?? '';
  const sum = weddingDaySummary(roles, envelopes);

  const addStarterRoles = () => {
    const existing = new Set(roles.map(r => `${r.group}|${r.role}`));
    const toAdd = STARTER_DAY_ROLES
      .filter(([g, r]) => !existing.has(`${g}|${r}`))
      .map(([group, role]) => ({ id: 'role-' + crypto.randomUUID().slice(0, 8), group, role }));
    if (!toAdd.length) { ctx.toast('기본 역할 6종이 이미 모두 등록되어 있습니다.'); return; }
    ctx.queuePreference(async () => {
      const ok = await ctx.savePrefs({ ...ctx.getPrefs(), weddingDayRoles: [...roles, ...toAdd] });
      if (ok) { ctx.render(); ctx.toast(`기본 당일 역할 ${toAdd.length}종을 추가했습니다. 각 항목을 눌러 담당자와 연락처를 입력해 주세요.`); }
      return ok;
    });
  };

  const addStarterEnvelopes = () => {
    const existing = new Set(envelopes.map(e => `${e.payee}|${e.recipient || ''}`));
    const toAdd = STARTER_ENVELOPES
      .filter(([p, rec]) => !existing.has(`${p}|${rec}`))
      .map(([payee, recipient]) => ({ id: 'env-' + crypto.randomUUID().slice(0, 8), payee, recipient, amount: null, ready: false }));
    if (!toAdd.length) { ctx.toast('기본 현금 봉투 5종이 이미 모두 등록되어 있습니다.'); return; }
    ctx.queuePreference(async () => {
      const ok = await ctx.savePrefs({ ...ctx.getPrefs(), weddingDayEnvelopes: [...envelopes, ...toAdd] });
      if (ok) { ctx.render(); ctx.toast(`기본 현금 봉투 ${toAdd.length}종을 추가했습니다. 금액을 입력하고 준비 완료를 체크해 보세요.`); }
      return ok;
    });
  };

  const toggleEnvelopeReady = env => {
    ctx.queuePreference(async () => {
      const latest = ctx.getPrefs().weddingDayEnvelopes || [];
      const next = latest.map(e => (e.id === env.id ? { ...e, ready: !e.ready } : e));
      const ok = await ctx.savePrefs({ ...ctx.getPrefs(), weddingDayEnvelopes: next });
      if (ok) ctx.render();
      return ok;
    });
  };

  const photoArea = E('textarea', {
    id: 'dayops-photo-order',
    rows: '7',
    maxlength: '2000',
    placeholder: DEFAULT_PHOTO_ORDER
  });
  photoArea.value = photoOrder;

  return E('section', { class: 'prenatal-panel dayops-board', 'aria-labelledby': 'dayops-title' },
    E('article', { class: 'prenatal-card prenatal-hospital-hero' },
      E('div', { class: 'prenatal-card-head' },
        E('div', {},
          E('p', { class: 'eyebrow' }, 'WEDDING DAY OPERATIONS · PRIVATE'),
          E('h2', { id: 'dayops-title' }, '💼 본식 당일 역할 분담 · 현금 봉투 · 원판 순서표'),
          E('p', { class: 'small muted' }, '당일 아침 가족·도우미에게 바로 공유하거나 A4 1장으로 인쇄해 쓸 수 있는 현장 운영표입니다.')),
        E('div', { class: 'prenatal-quick-actions' },
          button('📋 당일 운영표 요약 복사', () => ctx.copyTextToClipboard(buildDayOpsSummaryText(inv, roles, envelopes, photoOrder || DEFAULT_PHOTO_ORDER, sum, prefs.ceremonyBgm || {}), '본식 당일 운영표 요약을 복사했습니다.', '당일 운영표 복사'), 'button quiet'),
          button('🖨️ 현장용 A4 인쇄', () => printDayOpsSheet(inv, roles, envelopes, photoOrder || DEFAULT_PHOTO_ORDER, sum, prefs.ceremonyBgm || {}), 'button'))),
      E('div', { class: 'ledger-kpi-grid' },
        E('div', { class: 'ledger-kpi-card' }, E('span', { class: 'small muted' }, '역할 배정 현황'), E('strong', {}, `${sum.assignedRoles} / ${sum.roleCount}명 배정`)),
        E('div', { class: 'ledger-kpi-card' }, E('span', { class: 'small muted' }, '현금 봉투 준비'), E('strong', {}, `${sum.readyCount} / ${sum.envelopeCount}건 완료`)),
        E('div', { class: 'ledger-kpi-card' }, E('span', { class: 'small muted' }, '당일 현금 총액'), E('strong', {}, `${sum.totalEnvelopeAmount.toLocaleString('ko-KR')}원`)),
        E('div', { class: 'ledger-kpi-card' }, E('span', { class: 'small muted' }, '미준비 현금 잔액'), E('strong', {}, `${sum.pendingAmount.toLocaleString('ko-KR')}원`)))),

    E('article', { class: 'prenatal-card' },
      E('div', { class: 'prenatal-card-head' },
        E('div', {},
          E('h3', {}, '1) 👥 본식 당일 역할 분담표'),
          E('p', { class: 'small muted' }, '축의대·가방순이·부케·운전·원판 도우미 담당자와 연락처를 한눈에 정리합니다.')),
        E('div', { class: 'prenatal-quick-actions' },
          button('+ 역할 추가', () => openRoleEditor(ctx), 'button'),
          button('✨ 기본 역할 6종 채우기', addStarterRoles, 'button quiet'))),
      roles.length
        ? E('div', { class: 'ledger-list' }, roles.map(r => {
          const phoneObj = r.phone ? extractPhoneNumber(r.phone) : null;
          return E('article', { class: 'ledger-row' + (r.assignee ? ' is-settled' : '') },
            E('div', { class: 'ledger-row-main' },
              E('div', { class: 'ledger-row-title' },
                E('span', { class: 'badge' }, r.group),
                E('strong', {}, r.role)),
              E('div', { class: 'home-item-metrics small' },
                E('span', {}, r.assignee ? `담당: ${r.assignee}` : '담당자 미정'),
                r.phone ? E('span', {}, `📞 ${r.phone}`) : null),
              r.note ? E('p', { class: 'small muted home-item-note' }, `📝 ${r.note}`) : null),
            E('div', { class: 'ledger-row-controls' },
              phoneObj ? E('a', { href: `tel:${phoneObj.digits}`, class: 'button quiet small-copy-btn' }, '📞 전화') : null,
              button('수정', () => openRoleEditor(ctx, r), 'button quiet small-copy-btn'),
              button('삭제', () => {
                ctx.queuePreference(async () => {
                  const latest = ctx.getPrefs().weddingDayRoles || [];
                  const removedIndex = latest.findIndex(x => x.id === r.id);
                  if (removedIndex < 0) return true;
                  const snapshot = structuredClone(latest[removedIndex]);
                  const ok = await ctx.savePrefs({ ...ctx.getPrefs(), weddingDayRoles: latest.filter(x => x.id !== r.id) });
                  if (ok) {
                    ctx.render();
                    ctx.toast(`‘${r.role}’ 역할을 삭제했습니다.`, {
                      undoLabel: '되돌리기',
                      onUndo: () => ctx.queuePreference(async () => {
                        const cur = [...(ctx.getPrefs().weddingDayRoles || [])];
                        if (cur.some(x => x.id === snapshot.id)) return true;
                        cur.splice(Math.min(removedIndex, cur.length), 0, snapshot);
                        const restored = await ctx.savePrefs({ ...ctx.getPrefs(), weddingDayRoles: cur });
                        if (restored) { ctx.render(); ctx.toast(`‘${snapshot.role}’ 역할을 복구했습니다.`); }
                        return restored;
                      })
                    });
                  }
                  return ok;
                });
              }, 'text-button small')));
        }))
        : E('div', { class: 'no-results-box' },
          E('p', { class: 'no-results' }, '아직 등록된 역할이 없습니다. ‘✨ 기본 역할 6종 채우기’로 시작해 보세요.'))),

    E('article', { class: 'prenatal-card' },
      E('div', { class: 'prenatal-card-head' },
        E('div', {},
          E('h3', {}, '2) ✉️ 당일 현금 봉투 준비 리스트'),
          E('p', { class: 'small muted' }, '신권 준비와 겉면 표기·전달 담당자를 미리 체크해 당일 아침 혼선을 줄여요.')),
        E('div', { class: 'prenatal-quick-actions' },
          button('+ 봉투 추가', () => openEnvelopeEditor(ctx), 'button'),
          button('✨ 기본 봉투 5종 채우기', addStarterEnvelopes, 'button quiet'))),
      envelopes.length
        ? (() => {
          const denom = computeCashDenominations(envelopes);
          const denomBox = denom.all.counted > 0
            ? E('div', { class: 'cash-denom-box', 'aria-label': '은행 신권 권종별 필요 매수 계산' },
              E('div', { class: 'cash-denom-head' },
                E('strong', {}, '🏦 은행 신권 권종 계산기 (봉투별 5만·1만 원권 합산)'),
                button('📋 은행 신권 메모 복사', () => {
                  const a = denom.all, p = denom.pending;
                  const lines = [
                    `[본식 당일 신권 인출 메모]`,
                    `· 전체 봉투 (${a.counted}건 · ${a.totalAmount.toLocaleString('ko-KR')}원): 5만 원권 ${a.fiftyK}장${a.tenK ? ` + 1만 원권 ${a.tenK}장` : ''}${a.remainder ? ` + 잔액 ${a.remainder.toLocaleString('ko-KR')}원` : ''}`,
                    p.counted > 0
                      ? `· 미준비 봉투 (${p.counted}건 · ${p.totalAmount.toLocaleString('ko-KR')}원): 5만 원권 ${p.fiftyK}장${p.tenK ? ` + 1만 원권 ${p.tenK}장` : ''}${p.remainder ? ` + 잔액 ${p.remainder.toLocaleString('ko-KR')}원` : ''}`
                      : '· 모든 현금 봉투 준비 완료'
                  ];
                  ctx.copyTextToClipboard(lines.join('\n'), '은행 신권 인출 메모를 복사했습니다.', '은행 신권 메모');
                }, 'button quiet small-copy-btn')),
              E('div', { class: 'cash-denom-chips' },
                E('span', { class: 'spec-chip direct' }, `전체: 5만 원권 ${denom.all.fiftyK}장${denom.all.tenK ? ` · 1만 원권 ${denom.all.tenK}장` : ''}${denom.all.remainder ? ` · 기타 ${denom.all.remainder.toLocaleString('ko-KR')}원` : ''}`),
                denom.pending.counted > 0
                  ? E('span', { class: 'spec-chip highlight' }, `미준비 인출 필요: 5만 원권 ${denom.pending.fiftyK}장${denom.pending.tenK ? ` · 1만 원권 ${denom.pending.tenK}장` : ''}${denom.pending.remainder ? ` · 기타 ${denom.pending.remainder.toLocaleString('ko-KR')}원` : ''}`)
                  : E('span', { class: 'spec-chip direct' }, '✅ 미준비 현금 없음')))
            : null;
          return [denomBox, E('div', { class: 'ledger-list' }, envelopes.map(env => E('article', { class: 'ledger-row' + (env.ready ? ' is-settled' : '') },
            E('div', { class: 'ledger-row-main' },
              E('div', { class: 'ledger-row-title' },
                E('span', { class: 'badge' }, env.payee),
                E('strong', {}, env.recipient || env.payee)),
              E('div', { class: 'home-item-metrics small' },
                E('strong', {}, won(env.amount)),
                env.note ? E('span', { class: 'muted' }, `· ${env.note}`) : null)),
            E('div', { class: 'ledger-row-controls' },
              E('button', {
                type: 'button',
                class: 'quick-cycle-btn ' + (env.ready ? 'is-done' : 'is-warn'),
                onclick: () => toggleEnvelopeReady(env)
              }, env.ready ? '✅ 준비 완료' : '☐ 미준비'),
              button('수정', () => openEnvelopeEditor(ctx, env), 'button quiet small-copy-btn'),
              button('삭제', () => {
                ctx.queuePreference(async () => {
                  const latest = ctx.getPrefs().weddingDayEnvelopes || [];
                  const removedIndex = latest.findIndex(x => x.id === env.id);
                  if (removedIndex < 0) return true;
                  const snapshot = structuredClone(latest[removedIndex]);
                  const ok = await ctx.savePrefs({ ...ctx.getPrefs(), weddingDayEnvelopes: latest.filter(x => x.id !== env.id) });
                  if (ok) {
                    ctx.render();
                    ctx.toast(`‘${env.recipient || env.payee}’ 봉투 항목을 삭제했습니다.`, {
                      undoLabel: '되돌리기',
                      onUndo: () => ctx.queuePreference(async () => {
                        const cur = [...(ctx.getPrefs().weddingDayEnvelopes || [])];
                        if (cur.some(x => x.id === snapshot.id)) return true;
                        cur.splice(Math.min(removedIndex, cur.length), 0, snapshot);
                        const restored = await ctx.savePrefs({ ...ctx.getPrefs(), weddingDayEnvelopes: cur });
                        if (restored) { ctx.render(); ctx.toast(`‘${snapshot.recipient || snapshot.payee}’ 봉투 항목을 복구했습니다.`); }
                        return restored;
                      })
                    });
                  }
                  return ok;
                });
              }, 'text-button small')))))];
        })()
        : E('div', { class: 'no-results-box' },
          E('p', { class: 'no-results' }, '아직 등록된 현금 봉투 항목이 없습니다. ‘✨ 기본 봉투 5종 채우기’로 시작해 보세요.'))),

    (() => {
      const effectiveText = (photoOrder || DEFAULT_PHOTO_ORDER).trim();
      const photoLines = effectiveText.split(/\r?\n/).map(s => s.trim()).filter(Boolean);
      const checkedLines = readPhotoCallChecked();
      const donePhotoCount = photoLines.filter((_, idx) => checkedLines.has(String(idx))).length;
      const callModeWrap = photoCallMode
        ? E('div', { class: 'photo-call-board', 'aria-label': '현장 원판 촬영 호명 체크리스트' },
          E('div', { class: 'photo-call-head' },
            E('span', { class: 'spec-chip direct' }, `촬영 완료 ${donePhotoCount} / ${photoLines.length}컷`),
            donePhotoCount > 0 ? button('↺ 체크 초기화', () => { writePhotoCallChecked(new Set()); ctx.render(); ctx.toast('원판 호명 체크를 초기화했습니다.'); }, 'button quiet small-copy-btn') : null),
          E('ul', { class: 'photo-call-list' }, photoLines.map((line, idx) => {
            const key = String(idx);
            const isDone = checkedLines.has(key);
            return E('li', { class: 'photo-call-item' + (isDone ? ' is-done' : '') },
              E('button', {
                type: 'button',
                class: 'photo-call-btn',
                'aria-pressed': String(isDone),
                onclick: () => {
                  const next = readPhotoCallChecked();
                  if (next.has(key)) next.delete(key); else next.add(key);
                  writePhotoCallChecked(next);
                  ctx.render();
                }
              },
              E('span', { class: 'photo-call-check', 'aria-hidden': 'true' }, isDone ? '✓' : String(idx + 1)),
              E('span', { class: 'photo-call-text' }, line)));
          })))
        : null;
      return E('article', { class: 'prenatal-card' },
        E('div', { class: 'prenatal-card-head' },
          E('div', {},
            E('h3', {}, '3) 📸 본식 원판 사진 호명 순서표'),
            E('p', { class: 'small muted' }, '폐회식 직후 가족·친지·친구 촬영 순서를 적어 두고 호명 도우미와 스냅 작가님께 공유하세요.')),
          E('div', { class: 'prenatal-quick-actions' },
            button(photoCallMode ? '✏️ 순서 편집 모드' : '✅ 현장 호명 체크 모드', () => { photoCallMode = !photoCallMode; ctx.render(); }, photoCallMode ? 'button quiet' : 'button'),
            !photoCallMode ? button('표준 순서 채우기', () => {
              photoArea.value = DEFAULT_PHOTO_ORDER;
              ctx.toast('순천아모르 표준 원판 촬영 순서를 채웠습니다. 수정 후 저장해 주세요.');
            }, 'button quiet') : null)),
        callModeWrap || E('div', {},
          E('label', { class: 'field', for: photoArea.id }, '촬영 호명 순서 (최대 2,000자)', photoArea),
          E('div', { class: 'page-actions prenatal-note-actions' },
            button('💾 순서표 저장', () => {
              const val = photoArea.value.trim();
              if (val.length > 2000) { ctx.toast('순서표는 2,000자 이하로 입력해 주세요.', true); return; }
              ctx.queuePreference(async () => {
                const latest = ctx.getPrefs();
                const next = { ...latest };
                if (val) next.photoOrderNote = val; else delete next.photoOrderNote;
                const ok = await ctx.savePrefs(next);
                if (ok) { ctx.render(); ctx.toast(val ? '원판 촬영 순서표를 저장했습니다.' : '원판 촬영 순서표를 비웠습니다.'); }
                return ok;
              });
            }, 'button'),
            button('📋 순서표만 복사', () => ctx.copyTextToClipboard(photoArea.value.trim() || DEFAULT_PHOTO_ORDER, '원판 촬영 순서표를 복사했습니다.', '원판 순서표 복사'), 'button quiet'))));
    })());
}
