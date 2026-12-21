import { E, S } from './dom.js?v=wedding-features-107';

const BUDGET_COLORS = {
  'seg-venue': '#3b5944',
  'seg-sdm': '#c97a70',
  'seg-snap': '#d2a25a',
  'seg-rings': '#7b9783',
  'seg-honeymoon': '#5c859e',
  'seg-living': '#9b7b9e'
};

export function computeDonutSegments(items = []) {
  const valid = items.filter(it => Number(it.value) > 0);
  const total = valid.reduce((sum, it) => sum + Number(it.value), 0);
  if (!total) return { total: 0, segments: [] };
  let accPct = 0;
  const segments = valid.map(it => {
    const val = Number(it.value);
    const pct = (val / total) * 100;
    const startPct = accPct;
    accPct += pct;
    return {
      ...it,
      value: val,
      pct,
      roundedPct: Math.round(pct),
      startPct
    };
  });
  return { total, segments };
}

export function computeRatioSegments(entries = []) {
  const valid = entries.map(e => ({ ...e, value: Math.max(0, Number(e.value) || 0) }));
  const total = valid.reduce((sum, e) => sum + e.value, 0);
  if (!total) return { total: 0, items: valid.map(e => ({ ...e, pct: 0 })) };
  return {
    total,
    items: valid.map(e => ({
      ...e,
      pct: Math.round((e.value / total) * 100)
    }))
  };
}

export function renderBudgetDonutChart(rows = [], totalPlanned = null, totalActual = null) {
  const useActual = (totalActual || 0) > 0 && !(totalPlanned > 0);
  const modeLabel = useActual ? '실제·견적 비중' : '목표 예산 비중';
  const rawItems = rows.map(r => ({
    key: r.key,
    label: r.title.replace(/^[^\s]+\s*/, ''),
    cls: r.cls,
    color: BUDGET_COLORS[r.cls] || '#3b5944',
    value: useActual ? (r.actual || 0) : (r.planned || 0),
    planned: r.planned,
    actual: r.actual
  }));
  const { total, segments } = computeDonutSegments(rawItems);
  if (!total) return null;

  const radius = 56;
  const circumference = 2 * Math.PI * radius;
  const arcs = segments.map(seg => {
    const dashLen = (seg.pct / 100) * circumference;
    const dashOffset = -((seg.startPct / 100) * circumference);
    return S('circle', {
      cx: '76',
      cy: '76',
      r: String(radius),
      fill: 'none',
      stroke: seg.color,
      'stroke-width': '22',
      'stroke-dasharray': `${Math.max(1.5, dashLen - 1.2).toFixed(2)} ${circumference.toFixed(2)}`,
      'stroke-dashoffset': dashOffset.toFixed(2),
      transform: 'rotate(-90 76 76)'
    });
  });

  const totalMan = Math.round(total / 10000).toLocaleString('ko-KR');
  const svg = S('svg', {
    class: 'budget-donut-svg',
    viewBox: '0 0 152 152',
    role: 'img',
    'aria-label': `${modeLabel} 총 ${total.toLocaleString('ko-KR')}원 도넛 차트`
  },
    S('circle', { cx: '76', cy: '76', r: String(radius), fill: 'none', stroke: 'var(--line)', 'stroke-width': '22' }),
    ...arcs,
    S('text', { x: '76', y: '70', 'text-anchor': 'middle', class: 'donut-center-label' }, modeLabel),
    S('text', { x: '76', y: '90', 'text-anchor': 'middle', class: 'donut-center-value' }, `${totalMan}만`)
  );

  const comparisonRows = rows
    .filter(r => r.planned !== null || r.actual !== null)
    .map(r => {
      const p = r.planned ?? 0;
      const a = r.actual ?? 0;
      const scaleMax = Math.max(p, a, 1);
      const pPct = r.planned !== null ? Math.round((p / scaleMax) * 100) : 0;
      const aPct = r.actual !== null ? Math.round((a / scaleMax) * 100) : 0;
      const over = r.planned !== null && r.actual !== null && a > p;
      const share = total > 0 && (useActual ? a : p) > 0 ? Math.round(((useActual ? a : p) / total) * 100) : 0;
      return E('div', { class: 'donut-cat-row' },
        E('div', { class: 'donut-cat-head' },
          E('span', { class: 'donut-cat-name' },
            E('span', { class: `legend-dot ${r.cls}`, 'aria-hidden': 'true' }),
            r.title.replace(/^[^\s]+\s*/, '')),
          E('span', { class: 'small muted donut-cat-nums' },
            `${share}% · 목표 ${r.planned === null ? '-' : `${Math.round(p / 10000).toLocaleString('ko-KR')}만`} / 실제 ${r.actual === null ? '-' : `${Math.round(a / 10000).toLocaleString('ko-KR')}만`}`)),
        E('div', { class: 'donut-dual-bars', 'aria-hidden': 'true' },
          E('span', { class: 'donut-bar-plan', style: `width:${pPct}%` }),
          E('span', { class: 'donut-bar-actual' + (over ? ' is-over' : ''), style: `width:${aPct}%` })));
    });

  return E('div', { class: 'budget-donut-card' },
    E('div', { class: 'budget-donut-visual' }, svg),
    E('div', { class: 'budget-donut-details' },
      E('div', { class: 'budget-donut-legend-head' },
        E('strong', { class: 'small' }, '📊 6대 항목 비중 & 목표 대비 지출'),
        E('span', { class: 'small muted' }, '위: 목표 · 아래: 실제/견적')),
      E('div', { class: 'donut-cat-list' }, ...comparisonRows)));
}

