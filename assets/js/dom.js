import { safeUrl } from './content-core.js?v=wedding-features-106';

export const $ = selector => document.querySelector(selector);

export function E(tag, attributes = {}, ...children) {
  const node = document.createElement(tag);
  for (const [key, value] of Object.entries(attributes)) {
    if (value === undefined || value === null || value === false) continue;
    if (key.startsWith('on')) node.addEventListener(key.slice(2), value);
    else if (key === 'class') node.className = value;
    else if (key === 'text') node.textContent = value;
    else node.setAttribute(key, value === true ? '' : String(value));
  }
  for (const child of children.flat(Infinity)) {
    if (child !== undefined && child !== null && child !== false) {
      node.append(child instanceof Node ? child : document.createTextNode(String(child)));
    }
  }
  return node;
}

const SVG_NS = 'http://www.w3.org/2000/svg';
export function S(tag, attributes = {}, ...children) {
  const node = document.createElementNS(SVG_NS, tag);
  for (const [k, v] of Object.entries(attributes)) {
    if (v !== undefined && v !== null && v !== false) node.setAttribute(k, String(v));
  }
  for (const child of children.flat(Infinity)) {
    if (child !== undefined && child !== null && child !== false) {
      node.append(child instanceof Node ? child : document.createTextNode(String(child)));
    }
  }
  return node;
}

export const button = (label, action, className = 'button') => E('button', { type: 'button', class: className, onclick: action }, label);
export const linkButton = (label, href, quiet = false) => E('a', { class: 'button' + (quiet ? ' quiet' : ''), href }, label);

export function externalLink(label, url, className = 'text-button') {
  const href = safeUrl(url);
  return href ? E('a', { href, class: className, target: '_blank', rel: 'noopener noreferrer' }, label) : null;
}

const lazyStylesheets = new Map();
export function ensureStylesheet(href) {
  if (typeof document === 'undefined') return Promise.resolve();
  if (lazyStylesheets.has(href)) return lazyStylesheets.get(href);
  const ready = new Promise(resolve => {
    const link = document.createElement('link');
    link.rel = 'stylesheet';
    link.href = href;
    link.dataset.lazyCss = 'true';
    const done = () => { clearTimeout(timer); resolve(); };
    const timer = setTimeout(done, 4000);
    link.addEventListener('load', done, { once: true });
    link.addEventListener('error', done, { once: true });
    document.head.appendChild(link);
  });
  lazyStylesheets.set(href, ready);
  return ready;
}

export const COMPACT_FOLD_QUERY = '(max-width: 720px)';
const foldMemory = new Map();
let foldPrintHooked = false;

export function isCompactViewport() {
  return typeof window !== 'undefined' && typeof window.matchMedia === 'function' && window.matchMedia(COMPACT_FOLD_QUERY).matches;
}

function hookFoldPrinting() {
  if (foldPrintHooked || typeof window === 'undefined') return;
  foldPrintHooked = true;
  let reopened = [];
  window.addEventListener('beforeprint', () => {
    reopened = [...document.querySelectorAll('details.mobile-fold:not([open])')];
    for (const node of reopened) { node.dataset.printOpened = 'true'; node.open = true; }
  });
  window.addEventListener('afterprint', () => {
    for (const node of reopened) { node.open = false; delete node.dataset.printOpened; }
    reopened = [];
  });
}

// 모바일(≤720px)에서는 접힌 상태로, 데스크톱에서는 펼친 상태로 시작하는 접이식 블록.
// 사용자가 직접 펼치거나 접은 상태는 이 세션 동안 key별로 기억해 재렌더 후에도 유지한다.
export function mobileFold(key, summary, children, { className = '', summaryClass = '' } = {}) {
  hookFoldPrinting();
  const compact = isCompactViewport();
  const memKey = `${compact ? 'm' : 'd'}:${key}`;
  const node = E('details', { class: 'mobile-fold' + (className ? ` ${className}` : ''), 'data-fold-key': key });
  node.open = foldMemory.has(memKey) ? foldMemory.get(memKey) : !compact;
  node.append(
    E('summary', { class: 'mobile-fold-summary' + (summaryClass ? ` ${summaryClass}` : '') }, summary),
    E('div', { class: 'mobile-fold-body' }, children));
  node.addEventListener('toggle', () => {
    if (node.dataset.printOpened !== 'true') foldMemory.set(memKey, node.open);
  });
  return node;
}

export function image(src, alt, attrs = {}) {
  const href = safeUrl(src, { image: true });
  if (!href) return null;
  const node = E('img', { src: href, alt, loading: 'lazy', ...attrs });
  node.addEventListener('error', () => {
    node.hidden = true;
    node.parentElement?.appendChild(E('span', { class: 'small muted' }, '사진을 불러오지 못했습니다.'));
  }, { once: true });
  return node;
}

export function formatPartner(name, role) {
  if (!name) return '';
  return name.startsWith(role) ? name : `${role} ${name}`;
}

export function searchBox({ id, value = '', placeholder = '검색', ariaLabel = '검색', onInput, onClear }) {
  const input = E('input', { type: 'search', id, placeholder, 'aria-label': ariaLabel });
  input.value = value;
  const clearBtn = E('button', {
    type: 'button',
    class: 'search-clear-btn',
    'aria-label': `${ariaLabel} 지우기`,
    hidden: !value
  }, '×');
  const syncClear = () => { clearBtn.hidden = !input.value; };
  input.addEventListener('input', event => {
    syncClear();
    onInput?.(input.value, input, event);
  });
  clearBtn.addEventListener('click', () => {
    input.value = '';
    syncClear();
    if (onClear) onClear(input);
    else onInput?.('', input);
    input.focus({ preventScroll: true });
  });
  return {
    wrap: E('div', { class: 'search-box' }, input, clearBtn),
    input,
    clearBtn,
    syncClear
  };
}

export function downloadText(raw, filename, type) {
  const blob = new Blob([raw], { type });
  const url = URL.createObjectURL(blob);
  const a = E('a', { href: url, download: filename });
  document.body.appendChild(a);
  a.click();
  a.remove();
  setTimeout(() => URL.revokeObjectURL(url), 1000);
}

export function downloadJson(value, filename) {
  downloadText(JSON.stringify(value) + '\n', filename, 'application/json;charset=utf-8');
}

export function enhanceTablistKeyboard(tablistEl) {
  if (!tablistEl) return tablistEl;
  const syncRoving = () => {
    const tabs = [...tablistEl.querySelectorAll('[role="tab"]')];
    const activeIdx = Math.max(0, tabs.findIndex(t => t.getAttribute('aria-selected') === 'true'));
    tabs.forEach((tab, idx) => { tab.tabIndex = idx === activeIdx ? 0 : -1; });
  };
  syncRoving();
  tablistEl.addEventListener('keydown', event => {
    const tabs = [...tablistEl.querySelectorAll('[role="tab"]')];
    if (tabs.length < 2) return;
    const current = event.target?.closest?.('[role="tab"]');
    const idx = tabs.indexOf(current);
    if (idx < 0) return;
    let nextIdx = -1;
    if (event.key === 'ArrowRight') nextIdx = (idx + 1) % tabs.length;
    else if (event.key === 'ArrowLeft') nextIdx = (idx - 1 + tabs.length) % tabs.length;
    else if (event.key === 'Home') nextIdx = 0;
    else if (event.key === 'End') nextIdx = tabs.length - 1;
    if (nextIdx < 0 || nextIdx === idx) return;
    event.preventDefault();
    tabs[nextIdx].click();
  });
  return tablistEl;
}

let overflowMenusBound = false;
function ensureOverflowMenuListeners() {
  if (overflowMenusBound || typeof document === 'undefined') return;
  overflowMenusBound = true;
  document.addEventListener('click', event => {
    for (const openMenu of document.querySelectorAll('details.action-more-menu[open]')) {
      if (!openMenu.contains(event.target)) openMenu.open = false;
    }
  });
  document.addEventListener('keydown', event => {
    if (event.key !== 'Escape') return;
    for (const openMenu of document.querySelectorAll('details.action-more-menu[open]')) {
      openMenu.open = false;
      openMenu.querySelector('summary')?.focus({ preventScroll: true });
    }
  });
}

export function computeOverflowPosition({ summaryLeft, summaryRight, panelWidth, viewportWidth, margin = 12 }) {
  const rightAlignedLeft = summaryRight - panelWidth;
  const leftAlignedRight = summaryLeft + panelWidth;
  const rightFits = rightAlignedLeft >= margin && summaryRight <= viewportWidth - margin;
  const leftFits = summaryLeft >= margin && leftAlignedRight <= viewportWidth - margin;
  if (rightFits) return { align: 'right', shiftX: 0 };
  if (leftFits) return { align: 'left', shiftX: 0 };
  const rightClip = Math.max(0, margin - rightAlignedLeft) + Math.max(0, summaryRight - (viewportWidth - margin));
  const leftClip = Math.max(0, margin - summaryLeft) + Math.max(0, leftAlignedRight - (viewportWidth - margin));
  if (leftClip <= rightClip) {
    const clampedLeft = Math.max(margin, Math.min(summaryLeft, viewportWidth - margin - panelWidth));
    return { align: 'left', shiftX: Math.round(clampedLeft - summaryLeft) };
  }
  const clampedLeft = Math.max(margin, Math.min(rightAlignedLeft, viewportWidth - margin - panelWidth));
  return { align: 'right', shiftX: Math.round(clampedLeft - rightAlignedLeft) };
}