export function renderSideRatioBar({ title, unit = '명', formatValue = v => `${v.toLocaleString('ko-KR')}${unit}`, entries = [] }) {
  const { total, items } = computeRatioSegments(entries);
  if (!total) return null;
  const colorClasses = ['ratio-seg-groom', 'ratio-seg-bride', 'ratio-seg-common'];
  return E('div', { class: 'side-ratio-card', 'aria-label': title },
    E('div', { class: 'side-ratio-head' },
      E('strong', { class: 'small' }, title),
      E('span', { class: 'small muted' }, `합계 ${formatValue(total)}`)),
    E('div', { class: 'side-ratio-track', role: 'img', 'aria-label': items.map(it => `${it.label} ${it.pct}%`).join(', ') },
      ...items.filter(it => it.value > 0).map((it, idx) =>
        E('span', {
          class: `side-ratio-seg ${it.cls || colorClasses[idx % colorClasses.length]}`,
          style: `width:${Math.max(4, it.pct)}%`,
          title: `${it.label}: ${formatValue(it.value)} (${it.pct}%)`
        }))),
    E('div', { class: 'side-ratio-legend' },
      ...items.map((it, idx) => E('span', { class: 'side-ratio-item small' },
        E('span', { class: `legend-dot ${it.cls || colorClasses[idx % colorClasses.length]}`, 'aria-hidden': 'true' }),
        `${it.label} `,
        E('strong', {}, `${formatValue(it.value)} (${it.pct}%)`)))));
}

/* ===== v104+v105: Zero-Dependency SVG Diagrams & Visual Charts ===== */

function isoToDayMs(iso) {
  if (!iso || typeof iso !== 'string') return NaN;
  const m = iso.match(/^(\d{4})-(\d{2})-(\d{2})/);
  if (!m) return NaN;
  return Date.UTC(Number(m[1]), Number(m[2]) - 1, Number(m[3]));
}

function addMonthsIso(iso, deltaMonths) {
  const m = /^(\d{4})-(\d{2})-(\d{2})$/.exec(iso || '');
  if (!m) return '';
  const y = Number(m[1]);
  const mo = Number(m[2]) - 1 + deltaMonths;
  const d = Number(m[3]);
  const target = new Date(Date.UTC(y, mo, 1));
  const maxDay = new Date(Date.UTC(target.getUTCFullYear(), target.getUTCMonth() + 1, 0)).getUTCDate();
  target.setUTCDate(Math.min(d, maxDay));
  return target.toISOString().slice(0, 10);
}

function diagramZoomBtn(zoomKey, title, svg, onZoom) {
  if (typeof onZoom !== 'function') return null;
  return E('button', {
    type: 'button',
    class: 'button quiet small-copy-btn diagram-zoom-btn',
    'data-diagram-zoom': zoomKey,
    'aria-label': `${title} 크게 보기`,
    onclick: () => onZoom(svg)
  }, '🔍 크게 보기');
}

function diagramScrollHint() {
  return E('p', { class: 'diagram-scroll-hint small muted', 'aria-hidden': 'true' }, '← 좌우로 밀어 전체 보기 →');
}

export function openDiagramZoomModal(ctx, title, svgEl, note = '') {
  if (!ctx?.showDialog || !svgEl) return false;
  const clone = svgEl.cloneNode(true);
  clone.classList.add('diagram-zoom-svg');
  // Avoid duplicate SVG marker/defs IDs while the original diagram remains mounted in the background
  const idMap = new Map();
  for (const el of clone.querySelectorAll('[id]')) {
    const oldId = el.getAttribute('id');
    if (!oldId) continue;
    const newId = `zoom-${oldId}`;
    el.setAttribute('id', newId);
    idMap.set(oldId, newId);
  }
  if (idMap.size) {
    for (const el of clone.querySelectorAll('*')) {
      for (const attr of ['marker-end', 'marker-start', 'clip-path', 'fill', 'stroke']) {
        const val = el.getAttribute(attr);
        if (!val || !val.includes('url(#')) continue;
        let next = val;
        for (const [oldId, newId] of idMap.entries()) {
          next = next.replaceAll(`url(#${oldId})`, `url(#${newId})`);
        }
        if (next !== val) el.setAttribute(attr, next);
      }
    }
  }
  let fitMode = false;
  const fitBtn = E('button', {
    type: 'button',
    class: 'button quiet small-copy-btn',
    onclick: () => {
      fitMode = !fitMode;
      clone.classList.toggle('is-fit', fitMode);
      fitBtn.textContent = fitMode ? '🔍 크게 확대 보기' : '📐 화면에 전체 맞춤';
    }
  }, '📐 화면에 전체 맞춤');
  const body = E('div', { class: 'diagram-zoom-modal' },
    note ? E('p', { class: 'small muted diagram-zoom-note' }, note) : null,
    E('div', { class: 'diagram-zoom-stage' }, clone),
    E('div', { class: 'diagram-zoom-foot' },
      E('span', { class: 'small muted' }, '좌우로 밀어 세부 텍스트를 크게 보거나 화면에 맞춰 한눈에 볼 수 있어요.'),
      fitBtn));
  return ctx.showDialog(`🔍 ${title}`, body);
}

export function computeWeddingJourneyProgress(todayIso = '', milestones = []) {
  const pts = (milestones || []).map(m => ({ ...m, ms: isoToDayMs(m.date) })).filter(m => Number.isFinite(m.ms));
  if (pts.length < 2) return { todayPct: 0, passedCount: 0, nextIndex: 0 };
  const nowMs = isoToDayMs(todayIso) || Date.now();
  const n = pts.length;
  const stepPct = 100 / (n - 1);
  if (nowMs <= pts[0].ms) return { todayPct: 0, passedCount: 0, nextIndex: 0 };
  if (nowMs >= pts[n - 1].ms) return { todayPct: 100, passedCount: n, nextIndex: n - 1 };
  let seg = 0;
  for (let i = 0; i < n - 1; i++) {
    if (nowMs >= pts[i].ms && nowMs <= pts[i + 1].ms) {
      seg = i;
      break;
    }
  }
  const span = Math.max(1, pts[seg + 1].ms - pts[seg].ms);
  const ratio = Math.max(0, Math.min(1, (nowMs - pts[seg].ms) / span));
  const todayPct = Math.round((seg + ratio) * stepPct * 10) / 10;
  const passedCount = pts.filter(p => p.ms <= nowMs).length;
  return { todayPct, passedCount, nextIndex: Math.min(n - 1, passedCount) };
}

export function renderWeddingJourneyDiagram({ todayIso = '', milestones = [], areas = [], onNavigate, onZoom } = {}) {
  const list = milestones.length >= 2 ? milestones : [
    { key: 'start', date: '2026-10-01', shortDate: '준비 시작', label: '결혼 준비', route: 'home' },
    { key: 'shoot', date: '2027-02-03', shortDate: '2/3(수)', label: '📸 라크마 촬영', route: 'studios' },
    { key: 'wedding', date: '2027-06-05', shortDate: '6/5(토)', label: '💍 순천아모르 본식', route: 'ceremony' },
    { key: 'honeymoon', date: '2027-06-06', shortDate: '6/6~11', label: '✈️ 보홀 (하나투어)', route: 'honeymoon' }
  ];
  const { todayPct, passedCount } = computeWeddingJourneyProgress(todayIso, list);
  const xStart = 58;
  const xEnd = 482;
  const xSpan = xEnd - xStart;
  const stepX = xSpan / (list.length - 1);
  const todayX = Math.round(xStart + (todayPct / 100) * xSpan);

  const nodes = list.map((m, i) => {
    const cx = Math.round(xStart + i * stepX);
    const done = i < passedCount;
    const isNext = i === passedCount;
    const g = S('g', {
      class: 'diagram-node' + (done ? ' is-done' : '') + (isNext ? ' is-next' : ''),
      role: onNavigate ? 'button' : null,
      tabindex: onNavigate ? '0' : null,
      'data-journey-node': m.key,
      'aria-label': `${m.label} (${m.shortDate})로 이동`
    },
      S('circle', { cx: String(cx), cy: '48', r: isNext ? '8.5' : '6.8', class: 'diagram-dot' }),
      S('text', { x: String(cx), y: '29', 'text-anchor': 'middle', class: 'diagram-subtext' }, m.shortDate),
      S('text', { x: String(cx), y: '73', 'text-anchor': 'middle', class: 'diagram-label' }, m.label),
      m.dday ? S('text', { x: String(cx), y: '88', 'text-anchor': 'middle', class: 'diagram-accent-text' }, m.dday) : null
    );
    if (onNavigate && m.route) {
      const go = () => onNavigate(m.route, m.subTab || '');
      g.addEventListener('click', go);
      g.addEventListener('keydown', ev => { if (ev.key === 'Enter' || ev.key === ' ') { ev.preventDefault(); go(); } });
    }
    return g;
  });

  const svg = S('svg', {
    class: 'wedding-journey-svg',
    viewBox: '0 0 540 98',
    role: 'img',
    'aria-label': '결혼 준비 주요 일정 타임라인 및 오늘 위치 도식'
  },
    S('line', { x1: String(xStart), y1: '48', x2: String(xEnd), y2: '48', class: 'diagram-track-bg' }),
    S('line', { x1: String(xStart), y1: '48', x2: String(todayX), y2: '48', class: 'diagram-track-fill' }),
    ...nodes,
    S('g', { class: 'diagram-today-marker', 'data-today-pct': String(todayPct) },
      S('circle', { cx: String(todayX), cy: '48', r: '5.5', class: 'diagram-today-dot' }),
      S('rect', { x: String(Math.max(8, Math.min(484, todayX - 24))), y: '5', width: '48', height: '16', rx: '8', class: 'diagram-today-pill' }),
      S('text', { x: String(Math.max(32, Math.min(508, todayX))), y: '16', 'text-anchor': 'middle', class: 'diagram-today-text' }, '오늘'))
  );

  const areaBars = areas.length ? E('div', { class: 'journey-area-bars', role: 'list', 'aria-label': '6대 준비 영역별 진행률' },
    ...areas.map(a => {
      const pct = a.total > 0 ? Math.min(100, Math.round((a.done / a.total) * 100)) : 0;
      const item = E('button', {
        type: 'button',
        class: 'journey-area-item',
        role: 'listitem',
        'data-journey-area': a.key,
        onclick: () => onNavigate?.(a.route, a.subTab || '')
      },
        E('div', { class: 'journey-area-head' },
          E('span', { class: 'journey-area-name' }, a.label),
          E('strong', { class: 'journey-area-stat' }, a.statText || `${a.done}/${a.total}`)),
        E('div', { class: 'journey-area-track', 'aria-hidden': 'true' },
          E('span', { class: 'journey-area-fill', style: `width:${pct}%` })));
      return item;
    })) : null;

  return E('div', { class: 'journey-diagram-card', 'aria-label': '결혼 준비 여정 타임라인 및 영역별 진행 현황' },
    E('div', { class: 'diagram-card-head' },
      E('strong', { class: 'small' }, '🗓️ 결혼 준비 여정 타임라인 & 영역별 진행률'),
      E('div', { class: 'diagram-head-tools' },
        E('span', { class: 'small muted' }, '단계·영역을 누르면 해당 탭으로 이동'),
        diagramZoomBtn('home-journey', '결혼 준비 여정 타임라인', svg, onZoom))),
    E('div', { class: 'diagram-svg-wrap' }, svg),
    areaBars);
}