export function actionOverflowMenu(items = [], { label = '⋯ 더보기', ariaLabel = '추가 작업 메뉴', summaryClass = 'button quiet action-more-summary' } = {}) {
  const valid = (Array.isArray(items) ? items : []).filter(Boolean);
  if (!valid.length) return null;
  ensureOverflowMenuListeners();
  const details = E('details', { class: 'action-more-menu' });
  const summary = E('summary', { class: summaryClass, 'aria-label': ariaLabel }, label);
  const panel = E('div', { class: 'action-more-panel', role: 'menu' },
    valid.map(([itemLabel, action, opts = {}]) => {
      if (opts.href) {
        const link = E('a', {
          role: 'menuitem',
          class: 'action-more-item',
          href: opts.href,
          target: '_blank',
          rel: 'noopener noreferrer'
        }, itemLabel);
        link.addEventListener('click', () => { details.open = false; });
        return link;
      }
      const btn = E('button', {
        type: 'button',
        role: 'menuitem',
        class: 'action-more-item' + (opts.danger ? ' is-danger' : ''),
        disabled: Boolean(opts.disabled)
      }, itemLabel);
      btn.addEventListener('click', event => {
        details.open = false;
        action?.(event);
      });
      return btn;
    }));
  const positionPanel = () => {
    panel.classList.remove('is-align-left');
    panel.style.transform = '';
    const sr = summary.getBoundingClientRect();
    const pr = panel.getBoundingClientRect();
    const vw = document.documentElement.clientWidth || window.innerWidth || 390;
    const { align, shiftX } = computeOverflowPosition({
      summaryLeft: sr.left,
      summaryRight: sr.right,
      panelWidth: pr.width || 224,
      viewportWidth: vw
    });
    panel.classList.toggle('is-align-left', align === 'left');
    panel.style.transform = shiftX ? `translateX(${shiftX}px)` : '';
    panel.classList.remove('is-positioning');
  };
  summary.addEventListener('click', () => {
    if (!details.open) {
      panel.classList.add('is-positioning');
      queueMicrotask(() => {
        if (details.open) positionPanel();
        else panel.classList.remove('is-positioning');
      });
    }
  });
  details.addEventListener('toggle', () => {
    if (!details.open) {
      panel.classList.remove('is-positioning', 'is-align-left');
      panel.style.transform = '';
      return;
    }
    positionPanel();
  });
  details.append(summary, panel);
  return details;
}

export function triggerBlobDownload(blob, filename) {
  const url = URL.createObjectURL(blob);
  const a = E('a', { href: url, download: filename });
  document.body.appendChild(a);
  a.click();
  a.remove();
  setTimeout(() => URL.revokeObjectURL(url), 1500);
}

const FOCUSABLE_SELECTOR = 'a[href], button:not([disabled]), input:not([disabled]), select:not([disabled]), textarea:not([disabled]), summary, [tabindex]:not([tabindex="-1"])';

export function getFocusableElements(container) {
  if (!container?.querySelectorAll) return [];
  return [...container.querySelectorAll(FOCUSABLE_SELECTOR)].filter(el => {
    if (el.hidden || el.getAttribute?.('aria-hidden') === 'true') return false;
    if (typeof el.closest === 'function' && el.closest('[hidden]')) return false;
    return true;
  });
}

export function trapFocusKeydown(container, event, activeElement = typeof document !== 'undefined' ? document.activeElement : null) {
  if (!container || !event || event.key !== 'Tab') return false;
  const focusables = getFocusableElements(container);
  if (!focusables.length) {
    event.preventDefault?.();
    return true;
  }
  const first = focusables[0];
  const last = focusables[focusables.length - 1];
  const inContainer = typeof container.contains === 'function' ? container.contains(activeElement) : focusables.includes(activeElement);
  const onFocusable = focusables.includes(activeElement);
  if (event.shiftKey) {
    if (!inContainer || !onFocusable || activeElement === first) {
      event.preventDefault?.();
      last.focus?.({ preventScroll: true });
      return true;
    }
    return false;
  }
  if (!inContainer || activeElement === last) {
    event.preventDefault?.();
    first.focus?.({ preventScroll: true });
    return true;
  }
  return false;
}