export function renderCeremonyHallDiagram({ mc = '김희엽 친구', song = '아카펠라', banquetFloor = '', onZoom } = {}) {
  const floorLabel = banquetFloor ? `🍽️ 연회홀: ${banquetFloor}` : '🍽️ 연회홀 층수 사전 확인';
  const svg = S('svg', {
    class: 'ceremony-hall-svg',
    viewBox: '0 0 680 212',
    role: 'img',
    'aria-label': '순천아모르 1층 예식홀 좌석 배치 및 입장·혼주 인사 동선 평면도'
  },
    S('defs', {},
      S('marker', { id: 'cer-arrow', viewBox: '0 0 10 10', refX: '8', refY: '5', markerWidth: '6', markerHeight: '6', orient: 'auto-start-reverse' },
        S('path', { d: 'M 1 1 L 9 5 L 1 9 z', class: 'diagram-arrow-head' }))),
    // Outer hall frame
    S('rect', { x: '8', y: '8', width: '422', height: '196', rx: '14', class: 'diagram-panel' }),
    // Stage & MC podium
    S('rect', { x: '22', y: '18', width: '394', height: '34', rx: '9', class: 'diagram-stage-box' }),
    S('text', { x: '34', y: '39', class: 'diagram-stage-text' }, `🎤 사회자 단상 (${mc})`),
    S('text', { x: '404', y: '39', 'text-anchor': 'end', class: 'diagram-subtext' }, '주례 없는 12단계'),
    // Groom seats (left = podium side)
    S('rect', { x: '22', y: '62', width: '142', height: '90', rx: '10', class: 'diagram-seat-groom' }),
    S('text', { x: '93', y: '96', 'text-anchor': 'middle', class: 'diagram-seat-title' }, '🤵 신랑 측 하객석'),
    S('text', { x: '93', y: '115', 'text-anchor': 'middle', class: 'diagram-subtext' }, '사회자 단상 쪽 좌석'),
    S('text', { x: '93', y: '134', 'text-anchor': 'middle', class: 'diagram-subtext' }, '신랑 혼주석 (앞열)'),
    // Bride seats (right = opposite podium)
    S('rect', { x: '274', y: '62', width: '142', height: '90', rx: '10', class: 'diagram-seat-bride' }),
    S('text', { x: '345', y: '96', 'text-anchor': 'middle', class: 'diagram-seat-title' }, '👰 신부 측 하객석'),
    S('text', { x: '345', y: '115', 'text-anchor': 'middle', class: 'diagram-subtext' }, '단상 반대쪽 좌석'),
    S('text', { x: '345', y: '134', 'text-anchor': 'middle', class: 'diagram-subtext' }, '신부 혼주석 (앞열)'),
    // Virgin road center
    S('rect', { x: '174', y: '62', width: '90', height: '104', rx: '10', class: 'diagram-aisle-box' }),
    S('text', { x: '219', y: '80', 'text-anchor': 'middle', class: 'diagram-aisle-title' }, '버진로드'),
    S('line', { x1: '188', y1: '156', x2: '188', y2: '92', class: 'diagram-flow-line', 'marker-end': 'url(#cer-arrow)' }),
    S('text', { x: '227', y: '112', 'text-anchor': 'middle', class: 'diagram-subtext' }, '① 신랑 대기'),
    S('text', { x: '227', y: '136', 'text-anchor': 'middle', class: 'diagram-subtext' }, '② 신부 2단계'),
    // Entrance door bottom
    S('rect', { x: '90', y: '172', width: '258', height: '24', rx: '8', class: 'diagram-door-box' }),
    S('text', { x: '219', y: '188', 'text-anchor': 'middle', class: 'diagram-label' }, '🚪 신부 입장문 · ① 등장 박수 → ② 아버님 동반 입장'),

    // Right side: Greeting -> Song -> Banquet flow
    S('rect', { x: '442', y: '8', width: '230', height: '196', rx: '14', class: 'diagram-panel' }),
    S('text', { x: '458', y: '30', class: 'diagram-seat-title' }, '🙇 혼주 인사 → 축가 순서'),
    ...[
      ['①', '신부 측 부모님 인사', 46],
      ['②', '신랑 측 부모님 인사', 78],
      ['③', '중앙 내빈 감사 인사', 110],
      ['④', `축가 (${song}) → 행진`, 142]
    ].flatMap(([num, label, y], idx) => [
      S('rect', { x: '456', y: String(y), width: '202', height: '24', rx: '7', class: idx === 3 ? 'diagram-step-accent' : 'diagram-step-box' }),
      S('text', { x: '468', y: String(y + 16), class: 'diagram-label' }, `${num} ${label}`)
    ]),
    S('rect', { x: '456', y: '174', width: '202', height: '22', rx: '7', class: 'diagram-door-box' }),
    S('text', { x: '557', y: '189', 'text-anchor': 'middle', class: 'diagram-subtext' }, floorLabel)
  );

  return E('details', { class: 'disclosure diagram-fold-card ceremony-hall-diagram', open: true },
    E('summary', {}, '🗺️ 순천아모르 1층 홀 좌석 배치 & 입장·인사 동선 평면도 (사회자·가족 공유용)'),
    E('div', { class: 'diagram-fold-body' },
      E('div', { class: 'diagram-toolbar-row' },
        diagramScrollHint(),
        diagramZoomBtn('ceremony-hall', '순천아모르 1층 홀 평면도', svg, onZoom)),
      E('div', { class: 'diagram-svg-wrap' }, svg)));
}

export function renderShootFlowDiagram({ shootDate = '2027-02-03', shootTime = '12:00', dday = '', lunaLabel = '루나메이크업 (1층)', lachmaLabel = '라크마 스튜디오', helperFee = '헬퍼비 현금 25만', onZoom } = {}) {
  const steps = [
    { num: '1차 집결', title: lunaLabel, sub1: '광주 남구 천변좌로 432', sub2: '예약 5~10분 전 도착', accent: false },
    { num: `2차 촬영 · ${shootTime}`, title: lachmaLabel, sub1: '광주 남구 중앙로 117', sub2: dday ? `${shootDate} (${dday})` : shootDate, accent: true },
    { num: '당일 현장', title: '4~5시간 본 촬영', sub1: `${helperFee} 지참`, sub2: '누브라·긴양말·간식', accent: false },
    { num: '촬영 후', title: '셀렉 · 보정 진행', sub1: '원본·수정본 일정 확인', sub2: '청첩장·앨범 반영', accent: false }
  ];
  const arrows = ['🚗 이동 ~10분', '💵 현금 25만', '🖼️ 후속'];
  const xs = [10, 182, 354, 526];
  const w = 144;

  const svg = S('svg', {
    class: 'shoot-flow-svg',
    viewBox: '0 0 680 116',
    role: 'img',
    'aria-label': '라크마 스튜디오 웨딩촬영 당일 4단계 이동 및 진행 동선도'
  },
    S('defs', {},
      S('marker', { id: 'shoot-arrow', viewBox: '0 0 10 10', refX: '8', refY: '5', markerWidth: '6', markerHeight: '6', orient: 'auto-start-reverse' },
        S('path', { d: 'M 1 1 L 9 5 L 1 9 z', class: 'diagram-arrow-head' }))),
    ...arrows.flatMap((lbl, i) => {
      const x1 = xs[i] + w + 2;
      const x2 = xs[i + 1] - 4;
      const mid = Math.round((x1 + x2) / 2);
      return [
        S('line', { x1: String(x1), y1: '62', x2: String(x2), y2: '62', class: 'diagram-flow-line', 'marker-end': 'url(#shoot-arrow)' }),
        S('text', { x: String(mid), y: '18', 'text-anchor': 'middle', class: 'diagram-accent-text' }, lbl)
      ];
    }),
    ...steps.flatMap((st, i) => {
      const x = xs[i];
      const cx = x + w / 2;
      return [
        S('rect', { x: String(x), y: '26', width: String(w), height: '80', rx: '12', class: st.accent ? 'diagram-step-accent' : 'diagram-step-box' }),
        S('text', { x: String(cx), y: '44', 'text-anchor': 'middle', class: 'diagram-accent-text' }, st.num),
        S('text', { x: String(cx), y: '64', 'text-anchor': 'middle', class: 'diagram-seat-title' }, st.title),
        S('text', { x: String(cx), y: '82', 'text-anchor': 'middle', class: 'diagram-subtext' }, st.sub1),
        S('text', { x: String(cx), y: '97', 'text-anchor': 'middle', class: 'diagram-subtext' }, st.sub2)
      ];
    })
  );

  return E('div', { class: 'diagram-card shoot-flow-diagram', 'aria-label': '촬영 당일 4단계 이동 플로우차트' },
    E('div', { class: 'diagram-card-head' },
      E('strong', { class: 'small' }, '🧭 촬영 당일 4단계 이동 · 진행 플로우'),
      E('div', { class: 'diagram-head-tools' },
        E('span', { class: 'small muted' }, '루나메이크업 → 라크마 스튜디오 동선'),
        diagramZoomBtn('studio-shoot', '촬영 당일 4단계 이동 플로우', svg, onZoom))),
    diagramScrollHint(),
    E('div', { class: 'diagram-svg-wrap' }, svg));
}

export function computePrenatalStage(schedule = null) {
  if (!schedule || typeof schedule !== 'object') return { stepIndex: 0, label: '사전 신청 전' };
  if (schedule.claimed) return { stepIndex: 3, label: '지원금 청구·수령 완료' };
  if (schedule.examDate) return { stepIndex: 2, label: '검사 완료 · 1개월 내 청구 대기' };
  if (schedule.appliedDate || schedule.visitDate) return { stepIndex: 1, label: '사전 신청 완료 · 3개월 내 검사 진행' };
  return { stepIndex: 0, label: '사전 신청 전' };
}

export function renderPrenatalFlowDiagram(schedule = null, { onZoom } = {}) {
  const { stepIndex, label } = computePrenatalStage(schedule);
  const steps = [
    { num: '1단계', title: 'e보건소 사전신청', sub1: '검사의뢰서 먼저 발급', sub2: '소급 적용 불가' },
    { num: '2단계', title: '현대여성아동병원', sub1: '여 AMH·초음파', sub2: '남 정액검사(정밀)' },
    { num: '3단계', title: '온라인·방문 청구', sub1: '영수증·세부내역서', sub2: '통장사본 제출' },
    { num: '4단계', title: '최대 26만 원 수령', sub1: '국가 여13·남5만', sub2: '+ 순천시 각 4만' }
  ];
  const arrows = ['⏱️ 3개월 내', '⏱️ 1개월 내', '💳 지급'];
  const xs = [10, 182, 354, 526];
  const w = 144;

  const svg = S('svg', {
    class: 'prenatal-flow-svg',
    viewBox: '0 0 680 120',
    role: 'img',
    'aria-label': `산전검사 지원금 4단계 기한 플로우차트 — 현재 ${label}`
  },
    S('defs', {},
      S('marker', { id: 'pre-arrow', viewBox: '0 0 10 10', refX: '8', refY: '5', markerWidth: '6', markerHeight: '6', orient: 'auto-start-reverse' },
        S('path', { d: 'M 1 1 L 9 5 L 1 9 z', class: 'diagram-arrow-head' }))),
    ...arrows.flatMap((lbl, i) => {
      const x1 = xs[i] + w + 2;
      const x2 = xs[i + 1] - 4;
      const mid = Math.round((x1 + x2) / 2);
      return [
        S('line', { x1: String(x1), y1: '66', x2: String(x2), y2: '66', class: i < stepIndex ? 'diagram-flow-line is-done' : 'diagram-flow-line', 'marker-end': 'url(#pre-arrow)' }),
        S('text', { x: String(mid), y: '18', 'text-anchor': 'middle', class: 'diagram-accent-text' }, lbl)
      ];
    }),
    ...steps.flatMap((st, i) => {
      const x = xs[i];
      const cx = x + w / 2;
      const isDone = i < stepIndex || (stepIndex === 3 && i === 3);
      const isActive = i === stepIndex && !isDone;
      const boxCls = isDone ? 'diagram-step-done' : (isActive ? 'diagram-step-accent' : 'diagram-step-box');
      return [
        S('rect', { x: String(x), y: '28', width: String(w), height: '82', rx: '12', class: boxCls, 'data-prenatal-step': String(i) }),
        S('text', { x: String(cx), y: '46', 'text-anchor': 'middle', class: 'diagram-accent-text' }, isDone ? `✓ ${st.num}` : (isActive ? `● ${st.num}` : st.num)),
        S('text', { x: String(cx), y: '66', 'text-anchor': 'middle', class: 'diagram-seat-title' }, st.title),
        S('text', { x: String(cx), y: '84', 'text-anchor': 'middle', class: 'diagram-subtext' }, st.sub1),
        S('text', { x: String(cx), y: '99', 'text-anchor': 'middle', class: 'diagram-subtext' }, st.sub2)
      ];
    })
  );

  return E('div', { class: 'diagram-card prenatal-flow-diagram', 'aria-label': '산전검사 지원금 신청·청구 기한 플로우차트' },
    E('div', { class: 'diagram-card-head' },
      E('strong', { class: 'small' }, '🩺 지원금 신청 · 검사 · 청구 기한 한눈에 보기'),
      E('div', { class: 'diagram-head-tools' },
        E('span', { class: 'spec-chip direct' }, label),
        diagramZoomBtn('prenatal-flow', '산전검사 지원금 기한 플로우', svg, onZoom))),
    diagramScrollHint(),
    E('div', { class: 'diagram-svg-wrap' }, svg));
}

export function computeMarriageBenefitStage(marriageRegDate = '', todayIso = '') {
  const regMs = isoToDayMs(marriageRegDate);
  if (!Number.isFinite(regMs)) {
    return { stepIndex: 0, label: '혼인신고일 입력 전', congratsStart: '', congratsEnd: '' };
  }
  const nowIso = todayIso || new Date().toISOString().slice(0, 10);
  const nowMs = isoToDayMs(nowIso);
  const congratsStart = addMonthsIso(marriageRegDate, 6);
  const congratsEnd = addMonthsIso(marriageRegDate, 18);
  const startMs = isoToDayMs(congratsStart);
  const endMs = isoToDayMs(congratsEnd);
  if (nowMs < regMs) {
    return { stepIndex: 0, label: `혼인신고 예정 (${marriageRegDate})`, congratsStart, congratsEnd };
  }
  if (nowMs < startMs) {
    return { stepIndex: 1, label: `신고 완료 · 축하금 ${congratsStart} 개시`, congratsStart, congratsEnd };
  }
  if (nowMs <= endMs) {
    return { stepIndex: 2, label: `결혼축하금 신청 가능 (~${congratsEnd})`, congratsStart, congratsEnd };
  }
  return { stepIndex: 3, label: '주거·보금자리 이자 지원 구간', congratsStart, congratsEnd };
}

export function renderMarriageBenefitFlowDiagram(marriageRegDate = '', { todayIso = '', onZoom } = {}) {
  const { stepIndex, label, congratsStart, congratsEnd } = computeMarriageBenefitStage(marriageRegDate, todayIso);
  const shortYm = iso => (iso ? iso.slice(2, 7).replace('-', '.') : '');
  const congratsWindow = congratsStart && congratsEnd ? `${shortYm(congratsStart)}~${shortYm(congratsEnd)}` : '신고 6~18개월 내 신청';
  const steps = [
    { num: '1단계', title: '혼인신고 접수', sub1: '순천시청 장명로 30', sub2: marriageRegDate ? `기준일 ${marriageRegDate}` : '성년 증인 2명 서명' },
    { num: '2단계', title: '증여·세액공제', sub1: '혼인증여 1억(부부3억)', sub2: '결혼세액공제 100만' },
    { num: '3단계', title: '순천 결혼축하금', sub1: congratsWindow, sub2: '200만 원 · 아이톡/센터' },
    { num: '4단계', title: '보금자리 이자', sub1: '월 최대 25만 원 지원', sub2: '버팀목·디딤돌 연계' }
  ];
  const arrows = ['📅 전후 2년', '⏱️ 6~18개월', '🏠 최대 36개월'];
  const xs = [10, 182, 354, 526];
  const w = 144;

  const svg = S('svg', {
    class: 'marriage-benefit-flow-svg',
    viewBox: '0 0 680 122',
    role: 'img',
    'aria-label': `혼인신고 및 신혼부부 혜택 4단계 기한 플로우차트 — 현재 ${label}`
  },
    S('defs', {},
      S('marker', { id: 'ben-arrow', viewBox: '0 0 10 10', refX: '8', refY: '5', markerWidth: '6', markerHeight: '6', orient: 'auto-start-reverse' },
        S('path', { d: 'M 1 1 L 9 5 L 1 9 z', class: 'diagram-arrow-head' }))),
    ...arrows.flatMap((lbl, i) => {
      const x1 = xs[i] + w + 2;
      const x2 = xs[i + 1] - 4;
      const mid = Math.round((x1 + x2) / 2);
      return [
        S('line', { x1: String(x1), y1: '66', x2: String(x2), y2: '66', class: i < stepIndex ? 'diagram-flow-line is-done' : 'diagram-flow-line', 'marker-end': 'url(#ben-arrow)' }),
        S('text', { x: String(mid), y: '18', 'text-anchor': 'middle', class: 'diagram-accent-text' }, lbl)
      ];
    }),
    ...steps.flatMap((st, i) => {
      const x = xs[i];
      const cx = x + w / 2;
      const isDone = i < stepIndex;
      const isActive = i === stepIndex;
      const boxCls = isDone ? 'diagram-step-done' : (isActive ? 'diagram-step-accent' : 'diagram-step-box');
      return [
        S('rect', { x: String(x), y: '28', width: String(w), height: '84', rx: '12', class: boxCls, 'data-benefit-step': String(i) }),
        S('text', { x: String(cx), y: '46', 'text-anchor': 'middle', class: 'diagram-accent-text' }, isDone ? `✓ ${st.num}` : (isActive ? `● ${st.num}` : st.num)),
        S('text', { x: String(cx), y: '66', 'text-anchor': 'middle', class: 'diagram-seat-title' }, st.title),
        S('text', { x: String(cx), y: '84', 'text-anchor': 'middle', class: 'diagram-subtext' }, st.sub1),
        S('text', { x: String(cx), y: '100', 'text-anchor': 'middle', class: 'diagram-subtext' }, st.sub2)
      ];
    })
  );

  return E('div', { class: 'diagram-card marriage-benefit-flow-diagram', 'aria-label': '혼인신고 및 신혼부부 지원금 4단계 기한 플로우차트' },
    E('div', { class: 'diagram-card-head' },
      E('strong', { class: 'small' }, '🏛️ 혼인신고 → 신혼부부 혜택 4단계 기한 플로우'),
      E('div', { class: 'diagram-head-tools' },
        E('span', { class: 'spec-chip direct' }, label),
        diagramZoomBtn('marriage-benefits', '혼인신고·혜택 4단계 기한 플로우', svg, onZoom))),
    diagramScrollHint(),
    E('div', { class: 'diagram-svg-wrap' }, svg));
}

export function renderHoneymoonBudgetRangeChart(trips = [], { tripQuotes = {}, tripSelected = '', onSelectTrip, onZoom } = {}) {
  const valid = (trips || []).filter(t => typeof t.budget === 'number' && t.budget > 0);
  if (!valid.length) return null;
  const quoteVal = q => (typeof q?.total === 'number' && q.total > 0)
    ? q.total
    : (typeof q?.airfare === 'number' && typeof q?.lodging === 'number' ? q.airfare + q.lodging : null);
  const allAmounts = valid.flatMap(t => {
    const q = quoteVal(tripQuotes?.[t.id]);
    return q ? [t.budget, q] : [t.budget];
  });
  const minAmt = Math.min(...allAmounts);
  const maxAmt = Math.max(...allAmounts);
  const floorMan = Math.max(0, Math.floor((minAmt - 300000) / 100000) * 10);
  const ceilMan = Math.ceil((maxAmt + 200000) / 100000) * 10;
  const spanMan = Math.max(20, ceilMan - floorMan);
  const xLeft = 176;
  const xRight = 544;
  const xW = xRight - xLeft;
  const toX = wonVal => Math.round(xLeft + (((wonVal / 10000) - floorMan) / spanMan) * xW);
  const rowH = 29;
  const h = 34 + valid.length * rowH + 10;

  const shortLabel = t => {
    const id = String(t.id || '');
    if (id === 'pkg-bohol-hana-henann-premier') return '프리미엄 · 헤난프리미어';
    if (id === 'pkg-bohol-hana-southpalms') return '스마트 · 사우스팜';
    if (id === 'pkg-bohol-hana-henann-alona') return '스탠다드 · 헤난알로나';
    if (id === 'pkg-bohol-hana-begrand') return '스탠다드 · 비그랜드';
    if (id === 'pkg-bohol-hana-airtel') return '에어텔+ · 세미자유';
    const m = String(t.title || '').match(/^\[([^\]]+)\]/);
    return m ? m[1].slice(0, 16) : String(t.title || t.id).slice(0, 14);
  };

  const rows = valid.map((t, i) => {
    const y = 32 + i * rowH;
    const barEnd = Math.max(xLeft + 18, toX(t.budget));
    const qAmt = quoteVal(tripQuotes?.[t.id]);
    const qX = qAmt ? toX(qAmt) : null;
    const isSel = tripSelected === t.id;
    const man = Math.round(t.budget / 10000).toLocaleString('ko-KR');
    const g = S('g', {
      class: 'diagram-range-row' + (isSel ? ' is-selected' : ''),
      role: onSelectTrip ? 'button' : null,
      tabindex: onSelectTrip ? '0' : null,
      'data-budget-range-trip': t.id
    },
      S('text', { x: '166', y: String(y + 13), 'text-anchor': 'end', class: 'diagram-label' }, (isSel ? '★ ' : '') + shortLabel(t)),
      S('rect', { x: String(xLeft), y: String(y + 2), width: String(xW), height: '14', rx: '7', class: 'diagram-bar-track' }),
      S('rect', { x: String(xLeft), y: String(y + 2), width: String(barEnd - xLeft), height: '14', rx: '7', class: isSel ? 'diagram-bar-selected' : 'diagram-bar-fill' }),
      qX ? S('polygon', { points: `${qX},${y + 1} ${qX + 6},${y + 9} ${qX},${y + 17} ${qX - 6},${y + 9}`, class: 'diagram-quote-diamond' }) : null,
      S('text', { x: String(xRight + 8), y: String(y + 13), class: 'diagram-seat-title' }, `${man}만${qAmt ? ` (실${Math.round(qAmt / 10000)}만)` : ''}`)
    );
    if (onSelectTrip) {
      const go = () => onSelectTrip(t.id);
      g.addEventListener('click', go);
      g.addEventListener('keydown', ev => { if (ev.key === 'Enter' || ev.key === ' ') { ev.preventDefault(); go(); } });
    }
    return g;
  });

  const svg = S('svg', {
    class: 'honeymoon-range-svg',
    viewBox: `0 0 640 ${h}`,
    role: 'img',
    'aria-label': `하나투어 보홀 4박 6일 패키지 계획예산 비교 차트 (${floorMan}만~${ceilMan}만 원)`
  },
    S('text', { x: String(xLeft), y: '18', class: 'diagram-subtext' }, `${floorMan}만`),
    S('text', { x: String(Math.round((xLeft + xRight) / 2)), y: '18', 'text-anchor': 'middle', class: 'diagram-subtext' }, `${Math.round((floorMan + ceilMan) / 2)}만`),
    S('text', { x: String(xRight), y: '18', 'text-anchor': 'end', class: 'diagram-subtext' }, `${ceilMan}만 원`),
    ...rows
  );

  return E('div', { class: 'diagram-card honeymoon-range-diagram', 'aria-label': '하나투어 보홀 패키지 예산 분포 비교 차트' },
    E('div', { class: 'diagram-card-head' },
      E('strong', { class: 'small' }, '📊 하나투어 보홀 4박 6일 패키지 2인 계획예산 분포 비교'),
      E('div', { class: 'diagram-head-tools' },
        E('span', { class: 'small muted' }, '막대 클릭 시 상세 이동 · ◆ 실견적'),
        diagramZoomBtn('honeymoon-range', '하나투어 보홀 패키지 예산 비교 차트', svg, onZoom))),
    diagramScrollHint(),
    E('div', { class: 'diagram-svg-wrap' }, svg));
}

export function renderAttireAreaDistChart(clusters = [], { activeArea = 'all', onSelectArea } = {}) {
  const valid = (clusters || []).filter(c => c.count > 0);
  const total = valid.reduce((sum, c) => sum + c.count, 0);
  if (!total) return null;
  const palette = ['is-c0', 'is-c1', 'is-c2', 'is-c3', 'is-c4', 'is-c5', 'is-c6'];
  return E('div', { class: 'attire-dist-strip', role: 'region', 'aria-label': '목포·순천 생활권별 한복·예복 매장 분포' },
    E('div', { class: 'attire-dist-head' },
      E('span', { class: 'small muted' }, '📊 생활권 분포 (클릭 시 바로 필터)'),
      activeArea !== 'all' ? E('button', {
        type: 'button',
        class: 'text-button small',
        onclick: () => onSelectArea?.('all')
      }, '전체 보기') : E('span', { class: 'small muted' }, `총 ${total}곳`)),
    E('div', { class: 'attire-dist-bar', role: 'group', 'aria-label': '생활권별 비율 막대' },
      ...valid.map((c, idx) => {
        const pct = Math.max(6, Math.round((c.count / total) * 100));
        const active = activeArea === c.id;
        return E('button', {
          type: 'button',
          class: `attire-dist-seg ${palette[idx % palette.length]}` + (active ? ' is-active' : ''),
          style: `flex: ${c.count} 1 ${pct}%`,
          'data-attire-dist-area': c.id,
          'aria-pressed': String(active),
          title: `${c.city} ${c.label}: ${c.count}곳 (${pct}%)`,
          onclick: () => onSelectArea?.(active ? 'all' : c.id)
        }, E('span', { class: 'attire-dist-seg-label' }, `${c.label.split('·')[0]} ${c.count}`));
      })));
}

