import assert from 'node:assert/strict';
import { spawn, execFileSync } from 'node:child_process';
import { access, mkdtemp, rm } from 'node:fs/promises';
import os from 'node:os';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

const ROOT = fileURLToPath(new URL('../', import.meta.url));
const IS_DIST = process.argv.includes('--dist') || process.env.E2E_TARGET === 'dist';
const SERVE_ROOT = IS_DIST ? path.join(ROOT, 'dist') : ROOT;
const PORT = Number(process.env.E2E_PORT || (IS_DIST ? 4180 : 4179));
const CDP_PORT = Number(process.env.E2E_CDP_PORT || (IS_DIST ? 9340 : 9339));
const BASE = `http://127.0.0.1:${PORT}/Wedding/`;

if (IS_DIST) {
  await access(path.join(SERVE_ROOT, 'index.html')).catch(() => {
    throw new Error('dist/index.html not found. Run `npm run build` before `npm run e2e:dist`.');
  });
}

async function findChromeBinary() {
  const candidates = [
    process.env.CHROME_BIN,
    '/usr/bin/google-chrome',
    '/usr/bin/google-chrome-stable',
    '/usr/bin/chromium',
    '/usr/bin/chromium-browser',
    '/snap/bin/chromium'
  ].filter(Boolean);
  for (const bin of candidates) {
    try { await access(bin); return bin; } catch {}
  }
  for (const name of ['google-chrome', 'google-chrome-stable', 'chromium', 'chromium-browser']) {
    try {
      const resolved = execFileSync('which', [name], { encoding: 'utf8' }).trim();
      if (resolved) return resolved;
    } catch {}
  }
  throw new Error('Headless Chrome/Chromium binary not found. Set CHROME_BIN to run E2E smoke tests.');
}

const chromeBin = await findChromeBinary();

const server = spawn(process.execPath, ['scripts/serve.mjs'], {
  cwd: ROOT,
  env: { ...process.env, PORT: String(PORT), SITE_ROOT: SERVE_ROOT },
  stdio: ['ignore', 'pipe', 'pipe']
});

await new Promise((resolve, reject) => {
  const timer = setTimeout(() => reject(new Error('Dev server startup timeout')), 10000);
  server.stdout.on('data', chunk => {
    if (String(chunk).includes('Local:')) { clearTimeout(timer); resolve(); }
  });
  server.stderr.on('data', chunk => process.stderr.write(chunk));
  server.on('exit', code => { clearTimeout(timer); reject(new Error(`Dev server exited unexpectedly (${code})`)); });
});

let activeChrome = null;
const tempDirs = [];

async function launchChromeAndWaitForCdp() {
  let lastError;
  for (let attempt = 1; attempt <= 2; attempt++) {
    const dir = await mkdtemp(path.join(os.tmpdir(), 'wedding-e2e-'));
    tempDirs.push(dir);
    let stderrText = '';
    let exitInfo = null;
    const proc = spawn(chromeBin, [
      '--headless=new',
      '--no-sandbox',
      '--disable-gpu',
      '--disable-dev-shm-usage',
      '--no-first-run',
      '--no-default-browser-check',
      '--disable-extensions',
      '--disable-background-networking',
      '--autoplay-policy=no-user-gesture-required',
      '--remote-debugging-address=127.0.0.1',
      `--remote-debugging-port=${CDP_PORT}`,
      `--user-data-dir=${dir}`,
      'about:blank'
    ], { stdio: ['ignore', 'pipe', 'pipe'] });
    activeChrome = proc;
    proc.stderr.on('data', chunk => {
      stderrText = (stderrText + String(chunk)).slice(-2000);
    });
    proc.on('exit', (code, signal) => {
      exitInfo = { code, signal };
    });

    try {
      for (let i = 0; i < 150; i++) {
        if (exitInfo) {
          throw new Error(`Chrome exited early (code=${exitInfo.code}, signal=${exitInfo.signal})`);
        }
        try {
          const res = await fetch(`http://127.0.0.1:${CDP_PORT}/json/version`);
          if (res.ok) {
            // Open a dedicated tab rather than attaching to the startup about:blank target,
            // which Chrome may replace while it finishes booting.
            const created = await fetch(`http://127.0.0.1:${CDP_PORT}/json/new?about:blank`, { method: 'PUT' }).catch(() => null);
            if (created?.ok) {
              const target = await created.json();
              if (target?.webSocketDebuggerUrl) return target.webSocketDebuggerUrl;
            }
            const list = await (await fetch(`http://127.0.0.1:${CDP_PORT}/json/list`)).json();
            const target = list.find(t => t.type === 'page' && t.webSocketDebuggerUrl);
            if (target) return target.webSocketDebuggerUrl;
          }
        } catch {}
        await new Promise(r => setTimeout(r, 200));
      }
      throw new Error('Chrome CDP endpoint did not become ready');
    } catch (err) {
      lastError = new Error(
        `${err.message} (attempt ${attempt}/2${exitInfo ? `, exit=${exitInfo.code}/${exitInfo.signal}` : ''})${stderrText.trim() ? `\nChrome stderr:\n${stderrText.trim()}` : ''}`
      );
      try { proc.kill('SIGKILL'); } catch {}
      activeChrome = null;
    }
  }
  throw lastError;
}

class CDP {
  constructor(wsUrl) {
    this.ws = new WebSocket(wsUrl);
    this.id = 0;
    this.pending = new Map();
    this.listeners = new Map();
    this.ready = new Promise((resolve, reject) => {
      this.ws.addEventListener('open', resolve);
      this.ws.addEventListener('error', reject);
    });
    this.ws.addEventListener('close', () => {
      for (const [id, p] of this.pending) {
        clearTimeout(p.timer);
        p.reject(new Error(`CDP socket closed before reply to ${p.method} (#${id})`));
      }
      this.pending.clear();
    });
    this.ws.addEventListener('message', ev => {
      const msg = JSON.parse(String(ev.data));
      if (msg.id) {
        const p = this.pending.get(msg.id);
        if (!p) return;
        this.pending.delete(msg.id);
        clearTimeout(p.timer);
        if (msg.error) p.reject(new Error(msg.error.message));
        else p.resolve(msg.result);
      } else if (msg.method) {
        for (const fn of this.listeners.get(msg.method) || []) fn(msg.params);
      }
    });
  }
  on(method, fn) {
    if (!this.listeners.has(method)) this.listeners.set(method, []);
    this.listeners.get(method).push(fn);
  }
  async send(method, params = {}, timeoutMs = 20000) {
    await this.ready;
    const id = ++this.id;
    return new Promise((resolve, reject) => {
      const timer = setTimeout(() => {
        this.pending.delete(id);
        reject(new Error(`CDP command timeout after ${timeoutMs}ms: ${method}`));
      }, timeoutMs);
      this.pending.set(id, { resolve, reject, timer, method });
      this.ws.send(JSON.stringify({ id, method, params }));
    });
  }
  async eval(expr) {
    const res = await this.send('Runtime.evaluate', { expression: expr, awaitPromise: true, returnByValue: true, userGesture: true });
    if (res.exceptionDetails) throw new Error(res.exceptionDetails.text + ' ' + (res.exceptionDetails.exception?.description || ''));
    return res.result.value;
  }
  async waitFor(fnExpr, timeout = 10000) {
    const start = Date.now();
    while (Date.now() - start < timeout) {
      try {
        const ok = await this.eval(`Boolean((${fnExpr})())`);
        if (ok) return;
      } catch (err) {
        const msg = String(err?.message || '');
        if (!/Inspected target navigated or closed|Execution context was destroyed|Cannot find context/i.test(msg)) {
          throw err;
        }
      }
      await new Promise(r => setTimeout(r, 100));
    }
    throw new Error(`waitFor timeout: ${fnExpr}`);
  }
  async close() {
    try { this.ws.close(); } catch {}
  }
}

async function connectCdpWithRetry() {
  let lastError;
  for (let attempt = 1; attempt <= 2; attempt++) {
    const wsUrl = await launchChromeAndWaitForCdp();
    const client = new CDP(wsUrl);
    try {
      await client.send('Page.enable', {}, 10000);
      await client.send('Runtime.enable', {}, 10000);
      await client.send('Network.enable', {}, 10000);
      const probe = await client.eval('1 + 1');
      if (probe !== 2) throw new Error(`CDP probe returned ${probe}`);
      return client;
    } catch (err) {
      lastError = new Error(`CDP attach failed (attempt ${attempt}/2): ${err.message}`);
      await client.close();
      try { activeChrome?.kill('SIGKILL'); } catch {}
      activeChrome = null;
      await new Promise(r => setTimeout(r, 600));
    }
  }
  throw lastError;
}

let cdp;
try {
  cdp = await connectCdpWithRetry();

  const consoleErrors = [];
  const requestedUrls = [];
  cdp.on('Runtime.exceptionThrown', p => consoleErrors.push('EXCEPTION: ' + (p.exceptionDetails?.exception?.description || p.exceptionDetails?.text)));
  cdp.on('Runtime.consoleAPICalled', p => {
    if (p.type === 'error') consoleErrors.push('CONSOLE: ' + p.args.map(a => a.value ?? a.description).join(' '));
  });
  cdp.on('Network.requestWillBeSent', p => requestedUrls.push(p.request.url));
  cdp.on('Page.javascriptDialogOpening', () => {
    cdp.send('Page.handleJavaScriptDialog', { accept: true }).catch(() => {});
  });

  const setViewport = async (width, height) => {
    await cdp.send('Emulation.setDeviceMetricsOverride', { width, height, deviceScaleFactor: 1, mobile: width < 500 });
  };
  const waitForLoadEvent = (timeoutMs = 8000) => new Promise(resolve => {
    const once = () => {
      clearTimeout(timer);
      const list = cdp.listeners.get('Page.loadEventFired') || [];
      const i = list.indexOf(once);
      if (i >= 0) list.splice(i, 1);
      resolve();
    };
    const timer = setTimeout(once, timeoutMs);
    cdp.on('Page.loadEventFired', once);
  });
  const appReadyExpr = `() => document.querySelector('#main')?.getAttribute('aria-busy') === 'false' && !document.querySelector('.loading-state')`;
  const goto = async url => {
    for (let attempt = 1; attempt <= 2; attempt++) {
      const loaded = waitForLoadEvent(6000);
      await cdp.send('Page.navigate', { url });
      await loaded;
      try {
        await cdp.waitFor(appReadyExpr);
        break;
      } catch (err) {
        // A cold Chrome profile occasionally misses the first app boot; navigate once more before failing.
        if (attempt === 2 || !/waitFor timeout/.test(String(err?.message))) throw err;
      }
    }
    await new Promise(r => setTimeout(r, 150));
  };
  const reload = async () => {
    const loaded = waitForLoadEvent(10000);
    await cdp.send('Page.reload');
    await loaded;
    await cdp.waitFor(appReadyExpr);
    await new Promise(r => setTimeout(r, 150));
  };

  // 1. Guest mode: lightweight boot, dark-theme immunity, petals toggle, Scroll-Spy dock, 390px zero overflow
  await setViewport(390, 844);
  await goto(BASE + '?view=guest#/invitation');
  await cdp.eval(`localStorage.setItem('wedding:v1:theme', 'dark')`);
  requestedUrls.length = 0;
  await reload();
  const guestText = await cdp.eval(`document.querySelector('#main').innerText`);
  assert(guestText.includes('김희엽') && guestText.includes('유미혜'), 'Guest invitation must render couple names');
  assert.equal(await cdp.eval(`document.querySelector('#manage-content').hidden`), true, 'Guest mode hides manage button');
  assert.equal(await cdp.eval(`document.querySelector('#global-search-btn').hidden`), true, 'Guest mode hides global search button');
  assert.equal(await cdp.eval(`document.querySelector('#theme-toggle-btn').hidden`), true, 'Guest mode hides theme toggle button');
  assert.equal(await cdp.eval(`document.querySelector('#planner-bottom-dock').hidden`), true, 'Guest mode hides planner mobile bottom dock');
  assert.equal(await cdp.eval(`document.body.classList.contains('is-guest-compact-nav') && document.querySelector('#mobile-menu-btn').hidden`), true, 'Guest mode with <=2 visible routes must use compact 1-row nav without redundant menu button');
  const guestHdrH = await cdp.eval(`Math.round(document.querySelector('.site-header').getBoundingClientRect().height)`);
  assert(guestHdrH <= 62, `Compact guest mobile header must stay <=62px (single row), got: ${guestHdrH}px`);
  assert.equal(await cdp.eval(`Math.round(document.querySelector('.main-nav a:not([hidden])')?.getBoundingClientRect().height || 0) >= 36`), true, 'Guest mobile nav links must meet 36px tap height');
  assert.equal(await cdp.eval(`document.documentElement.classList.contains('is-dark-theme') || document.body.classList.contains('is-dark-theme')`), false, 'Guest mode must NEVER activate dark theme');
  assert(requestedUrls.some(u => u.includes('/data/guest-site.json')), 'Guest mode must load guest-site.json');
  assert(!requestedUrls.some(u => u.includes('/data/site.json') || u.includes('/data/planner-site.json') || u.includes('/data/honeymoon-archive.json')), 'Guest mode must NOT load full site.json, planner-site.json, or honeymoon-archive.json');
  assert(!requestedUrls.some(u => u.includes('planner.css')), 'Guest mode must NOT load planner.css');
  assert(!requestedUrls.some(u => u.includes('Paperlogy-6SemiBold.woff2') || u.includes('SUITE-Medium.woff2')), 'Guest mode must NOT download trimmed mobile font weights');
  assert(!requestedUrls.some(u => u.includes('SUITE-SemiBold.woff2')), 'Guest mode must NOT download SUITE-SemiBold.woff2 (planner-only @font-face since v88)');
  assert(!requestedUrls.some(u => u.includes('travel.css')), 'Guest mode must NOT load the lazy travel.css');
  assert(!requestedUrls.some(u => u.includes('attire-data.js') || u.includes('attire-ui.js') || u.includes('bohol-direct-data.js') || u.includes('bohol-direct-ui.js') || u.includes('cebu-guide-data.js') || u.includes('travel-filters.js') || u.includes('youtube-ui.js') || u.includes('charts.js') || u.includes('search-ui.js') || u.includes('planning.js') || u.includes('ledger.js') || u.includes('preferences.js') || u.includes('home-dashboard-ui.js') || u.includes('manager-ui.js') || u.includes('sync-code.js') || u.includes('couple-sync-ui.js') || u.includes('field-ops-ui.js') || u.includes('bgm.js') || u.includes('photo-viewer.js') || u.includes('story-album-ui.js') || u.includes('travel.js') || /\/content\.js(?:\?|$)/.test(u) || u.includes('invitation-card-export.js') || u.includes('invitation-tools-ui.js') || u.includes('guide-print.js') || u.includes('cebu-guide.js') || u.includes('dest-deep-guides.js') || u.includes('deep-guide-') || u.includes('studios.json')), 'Guest mode must NOT load planner JS, attire-data/ui, bohol-direct-data/ui, cebu-guide-data/ui, travel-filters/youtube-ui, travel.js, guide-print.js, dest-deep-guides.js, deep-guide chunks, full content.js, invitation-tools-ui.js, invitation-card-export.js, deferred bgm/photo/story JS, or studios.json on initial boot');
  if (IS_DIST) {
    const ogTitle = await cdp.eval(`document.querySelector('meta[property="og:title"]')?.getAttribute('content') || ''`);
    assert(ogTitle.includes('김희엽') && ogTitle.includes('유미혜'), `dist/index.html must inject couple names into og:title, got: ${ogTitle}`);
    const cssRes = await fetch(BASE + 'assets/css/app.css');
    const cssBytes = Buffer.byteLength(await cssRes.text(), 'utf8');
    assert(cssRes.ok && cssBytes < 68000, `dist/assets/css/app.css must be served lean & minified (<68KB), got: ${cssBytes}`);
  }
  assert.equal(await cdp.eval(`Boolean(document.querySelector('h1.invitation-title'))`), true, 'Guest invitation must render semantic h1.invitation-title');
  assert.equal(await cdp.eval(`Math.round(document.querySelector('.invitation-text-btn')?.getBoundingClientRect().height || 0) >= 36`), true, 'Guest invitation topbar buttons must meet 36px mobile tap height');
  assert.equal(await cdp.eval(`[...document.querySelectorAll('.invitation-share-foot button')].some(b => b.textContent.includes('예식 요약 복사'))`), true, 'Guest invitation must include wedding summary copy button');
  const petalsBtnText = await cdp.eval(`document.querySelector('.invitation-petals-btn')?.textContent?.trim()`);
  const textBtnText = await cdp.eval(`document.querySelector('.invitation-text-btn:not(.invitation-petals-btn)')?.textContent?.trim()`);
  assert(petalsBtnText && petalsBtnText.includes('🌸'), `Petals button must show flower label, got: ${petalsBtnText}`);
  assert.equal(textBtnText, '가+ 크게', `Large-text button must show 가+ 크게, got: ${textBtnText}`);
  assert.equal(await cdp.eval(`document.querySelector('.invitation-bgm-preset-btn')?.hidden`), true, 'BGM preset chip hidden until BGM starts');
  await cdp.eval(`document.querySelector('.invitation-text-btn:not(.invitation-petals-btn)').click()`);
  assert.equal(await cdp.eval(`document.querySelector('.invitation-text-btn:not(.invitation-petals-btn)')?.textContent?.trim()`), '가- 보통', 'Large-text click updates large-text label only');
  assert(await cdp.eval(`document.querySelector('.invitation-petals-btn')?.textContent?.includes('🌸')`), 'Large-text click must NOT overwrite petals button');
  await cdp.eval(`document.querySelector('.invitation-text-btn:not(.invitation-petals-btn)').click()`);
  const petalsBefore = await cdp.eval(`document.querySelector('.invitation-petals-layer').hidden`);
  await cdp.eval(`document.querySelector('.invitation-petals-btn').click()`);
  const petalsAfter = await cdp.eval(`document.querySelector('.invitation-petals-layer').hidden`);
  assert.notEqual(petalsAfter, petalsBefore, 'Petals toggle must switch layer visibility');
  const dockTargets = await cdp.eval(`[...document.querySelectorAll('.guest-dock-btn[data-dock-target]')].map(b => b.dataset.dockTarget)`);
  assert(dockTargets.includes('inv-sec-schedule') && dockTargets.includes('inv-sec-location'), 'Guest quick dock must include Scroll-Spy targets');
  assert.equal(await cdp.eval(`Boolean(document.querySelector('.guest-quick-dock .guest-dock-text-btn'))`), true, 'Guest quick dock must always include Large Text toggle button');
  assert.equal(await cdp.eval(`document.documentElement.scrollWidth <= window.innerWidth`), true, 'Guest mobile zero overflow');
  assert.equal(await cdp.eval(`document.querySelectorAll('.invitation-map-actions .button').length === 5 && document.querySelector('.invitation-map-actions')?.innerText.includes('티맵 길안내')`), true, 'Guest invitation must show unified 5-button map nav bar including T map');
  await cdp.waitFor(`() => document.querySelectorAll('.invitation-extra-guides .invitation-guide-item').length >= 3 && document.querySelector('.invitation-extra-guides')?.innerText.includes('59·100·101')`);
  await cdp.waitFor(`() => { const img = document.querySelector('.invitation-venue-map-img'); return Boolean(img && img.complete && img.naturalWidth >= 800 && img.src.includes('venue-map.png')); }`);
  await cdp.eval(`document.querySelector('.invitation-venue-map-btn').click()`);
  await cdp.waitFor(`() => document.querySelector('#editor-dialog')?.open && Boolean(document.querySelector('#editor-body .photo-viewer img[src*="venue-map.png"]')) && Boolean(document.querySelector('#editor-body .photo-viewer .photo-download-btn'))`);
  await cdp.eval(`document.querySelector('#close-dialog').click()`);
  await cdp.waitFor(`() => !document.querySelector('#editor-dialog')?.open`);
  await cdp.eval(`localStorage.removeItem('wedding:v1:theme')`);
  console.log('E2E PASS 1/8: Guest lightweight lazy-boot (no travel/content/PNG-export/BGM), venue map image+zoom, font diet, dark-theme immunity, semantic H1, 36px taps, 390px OK');

  // 2. Mobile 390px/360px header, overflow & menu focus-trap guards + Desktop planner Home, 2-group nav, Couple Sync, Dark Theme, Global Search
  await setViewport(390, 844);
  requestedUrls.length = 0;
  await goto(BASE + '#/home');
  assert(requestedUrls.some(u => u.includes('/data/planner-site.json')), 'Planner boot must load lightweight planner-site.json');
  assert(!requestedUrls.some(u => u.includes('/data/site.json') || u.includes('/data/honeymoon-archive.json')), 'Planner boot must NOT eagerly fetch full 263KB site.json or honeymoon-archive.json');
  assert(requestedUrls.some(u => u.includes('planner.css')), 'Planner mode must load planner.css');
  assert(!requestedUrls.some(u => u.includes('travel.css')), 'Planner home must NOT load honeymoon-only travel.css');
  assert(/^\d+px$/.test(await cdp.eval(`document.documentElement.style.getPropertyValue('--site-header-h')`)), 'app.js must publish --site-header-h for sticky offsets');
  const mobHomeGuard = await cdp.eval(`(() => {
    const hdrH = Math.round(document.querySelector('.site-header').getBoundingClientRect().height);
    const m = document.querySelector('.action-more-menu');
    return new Promise(resolve => {
      let settled = false;
      const done = () => {
        if (settled) return;
        settled = true;
        requestAnimationFrame(() => {
          const pr = m.querySelector('.action-more-panel').getBoundingClientRect();
          m.open = false;
          resolve({
            hdrH,
            clipped: pr.left < 0 || pr.right > window.innerWidth,
            left: Math.round(pr.left),
            right: Math.round(pr.right),
            innerWidth: window.innerWidth
          });
        });
      };
      m.addEventListener('toggle', done, { once: true });
      setTimeout(done, 500);
      m.querySelector('summary').click();
    });
  })()`);
  assert(mobHomeGuard.hdrH <= 64, `Mobile planner sticky header must stay <=64px (single top row), got: ${mobHomeGuard.hdrH}`);
  assert.equal(mobHomeGuard.clipped, false, `Mobile overflow menu dropdown must never clip off-screen (left=${mobHomeGuard.left}, right=${mobHomeGuard.right}, vw=${mobHomeGuard.innerWidth})`);
  const mobMenuTrap = await cdp.eval(`(() => {
    const btn = document.querySelector('#mobile-menu-btn');
    const sheet = document.querySelector('#mobile-menu-sheet');
    const mainEl = document.querySelector('#main');
    btn.focus();
    btn.click();
    const openInert = Boolean(mainEl.inert) && !sheet.hidden;
    const links = [...sheet.querySelectorAll('a[href], button:not([disabled])')];
    const first = links[0], last = links[links.length - 1];
    // Shift+Tab from heading should wrap to last focusable item inside sheet
    document.dispatchEvent(new KeyboardEvent('keydown', { key: 'Tab', shiftKey: true, bubbles: true, cancelable: true }));
    const wrappedToLast = document.activeElement === last;
    // Tab from last item should wrap to first focusable item inside sheet
    document.dispatchEvent(new KeyboardEvent('keydown', { key: 'Tab', bubbles: true, cancelable: true }));
    const wrappedToFirst = document.activeElement === first;
    // Escape closes sheet, clears inert, and restores focus to triggering button
    document.dispatchEvent(new KeyboardEvent('keydown', { key: 'Escape', bubbles: true, cancelable: true }));
    return {
      openInert,
      wrappedToLast,
      wrappedToFirst,
      closedClean: sheet.hidden && !mainEl.inert,
      restoredId: document.activeElement?.id || ''
    };
  })()`);
  assert.equal(mobMenuTrap.openInert, true, 'Mobile menu sheet must open and mark background main inert');
  assert.equal(mobMenuTrap.wrappedToLast, true, 'Shift+Tab inside mobile menu sheet must wrap to last item');
  assert.equal(mobMenuTrap.wrappedToFirst, true, 'Tab from last item inside mobile menu sheet must wrap to first item');
  assert.equal(mobMenuTrap.closedClean, true, 'Escape must close mobile menu sheet and clear inert');
  assert.equal(mobMenuTrap.restoredId, 'mobile-menu-btn', 'Closing mobile menu sheet must restore focus to triggering button');
  await setViewport(360, 780);
  await new Promise(r => setTimeout(r, 80));
  const mob360Guard = await cdp.eval(`(() => {
    const b = document.querySelector('.brand').getBoundingClientRect();
    const s = document.querySelector('.brand > span');
    const a = document.querySelector('.header-actions').getBoundingClientRect();
    return { wrapped: Math.abs(b.top - a.top) > 15, truncated: s.scrollWidth > s.clientWidth + 1, overflow: document.documentElement.scrollWidth - window.innerWidth };
  })()`);
  assert.equal(mob360Guard.wrapped, false, '360px header must stay single top row');
  assert.equal(mob360Guard.truncated, false, '360px brand title must not truncate');
  assert.equal(mob360Guard.overflow, 0, '360px zero horizontal overflow');

  await setViewport(1280, 900);
  await new Promise(r => setTimeout(r, 80));
  assert.equal(await cdp.eval(`Boolean(document.querySelector('.main-nav .nav-group-sep')) && !document.querySelector('.main-nav .nav-group-sep').hidden`), true, 'Planner desktop nav shows group separator');
  const desktopNavOverflow = await cdp.eval(`(() => { const n = document.querySelector('.main-nav'); return n ? Math.max(0, n.scrollWidth - n.clientWidth) : -1; })()`);
  assert.equal(desktopNavOverflow, 0, `Desktop 1280px planner nav must fit 10 tabs in 1 row with 0px overflow, got: ${desktopNavOverflow}px`);
  assert.equal(await cdp.eval(`Boolean(document.querySelector('.hero.is-planner-compact'))`), true, 'Planner home uses compact command hero');
  assert.equal(await cdp.eval(`document.querySelectorAll('.dashboard-grid .dashboard-card').length`), 6, 'Planner home dashboard renders balanced 6 cards (3x2)');
  assert.equal(await cdp.eval(`document.querySelectorAll('.home-section-nav .home-jump-chip').length`), 5, 'Home quick-jump nav renders 5 chips');
  assert(await cdp.eval(`Boolean(document.querySelector('#home-phase-focus.phase-focus-card'))`), 'Phase focus card renders');
  assert.equal(await cdp.eval(`document.querySelectorAll('.checklist-stage-details[open]').length`), 1, 'Only focus checklist stage open by default');
  // Test Round 9 actionOverflowMenu open + Escape close
  await cdp.eval(`document.querySelector('.action-more-menu summary').click()`);
  await cdp.waitFor(`() => document.querySelector('.action-more-menu')?.open === true`);
  await cdp.eval(`document.dispatchEvent(new KeyboardEvent('keydown', { key: 'Escape', bubbles: true }))`);
  await cdp.waitFor(`() => document.querySelector('.action-more-menu')?.open === false`);
  // Test Round 9 + v93 Couple Sync modal & rollback restore card render cleanly
  await cdp.eval(`localStorage.setItem('wedding:v1:prefRollback', JSON.stringify({ savedAt: Date.now(), reason: '2인 동기화 병합 직전', preferences: { favorites: [], notes: {}, tripFavorites: [], tripCompare: [] } }))`);
  await cdp.eval(`[...document.querySelectorAll('button')].find(b => b.textContent.includes('2인 동기화')).click()`);
  await cdp.waitFor(`() => document.querySelector('#editor-dialog').open && Boolean(document.querySelector('#couple-sync-paste')) && Boolean(document.querySelector('.couple-sync-rollback-card'))`);
  await cdp.eval(`localStorage.removeItem('wedding:v1:prefRollback')`);
  await cdp.eval(`document.querySelector('#close-dialog').click()`);
  await cdp.waitFor(`() => !document.querySelector('#editor-dialog').open`);
  await cdp.eval(`[...document.querySelectorAll('button')].find(b => b.textContent === '전체 4단계 펼치기').click()`);
  await cdp.waitFor(`() => document.querySelectorAll('.checklist-stage-details[open]').length === 4`);
  await cdp.eval(`[...document.querySelectorAll('button')].find(b => b.textContent === '현재 시기만 펼치기').click()`);
  await cdp.waitFor(`() => document.querySelectorAll('.checklist-stage-details[open]').length === 1`);

  await cdp.eval(`document.querySelector('#theme-toggle-btn').click()`);
  assert.equal(await cdp.eval(`document.documentElement.classList.contains('is-dark-theme') && document.body.classList.contains('is-dark-theme')`), true, 'Dark theme activates on html & body');
  await reload();
  assert.equal(await cdp.eval(`document.documentElement.classList.contains('is-dark-theme') && document.body.classList.contains('is-dark-theme')`), true, 'Dark theme persists across reload without FOUC');

  // Verify modal focus return on close before navigating with Global Search
  await cdp.eval(`document.querySelector('#global-search-btn').click()`);
  await cdp.waitFor(`() => document.querySelector('#editor-dialog').open && Boolean(document.querySelector('#global-search-input'))`);
  await cdp.eval(`document.querySelector('#close-dialog').click()`);
  await cdp.waitFor(`() => !document.querySelector('#editor-dialog').open`);
  assert.equal(await cdp.eval(`document.activeElement?.id`), 'global-search-btn', 'Closing modal must restore focus to triggering button');

  await cdp.eval(`document.querySelector('#global-search-btn').click()`);
  await cdp.waitFor(`() => document.querySelector('#editor-dialog').open && Boolean(document.querySelector('#global-search-input'))`);
  assert.equal(await cdp.eval(`document.querySelector('.global-search-count')?.innerText.includes('세부·보홀 5개 패키지')`), true, 'Global Search summary must dynamically report 세부·보홀 5개 패키지');
  await cdp.eval(`(() => { const inp = document.querySelector('#global-search-input'); inp.value = '와이키키'; inp.dispatchEvent(new Event('input', { bubbles: true })); })()`);
  await cdp.waitFor(`() => document.querySelectorAll('.global-search-item').length === 0`);
  await cdp.eval(`(() => { const inp = document.querySelector('#global-search-input'); inp.value = '크림슨'; inp.dispatchEvent(new Event('input', { bubbles: true })); })()`);
  await cdp.waitFor(`() => [...document.querySelectorAll('.global-search-item')].some(b => b.querySelector('strong')?.textContent.includes('크림슨'))`);
  await cdp.eval(`[...document.querySelectorAll('.global-search-item')].find(b => b.querySelector('strong')?.textContent.includes('크림슨')).click()`);
  await cdp.waitFor(`() => !document.querySelector('#editor-dialog').open && document.querySelector('#main')?.dataset.renderedRoute === 'honeymoon' && !document.querySelector('.loading-state')`);
  console.log('E2E PASS 2/8: Home scroll diet, 2-group nav, Overflow menu, Couple Sync modal, Dark Theme persistence, Global Search (Cebu+Bohol confirmed) OK');

  // 3. Honeymoon v89: Slim Header + 4-KPI Board + Quick Modals + 3-Mode Workspace + 5 Cebu+Bohol Package Matrix + 35-Trip Archive + 14 Resorts + 6-Day Strips
  // Pass 2 clicked '크림슨' in Global Search -> auto-switched directly to 'plans' workspace mode (default: 5-package one-glance matrix table)!
  await cdp.waitFor(`() => document.querySelectorAll('.cebu-kpi-card').length === 4 && document.querySelector('[data-honeymoon-mode="plans"]')?.getAttribute('aria-selected') === 'true' && document.querySelectorAll('.cebu-plans-matrix-table tbody tr').length === 5`);
  assert.equal(await cdp.eval(`document.querySelector('.honeymoon-mode-tabs')?.getAttribute('role')`), 'tablist', '.honeymoon-mode-tabs must use role="tablist"');
  assert.equal(await cdp.eval(`document.querySelectorAll('.honeymoon-mode-tab').length`), 4, 'Honeymoon workspace must expose 4 top-level modes (plans/bohol/guide/tools)');
  assert.equal(await cdp.eval(`Boolean(document.querySelector('.page-header.honeymoon-slim-header'))`), true, 'Honeymoon page header must use slim variant');
  assert.equal(await cdp.eval(`Boolean(document.querySelector('.core-guide-tabs'))`), false, 'Multi-region 4-destination switcher must be hidden after Cebu+Bohol confirmation');
  assert.equal(await cdp.eval(`Boolean(document.querySelector('.honeymoon-matrix-section'))`), false, 'Multi-region comparison matrix must be hidden after Cebu+Bohol confirmation');
  assert.equal(requestedUrls.some(u => u.includes('dest-deep-guides.js') || u.includes('deep-guide-')), false, 'Non-Cebu deep guides must remain completely unloaded');

  // Test Quick Bar instant modals (Emergency & Cheat-Sheet) right from One-Glance Board
  await cdp.eval(`[...document.querySelectorAll('.cebu-quick-bar button')].find(b => b.textContent.includes('긴급·병원')).click()`);
  await cdp.waitFor(`() => document.querySelector('#editor-dialog').open && document.querySelectorAll('#editor-body .cebu-emergency-card').length === 6`);
  await cdp.eval(`document.querySelector('#close-dialog').click()`);
  await cdp.waitFor(`() => !document.querySelector('#editor-dialog').open`);
  assert.equal(requestedUrls.some(u => u.includes('cebu-guide.js')), true, 'Emergency quick modal must lazy-load cebu-guide.js');
  await cdp.eval(`[...document.querySelectorAll('.cebu-quick-bar button')].find(b => b.textContent.includes('치트시트')).click()`);
  await cdp.waitFor(`() => document.querySelector('#editor-dialog').open && document.querySelector('#editor-body')?.innerText.includes('병 수 제한 폐지') && document.querySelector('#editor-body')?.innerText.includes('나팔링') && document.querySelector('#editor-body')?.innerText.includes('900 PHP') && document.querySelectorAll('#editor-body tbody tr').length === 12`);
  await cdp.eval(`document.querySelector('#close-dialog').click()`);
  await cdp.waitFor(`() => !document.querySelector('#editor-dialog').open`);

  // --- Mode 2 ('plans'): 5-package matrix table default + compact card switch + collapsed 35-trip archive + quote + 3-way compare + final selection ---
  assert.equal(await cdp.eval(`Boolean(document.querySelector('.cebu-plans-matrix-table [data-trip-id="bali"], .cebu-plans-matrix-table [data-trip-id="hawaii"], .cebu-plans-matrix-table [data-trip-id="guam"], .cebu-plans-matrix-table [data-trip-id="nhatrang"], .cebu-plans-matrix-table [data-trip-id="cebu"]'))`), false, 'Archived trips (non-Cebu & Cebu FIT) must not appear in primary package matrix table');
  assert.equal(await cdp.eval(`document.querySelector('.honeymoon-archive-drawer')?.open`), false, 'Hidden archive drawer must be collapsed by default');
  assert.equal(await cdp.eval(`/발리|하와이|괌|나트랑|다낭/.test(document.querySelector('.honeymoon-archive-drawer summary')?.innerText || '')`), false, 'Collapsed archive summary must not mention non-Cebu region names');
  assert.equal(requestedUrls.some(u => u.includes('/data/honeymoon-archive.json')), false, 'honeymoon-archive.json must remain deferred until user opens archive drawer');
  await cdp.eval(`document.querySelector('.honeymoon-archive-drawer summary').click()`);
  await cdp.waitFor(`() => document.querySelector('.honeymoon-archive-drawer')?.open === true && document.querySelectorAll('.more-travel-grid .travel-card').length === 35`);
  assert.equal(requestedUrls.some(u => u.includes('/data/honeymoon-archive.json')), true, 'Opening archive drawer must lazy-load /data/honeymoon-archive.json');
  await cdp.eval(`document.querySelector('[data-archive-region="cebu"]').click()`);
  await cdp.waitFor(`() => document.querySelectorAll('.more-travel-grid .travel-card').length === 5`);
  await cdp.eval(`document.querySelector('[data-archive-region="bali"]').click()`);
  await cdp.waitFor(`() => document.querySelectorAll('.more-travel-grid .travel-card').length === 6`);
  await cdp.eval(`document.querySelector('[data-archive-region="all"]').click()`);
  await cdp.waitFor(`() => document.querySelectorAll('.more-travel-grid .travel-card').length === 35`);
  await cdp.eval(`document.querySelector('.honeymoon-archive-drawer summary').click()`);
  await cdp.waitFor(`() => document.querySelector('.honeymoon-archive-drawer')?.open === false`);

  // Searching non-Cebu term in main filter box does NOT auto-expand hidden archive
  await cdp.eval(`(() => { const inp = document.querySelector('#trip-search'); inp.value = '와이키키'; inp.dispatchEvent(new Event('input', { bubbles: true })); })()`);
  await cdp.waitFor(`() => document.querySelectorAll('.cebu-plans-matrix-table tbody tr').length === 0 && document.querySelector('.honeymoon-archive-drawer')?.open === false`);
  await cdp.eval(`(() => { const inp = document.querySelector('#trip-search'); inp.value = ''; inp.dispatchEvent(new Event('input', { bubbles: true })); })()`);
  await cdp.waitFor(`() => document.querySelectorAll('.cebu-plans-matrix-table tbody tr').length === 5`);

  // 30s private real quote modal right from matrix row + #trip-quotes-only filter
  await cdp.eval(`[...document.querySelectorAll('.cebu-plans-matrix-table tbody tr')[0].querySelectorAll('button')].find(b => b.textContent.includes('실견적 기록')).click()`);
  await cdp.waitFor(`() => document.querySelector('#editor-dialog').open && Boolean(document.querySelector('#trip-quote-total'))`);
  await cdp.eval(`(() => {
    const t = document.querySelector('#trip-quote-total'); t.value = '4450000'; t.dispatchEvent(new Event('input', { bubbles: true }));
    const a = document.querySelector('#trip-quote-agency'); a.value = '테스트여행사'; a.dispatchEvent(new Event('input', { bubbles: true }));
    document.querySelector('#dialog-actions [type="submit"]').click();
  })()`);
  await cdp.waitFor(`() => !document.querySelector('#editor-dialog').open && document.querySelector('.trip-private-quote-box')?.innerText.includes('4,450,000원')`);
  await cdp.eval(`document.querySelector('#trip-quotes-only').click()`);
  await cdp.waitFor(`() => document.querySelector('#trip-quotes-only')?.checked === true && document.querySelectorAll('.cebu-plans-matrix-table tbody tr').length === 1`);
  await cdp.eval(`document.querySelector('#trip-quotes-only').click()`);
  await cdp.waitFor(`() => document.querySelector('#trip-quotes-only')?.checked === false && document.querySelectorAll('.cebu-plans-matrix-table tbody tr').length === 5`);

  // Switch between matrix table & compact card view cleanly
  await cdp.eval(`document.querySelector('[data-trip-view="compact"]').click()`);
  await cdp.waitFor(`() => document.querySelectorAll('.travel-grid:not(.more-travel-grid) .travel-card').length === 5 && document.querySelectorAll('.compact-video-row button').length >= 1`);
  await cdp.eval(`document.querySelector('[data-trip-view="table"]').click()`);
  await cdp.waitFor(`() => document.querySelectorAll('.cebu-plans-matrix-table tbody tr').length === 5`);

  assert.equal(await cdp.eval(`document.querySelectorAll('.honeymoon-tools-strip > details').length`), 2, 'Honeymoon tools strip must show 2 Cebu+Bohol focused panels (recommender + summary)');
  assert.equal(await cdp.eval(`Boolean(document.querySelector('[data-trip-region]'))`), false, 'Multi-region filter buttons must be removed');
  assert.equal(await cdp.eval(`Boolean(document.querySelector('[data-trip-filter="direct"]'))`), false, 'Redundant 100%-matching direct chip should be hidden');
  assert.equal(await cdp.eval(`Boolean(document.querySelector('[data-trip-filter="under45m"]')) && Boolean(document.querySelector('[data-trip-filter="semi"]'))`), true, 'Smart Cebu+Bohol 450만 budget and semi-package chips must render');

  // 3-way comparison directly from matrix table + lowest budget highlight + private quote row + diff-only toggle + clear
  await cdp.eval(`document.querySelectorAll('.cebu-plans-matrix-table [data-trip-action="tripCompare"]')[0].click()`);
  await cdp.waitFor(`() => document.querySelector('.compare-floating-tray')?.innerText.includes('비교함 (1/3)') && document.body.classList.contains('has-compare-tray') && document.querySelector('.travel-comparison')?.innerText.includes('내 실견적 (개인 기록)')`);
  await cdp.eval(`document.querySelectorAll('.cebu-plans-matrix-table [data-trip-action="tripCompare"]')[1].click()`);
  await cdp.waitFor(`() => document.querySelector('.compare-floating-tray')?.innerText.includes('비교함 (2/3)')`);
  await cdp.eval(`document.querySelectorAll('.cebu-plans-matrix-table [data-trip-action="tripCompare"]')[2].click()`);
  await cdp.waitFor(`() => document.querySelector('.compare-floating-tray')?.innerText.includes('비교함 (3/3)') && Boolean(document.querySelector('.travel-comparison td.is-best-budget')) && Boolean(document.querySelector('#compare-diff-only'))`);
  const allCompareRows = await cdp.eval(`document.querySelectorAll('.travel-comparison tbody tr').length`);
  await cdp.eval(`document.querySelector('#compare-diff-only').click()`);
  await cdp.waitFor(`() => document.querySelector('#compare-diff-only')?.checked === true && document.querySelectorAll('.travel-comparison tbody tr').length <= ${allCompareRows}`);
  await cdp.eval(`[...document.querySelectorAll('.compare-floating-tray button')].find(b => b.textContent === '비우기').click()`);
  await cdp.waitFor(`() => !document.querySelector('.compare-floating-tray') && !document.body.classList.contains('has-compare-tray')`);

  // Cebu+Bohol recommender Top 3 + Final selection practical action board (also live-syncs KPI #2)
  await cdp.eval(`document.querySelector('.honeymoon-recommender summary').click()`);
  await cdp.waitFor(`() => document.querySelectorAll('.recommender-card').length === 3`);
  // v103 P0 #2: desktop 1280px 5-package matrix table must fit with zero horizontal overflow
  const matrixOverflow = await cdp.eval(`(() => { const t = document.querySelector('.cebu-plans-matrix-table'); return t ? Math.round(t.scrollWidth - t.parentElement.clientWidth) : -1; })()`);
  assert(matrixOverflow >= 0 && matrixOverflow <= 2, `Desktop 1280px .cebu-plans-matrix-table must fit without horizontal overflow, got: ${matrixOverflow}px`);
  await cdp.eval(`document.querySelectorAll('.cebu-plans-matrix-table [data-trip-action="tripSelected"]')[0].click()`);
  await cdp.waitFor(`() => [...document.querySelectorAll('#selected-trip-region button')].some(b => b.textContent.includes('캘린더(.ics)')) && document.querySelectorAll('.cebu-kpi-card')[1]?.innerText.includes('세부') && Boolean(document.querySelector('[data-honeymoon-budget-sync]'))`);
  // v103 P1 #4: 1-click Honeymoon -> Integrated Budget sync + Undo
  await cdp.eval(`document.querySelector('[data-honeymoon-budget-sync]').click()`);
  await cdp.waitFor(`() => Boolean(document.querySelector('.honeymoon-budget-sync-bar .budget-synced-badge')) && Boolean(document.querySelector('.toast-undo-btn'))`);
  await cdp.eval(`document.querySelector('.toast-undo-btn').click()`);
  await cdp.waitFor(`() => !document.querySelector('.honeymoon-budget-sync-bar .budget-synced-badge')`);
  await cdp.eval(`[...document.querySelectorAll('#selected-trip-region button')].find(b => b.textContent.includes('여행사 상담 질문집')).click()`);
  await cdp.waitFor(`() => document.querySelector('#editor-dialog').open && document.querySelectorAll('.agency-question-list li').length === 7 && document.querySelectorAll('#editor-body .cebu-questions-list li').length === 10`);
  await cdp.eval(`document.querySelector('#close-dialog').click()`);
  await cdp.waitFor(`() => !document.querySelector('#editor-dialog').open`);

  // --- Mode 3 ('guide'): Flat Cebu+Bohol Hub + Default-Collapsed SVG Route Map + Sticky Search/Tabs + 14 Resorts + 6-Day Strips ---
  await cdp.eval(`document.querySelector('[data-honeymoon-mode="guide"]').click()`);
  await cdp.waitFor(`() => document.querySelector('[data-honeymoon-mode="guide"]')?.getAttribute('aria-selected') === 'true' && !document.querySelector('svg.cebu-route-svg') && document.querySelectorAll('.cebu-resort-table tbody tr').length === 14`);
  assert.equal(await cdp.eval(`document.querySelector('.cebu-deep-guide')?.tagName`), 'SECTION', 'Confirmed Cebu+Bohol hub must render as flat <section> without redundant <details> wrapper');
  assert.equal(await cdp.eval(`Boolean(document.querySelector('.cebu-sticky-nav'))`), true, 'Combined sticky search + tab nav must render');
  const resortBarRightH = await cdp.eval(`Math.round(document.querySelector('.cebu-resort-toolbar-right')?.getBoundingClientRect().height || 0)`);
  assert(resortBarRightH > 0 && resortBarRightH <= 48, `Desktop .cebu-resort-toolbar-right must stay single-row (<=48px), got: ${resortBarRightH}px`);
  assert.equal(await cdp.eval(`document.querySelector('.cebu-deep-tabs')?.getAttribute('role')`), 'tablist', '.cebu-deep-tabs must use role="tablist"');
  assert.equal(await cdp.eval(`document.querySelectorAll('.cebu-deep-tab').length`), 7, 'Cebu+Bohol encyclopedia must render all 7 tabs');
  assert.equal(await cdp.eval(`Boolean(document.querySelector('link[data-lazy-css][href*="travel.css"]')?.sheet)`), true, 'Honeymoon route must lazy-load travel.css');
  // v88: sticky search/tab bar must dock BELOW the sticky site header
  await cdp.eval(`(() => { const n = document.querySelector('.cebu-sticky-nav'); window.scrollTo(0, n.getBoundingClientRect().top + window.scrollY + 900); })()`);
  await cdp.waitFor(`() => document.querySelector('.cebu-sticky-nav')?.classList.contains('is-stuck')`);
  const stickyGap = await cdp.eval(`Math.round(document.querySelector('.cebu-sticky-nav').getBoundingClientRect().top - document.querySelector('.site-header').getBoundingClientRect().bottom)`);
  assert(stickyGap >= 0, `Docked .cebu-sticky-nav must sit below .site-header (gap ${stickyGap}px)`);
  await cdp.eval(`window.scrollTo(0, 0)`);

  // v99: SVG route map starts collapsed -> expand toggle reveals SVG pins & 5 hub chips -> click Bohol pin -> collapse back cleanly
  await cdp.eval(`document.querySelector('.cebu-map-toggle-btn').click()`);
  await cdp.waitFor(`() => Boolean(document.querySelector('svg.cebu-route-svg')) && document.querySelectorAll('.cebu-route-hub-btn').length === 5`);
  await cdp.eval(`document.querySelector('[data-cebu-svg-hub="bohol"]').dispatchEvent(new MouseEvent('click', { bubbles: true }))`);
  await cdp.waitFor(`() => document.querySelectorAll('.cebu-resort-table tbody tr').length === 4`);
  await cdp.eval(`document.querySelector('[data-cebu-zone="all"]').click()`);
  await cdp.waitFor(`() => document.querySelectorAll('.cebu-resort-table tbody tr').length === 14`);
  await cdp.eval(`document.querySelector('.cebu-map-toggle-btn').click()`);
  await cdp.waitFor(`() => !document.querySelector('svg.cebu-route-svg')`);

  // Resort attribute filter ('villa' -> 5), budget sort, one-click compare button, and card toggle
  await cdp.eval(`document.querySelector('[data-cebu-attr="villa"]').click()`);
  await cdp.waitFor(`() => document.querySelectorAll('.cebu-resort-table tbody tr').length === 5`);
  await cdp.eval(`document.querySelector('[data-cebu-attr="all"]').click()`);
  await cdp.waitFor(`() => document.querySelectorAll('.cebu-resort-table tbody tr').length === 14`);
  await cdp.eval(`(() => { const s = document.querySelector('#cebu-resort-sort'); s.value = 'budget'; s.dispatchEvent(new Event('change', { bubbles: true })); })()`);
  await cdp.waitFor(`() => document.querySelector('.cebu-resort-table tbody tr')?.dataset.cebuResort === 'solea-mactan'`);
  await cdp.eval(`(() => { const s = document.querySelector('#cebu-resort-sort'); s.value = 'recommended'; s.dispatchEvent(new Event('change', { bubbles: true })); })()`);
  await cdp.waitFor(`() => document.querySelector('.cebu-resort-table tbody tr')?.dataset.cebuResort === 'shangrila-mactan'`);
  await cdp.eval(`document.querySelector('[data-cebu-resort-compare]').click()`);
  await cdp.waitFor(`() => document.querySelector('.compare-floating-tray')?.innerText.includes('비교함 (1/3)')`);
  await cdp.eval(`[...document.querySelectorAll('.compare-floating-tray button')].find(b => b.textContent === '비우기').click()`);
  await cdp.waitFor(`() => !document.querySelector('.compare-floating-tray')`);
  await cdp.eval(`document.querySelector('[data-cebu-resort-view="cards"]').click()`);
  await cdp.waitFor(`() => document.querySelectorAll('.cebu-resort-card[data-cebu-resort]').length === 14`);
  await cdp.eval(`document.querySelector('[data-cebu-resort-view="table"]').click()`);
  await cdp.waitFor(`() => document.querySelectorAll('.cebu-resort-table tbody tr').length === 14`);

  // In-guide instant search auto-opens collapsed attractions drawer on 'tours' tab!
  await cdp.eval(`(() => { const inp = document.querySelector('#cebu-guide-search'); inp.value = '초콜릿힐'; inp.dispatchEvent(new Event('input', { bubbles: true })); })()`);
  await cdp.waitFor(`() => document.querySelectorAll('.cebu-search-hit-item').length >= 1`);
  await cdp.eval(`document.querySelector('.cebu-search-hit-item').click()`);
  await cdp.waitFor(`() => document.querySelector('[data-cebu-tab="tours"]')?.getAttribute('aria-selected') === 'true' && document.querySelector('[data-cebu-drawer="attractions"]')?.open === true && document.querySelectorAll('.cebu-attractions-table tbody tr').length === 10`);
  await cdp.eval(`document.querySelector('[data-cebu-drawer="hopping"] summary').click()`);
  await cdp.waitFor(`() => document.querySelector('[data-cebu-drawer="hopping"]')?.open === true && document.querySelectorAll('.cebu-hopping-table tbody tr').length === 6`);

  // Keyboard ArrowRight from resorts -> itineraries (Golden Clock + 6-day horizontal strip + 5-course comparison table)
  await cdp.eval(`document.querySelector('[data-cebu-tab="resorts"]').click()`);
  await cdp.waitFor(`() => document.querySelector('[data-cebu-tab="resorts"]')?.getAttribute('aria-selected') === 'true'`);
  await cdp.eval(`document.querySelector('[data-cebu-tab="resorts"]').focus()`);
  await cdp.eval(`document.activeElement?.dispatchEvent(new KeyboardEvent('keydown', { key: 'ArrowRight', bubbles: true, cancelable: true }))`);
  await cdp.waitFor(`() => document.querySelector('[data-cebu-tab="itineraries"]')?.getAttribute('aria-selected') === 'true' && document.querySelectorAll('.cebu-clock-seg').length === 5 && document.querySelectorAll('.cebu-6n7d-cell').length === 6 && document.querySelectorAll('.cebu-course-compare-table tbody tr').length === 5 && document.querySelectorAll('.cebu-day-row').length === 6`);
  await cdp.eval(`document.querySelector('[data-cebu-course="city-luxury"]').click()`);
  await cdp.waitFor(`() => document.querySelector('.cebu-itinerary-title')?.textContent.includes('누스타')`);
  await cdp.eval(`document.querySelector('[data-cebu-course="bohol-direct"]').click()`);
  await cdp.waitFor(`() => Boolean(document.querySelector('.cebu-itinerary-box.is-bohol-bridge')) && document.querySelectorAll('.cebu-day-row').length === 0`);
  await cdp.eval(`document.querySelector('[data-cebu-course="bohol"]').click()`);
  await cdp.waitFor(`() => document.querySelector('.cebu-itinerary-title')?.textContent.includes('보홀') && document.querySelectorAll('.cebu-day-row').length === 6`);
  // v99: Bohol Direct hub is un-nested from itineraries tab and bridged to its dedicated top-level 'bohol' workspace tab
  assert.equal(await cdp.eval(`Boolean(document.querySelector('.bohol-tab-bridge')) && !document.querySelector('#bohol-direct-hub')`), true, 'Itineraries tab must show slim .bohol-tab-bridge instead of deeply nested #bohol-direct-hub');

  // --- Mode 2 ('bohol'): Standalone Bohol Direct (TAG) Hub (6 summary day cards + expand toggle, 6 sub-tabs, 3 themes, 10 resorts + fav/note, 11 spots, 3 hospitals, 8 checks) ---
  await cdp.eval(`document.querySelector('.bohol-tab-bridge button').click()`);
  await cdp.waitFor(`() => document.querySelector('[data-honeymoon-mode="bohol"]')?.getAttribute('aria-selected') === 'true' && Boolean(document.querySelector('#bohol-direct-hub')) && document.querySelectorAll('.bohol-day-card').length === 6`);
  assert.equal(await cdp.eval(`Boolean(document.querySelector('.cebu-glance-board.is-bohol-compact')) && document.querySelectorAll('.cebu-kpi-card').length === 0 && document.querySelectorAll('.bohol-kpi-card').length === 4`), true, 'v100: Bohol mode must hide duplicate common 4-KPI cards and show only 4 Bohol KPIs');
  assert.equal(await cdp.eval(`document.querySelectorAll('.bohol-sub-tab').length`), 6, 'Bohol direct hub must render 6 sub-tabs');
  assert.equal(await cdp.eval(`document.querySelectorAll('.bohol-day-details[open]').length`), 0, 'Bohol 6-day summary cards must start collapsed for 1-screen overview');
  await cdp.eval(`document.querySelector('[data-bohol-course-expand]').click()`);
  await cdp.waitFor(`() => document.querySelectorAll('.bohol-day-details[open]').length === 6`);
  await cdp.eval(`document.querySelector('[data-bohol-course-expand]').click()`);
  await cdp.waitFor(`() => document.querySelectorAll('.bohol-day-details[open]').length === 0`);
  await cdp.eval(`document.querySelector('[data-bohol-variant="luxury-split"]').click()`);
  await cdp.waitFor(`() => document.querySelector('.bohol-itinerary-title')?.textContent.includes('2+2')`);
  await cdp.eval(`document.querySelector('[data-bohol-tab="flights"]').click()`);
  await cdp.waitFor(`() => document.querySelectorAll('.bohol-flights-table tbody tr').length === 4 && document.querySelector('#bohol-direct-hub')?.innerText.includes('900 PHP') && document.querySelectorAll('.bohol-sub-drawer').length >= 2`);
  await cdp.eval(`document.querySelector('[data-bohol-tab="resorts"]').click()`);
  await cdp.waitFor(`() => document.querySelectorAll('.bohol-resort-table tbody tr').length === 10`);
  await cdp.eval(`document.querySelector('[data-bohol-area="dumaluan"]').click()`);
  await cdp.waitFor(`() => document.querySelectorAll('.bohol-resort-table tbody tr').length === 3`);
  await cdp.eval(`document.querySelector('[data-bohol-area="all"]').click()`);
  await cdp.waitFor(`() => document.querySelectorAll('.bohol-resort-table tbody tr').length === 10`);
  // v100: Bohol Panglao resort favorite toggle, ♥ 관심만 filter, and personal memo modal + persistence
  await cdp.eval(`document.querySelector('[data-bohol-resort-fav="bd-henann-alona"]').click()`);
  await cdp.waitFor(`() => document.querySelector('[data-bohol-resort-fav="bd-henann-alona"]')?.getAttribute('aria-pressed') === 'true' && JSON.parse(localStorage.getItem('wedding:v1:preferences') || '{}').boholResortFavorites?.includes('bd-henann-alona')`);
  await cdp.eval(`document.querySelector('[data-bohol-fav-filter]').click()`);
  await cdp.waitFor(`() => document.querySelectorAll('.bohol-resort-table tbody tr').length === 1`);
  await cdp.eval(`document.querySelector('[data-bohol-resort-note="bd-henann-alona"]').click()`);
  await cdp.waitFor(`() => document.querySelector('#editor-dialog').open && Boolean(document.querySelector('#bohol-resort-note-input'))`);
  await cdp.eval(`(() => { document.querySelector('#bohol-resort-note-input').value = '풀억세스 2박 견적 확인'; document.querySelector('#editor-dialog [type="submit"]').click(); })()`);
  await cdp.waitFor(`() => !document.querySelector('#editor-dialog').open && document.querySelector('.bohol-resort-note-preview')?.innerText.includes('풀억세스 2박 견적 확인') && JSON.parse(localStorage.getItem('wedding:v1:preferences') || '{}').boholResortNotes?.['bd-henann-alona'] === '풀억세스 2박 견적 확인'`);
  await cdp.eval(`document.querySelector('[data-bohol-fav-filter]').click()`);
  await cdp.waitFor(`() => document.querySelectorAll('.bohol-resort-table tbody tr').length === 10`);
  // v101: Favorite a 2nd Bohol resort -> open 2-resort side-by-side comparison modal & verify note column
  await cdp.eval(`document.querySelector('[data-bohol-resort-fav="bd-bbc"]').click()`);
  await cdp.waitFor(`() => Boolean(document.querySelector('.bohol-fav-summary-bar [data-bohol-fav-compare]')) && Boolean(document.querySelector('[data-bohol-fav-copy]'))`);
  await cdp.eval(`document.querySelector('[data-bohol-fav-compare]').click()`);
  await cdp.waitFor(`() => document.querySelector('#editor-dialog').open && document.querySelectorAll('.bohol-compare-table [data-bohol-compare-col]').length === 2 && document.querySelector('.bohol-compare-table')?.innerText.includes('풀억세스 2박 견적 확인')`);
  await cdp.eval(`document.querySelector('#close-dialog').click()`);
  await cdp.waitFor(`() => !document.querySelector('#editor-dialog').open`);
  await cdp.eval(`document.querySelector('[data-bohol-resort-view="cards"]').click()`);
  await cdp.waitFor(`() => document.querySelectorAll('.bohol-resort-card').length === 10 && Boolean(document.querySelector('.bohol-resort-card.is-bohol-fav .bohol-resort-note-preview'))`);
  await cdp.eval(`document.querySelector('[data-bohol-resort-view="table"]').click()`);
  await cdp.waitFor(`() => document.querySelectorAll('.bohol-resort-table tbody tr').length === 10`);
  await cdp.eval(`document.querySelector('[data-bohol-tab="spots"]').click()`);
  await cdp.waitFor(`() => document.querySelectorAll('.bohol-spots-table tbody tr').length === 11`);
  await cdp.eval(`document.querySelector('[data-bohol-tab="safety"]').click()`);
  await cdp.waitFor(`() => document.querySelectorAll('.bohol-hospital-card').length === 3 && document.querySelectorAll('.bohol-checklist li').length === 8`);
  await cdp.eval(`document.querySelector('[data-bohol-check="bohol-chk-1"]').click()`);
  await cdp.waitFor(`() => JSON.parse(localStorage.getItem('wedding:v1:preferences') || '{}').boholDirectChecks?.includes('bohol-chk-1')`);
  await cdp.eval(`document.querySelector('[data-bohol-check="bohol-chk-1"]').click()`);
  await cdp.waitFor(`() => !(JSON.parse(localStorage.getItem('wedding:v1:preferences') || '{}').boholDirectChecks || []).includes('bohol-chk-1')`);
  await cdp.eval(`document.querySelector('[data-bohol-tab="courses"]').click()`);
  await cdp.waitFor(`() => document.querySelectorAll('.bohol-day-card').length === 6`);
  // v104 #1: Interactive Panglao Island SVG minimap (7 clickable pins -> clicking dumaluan switches to 3 Dumaluan resorts)
  assert.equal(await cdp.eval(`Boolean(document.querySelector('svg.bohol-panglao-svg')) && document.querySelectorAll('[data-bohol-map-zone]').length === 7`), true, 'Bohol Direct hub must render interactive Panglao SVG minimap with 7 zone pins');
  await cdp.eval(`document.querySelector('[data-bohol-map-zone="dumaluan"]').dispatchEvent(new MouseEvent('click', { bubbles: true }))`);
  await cdp.waitFor(`() => document.querySelector('[data-bohol-tab="resorts"]')?.getAttribute('aria-selected') === 'true' && document.querySelectorAll('.bohol-resort-table tbody tr').length === 3`);
  await cdp.eval(`document.querySelector('[data-bohol-area="all"]').click()`);
  await cdp.waitFor(`() => document.querySelectorAll('.bohol-resort-table tbody tr').length === 10`);
  await cdp.eval(`document.querySelector('[data-bohol-tab="courses"]').click()`);
  await cdp.waitFor(`() => document.querySelectorAll('.bohol-day-card').length === 6`);

  // Return to 'guide' workspace mode for remaining Cebu+Bohol tabs (Dining, Transport, Safety, Checklist)
  await cdp.eval(`document.querySelector('[data-honeymoon-mode="guide"]').click()`);
  await cdp.waitFor(`() => document.querySelector('[data-honeymoon-mode="guide"]')?.getAttribute('aria-selected') === 'true' && Boolean(document.querySelector('.cebu-deep-tabs'))`);

  // Tab 4: Dining (14 spots + Michelin filter -> 8 + food drawer)
  await cdp.eval(`document.querySelector('[data-cebu-tab="dining"]').click()`);
  await cdp.waitFor(`() => document.querySelectorAll('.cebu-dining-grid .cebu-info-card').length === 14`);
  await cdp.eval(`document.querySelector('[data-cebu-dining="michelin"]').click()`);
  await cdp.waitFor(`() => document.querySelectorAll('.cebu-dining-grid .cebu-info-card').length === 8`);
  await cdp.eval(`document.querySelector('[data-cebu-dining="all"]').click()`);
  await cdp.waitFor(`() => document.querySelectorAll('.cebu-dining-grid .cebu-info-card').length === 14`);

  // Tab 5: Transport (routes open by default + open prices drawer)
  await cdp.eval(`document.querySelector('[data-cebu-tab="transport"]').click()`);
  await cdp.waitFor(`() => Boolean(document.querySelector('.cebu-oceanjet-card')) && document.querySelector('.cebu-deep-pane')?.innerText.includes('107 PHP')`);
  await cdp.eval(`document.querySelector('[data-cebu-drawer="prices"] summary').click()`);
  await cdp.waitFor(`() => document.querySelectorAll('.cebu-prices-table tbody tr').length === 8`);

  // Tab 6: Safety (6 emergency cards open by default + 3 Bohol hospitals) & Tab 7: Checklist (D-Day 6-stage progress bar + 10 questions)
  await cdp.eval(`document.querySelector('[data-cebu-tab="safety"]').click()`);
  await cdp.waitFor(`() => document.querySelectorAll('.cebu-emergency-card').length === 6 && document.querySelectorAll('.bohol-hospital-card').length === 3 && document.querySelectorAll('.cebu-official-links a').length === 8`);
  assert.equal(await cdp.eval(`document.querySelectorAll('.cebu-emergency-card a[href^="tel:"]').length`), 11, 'Emergency cards must expose 11 click-to-call tel: links (7 primary + 4 secondary)');
  assert.equal(await cdp.eval(`document.querySelectorAll('.cebu-emergency-card a[href^="https://www.google.com/maps/search/"]').length`), 4, 'Consulate + 3 hospitals must expose Google Maps links');
  assert.equal(await cdp.eval(`document.querySelector('.cebu-emergency-card a[href^="tel:"]').getAttribute('href')`), 'tel:+63322311516', 'tel: links must strip dashes');
  await cdp.eval(`document.querySelector('[data-cebu-tab="checklist"]').click()`);
  await cdp.waitFor(`() => document.querySelectorAll('.cebu-dday-step').length === 6 && document.querySelectorAll('.cebu-roadmap-list li').length === 6 && document.querySelectorAll('.cebu-questions-list li').length === 10`);
  // v88: roadmap steps are checkable and persisted in wedding:v1:preferences
  assert.equal(await cdp.eval(`document.querySelectorAll('.cebu-roadmap-checkbox').length`), 6, 'Each roadmap step must have a checkbox');
  await cdp.eval(`document.querySelector('[data-cebu-roadmap="cebu-rm-d180"]').click()`);
  await cdp.waitFor(`() => document.querySelector('.cebu-dday-count')?.textContent.includes('1/6') && document.querySelector('[data-cebu-roadmap="cebu-rm-d180"]')?.checked === true`);
  assert.deepEqual(await cdp.eval(`JSON.parse(localStorage.getItem('wedding:v1:preferences') || '{}').cebuRoadmapChecks`), ['cebu-rm-d180'], 'Roadmap check must persist to wedding:v1:preferences');
  assert.equal(await cdp.eval(`document.querySelector('.cebu-dday-step.is-checked .cebu-dday-stage')?.textContent`), '✓ D-180', 'Checked step must show ✓ in the D-Day bar');
  await cdp.eval(`document.querySelector('[data-cebu-roadmap="cebu-rm-d180"]').click()`);
  await cdp.waitFor(`() => document.querySelector('.cebu-dday-count')?.textContent.includes('0/6')`);

  // Global Search direct shortcut into Cebu Safety/Emergency tab switches automatically to 'guide' mode
  await cdp.eval(`document.querySelector('#global-search-btn').click()`);
  await cdp.waitFor(`() => document.querySelector('#editor-dialog').open && Boolean(document.querySelector('#global-search-input'))`);
  await cdp.eval(`(() => { const inp = document.querySelector('#global-search-input'); inp.value = '영사관'; inp.dispatchEvent(new Event('input', { bubbles: true })); })()`);
  await cdp.waitFor(`() => [...document.querySelectorAll('.global-search-item')].some(b => b.textContent.includes('긴급 연락처'))`);
  await cdp.eval(`[...document.querySelectorAll('.global-search-item')].find(b => b.textContent.includes('긴급 연락처')).click()`);
  await cdp.waitFor(`() => !document.querySelector('#editor-dialog').open && document.querySelector('[data-honeymoon-mode="guide"]')?.getAttribute('aria-selected') === 'true' && document.querySelector('[data-cebu-tab="safety"]')?.getAttribute('aria-selected') === 'true'`);
  await cdp.eval(`document.querySelector('[data-cebu-tab="resorts"]').click()`);

  // --- Mode 3 ('tools'): PHP Local FX Calculator + Quick PHP Chips + Spend Bar + 12-Item Cebu Packing List ---
  await cdp.eval(`document.querySelector('[data-honeymoon-mode="tools"]').click()`);
  await cdp.waitFor(`() => document.querySelector('[data-honeymoon-mode="tools"]')?.getAttribute('aria-selected') === 'true' && document.querySelectorAll('.cebu-php-chip').length === 5 && Boolean(document.querySelector('.cebu-spend-bar-track')) && document.querySelectorAll('.local-calc-stat').length === 3 && document.querySelector('.local-calc-currency-badge')?.innerText.includes('PHP') && Boolean(document.querySelector('.region-packing-banner'))`);
  await cdp.eval(`(() => { const fx = document.querySelector('#local-calc-fx'); fx.value = '24.5'; fx.dispatchEvent(new Event('change', { bubbles: true })); })()`);
  await cdp.waitFor(`() => document.querySelector('.local-calc-summary')?.innerText.includes('입력 환율 환산')`);
  const packBeforePreset = await cdp.eval(`document.querySelectorAll('.honeymoon-packing .checklist-item').length`);
  await cdp.eval(`document.querySelector('.region-packing-banner[data-packing-region] button').click()`);
  await cdp.waitFor(`() => document.querySelectorAll('.honeymoon-packing .checklist-item').length === ${packBeforePreset + 12}`);
  // v101: Add 6 Bohol Direct dedicated packing items too
  await cdp.eval(`document.querySelector('[data-bohol-packing-preset]').click()`);
  await cdp.waitFor(`() => document.querySelectorAll('.honeymoon-packing .checklist-item').length === ${packBeforePreset + 18}`);
  const packTotal = packBeforePreset + 18;
  await cdp.eval(`document.querySelector('.honeymoon-packing .checklist-item input[type="checkbox"]').click()`);
  await cdp.waitFor(`() => document.querySelectorAll('.honeymoon-packing .checklist-item.done').length === 1`);
  await cdp.eval(`document.querySelector('#packing-pending-only').click()`);
  await cdp.waitFor(`() => document.querySelectorAll('.honeymoon-packing .checklist-item').length === ${packTotal - 1}`);
  await cdp.eval(`document.querySelector('#packing-pending-only').click()`);
  await cdp.waitFor(`() => document.querySelectorAll('.honeymoon-packing .checklist-item').length === ${packTotal}`);
  await cdp.eval(`document.querySelector('[data-honeymoon-mode="guide"]').click()`);
  await cdp.waitFor(`() => document.querySelector('[data-honeymoon-mode="guide"]')?.getAttribute('aria-selected') === 'true'`);
  console.log('E2E PASS 3/8: v89 Slim Header, 4-KPI board, Flat Hub, 2-col clickable SVG map, 14 resorts, 6-day strips, 5-package matrix, 35-trip archive, PHP quick chips & 12+6 packing OK');

  // v101+v102: #/tips/tips compact list / card view toggle + device-local uiState memory
  await cdp.eval(`location.hash = '#/tips/tips'`);
  await cdp.waitFor(`() => document.querySelector('[data-tips-tab="tips"]')?.getAttribute('aria-selected') === 'true' && Boolean(document.querySelector('[data-tip-view="list"]'))`);
  await cdp.eval(`document.querySelector('[data-tip-view="list"]').click()`);
  await cdp.waitFor(`() => document.querySelector('#tips-results')?.classList.contains('is-list-view') && document.querySelectorAll('#tips-results .yt-thumb-banner').length === 0`);
  assert.equal(await cdp.eval(`JSON.parse(localStorage.getItem('wedding:v1:uiState') || '{}').tipViewMode`), 'list', 'tipViewMode list must persist in wedding:v1:uiState');
  await cdp.eval(`document.querySelector('[data-tip-view="cards"]').click()`);
  await cdp.waitFor(`() => !document.querySelector('#tips-results')?.classList.contains('is-list-view') && document.querySelectorAll('#tips-results .yt-thumb-banner').length >= 1`);
  assert.equal(await cdp.eval(`JSON.parse(localStorage.getItem('wedding:v1:uiState') || '{}').tipViewMode`), 'cards', 'tipViewMode cards must persist in wedding:v1:uiState');

  // 4. Budget SVG donut chart + CSV/summary export + Vendor schedule filters & bulk .ics
  await cdp.eval(`location.hash = '#/tips/budget'`);
  await cdp.waitFor(`() => document.querySelector('[data-tips-tab="budget"]')?.getAttribute('aria-selected') === 'true' && [...document.querySelectorAll('button')].some(b => b.textContent.includes('예산표 작성하기') || b.textContent.includes('예산 입력·수정'))`);
  await cdp.eval(`[...document.querySelectorAll('button')].find(b => b.textContent.includes('예산표 작성하기') || b.textContent.includes('예산 입력·수정')).click()`);
  await cdp.waitFor(`() => document.querySelector('#editor-dialog').open && document.querySelectorAll('#editor-body input[type="number"]').length >= 4`);
  await cdp.eval(`(() => {
    const inputs = [...document.querySelectorAll('#editor-body input[type="number"]')];
    inputs[0].value = '15000000'; inputs[0].dispatchEvent(new Event('input', { bubbles: true }));
    inputs[1].value = '14000000'; inputs[1].dispatchEvent(new Event('input', { bubbles: true }));
    inputs[2].value = '5000000';  inputs[2].dispatchEvent(new Event('input', { bubbles: true }));
    document.querySelector('#dialog-actions [type="submit"]').click();
  })()`);
  await cdp.waitFor(`() => !document.querySelector('#editor-dialog').open && Boolean(document.querySelector('.budget-donut-card svg.budget-donut-svg'))`);
  const donutCenter = await cdp.eval(`document.querySelector('.donut-center-value')?.textContent`);
  assert(donutCenter && donutCenter.includes('2,000만'), `Expected donut center 2,000만, got: ${donutCenter}`);
  assert.equal(await cdp.eval(`[...document.querySelectorAll('.wedding-budget-calc button')].some(b => b.textContent.includes('예산 요약 복사'))`), true, 'Budget summary copy button must render');
  assert.equal(await cdp.eval(`[...document.querySelectorAll('.wedding-budget-calc button')].some(b => b.textContent.includes('CSV 내보내기'))`), true, 'Budget CSV export button must render');
  // Round 11 + v73: Cash-flow & couple split board + localStorage persistence across reload
  assert.equal(await cdp.eval(`Boolean(document.querySelector('.cashflow-board')) && document.querySelectorAll('.cashflow-table tbody tr').length === 6`), true, 'Cash-flow board must show all 6 categories');
  await cdp.eval(`document.querySelector('[data-split-preset="60"]').click()`);
  await cdp.waitFor(`() => document.querySelector('.cashflow-split-result')?.innerText.includes('(60%)') && document.querySelector('.cashflow-split-result')?.innerText.includes('(40%)') && localStorage.getItem('wedding:v1:cashFlowRatio') === '60'`);
  await reload();
  await cdp.waitFor(`() => document.querySelector('.cashflow-split-result')?.innerText.includes('(60%)') && document.querySelector('.cashflow-split-result')?.innerText.includes('(40%)')`);

  await cdp.eval(`location.hash = '#/tips/schedule'`);
  await cdp.waitFor(`() => Boolean(document.querySelector('.vendor-filter-bar')) && document.querySelectorAll('.vendor-schedule-item').length >= 1`);
  assert.equal(await cdp.eval(`[...document.querySelectorAll('.vendor-schedule-board button')].some(b => b.textContent.includes('.ics'))`), true, 'Vendor bulk .ics export button must render');
  const vendorAllCount = await cdp.eval(`document.querySelectorAll('.vendor-schedule-item').length`);
  await cdp.eval(`document.querySelectorAll('.vendor-filter-chips button')[1]?.click()`);
  await cdp.waitFor(`() => document.querySelectorAll('.vendor-schedule-item').length <= ${vendorAllCount}`);
  await cdp.eval(`[...document.querySelectorAll('.vendor-filter-meta button')].find(b => b.textContent === '필터 초기화')?.click()`);
  await cdp.waitFor(`() => document.querySelectorAll('.vendor-schedule-item').length === ${vendorAllCount}`);
  console.log('E2E PASS 4/8: Budget donut + CSV/summary export + Vendor schedule filter & bulk .ics OK');

  // 5. Ceremony Live MC Cue Sheet (Wake Lock + font zoom + staging cue) + Confirmed Lineup + Custom Confirm + Guest->Quick Gift RSVP Auto-Sync + Batch Thank-You + Undo
  await cdp.eval(`location.hash = '#/ceremony/rundown'`);
  await cdp.waitFor(`() => [...document.querySelectorAll('button')].some(b => b.textContent.includes('라이브 큐시트 모드'))`);
  const ceremonyText = await cdp.eval(`document.querySelector('#main').innerText`);
  assert(ceremonyText.includes('사회자: 김희엽 친구'), 'Ceremony rundown must reflect confirmed MC 김희엽 친구');
  assert(ceremonyText.includes('축가: 아카펠라'), 'Ceremony rundown must reflect confirmed song 아카펠라');
  assert(ceremonyText.includes('성혼선언문 낭독 및 축사 (교장선생님 진행 · 수정 예정)'), 'Ceremony rundown must reflect 교장선생님 declaration & speech with 수정 예정');
  assert(ceremonyText.includes('혼인서약서 (수정 예정)') && ceremonyText.includes('성혼선언문 (수정 예정)'), 'Vows and declaration cards must show (수정 예정) before editing');
  assert(await cdp.eval(`[...document.querySelectorAll('.ceremony-paper-card .spec-chip')].some(el => el.textContent.includes('⏱️'))`), 'Ceremony vows/declaration cards must display live reading duration chips');
  // Round 10: 3-role briefing pack modal
  await cdp.eval(`[...document.querySelectorAll('button')].find(b => b.textContent.includes('역할별 브리핑 팩')).click()`);
  await cdp.waitFor(`() => document.querySelector('#editor-dialog').open && document.querySelectorAll('[data-role-brief]').length === 3`);
  await cdp.eval(`document.querySelector('[data-role-brief="speech"]').click()`);
  await cdp.waitFor(`() => document.querySelector('#editor-body textarea')?.value.includes('교장선생님')`);
  await cdp.eval(`document.querySelector('[data-role-brief="song"]').click()`);
  await cdp.waitFor(`() => document.querySelector('#editor-body textarea')?.value.includes('아카펠라')`);
  await cdp.eval(`document.querySelector('#close-dialog').click()`);
  await cdp.waitFor(`() => !document.querySelector('#editor-dialog').open`);
  // Round 10: 9-slot BGM cue sheet edit & ready check
  await cdp.eval(`document.querySelector('.ceremony-bgm-details summary').click()`);
  await cdp.waitFor(`() => document.querySelectorAll('.ceremony-bgm-row[data-bgm-slot]').length === 9`);
  await cdp.eval(`document.querySelector('.ceremony-bgm-row[data-bgm-slot="bgm-groom"] button').click()`);
  await cdp.waitFor(`() => document.querySelector('#editor-dialog').open && Boolean(document.querySelector('#bgm-song-input'))`);
  await cdp.eval(`(() => {
    const s = document.querySelector('#bgm-song-input'); s.value = 'Bruno Mars - Marry You'; s.dispatchEvent(new Event('input', { bubbles: true }));
    const c = document.querySelector('#bgm-cue-input'); c.value = '0:00 시작'; c.dispatchEvent(new Event('input', { bubbles: true }));
    document.querySelector('#bgm-ready-input').click();
    document.querySelector('#dialog-actions [type="submit"]').click();
  })()`);
  await cdp.waitFor(`() => !document.querySelector('#editor-dialog').open && document.querySelector('.ceremony-bgm-row[data-bgm-slot="bgm-groom"]')?.classList.contains('is-ready')`);

  await cdp.eval(`[...document.querySelectorAll('button')].find(b => b.textContent.includes('라이브 큐시트 모드')).click()`);
  await cdp.waitFor(`() => document.querySelector('#editor-dialog').open && document.querySelector('.live-cue-stage')?.innerText.includes('STEP 01') && Boolean(document.querySelector('.live-cue-wake-btn')) && Boolean(document.querySelector('.live-cue-stage-badge'))`);
  await cdp.eval(`document.querySelector('.live-cue-dots [role="tab"][aria-selected="true"]')?.focus()`);
  await cdp.eval(`document.activeElement?.dispatchEvent(new KeyboardEvent('keydown', { key: 'ArrowRight', bubbles: true, cancelable: true }))`);
  await cdp.waitFor(`() => document.querySelector('.live-cue-stage')?.innerText.includes('STEP 02') && Boolean(document.activeElement?.closest?.('.live-cue-dots')) && document.activeElement?.getAttribute('aria-selected') === 'true'`);
  await cdp.eval(`document.activeElement?.dispatchEvent(new KeyboardEvent('keydown', { key: 'End', bubbles: true, cancelable: true }))`);
  await cdp.waitFor(`() => document.querySelector('.live-cue-stage')?.innerText.includes('STEP 12') && Boolean(document.activeElement?.closest?.('.live-cue-dots')) && document.activeElement?.getAttribute('aria-selected') === 'true'`);
  await cdp.eval(`document.activeElement?.dispatchEvent(new KeyboardEvent('keydown', { key: 'Home', bubbles: true, cancelable: true }))`);
  await cdp.waitFor(`() => document.querySelector('.live-cue-stage')?.innerText.includes('STEP 01') && Boolean(document.activeElement?.closest?.('.live-cue-dots')) && document.activeElement?.getAttribute('aria-selected') === 'true'`);
  await cdp.eval(`[...document.querySelectorAll('.live-cue-font-group button')].find(b => b.textContent === 'A+').click()`);
  await cdp.waitFor(`() => document.querySelector('.live-cue-font-pct')?.textContent === '115%'`);
  await cdp.eval(`[...document.querySelectorAll('.live-cue-nav button')].find(b => b.textContent.includes('다음 단계')).click()`);
  await cdp.waitFor(`() => document.querySelector('.live-cue-stage')?.innerText.includes('STEP 02')`);
  // v71: Live MC Cue Sheet surfaces assigned BGM strip on STEP 04 & matches STEP 09/10 order
  await cdp.eval(`document.querySelectorAll('.live-cue-dot')[3].click()`);
  await cdp.waitFor(`() => document.querySelector('.live-cue-stage')?.innerText.includes('STEP 04') && document.querySelector('.live-cue-bgm-strip')?.classList.contains('is-ready') && document.querySelector('.live-cue-bgm-strip')?.innerText.includes('Bruno Mars - Marry You') && document.querySelector('.live-cue-bgm-strip')?.innerText.includes('음원 확보')`);
  await cdp.eval(`document.querySelectorAll('.live-cue-dot')[8].click()`);
  await cdp.waitFor(`() => document.querySelector('.live-cue-stage')?.innerText.includes('STEP 09') && document.querySelector('.live-cue-bgm-strip')?.innerText.includes('신부→신랑→내빈')`);
  await cdp.eval(`document.querySelectorAll('.live-cue-dot')[9].click()`);
  await cdp.waitFor(`() => document.querySelector('.live-cue-stage')?.innerText.includes('STEP 10') && document.querySelector('.live-cue-bgm-strip')?.innerText.includes('아카펠라')`);
  await cdp.eval(`document.querySelector('#close-dialog').click()`);
  await cdp.waitFor(`() => !document.querySelector('#editor-dialog').open`);

  // Check custom botanical confirm modal on ceremony prep reset
  await cdp.eval(`document.querySelector('.ceremony-prep-list input[type="checkbox"]').click()`);
  await cdp.waitFor(`() => [...document.querySelectorAll('button')].some(b => b.textContent === '체크 초기화')`);
  await cdp.eval(`[...document.querySelectorAll('button')].find(b => b.textContent === '체크 초기화').click()`);
  await cdp.waitFor(`() => document.querySelector('#confirm-dialog').open`);
  await cdp.eval(`document.querySelector('#confirm-ok').click()`);
  await cdp.waitFor(`() => !document.querySelector('#confirm-dialog').open && ![...document.querySelectorAll('button')].some(b => b.textContent === '체크 초기화')`);

  // Test WAI-ARIA tablist ArrowRight keyboard navigation & focus retention
  await cdp.eval(`document.querySelector('[data-ceremony-tab="rundown"]').focus()`);
  await cdp.eval(`document.querySelector('[data-ceremony-tab="rundown"]').dispatchEvent(new KeyboardEvent('keydown', { key: 'ArrowRight', bubbles: true }))`);
  await cdp.waitFor(`() => document.querySelector('[data-ceremony-tab="guests"]')?.getAttribute('aria-selected') === 'true' && Boolean(document.querySelector('#guest-board-title'))`);
  assert.equal(await cdp.eval(`document.activeElement?.dataset?.ceremonyTab`), 'guests', 'ArrowRight on tablist must move focus to newly selected tab');

  // v72: Closing a dirty editor uses botanical #confirm-dialog instead of native window.confirm()
  await cdp.eval(`[...document.querySelectorAll('button')].find(b => b.textContent === '+ 하객 추가').click()`);
  await cdp.waitFor(`() => Boolean(document.querySelector('#guest-name'))`);
  await cdp.eval(`(() => { const el = document.querySelector('#guest-name'); el.value = '임시입력'; el.dispatchEvent(new Event('input', { bubbles: true })); })()`);
  await cdp.eval(`document.querySelector('#close-dialog').click()`);
  await cdp.waitFor(`() => document.querySelector('#confirm-dialog').open && document.querySelector('#confirm-title')?.textContent.includes('저장하지 않은 입력')`);
  await cdp.eval(`document.querySelector('#confirm-ok').click()`);
  await cdp.waitFor(`() => !document.querySelector('#confirm-dialog').open && !document.querySelector('#editor-dialog').open`);

  // Add a guest with 미확인 RSVP first, verify unsent quick filter, then log gift via Quick Entry and verify RSVP auto-syncs to 참석
  await cdp.eval(`[...document.querySelectorAll('button')].find(b => b.textContent === '+ 하객 추가').click()`);
  await cdp.waitFor(`() => Boolean(document.querySelector('#guest-name'))`);
  await cdp.eval(`(() => {
    document.querySelector('#guest-name').value = '테스트하객';
    document.querySelector('#guest-rsvp').value = '미확인';
    document.querySelector('#dialog-actions [type="submit"]').click();
  })()`);
  await cdp.waitFor(`() => !document.querySelector('#editor-dialog').open && document.querySelector('#main').innerText.includes('테스트하객') && Boolean(document.querySelector('.ledger-crosscheck-strip'))`);
  // Round 11: Batch Invite Sending Queue for unsent guests
  await cdp.eval(`[...document.querySelectorAll('.ledger-crosscheck-actions button')].find(b => b.textContent.includes('연속 발송')).click()`);
  await cdp.waitFor(`() => document.querySelector('#editor-dialog').open && Boolean(document.querySelector('.batch-invite-modal #batch-invite-text'))`);
  await cdp.eval(`document.querySelector('[data-invite-tone="warm"]').click()`);
  await cdp.waitFor(`() => document.querySelector('#batch-invite-text')?.value.includes('테스트하객') && document.querySelector('#batch-invite-text')?.value.includes('결혼하게 되었어')`);
  await cdp.eval(`[...document.querySelectorAll('.batch-thankyou-actions button')].find(b => b.textContent.includes('발송 완료만 표시')).click()`);
  await cdp.waitFor(`() => Boolean(document.querySelector('.batch-thankyou-done'))`);
  await cdp.eval(`[...document.querySelectorAll('.batch-thankyou-done button')].find(b => b.textContent.includes('하객 명단으로 돌아가기')).click()`);
  await cdp.waitFor(`() => !document.querySelector('#editor-dialog').open && document.querySelector('.ledger-row')?.innerText.includes('모바일 발송')`);

  // v72: Bulk guest paste import from KakaoTalk / plain text lines
  await cdp.eval(`[...document.querySelectorAll('button')].find(b => b.textContent.includes('명단·CSV 일괄 등록')).click()`);
  await cdp.waitFor(`() => document.querySelector('#editor-dialog').open && Boolean(document.querySelector('#guest-bulk-text'))`);
  await cdp.eval(`(() => {
    const ta = document.querySelector('#guest-bulk-text');
    ta.value = '김지훈 2명\\n박서연 (신부측 친구, 참석)';
    ta.dispatchEvent(new Event('input', { bubbles: true }));
  })()`);
  await cdp.waitFor(`() => document.querySelectorAll('.csv-preview-table tbody tr').length === 2 && !document.querySelector('#dialog-actions [type="submit"]').disabled`);
  await cdp.eval(`document.querySelector('#dialog-actions [type="submit"]').click()`);
  await cdp.waitFor(`() => !document.querySelector('#editor-dialog').open && document.querySelector('#main').innerText.includes('김지훈') && document.querySelector('#main').innerText.includes('박서연')`);

  await cdp.eval(`location.hash = '#/ceremony/gifts'`);
  await cdp.waitFor(`() => Boolean(document.querySelector('#gift-ledger-title'))`);
  await cdp.eval(`[...document.querySelectorAll('button')].find(b => b.textContent.includes('축의대 빠른 입력')).click()`);
  await cdp.waitFor(`() => Boolean(document.querySelector('#quick-gift-name')) && Boolean(document.querySelector('#quick-gift-sync-rsvp')?.checked)`);
  await cdp.eval(`(() => {
    document.querySelector('#quick-gift-name').value = '테스트하객';
    [...document.querySelectorAll('.quick-gift-amounts button')].find(b => b.textContent === '10만').click();
    document.querySelector('#dialog-actions [type="submit"]').click();
  })()`);
  await cdp.waitFor(`() => document.querySelector('.quick-gift-status')?.textContent.includes('이번 접수 1건')`);
  await cdp.eval(`[...document.querySelectorAll('#dialog-actions button')].find(b => b.textContent === '완료 닫기').click()`);
  await cdp.waitFor(`() => !document.querySelector('#editor-dialog').open && Boolean(document.querySelector('.side-ratio-card')) && document.querySelector('#main').innerText.includes('테스트하객')`);
  assert(await cdp.eval(`document.querySelector('.ledger-crosscheck-strip')?.innerText.includes('명단 일치 1건')`), 'Gift ledger cross-check strip must show matched guest count');

  // Verify guest RSVP was auto-updated to 참석 and banquet table estimate renders
  const syncedRsvp = await cdp.eval(`JSON.parse(localStorage.getItem('wedding:v1:preferences') || '{}').guestList?.find(g => g.name === '테스트하객')?.rsvp`);
  assert.equal(syncedRsvp, '참석', `Expected quick gift entry to auto-sync guest RSVP to 참석, got: ${syncedRsvp}`);
  await cdp.eval(`location.hash = '#/ceremony/guests'`);
  await cdp.waitFor(`() => document.querySelector('.ledger-crosscheck-strip')?.innerText.includes('8인석 1테이블')`);
  await cdp.eval(`location.hash = '#/ceremony/gifts'`);
  await cdp.waitFor(`() => Boolean(document.querySelector('#gift-ledger-title'))`);

  // Verify batch thank-you queue completes pending thank-you
  await cdp.eval(`[...document.querySelectorAll('button')].find(b => b.textContent.includes('미감사 1명 연속 보내기')).click()`);
  await cdp.waitFor(`() => document.querySelector('#editor-dialog').open && Boolean(document.querySelector('.batch-thankyou-modal'))`);
  await cdp.eval(`[...document.querySelectorAll('.batch-thankyou-actions button')].find(b => b.textContent.includes('완료만 체크')).click()`);
  await cdp.waitFor(`() => Boolean(document.querySelector('.batch-thankyou-done'))`);
  await cdp.eval(`[...document.querySelectorAll('.batch-thankyou-done button')].find(b => b.textContent.includes('장부로 돌아가기')).click()`);
  await cdp.waitFor(`() => !document.querySelector('#editor-dialog').open`);

  // Instant delete without blocking confirm() -> Undo toast restores record
  await cdp.eval(`[...document.querySelectorAll('.ledger-row button')].find(b => b.textContent === '삭제').click()`);
  await cdp.waitFor(`() => !document.querySelector('#toast').hidden && Boolean(document.querySelector('.toast-undo-btn')) && !document.querySelector('#main').innerText.includes('테스트하객')`);
  await cdp.eval(`document.querySelector('.toast-undo-btn').click()`);
  await cdp.waitFor(`() => document.querySelector('#main').innerText.includes('테스트하객')`);

  // v73: Bulk gift paste import (KakaoTalk / bank transfer text) + guest RSVP auto-sync
  await cdp.eval(`[...document.querySelectorAll('button')].find(b => b.textContent.includes('내역·CSV 일괄 등록')).click()`);
  await cdp.waitFor(`() => document.querySelector('#editor-dialog').open && Boolean(document.querySelector('#gift-bulk-text'))`);
  await cdp.eval(`(() => {
    const ta = document.querySelector('#gift-bulk-text');
    ta.value = '김지훈 10만\\n최수진 50,000 계좌';
    ta.dispatchEvent(new Event('input', { bubbles: true }));
  })()`);
  await cdp.waitFor(`() => document.querySelectorAll('.csv-preview-table tbody tr').length === 2 && document.querySelector('#dialog-actions [type="submit"]')?.textContent.includes('150,000원')`);
  await cdp.eval(`document.querySelector('#dialog-actions [type="submit"]').click()`);
  await cdp.waitFor(`() => !document.querySelector('#editor-dialog').open && document.querySelector('#main').innerText.includes('김지훈') && document.querySelector('#main').innerText.includes('최수진')`);
  const syncedBulkRsvp = await cdp.eval(`JSON.parse(localStorage.getItem('wedding:v1:preferences') || '{}').guestList?.find(g => g.name === '김지훈')?.rsvp`);
  assert.equal(syncedBulkRsvp, '참석', `Expected bulk gift import to auto-sync 김지훈 RSVP to 참석, got: ${syncedBulkRsvp}`);
  console.log('E2E PASS 5/8: Live MC cue sheet, tablist keyboard nav, bulk guest/gift paste, RSVP auto-sync, banquet tables, Batch Thank-You, Undo OK');

  // 6. Round 4 cross-links: Budget Net Cost Settlement, Day Ops Cash Denominations & Photo Call Mode, 30-Studio Archive
  await cdp.eval(`location.hash = '#/tips/budget'`);
  await cdp.waitFor(`() => Boolean(document.querySelector('.budget-net-settlement'))`);
  const netText = await cdp.eval(`document.querySelector('.budget-net-settlement')?.innerText || ''`);
  assert(netText.includes('250,000원') && netText.includes('13,750,000원'), `Expected net cost settlement card to reflect 14M - 250k = 13.75M, got: ${netText}`);

  await cdp.eval(`location.hash = '#/ceremony/dayops'`);
  await cdp.waitFor(`() => Boolean(document.querySelector('#dayops-title'))`);
  await cdp.eval(`[...document.querySelectorAll('button')].find(b => b.textContent.includes('기본 봉투 5종')).click()`);
  await cdp.waitFor(`() => document.querySelectorAll('.ledger-row').length >= 5`);
  // Round 9 + v72 + v81: Wedding Day Field Ops Hub (4 switcher tabs with ArrowRight keyboard nav + no duplicate aria-pressed + localStorage photo-call sync)
  await cdp.eval(`[...document.querySelectorAll('button')].find(b => b.textContent.includes('본식 당일 현장 모드')).click()`);
  await cdp.waitFor(`() => document.querySelector('#editor-dialog').open && document.querySelectorAll('.wedding-day-hub [role="tab"]').length === 4`);
  assert.equal(await cdp.eval(`[...document.querySelectorAll('.wedding-day-hub [role="tab"]')].every(t => !t.hasAttribute('aria-pressed'))`), true, 'Wedding Day Hub role="tab" must not set duplicate aria-pressed');
  await cdp.eval(`(() => { const first = document.querySelector('.wedding-day-hub [role="tab"]'); first.focus(); first.dispatchEvent(new KeyboardEvent('keydown', { key: 'ArrowRight', bubbles: true })); })()`);
  await cdp.waitFor(`() => document.querySelector('[data-wedding-hub-tab="envelopes"]')?.getAttribute('aria-selected') === 'true' && document.activeElement?.dataset?.weddingHubTab === 'envelopes' && document.querySelectorAll('.wedding-day-hub .field-ops-checklist li').length >= 5`);
  await cdp.eval(`document.querySelector('[data-wedding-hub-tab="photocall"]').click()`);
  await cdp.waitFor(`() => document.querySelectorAll('.wedding-day-hub .photo-call-btn').length >= 6`);
  await cdp.eval(`document.querySelector('.wedding-day-hub .photo-call-btn').click()`);
  await cdp.waitFor(`() => document.querySelector('.wedding-day-hub .photo-call-btn')?.classList.contains('is-done')`);
  await cdp.eval(`document.querySelector('[data-wedding-hub-tab="bgm"]').click()`);
  await cdp.waitFor(`() => document.querySelectorAll('.wedding-day-hub [data-hub-bgm]').length === 9`);
  await cdp.eval(`document.querySelector('#fbgm-bgm-candle').click()`);
  await cdp.waitFor(`() => document.querySelector('.wedding-day-hub [data-hub-bgm="bgm-candle"]')?.classList.contains('is-done')`);
  await cdp.eval(`document.querySelector('#close-dialog').click()`);
  await cdp.waitFor(`() => !document.querySelector('#editor-dialog').open`);
  await cdp.eval(`[...document.querySelectorAll('button')].find(b => b.textContent.includes('현장 호명 체크 모드')).click()`);
  await cdp.waitFor(`() => Boolean(document.querySelector('.photo-call-board')) && document.querySelector('.photo-call-head')?.innerText.includes('촬영 완료 1 /')`);

  // v90+v102: #/studios 3-way subtabs (briefing / prep / archive) + 2-column Lachma at-a-glance split
  await cdp.eval(`location.hash = '#/studios'`);
  await cdp.waitFor(`() => document.querySelector('[data-studio-tab="briefing"]')?.getAttribute('aria-selected') === 'true' && Boolean(document.querySelector('.lachma-deep-guide'))`);
  assert.equal(await cdp.eval(`Boolean(document.querySelector('.studio-briefing-split .lachma-at-a-glance')) && document.querySelector('.lachma-at-a-glance')?.innerText.includes('루나메이크업') && document.querySelector('.lachma-at-a-glance')?.innerText.includes('25만')`), true, 'Studios briefing must render 2-col Lachma at-a-glance box');
  assert.equal(await cdp.eval(`Boolean(document.querySelector('svg.shoot-flow-svg'))`), true, 'Studios briefing must render 4-step shoot flow SVG diagram');
  // Switch to 'prep' subtab for 4-outfit starter template, reorder, A4 print & shoot prep checklist
  await cdp.eval(`document.querySelector('[data-studio-tab="prep"]').click()`);
  await cdp.waitFor(`() => document.querySelector('[data-studio-tab="prep"]')?.getAttribute('aria-selected') === 'true' && Boolean(document.querySelector('#shoot-prep-pending-only')) && Boolean(document.querySelector('.shoot-brief-board'))`);
  // Round 10: Lachma Shoot Brief Board 4-outfit starter template fill
  await cdp.eval(`[...document.querySelectorAll('.shoot-brief-board button')].find(b => b.textContent.includes('기본 착장 4종 템플릿 채우기')).click()`);
  await cdp.waitFor(`() => document.querySelectorAll('.shoot-outfit-card').length === 4`);
  // v71: Outfit reorder (↓) swaps 1st & 2nd outfits and A4 print button renders
  assert.equal(await cdp.eval(`[...document.querySelectorAll('.shoot-brief-board button')].some(b => b.textContent.includes('촬영 당일 A4 인쇄'))`), true, 'Shoot brief board must show A4 print button');
  const firstOutfitIdBefore = await cdp.eval(`document.querySelectorAll('.shoot-outfit-card')[0]?.dataset.outfitId`);
  const secondOutfitIdBefore = await cdp.eval(`document.querySelectorAll('.shoot-outfit-card')[1]?.dataset.outfitId`);
  await cdp.eval(`document.querySelectorAll('.shoot-outfit-card')[0].querySelector('[data-outfit-move="down"]').click()`);
  await cdp.waitFor(`() => document.querySelectorAll('.shoot-outfit-card')[0]?.dataset.outfitId === ${JSON.stringify(secondOutfitIdBefore)} && document.querySelectorAll('.shoot-outfit-card')[1]?.dataset.outfitId === ${JSON.stringify(firstOutfitIdBefore)}`);
  await cdp.eval(`document.querySelectorAll('.shoot-outfit-card')[1].querySelector('[data-outfit-move="up"]').click()`);
  await cdp.waitFor(`() => document.querySelectorAll('.shoot-outfit-card')[0]?.dataset.outfitId === ${JSON.stringify(firstOutfitIdBefore)}`);
  // Round 9+10: Shoot Day Field Ops Briefing Mode (2 tabs: route & outfits brief)
  await cdp.eval(`[...document.querySelectorAll('button')].find(b => b.textContent.includes('촬영 당일 현장 모드')).click()`);
  await cdp.waitFor(`() => document.querySelector('#editor-dialog').open && Boolean(document.querySelector('.field-ops-shell .field-ops-loc-row')) && document.querySelectorAll('[data-shoot-ops-tab]').length === 2`);
  await cdp.eval(`document.querySelector('[data-shoot-ops-tab="brief"]').click()`);
  await cdp.waitFor(`() => document.querySelector('.field-ops-shell')?.innerText.includes('메인 풍성')`);
  await cdp.eval(`document.querySelector('#close-dialog').click()`);
  await cdp.waitFor(`() => !document.querySelector('#editor-dialog').open`);
  // Lachma shoot prep pending filter & copy button
  assert.equal(await cdp.eval(`[...document.querySelectorAll('.shoot-prep-filter-row button')].some(b => b.textContent.includes('남은 준비물 카톡 복사'))`), true, 'Lachma shoot prep must include remaining copy button');
  const shootTotal = await cdp.eval(`document.querySelectorAll('.lachma-prep-check-item').length`);
  await cdp.eval(`document.querySelector('.lachma-prep-check-item input[type="checkbox"]').click()`);
  await cdp.waitFor(`() => document.querySelectorAll('.lachma-prep-check-item.done').length === 1`);
  await cdp.eval(`document.querySelector('#shoot-prep-pending-only').click()`);
  await cdp.waitFor(`() => document.querySelectorAll('.lachma-prep-check-item').length === ${shootTotal - 1}`);
  await cdp.eval(`document.querySelector('#shoot-prep-pending-only').click()`);
  await cdp.waitFor(`() => document.querySelectorAll('.lachma-prep-check-item').length === ${shootTotal}`);

  // Switch to 'archive' subtab: v100 30-studio archive starts at 6 cards with pager -> expand to 30 -> 2-way compare, favorite toggle, memo modal, search
  await cdp.eval(`document.querySelector('[data-studio-tab="archive"]').click()`);
  await cdp.waitFor(`() => document.querySelector('[data-studio-tab="archive"]')?.getAttribute('aria-selected') === 'true' && document.querySelectorAll('.studio-archive-card').length === 6 && Boolean(document.querySelector('.studio-archive-pager'))`);
  await cdp.eval(`[...document.querySelectorAll('.studio-archive-pager button')].find(b => b.textContent.includes('전체 30곳')).click()`);
  await cdp.waitFor(`() => document.querySelectorAll('.studio-archive-card').length === 30`);
  await cdp.eval(`document.querySelectorAll('.studio-archive-card')[0].querySelector('button[aria-pressed]').click()`);
  await cdp.waitFor(`() => document.querySelector('.studio-archive-drawer')?.open === true && Boolean(document.querySelector('.studio-archive-compare'))`);
  await cdp.eval(`document.querySelectorAll('.studio-archive-card')[1].querySelector('button[aria-pressed]').click()`);
  await cdp.waitFor(`() => document.querySelector('.studio-archive-compare')?.innerText.includes('(2/2)')`);
  await cdp.eval(`[...document.querySelectorAll('.studio-archive-card')[0].querySelectorAll('button')].find(b => b.textContent.includes('메모')).click()`);
  await cdp.waitFor(`() => document.querySelector('#editor-dialog').open && Boolean(document.querySelector('#studio-archive-memo-input'))`);
  await cdp.eval(`(() => { document.querySelector('#studio-archive-memo-input').value = '자연광 샘플 참고'; document.querySelector('#dialog-actions [type="submit"]').click(); })()`);
  await cdp.waitFor(`() => !document.querySelector('#editor-dialog').open && document.querySelector('.studio-archive-card')?.innerText.includes('자연광 샘플 참고')`);
  await cdp.eval(`(() => { const inp = document.querySelector('#studio-archive-search'); inp.value = '포에버마인'; inp.dispatchEvent(new Event('input', { bubbles: true })); })()`);
  await cdp.waitFor(`() => document.querySelectorAll('.studio-archive-card').length === 2`);

  // v90: Mokpo & Suncheon Hanbok / Bespoke Suit directory (#/attire): 8-card default pagination + expand to 29, living-area clusters, 3-shop compare tray & modal, Undo, subtabs, search, favorites, memo, checklist, table view
  await cdp.eval(`location.hash = '#/attire'`);
  await cdp.waitFor(`() => document.querySelector('#main')?.dataset.renderedRoute === 'attire' && document.querySelectorAll('.attire-shop-card').length === 8 && Boolean(document.querySelector('.attire-load-more-bar'))`);
  assert.equal(await cdp.eval(`document.querySelectorAll('.attire-kpi-strip.is-slim-bar .attire-status-chip').length`), 4, 'Attire tab must render 1-row slim status bar with 4 chips');
  assert.equal(await cdp.eval(`document.querySelectorAll('.attire-dist-strip [data-attire-dist-area]').length`), 7, 'Attire tab must render 7-cluster proportional distribution bar');
  const attireStripH = await cdp.eval(`Math.round(document.querySelector('.attire-kpi-strip.is-slim-bar')?.getBoundingClientRect().height || 0)`);
  assert(attireStripH > 0 && attireStripH <= 64, `Attire slim status bar must stay compact <=64px, got: ${attireStripH}px`);
  const attireBarH = await cdp.eval(`Math.round(document.querySelector('.attire-controls-bar')?.getBoundingClientRect().height || 0)`);
  assert(attireBarH <= 165, `Desktop attire sticky toolbar must stay compact <=165px, got: ${attireBarH}px`);
  assert.equal(await cdp.eval(`Boolean(document.querySelector('.attire-card-actions .action-more-menu a[role="menuitem"][target="_blank"]'))`), true, 'Attire cards with multiple channels must group secondary links into channel overflow menu');
  // Expand all 29 shops via load-more bar
  await cdp.eval(`[...document.querySelectorAll('.attire-load-more-bar button')].find(b => b.textContent.includes('전체 29곳')).click()`);
  await cdp.waitFor(`() => document.querySelectorAll('.attire-shop-card').length === 29`);
  // Living-area cluster filter via clickable distribution bar (남악 -> 2 shops)
  await cdp.eval(`document.querySelector('[data-attire-dist-area="목포:남악"]').click()`);
  await cdp.waitFor(`() => document.querySelectorAll('.attire-shop-card').length === 2`);
  await cdp.eval(`document.querySelector('[data-attire-area="all"]').click()`);
  await cdp.waitFor(`() => document.querySelectorAll('.attire-shop-card').length === 8`);
  // 3-shop compare tray, side-by-side modal, and clear with Undo
  await cdp.eval(`document.querySelectorAll('.attire-shop-card [data-attire-compare]')[0].click()`);
  await cdp.waitFor(`() => document.querySelector('.attire-compare-tray')?.innerText.includes('비교함 (1/3)') && document.body.classList.contains('has-compare-tray')`);
  await cdp.eval(`document.querySelectorAll('.attire-shop-card [data-attire-compare]')[1].click()`);
  await cdp.waitFor(`() => document.querySelector('.attire-compare-tray')?.innerText.includes('비교함 (2/3)')`);
  await cdp.eval(`[...document.querySelectorAll('.attire-compare-tray button')].find(b => b.textContent.includes('나란히 비교 보기')).click()`);
  await cdp.waitFor(`() => document.querySelector('#editor-dialog').open && document.querySelectorAll('.attire-compare-table [data-compare-col]').length === 2 && [...document.querySelectorAll('#editor-body button')].some(b => b.textContent.includes('비교표 A4 인쇄'))`);
  await cdp.eval(`document.querySelector('#close-dialog').click()`);
  await cdp.waitFor(`() => !document.querySelector('#editor-dialog').open`);
  await cdp.eval(`[...document.querySelectorAll('.attire-compare-tray button')].find(b => b.textContent === '비우기').click()`);
  await cdp.waitFor(`() => !document.querySelector('.attire-compare-tray') && Boolean(document.querySelector('.toast-undo-btn'))`);
  await cdp.eval(`document.querySelector('.toast-undo-btn').click()`);
  await cdp.waitFor(`() => document.querySelector('.attire-compare-tray')?.innerText.includes('비교함 (2/3)')`);
  await cdp.eval(`[...document.querySelectorAll('.attire-compare-tray button')].find(b => b.textContent === '비우기').click()`);
  await cdp.waitFor(`() => !document.querySelector('.attire-compare-tray')`);
  // Subtabs: hanbok (8 paginated -> 16), suit (8 paginated -> 13), guide (10 checks + 2 tour boxes + interactive tour shop chips)
  await cdp.eval(`document.querySelector('.subtab-btn[data-subtab="hanbok"]').click()`);
  await cdp.waitFor(`() => document.querySelectorAll('.attire-shop-card').length === 8 && document.querySelector('.attire-result-count')?.innerText.includes('16곳')`);
  await cdp.eval(`document.querySelector('.subtab-btn[data-subtab="suit"]').click()`);
  await cdp.waitFor(`() => document.querySelectorAll('.attire-shop-card').length === 8 && document.querySelector('.attire-result-count')?.innerText.includes('13곳')`);
  await cdp.eval(`document.querySelector('.subtab-btn[data-subtab="guide"]').click()`);
  await cdp.waitFor(`() => document.querySelectorAll('.attire-check-item').length === 10 && document.querySelectorAll('.attire-tour-box').length === 2 && document.querySelectorAll('[data-tour-shop]').length >= 20`);
  await cdp.eval(`document.querySelector('.attire-check-item input[type="checkbox"]').click()`);
  await cdp.waitFor(`() => document.querySelectorAll('.attire-check-item.is-done').length === 1`);
  assert.deepEqual(await cdp.eval(`JSON.parse(localStorage.getItem('wedding:v1:preferences') || '{}').attireChecks`), ['att-01'], 'Attire check must persist to wedding:v1:preferences');
  await cdp.eval(`document.querySelector('.attire-check-item input[type="checkbox"]').click()`);
  await cdp.waitFor(`() => document.querySelectorAll('.attire-check-item.is-done').length === 0`);
  // v91: clicking an interactive tour shop chip jumps directly to that shop in 'all' view
  await cdp.eval(`document.querySelector('[data-tour-shop="sc-st-foton"]').click()`);
  await cdp.waitFor(`() => document.querySelector('.subtab-btn[data-subtab="all"]')?.getAttribute('aria-selected') === 'true' && document.querySelectorAll('.attire-shop-card[data-attire-id="sc-st-foton"]').length === 1`);
  await cdp.eval(`(() => { const inp = document.querySelector('#attire-search'); inp.value = ''; inp.dispatchEvent(new Event('input', { bubbles: true })); })()`);
  await cdp.waitFor(`() => document.querySelectorAll('.attire-shop-card').length === 8`);
  await cdp.eval(`[...document.querySelectorAll('.attire-controls-bar .trip-filter-chip')].find(b => b.textContent.startsWith('순천')).click()`);
  await cdp.waitFor(`() => document.querySelector('.attire-result-count')?.innerText.includes('16곳')`);
  await cdp.eval(`[...document.querySelectorAll('.attire-controls-bar .trip-filter-chip')].find(b => b.textContent.startsWith('목포')).click()`);
  await cdp.waitFor(`() => document.querySelector('.attire-result-count')?.innerText.includes('13곳')`);
  await cdp.eval(`[...document.querySelectorAll('.attire-controls-bar .trip-filter-chip')].find(b => b.textContent.startsWith('전체 지역')).click()`);
  await cdp.waitFor(`() => document.querySelector('.attire-result-count')?.innerText.includes('29곳')`);
  // Search verified phone shop vs unverified phone shop (must NOT emit tel: link for 스토프테일러)
  await cdp.eval(`(() => { const inp = document.querySelector('#attire-search'); inp.value = '벨리노'; inp.dispatchEvent(new Event('input', { bubbles: true })); })()`);
  await cdp.waitFor(`() => document.querySelectorAll('.attire-shop-card').length === 1 && Boolean(document.querySelector('.attire-shop-card a[href^="tel:"]'))`);
  await cdp.eval(`(() => { const inp = document.querySelector('#attire-search'); inp.value = '스토프테일러'; inp.dispatchEvent(new Event('input', { bubbles: true })); })()`);
  await cdp.waitFor(`() => document.querySelectorAll('.attire-shop-card').length === 1 && !document.querySelector('.attire-shop-card a[href^="tel:"]')`);
  // Search 포튼가먼트 -> favorite + consultation memo + v91 real quote + budget sync/Undo + fitting booking
  await cdp.eval(`(() => { const inp = document.querySelector('#attire-search'); inp.value = '포튼가먼트'; inp.dispatchEvent(new Event('input', { bubbles: true })); })()`);
  await cdp.waitFor(`() => document.querySelectorAll('.attire-shop-card[data-attire-id="sc-st-foton"]').length === 1`);
  await cdp.eval(`document.querySelector('.attire-shop-card[data-attire-id="sc-st-foton"] .attire-fav-btn').click()`);
  await cdp.waitFor(`() => document.querySelector('.attire-shop-card[data-attire-id="sc-st-foton"]')?.classList.contains('is-fav')`);
  assert.deepEqual(await cdp.eval(`JSON.parse(localStorage.getItem('wedding:v1:preferences') || '{}').attireFavorites`), ['sc-st-foton'], 'Attire favorite must persist to wedding:v1:preferences');
  await cdp.eval(`[...document.querySelectorAll('.attire-shop-card[data-attire-id="sc-st-foton"] button')].find(b => b.textContent.includes('상담 메모')).click()`);
  await cdp.waitFor(`() => document.querySelector('#editor-dialog').open && Boolean(document.querySelector('#attire-memo-input'))`);
  await cdp.eval(`(() => { const ta = document.querySelector('#attire-memo-input'); ta.value = '1월 초 가봉 상담 예약'; ta.dispatchEvent(new Event('input', { bubbles: true })); document.querySelector('#dialog-actions [type="submit"]').click(); })()`);
  await cdp.waitFor(`() => !document.querySelector('#editor-dialog').open && document.querySelector('.attire-shop-card[data-attire-id="sc-st-foton"] .attire-memo-preview')?.innerText.includes('1월 초 가봉')`);
  // v91: Real quote recording -> budget sync bar -> sync to budgetPlan.rings + Undo
  await cdp.eval(`[...document.querySelectorAll('.attire-shop-card[data-attire-id="sc-st-foton"] button')].find(b => b.textContent.includes('실견적')).click()`);
  await cdp.waitFor(`() => document.querySelector('#editor-dialog').open && Boolean(document.querySelector('#attire-quote-total'))`);
  await cdp.eval(`(() => {
    const t = document.querySelector('#attire-quote-total'); t.value = '1250000'; t.dispatchEvent(new Event('input', { bubbles: true }));
    const d = document.querySelector('#attire-quote-deposit'); d.value = '300000'; d.dispatchEvent(new Event('input', { bubbles: true }));
    const n = document.querySelector('#attire-quote-note'); n.value = '영국원단+셔츠+리폼'; n.dispatchEvent(new Event('input', { bubbles: true }));
    document.querySelector('#dialog-actions [type="submit"]').click();
  })()`);
  await cdp.waitFor(`() => !document.querySelector('#editor-dialog').open && document.querySelector('.attire-private-quote-box')?.innerText.includes('1,250,000원') && document.querySelector('.attire-budget-sync-bar')?.innerText.includes('1,250,000원')`);
  await cdp.eval(`[...document.querySelectorAll('.attire-budget-sync-bar button')].find(b => b.textContent.includes('통합 예산표')).click()`);
  await cdp.waitFor(`() => Boolean(document.querySelector('.budget-synced-badge')) && Boolean(document.querySelector('.toast-undo-btn'))`);
  assert.equal(await cdp.eval(`JSON.parse(localStorage.getItem('wedding:v1:preferences') || '{}').budgetPlan?.rings?.actual`), 1250000, 'Attire budget sync must update budgetPlan.rings.actual');
  await cdp.eval(`document.querySelector('.toast-undo-btn').click()`);
  await cdp.waitFor(`() => !document.querySelector('.budget-synced-badge')`);
  // v91: Fitting appointment booking -> vendorSchedules + card badge
  await cdp.eval(`[...document.querySelectorAll('.attire-shop-card[data-attire-id="sc-st-foton"] button')].find(b => b.textContent.includes('피팅 예약')).click()`);
  await cdp.waitFor(`() => document.querySelector('#editor-dialog').open && Boolean(document.querySelector('#attire-book-date'))`);
  await cdp.eval(`(() => {
    const dt = document.querySelector('#attire-book-date'); dt.value = '2026-12-20'; dt.dispatchEvent(new Event('input', { bubbles: true }));
    document.querySelector('#dialog-actions [type="submit"]').click();
  })()`);
  await cdp.waitFor(`() => !document.querySelector('#editor-dialog').open && document.querySelector('.attire-shop-card[data-attire-id="sc-st-foton"] .attire-booked-chip')?.innerText.includes('2026-12-20')`);
  const attireBooked = await cdp.eval(`JSON.parse(localStorage.getItem('wedding:v1:preferences') || '{}').vendorSchedules?.find(v => v.id === 'vsched-attire-sc-st-foton')`);
  assert.equal(attireBooked?.category, '💍 예물·예복·한복', 'Attire fitting booking must save under 💍 예물·예복·한복 in vendorSchedules');
  assert.equal(attireBooked?.date, '2026-12-20');
  // Clear search -> test 💰 실견적 filter
  await cdp.eval(`(() => { const inp = document.querySelector('#attire-search'); inp.value = ''; inp.dispatchEvent(new Event('input', { bubbles: true })); })()`);
  await cdp.waitFor(`() => document.querySelectorAll('.attire-shop-card').length === 8`);
  await cdp.eval(`document.querySelector('[data-attire-quotes-filter]').click()`);
  await cdp.waitFor(`() => document.querySelectorAll('.attire-shop-card').length === 1 && Boolean(document.querySelector('.attire-shop-card[data-attire-id="sc-st-foton"]'))`);
  await cdp.eval(`document.querySelector('[data-attire-quotes-filter]').click()`);
  await cdp.waitFor(`() => document.querySelectorAll('.attire-shop-card').length === 8`);
  // Table view toggle shows all 29 rows
  await cdp.eval(`[...document.querySelectorAll('.attire-view-toggle .trip-filter-chip')].find(b => b.textContent.includes('표')).click()`);
  await cdp.waitFor(`() => document.querySelectorAll('.attire-table tbody tr').length === 29`);
  await cdp.eval(`[...document.querySelectorAll('.attire-view-toggle .trip-filter-chip')].find(b => b.textContent.includes('카드')).click()`);
  await cdp.waitFor(`() => document.querySelectorAll('.attire-shop-card').length === 8`);

  // Verify Round 8 prenatal-badges flex-wrap layout fix + Home items bulk .ics & filter reset
  await cdp.eval(`location.hash = '#/prenatal/hospital'`);
  await cdp.waitFor(`() => Boolean(document.querySelector('.prenatal-badges'))`);
  const badgeLayout = await cdp.eval(`(() => { const cs = getComputedStyle(document.querySelector('.prenatal-badges')); return { display: cs.display, wrap: cs.flexWrap, gap: cs.gap }; })()`);
  assert.equal(badgeLayout.display, 'flex', `.prenatal-badges must be flex, got: ${badgeLayout.display}`);
  assert.equal(badgeLayout.wrap, 'wrap', `.prenatal-badges must wrap, got: ${badgeLayout.wrap}`);
  assert.notEqual(badgeLayout.gap, '0px', `.prenatal-badges must have positive gap, got: ${badgeLayout.gap}`);

  await cdp.eval(`location.hash = '#/tips/home'`);
  await cdp.waitFor(`() => Boolean(document.querySelector('#home-items-title'))`);
  await cdp.eval(`[...document.querySelectorAll('button')].find(b => b.textContent === '+ 품목 추가').click()`);
  await cdp.waitFor(`() => Boolean(document.querySelector('#home-item-name'))`);
  await cdp.eval(`(() => {
    document.querySelector('#home-item-name').value = '로봇청소기';
    document.querySelector('#home-item-date').value = '2027-05-10';
    document.querySelector('#dialog-actions [type="submit"]').click();
  })()`);
  await cdp.waitFor(`() => !document.querySelector('#editor-dialog').open && [...document.querySelectorAll('.home-items-board button')].some(b => b.textContent.includes('배송 일정 일괄 .ics'))`);
  await cdp.eval(`(() => { const inp = document.querySelector('#home-item-search'); inp.value = '없는품목'; inp.dispatchEvent(new Event('input', { bubbles: true })); })()`);
  await cdp.waitFor(`() => Boolean(document.querySelector('.home-items-board .filter-reset-chip'))`);
  await cdp.eval(`document.querySelector('.home-items-board .filter-reset-chip').click()`);
  await cdp.waitFor(`() => !document.querySelector('.home-items-board .filter-reset-chip') && document.querySelector('.home-items-list')?.innerText.includes('로봇청소기')`);
  console.log('E2E PASS 6/8: Budget net settlement, Day Ops photo-call, Studio prep/30-archive compare & memo, Prenatal badges, Home bulk .ics OK');

  // 7. Dark-mode invitation contrast + dark-mode @media print guard + BGM + live KakaoTalk OG preview + Draft save/reload/revert (botanical confirm)
  await cdp.eval(`location.hash = '#/invitation'`);
  await cdp.waitFor(`() => [...document.querySelectorAll('button')].some(b => b.textContent === '예식 정보 편집') && Boolean(document.querySelector('.invitation-bgm-btn'))`);
  const darkBtnBg = await cdp.eval(`getComputedStyle(document.querySelector('.invitation-bgm-btn')).backgroundColor`);
  assert.equal(darkBtnBg, 'rgb(28, 36, 31)', `Dark-mode invitation BGM button must have dark surface, got: ${darkBtnBg}`);
  const kickerBg = await cdp.eval(`getComputedStyle(document.querySelector('.place-kicker')).backgroundColor`);
  assert.equal(kickerBg, 'rgb(36, 52, 41)', `Dark-mode .place-kicker must have dark surface, got: ${kickerBg}`);
  assert.equal(await cdp.eval(`[...document.querySelectorAll('.invitation-share-foot button')].some(b => b.textContent.includes('청첩장 인쇄'))`), true, 'Invitation share footer must include print button');
  const shareGridCheck = await cdp.eval(`(() => {
    const foot = document.querySelector('.invitation-share-foot');
    const btns = [...foot.querySelectorAll('button')];
    const rects = btns.map(b => b.getBoundingClientRect());
    const rows = [...new Set(rects.map(r => Math.round(r.top)))];
    const widths = rects.map(r => Math.round(r.width));
    return { display: getComputedStyle(foot).display, count: btns.length, rowCount: rows.length, maxWidthDiff: Math.max(...widths) - Math.min(...widths) };
  })()`);
  assert.equal(shareGridCheck.display, 'grid', `Invitation share footer must use grid, got: ${shareGridCheck.display}`);
  assert.equal(shareGridCheck.count, 6, 'Planner invitation share footer should have 6 buttons');
  assert.equal(shareGridCheck.rowCount, 2, `Planner 6 share buttons must align cleanly in 2 rows (3x2), got: ${shareGridCheck.rowCount}`);
  assert(shareGridCheck.maxWidthDiff <= 2, `Share buttons must have uniform width, diff=${shareGridCheck.maxWidthDiff}px`);

  // Verify dark mode automatically resets to crisp light paper under @media print
  await cdp.send('Emulation.setEmulatedMedia', { media: 'print' });
  await new Promise(res => setTimeout(res, 120));
  const printAudit = await cdp.eval(`({
    htmlBg: getComputedStyle(document.documentElement).backgroundColor,
    bodyBg: getComputedStyle(document.body).backgroundColor,
    invBgImg: getComputedStyle(document.querySelector('.invitation')).backgroundImage,
    msgColor: getComputedStyle(document.querySelector('.invitation .message')).color
  })`);
  await cdp.send('Emulation.setEmulatedMedia', { media: 'screen' });
  assert.equal(printAudit.htmlBg, 'rgb(255, 255, 255)', `Print mode html must be white even in dark theme, got: ${printAudit.htmlBg}`);
  assert(!printAudit.invBgImg.includes('31, 39, 34'), `Print mode invitation must not bleed dark gradient, got: ${printAudit.invBgImg}`);
  assert.equal(printAudit.msgColor, 'rgb(68, 64, 60)', `Print mode invitation message text must use dark ink, got: ${printAudit.msgColor}`);

  assert.equal(await cdp.eval(`document.querySelector('.invitation-bgm-preset-btn')?.hidden`), true, 'BGM preset button hidden while paused');
  await cdp.eval(`document.querySelector('.invitation-bgm-btn').click()`);
  await cdp.waitFor(`() => document.querySelector('.invitation-bgm-preset-btn')?.hidden === false`);
  await cdp.eval(`document.querySelector('.invitation-bgm-preset-btn').click()`);
  await cdp.waitFor(`() => document.querySelector('.invitation-bgm-preset-btn')?.textContent.includes('오르골')`);
  await cdp.eval(`document.querySelector('.invitation-bgm-btn').click()`);
  await cdp.waitFor(`() => document.querySelector('.invitation-bgm-preset-btn')?.hidden === true`);
  // Round 10 + v83: 390px Mobile Invitation Phone Frame Preview modal lazy-loads invitation-tools-ui.js
  assert.equal(requestedUrls.some(u => u.includes('invitation-tools-ui.js')), false, 'invitation-tools-ui.js must stay deferred until a planner modal opens');
  await cdp.eval(`[...document.querySelectorAll('button')].find(b => b.textContent.includes('390px 폰 미리보기')).click()`);
  await cdp.waitFor(`() => document.querySelector('#editor-dialog').open && Boolean(document.querySelector('.mobile-preview-frame iframe.mobile-preview-iframe'))`);
  assert.equal(requestedUrls.some(u => u.includes('invitation-tools-ui.js')), true, 'Opening 390px preview modal must lazy-load invitation-tools-ui.js');
  await cdp.eval(`document.querySelector('#close-dialog').click()`);
  await cdp.waitFor(`() => !document.querySelector('#editor-dialog').open`);

  await cdp.eval(`[...document.querySelectorAll('button')].find(b => b.textContent === '예식 정보 편집').click()`);
  await cdp.waitFor(`() => document.querySelector('#editor-dialog').open && Boolean(document.querySelector('.kakao-og-bubble'))`);
  await cdp.eval(`(() => {
    const v = document.querySelector('#field-venue'); v.value = '순천아모르 테스트홀'; v.dispatchEvent(new Event('input', { bubbles: true }));
    const m = document.querySelector('#field-message'); m.value = '브라우저 초안 검증 인사말'; m.dispatchEvent(new Event('input', { bubbles: true }));
  })()`);
  const ogDesc = await cdp.eval(`document.querySelector('.kakao-og-desc')?.textContent`);
  assert(ogDesc && ogDesc.includes('순천아모르 테스트홀'), `Expected live Kakao OG desc update, got: ${ogDesc}`);
  await cdp.eval(`document.querySelector('#dialog-actions [type="submit"]').click()`);
  await cdp.waitFor(`() => !document.querySelector('#editor-dialog').open`);
  await reload();
  await cdp.waitFor(`() => document.querySelector('#draft-banner') && !document.querySelector('#draft-banner').hidden`);
  assert(await cdp.eval(`document.querySelector('#main').innerText.includes('브라우저 초안 검증 인사말')`), 'Draft must persist after reload');
  await cdp.eval(`document.querySelector('#manage-content').click()`);
  await cdp.waitFor(`() => document.querySelector('#editor-dialog').open && document.querySelector('#editor-body').innerText.includes('초대 인사') && document.querySelectorAll('.storage-health-chips .spec-chip').length >= 2 && Boolean(document.querySelector('.publish-preflight-box'))`);
  await cdp.eval(`[...document.querySelectorAll('#editor-body button')].find(b => b.textContent === '공개본으로 돌아가기').click()`);
  await cdp.waitFor(`() => document.querySelector('#confirm-dialog').open`);
  await cdp.eval(`document.querySelector('#confirm-ok').click()`);
  await cdp.waitFor(`() => !document.querySelector('#confirm-dialog').open && !document.querySelector('#editor-dialog').open && document.querySelector('#draft-banner').hidden`);
  assert.equal(await cdp.eval(`localStorage.getItem('wedding:v1:draft')`), null, 'Draft cleared on revert to public');

  // Round 10+11: Story 4-prompt cards & Album 3-step onboarding cards
  await cdp.eval(`location.hash = '#/story'`);
  await cdp.waitFor(`() => document.querySelectorAll('.story-prompt-card').length === 4`);
  await cdp.eval(`document.querySelector('.story-prompt-card').click()`);
  await cdp.waitFor(`() => document.querySelector('#editor-dialog').open && Boolean(document.querySelector('#field-title')?.value)`);
  await cdp.eval(`document.querySelector('#close-dialog').click()`);
  await cdp.waitFor(`() => !document.querySelector('#editor-dialog').open`);
  await cdp.eval(`location.hash = '#/albums'`);
  await cdp.waitFor(`() => document.querySelectorAll('.album-onboarding-card').length === 3`);
  console.log('E2E PASS 7/8: Invitation dark contrast + print guard + 390px preview + BGM + OG preview + Storage/Preflight + Story/Album onboarding + Draft revert OK');

  // 8. 24-view Dark Mode bright-box + WCAG AA contrast guard + Light Mode rose label guard + zero overflow in 1280px & 390px
  const darkAuditViews = [
    ['home', 'home'],
    ['invitation', 'invitation'],
    ['story', 'story'],
    ['albums', 'albums'],
    ['studios/briefing', 'studios'],
    ['studios/prep', 'studios'],
    ['studios/archive', 'studios'],
    ['attire/all', 'attire'],
    ['attire/hanbok', 'attire'],
    ['attire/suit', 'attire'],
    ['attire/guide', 'attire'],
    ['honeymoon', 'honeymoon'],
    ['honeymoon/bohol', 'honeymoon'],
    ['ceremony/rundown', 'ceremony'],
    ['ceremony/guests', 'ceremony'],
    ['ceremony/gifts', 'ceremony'],
    ['ceremony/dayops', 'ceremony'],
    ['prenatal/hospital', 'prenatal'],
    ['prenatal/subsidy', 'prenatal'],
    ['prenatal/guide', 'prenatal'],
    ['tips/tips', 'tips'],
    ['tips/budget', 'tips'],
    ['tips/schedule', 'tips'],
    ['tips/home', 'tips'],
    ['tips/benefits', 'tips']
  ];
  const brightBoxFailures = [];
  const darkContrastFailures = [];
  const headingFailures = [];
  const unlabeledFailures = [];
  for (const [hashPath, expectedRoute] of darkAuditViews) {
    await cdp.eval(`location.hash = '#/${hashPath}'`);
    await cdp.waitFor(`() => document.querySelector('#main')?.dataset.renderedRoute === '${expectedRoute}' && !document.querySelector('.loading-state')`);
    await new Promise(res => setTimeout(res, 80));
    assert.equal(await cdp.eval(`document.documentElement.scrollWidth <= window.innerWidth`), true, `Desktop 1280px dark-mode overflow on ${hashPath}`);
    const audit = await cdp.eval(`(() => {
      const parseRgb = str => {
        const m = String(str || '').match(/rgba?\\((\\d+),\\s*(\\d+),\\s*(\\d+)(?:,\\s*([\\d.]+))?\\)/);
        return m ? { r: +m[1], g: +m[2], b: +m[3], a: m[4] === undefined ? 1 : +m[4] } : null;
      };
      const lum = c => [c.r, c.g, c.b].map(v => { v /= 255; return v <= 0.03928 ? v / 12.92 : Math.pow((v + 0.055) / 1.055, 2.4); }).reduce((a, v, i) => a + v * [0.2126, 0.7152, 0.0722][i], 0);
      const cr = (c1, c2) => { const l1 = lum(c1), l2 = lum(c2); return (Math.max(l1, l2) + 0.05) / (Math.min(l1, l2) + 0.05); };
      const effBg = el => {
        let cur = el;
        while (cur && cur !== document) {
          const c = parseRgb(getComputedStyle(cur).backgroundColor);
          if (c && c.a > 0.75) return c;
          cur = cur.parentElement;
        }
        return parseRgb(getComputedStyle(document.body).backgroundColor);
      };
      const bright = [];
      for (const el of document.querySelectorAll('#main *')) {
        if (el.closest('svg, .kakao-og-bubble, .kakao-og-chat-bg') || el.matches('img, svg, canvas, input[type="checkbox"], input[type="radio"]')) continue;
        const rect = el.getBoundingClientRect();
        if (rect.width < 24 || rect.height < 16) continue;
        const cs = getComputedStyle(el);
        if (cs.display === 'none' || cs.visibility === 'hidden' || Number(cs.opacity) < 0.1) continue;
        const bg = parseRgb(cs.backgroundColor);
        if (bg && bg.a > 0.6 && bg.r > 200 && bg.g > 195 && bg.b > 185) {
          bright.push(el.tagName.toLowerCase() + (el.className ? '.' + String(el.className).trim().replace(/\\s+/g, '.') : '') + ' (' + cs.backgroundColor + ')');
        }
      }
      const lowCr = [];
      const keyTargets = document.querySelectorAll('.main-nav a, #main .button:not(.quiet):not(.danger):not(.is-danger), #main .subtab-btn.is-active .subtab-badge, #main .trip-filter-chip[aria-pressed="true"], #main .arch-date-chip, #main .density-btn.is-active, #main .honeymoon-mode-tab.is-active');
      for (const el of keyTargets) {
        const rect = el.getBoundingClientRect();
        if (rect.width < 4 || rect.height < 4) continue;
        const cs = getComputedStyle(el);
        if (cs.display === 'none' || cs.visibility === 'hidden') continue;
        const fg = parseRgb(cs.color), bg = effBg(el);
        if (fg && bg) {
          const ratio = cr(fg, bg);
          if (ratio < 4.5) lowCr.push(el.tagName.toLowerCase() + '.' + String(el.className || 'nav').trim().split(/\\s+/)[0] + ':' + ratio.toFixed(2));
        }
      }
      const hLevels = [...document.querySelectorAll('#main h1, #main h2, #main h3, #main h4, #main h5, #main h6')]
        .filter(h => { const r = h.getBoundingClientRect(); return r.width > 0 && r.height > 0; })
        .map(h => Number(h.tagName[1]));
      const hBad = [];
      const h1s = hLevels.filter(n => n === 1).length;
      if (h1s !== 1) hBad.push('h1=' + h1s);
      for (let i = 1; i < hLevels.length; i++) {
        if (hLevels[i] - hLevels[i - 1] > 1) hBad.push('h' + hLevels[i - 1] + '->h' + hLevels[i]);
      }
      const unlabeled = [];
      for (const el of document.querySelectorAll('#main button, #main a[href], #main summary')) {
        const r = el.getBoundingClientRect();
        if (r.width === 0 || r.height === 0) continue;
        const cs = getComputedStyle(el);
        if (cs.display === 'none' || cs.visibility === 'hidden') continue;
        const name = (el.getAttribute('aria-label') || el.getAttribute('title') || el.textContent || '').trim();
        if (!name) unlabeled.push(el.tagName.toLowerCase() + '.' + String(el.className || ''));
      }
      for (const el of document.querySelectorAll('#main input:not([type="hidden"]), #main select, #main textarea')) {
        const r = el.getBoundingClientRect();
        if (r.width === 0 || r.height === 0) continue;
        const cs = getComputedStyle(el);
        if (cs.display === 'none' || cs.visibility === 'hidden') continue;
        const ok = Boolean(el.getAttribute('aria-label') || el.getAttribute('aria-labelledby') || el.closest('label') || (el.id && document.querySelector('label[for="' + CSS.escape(el.id) + '"]')));
        if (!ok) unlabeled.push(el.tagName.toLowerCase() + '#' + (el.id || el.className || 'anon'));
      }
      return { bright: [...new Set(bright)], lowCr: [...new Set(lowCr)], hBad: [...new Set(hBad)], unlabeled: [...new Set(unlabeled)] };
    })()`);
    if (audit.bright.length) brightBoxFailures.push(`${hashPath}: ${audit.bright.join(', ')}`);
    if (audit.lowCr.length) darkContrastFailures.push(`${hashPath}: ${audit.lowCr.join(', ')}`);
    if (audit.hBad.length) headingFailures.push(`${hashPath}: ${audit.hBad.join(', ')}`);
    if (audit.unlabeled.length) unlabeledFailures.push(`${hashPath}: ${audit.unlabeled.join(', ')}`);
  }
  assert.deepEqual(brightBoxFailures, [], 'Dark-mode bright/cream surfaces detected:\n' + brightBoxFailures.join('\n'));
  assert.deepEqual(darkContrastFailures, [], 'Dark-mode WCAG AA contrast failures (<4.5:1):\n' + darkContrastFailures.join('\n'));
  assert.deepEqual(headingFailures, [], 'WCAG heading hierarchy violations detected:\n' + headingFailures.join('\n'));
  assert.deepEqual(unlabeledFailures, [], 'Unlabeled visible controls/inputs detected:\n' + unlabeledFailures.join('\n'));

  const allRoutes = ['home', 'invitation', 'story', 'albums', 'studios', 'attire', 'honeymoon', 'ceremony', 'prenatal', 'tips'];
  await cdp.eval(`document.querySelector('#theme-toggle-btn').click()`);
  assert.equal(await cdp.eval(`document.body.classList.contains('is-dark-theme')`), false);
  await setViewport(390, 844);
  for (const r of allRoutes) {
    await cdp.eval(`location.hash = '#/${r}'`);
    await cdp.waitFor(`() => document.querySelector('#main')?.dataset.renderedRoute === '${r}' && !document.querySelector('.loading-state')`);
    await new Promise(res => setTimeout(res, 100));
    const overflow = await cdp.eval(`document.documentElement.scrollWidth - window.innerWidth`);
    assert(overflow <= 0, `Mobile 390px horizontal overflow on ${r}: +${overflow}px`);
    if (r === 'honeymoon') {
      await cdp.eval(`document.querySelector('[data-honeymoon-mode="guide"]')?.click()`);
      await cdp.waitFor(`() => document.querySelector('[data-honeymoon-mode="guide"]')?.getAttribute('aria-selected') === 'true' && Boolean(document.querySelector('.cebu-deep-tabs'))`);
      for (const cebuTab of ['resorts', 'itineraries', 'tours', 'dining', 'transport', 'safety', 'checklist']) {
        await cdp.eval(`document.querySelector('[data-cebu-tab="${cebuTab}"]')?.click()`);
        await cdp.waitFor(`() => document.querySelector('[data-cebu-tab="${cebuTab}"]')?.getAttribute('aria-selected') === 'true'`);
        await new Promise(res => setTimeout(res, 60));
        const tabOverflow = await cdp.eval(`document.documentElement.scrollWidth - window.innerWidth`);
        assert(tabOverflow <= 0, `Mobile 390px horizontal overflow on honeymoon/guide/${cebuTab}: +${tabOverflow}px`);
      }
      for (const wsMode of ['plans', 'bohol', 'tools']) {
        await cdp.eval(`document.querySelector('[data-honeymoon-mode="${wsMode}"]')?.click()`);
        await cdp.waitFor(`() => document.querySelector('[data-honeymoon-mode="${wsMode}"]')?.getAttribute('aria-selected') === 'true'`);
        await new Promise(res => setTimeout(res, 80));
        const modeOverflow = await cdp.eval(`document.documentElement.scrollWidth - window.innerWidth`);
        assert(modeOverflow <= 0, `Mobile 390px horizontal overflow on honeymoon/${wsMode}: +${modeOverflow}px`);
      }
      await cdp.eval(`document.querySelector('[data-honeymoon-mode="guide"]')?.click()`);
      await cdp.waitFor(`() => document.querySelector('[data-honeymoon-mode="guide"]')?.getAttribute('aria-selected') === 'true'`);
    }
  }
  // Round 9: Planner mobile bottom dock visibility + 2-group mobile menu sheet with live status chips
  const dockInfo = await cdp.eval(`(() => {
    const dock = document.querySelector('#planner-bottom-dock');
    return { hidden: dock?.hidden, display: dock ? getComputedStyle(dock).display : '', items: dock ? dock.querySelectorAll('.planner-dock-item').length : 0 };
  })()`);
  assert.equal(dockInfo.hidden, false, 'Planner mobile bottom dock must not be hidden in planner mode');
  assert.equal(dockInfo.display, 'grid', `Planner mobile bottom dock must render as grid on 390px, got: ${dockInfo.display}`);
  assert.equal(dockInfo.items, 5, 'Planner mobile bottom dock must have 5 slots');
  await cdp.eval(`document.querySelector('#planner-dock-more').click()`);
  await cdp.waitFor(`() => !document.querySelector('#mobile-menu-sheet').hidden && document.querySelectorAll('.mobile-menu-group-title').length === 2`);
  assert.equal(await cdp.eval(`document.querySelectorAll('.mobile-menu-status').length >= 5`), true, '2-group mobile sheet must render live status badges');
  const clippedMenuBadges = await cdp.eval(`(() => {
    const bad = [];
    for (const st of document.querySelectorAll('.mobile-menu-status')) {
      const tile = st.closest('.mobile-menu-tile');
      if (!tile) continue;
      const sr = st.getBoundingClientRect(), tr = tile.getBoundingClientRect();
      if (sr.right > tr.right + 1) bad.push(st.textContent.trim());
    }
    return bad;
  })()`);
  assert.deepEqual(clippedMenuBadges, [], 'Mobile menu status badges must never overflow their tile bounds: ' + clippedMenuBadges.join(', '));
  await cdp.eval(`document.querySelector('#mobile-menu-close').click()`);
  await cdp.waitFor(`() => document.querySelector('#mobile-menu-sheet').hidden`);
  // v92: Verify mobile 390px tips search box is full-width (>=260px) and mobile attire detail filter toggle works
  await cdp.eval(`location.hash = '#/tips/tips'`);
  await cdp.waitFor(`() => Boolean(document.querySelector('#tip-search'))`);
  const mobTipSearchW = await cdp.eval(`Math.round(document.querySelector('#tip-search').getBoundingClientRect().width)`);
  assert(mobTipSearchW >= 260, `Mobile 390px #tip-search must be full-width (>=260px), got: ${mobTipSearchW}px`);
  await cdp.eval(`location.hash = '#/attire/all'`);
  await cdp.waitFor(`() => Boolean(document.querySelector('.attire-mobile-filter-toggle'))`);
  assert.equal(await cdp.eval(`getComputedStyle(document.querySelector('#attire-extra-filters')).display`), 'none', 'Mobile attire detail filters must stay collapsed by default');
  await cdp.eval(`document.querySelector('.attire-mobile-filter-toggle').click()`);
  await cdp.waitFor(`() => getComputedStyle(document.querySelector('#attire-extra-filters')).display === 'grid'`);
  await cdp.eval(`document.querySelector('.attire-mobile-filter-toggle').click()`);
  await cdp.waitFor(`() => getComputedStyle(document.querySelector('#attire-extra-filters')).display === 'none'`);
  assert.equal(await cdp.eval(`Math.round(document.querySelector('.attire-compare-btn')?.getBoundingClientRect().height || 0) >= 36 && Math.round(document.querySelector('.attire-fav-btn')?.getBoundingClientRect().height || 0) >= 36`), true, 'Mobile attire compare/fav buttons must meet >=36px tap height');
  // Verify light-mode invitation rose labels pass WCAG AA (>=4.5:1) & readiness summary >=36px
  await cdp.eval(`location.hash = '#/invitation'`);
  await cdp.waitFor(`() => Boolean(document.querySelector('.invitation-sub'))`);
  assert.equal(await cdp.eval(`Math.round(document.querySelector('.readiness-summary')?.getBoundingClientRect().height || 0) >= 36`), true, 'Mobile readiness summary must meet >=36px tap height');
  const roseCr = await cdp.eval(`(() => {
    const parse = s => { const m = String(s||'').match(/rgba?\\((\\d+),\\s*(\\d+),\\s*(\\d+)/); return m ? [+m[1],+m[2],+m[3]] : [0,0,0]; };
    const lum = ([r,g,b]) => [r,g,b].map(v => { v/=255; return v<=0.03928 ? v/12.92 : Math.pow((v+0.055)/1.055, 2.4); }).reduce((a,v,i)=>a+v*[0.2126,0.7152,0.0722][i],0);
    const fg = parse(getComputedStyle(document.querySelector('.invitation-sub')).color);
    const bg = [250, 249, 245];
    const l1 = lum(fg), l2 = lum(bg);
    return (Math.max(l1, l2) + 0.05) / (Math.min(l1, l2) + 0.05);
  })()`);
  assert(roseCr >= 4.5, `Light-mode .invitation-sub contrast must be >= 4.5:1, got: ${roseCr.toFixed(2)}`);
  // v94: 360px small-mobile zero overflow + >=36px tap targets on dashboard, attire guide, studio archive, schedule
  await setViewport(360, 740);
  await cdp.eval(`location.hash = '#/home'`);
  await cdp.waitFor(`() => document.querySelector('#main')?.dataset.renderedRoute === 'home' && Boolean(document.querySelector('.dashboard-card .button'))`);
  assert(await cdp.eval(`document.documentElement.scrollWidth - window.innerWidth`) <= 0, '360px overflow on #/home');
  assert.equal(await cdp.eval(`Math.round(document.querySelector('.dashboard-card .button')?.getBoundingClientRect().height || 0) >= 36`), true, '360px home dashboard card button must meet >=36px tap height');
  await cdp.eval(`location.hash = '#/attire/guide'`);
  await cdp.waitFor(`() => document.querySelector('#main')?.dataset.renderedRoute === 'attire' && Boolean(document.querySelector('.attire-tour-shop-chip'))`);
  assert(await cdp.eval(`document.documentElement.scrollWidth - window.innerWidth`) <= 0, '360px overflow on #/attire/guide');
  assert.equal(await cdp.eval(`Math.round(document.querySelector('.attire-tour-shop-chip')?.getBoundingClientRect().height || 0) >= 36`), true, '360px attire tour shop chip must meet >=36px tap height');
  await cdp.eval(`location.hash = '#/studios/archive'`);
  await cdp.waitFor(`() => document.querySelector('#main')?.dataset.renderedRoute === 'studios' && Boolean(document.querySelector('.studio-archive-drawer > summary'))`);
  assert(await cdp.eval(`document.documentElement.scrollWidth - window.innerWidth`) <= 0, '360px overflow on #/studios/archive');
  assert.equal(await cdp.eval(`Math.round(document.querySelector('.studio-archive-drawer > summary')?.getBoundingClientRect().height || 0) >= 36`), true, '360px studio archive drawer summary must meet >=36px tap height');
  await cdp.eval(`location.hash = '#/tips/schedule'`);
  await cdp.waitFor(`() => document.querySelector('#main')?.dataset.renderedRoute === 'tips' && Boolean(document.querySelector('.checklist-note-btn'))`);
  assert(await cdp.eval(`document.documentElement.scrollWidth - window.innerWidth`) <= 0, '360px overflow on #/tips/schedule');
  assert.equal(await cdp.eval(`Math.round(document.querySelector('.checklist-note-btn')?.getBoundingClientRect().height || 0) >= 36`), true, '360px schedule checklist-note-btn must meet >=36px tap height');
  // v96: 360px Live MC cue-sheet step dots must meet >=36px tap target
  await cdp.eval(`location.hash = '#/ceremony/rundown'`);
  await cdp.waitFor(`() => document.querySelector('#main')?.dataset.renderedRoute === 'ceremony' && [...document.querySelectorAll('button')].some(b => b.textContent.includes('라이브 큐시트'))`);
  await cdp.eval(`(() => { [...document.querySelectorAll('button')].find(b => b.textContent.includes('라이브 큐시트'))?.click(); })()`);
  await cdp.waitFor(`() => document.querySelector('#editor-dialog')?.open === true && Boolean(document.querySelector('.live-cue-dot'))`);
  const minCueDotH = await cdp.eval(`Math.min(...[...document.querySelectorAll('.live-cue-dot')].map(el => Math.round(el.getBoundingClientRect().height)))`);
  assert(minCueDotH >= 36, `360px live-cue-dot must be >=36px tall, got: ${minCueDotH}px`);
  await cdp.eval(`document.querySelector('#close-dialog')?.click()`);
  await cdp.waitFor(`() => !document.querySelector('#editor-dialog')?.open`);
  // v94: 768px tablet compact planner header (<=95px) + zero overflow
  await setViewport(768, 1024);
  await cdp.eval(`location.hash = '#/home'`);
  await cdp.waitFor(`() => document.querySelector('#main')?.dataset.renderedRoute === 'home'`);
  assert(await cdp.eval(`document.documentElement.scrollWidth - window.innerWidth`) <= 0, '768px tablet overflow on #/home');
  const tabletHdrH = await cdp.eval(`Math.round(document.querySelector('.site-header').getBoundingClientRect().height)`);
  assert(tabletHdrH <= 95, `768px tablet planner header must stay compact (<=95px), got: ${tabletHdrH}px`);
  // v95: 390px mobile compare-tray non-overlap (dock <-> tray <-> scroll-top-btn) + >=28px chip remove button
  await setViewport(390, 844);
  await cdp.eval(`location.hash = '#/attire/all'`);
  await cdp.waitFor(`() => document.querySelector('#main')?.dataset.renderedRoute === 'attire' && document.querySelectorAll('.attire-compare-btn').length >= 2`);
  await cdp.eval(`(() => { document.querySelectorAll('.attire-compare-btn')[0]?.click(); })()`);
  await cdp.waitFor(`() => Boolean(document.querySelector('.compare-floating-tray'))`);
  await cdp.eval(`(() => { document.querySelectorAll('.attire-compare-btn')[1]?.click(); })()`);
  await cdp.waitFor(`() => document.querySelectorAll('.compare-tray-chip').length >= 2`);
  await cdp.eval(`window.scrollTo(0, 560)`);
  await cdp.waitFor(`() => !document.querySelector('#scroll-top-btn').hidden`);
  const trayOverlap = await cdp.eval(`(() => {
    const dock = document.querySelector('#planner-bottom-dock')?.getBoundingClientRect();
    const tray = document.querySelector('.compare-floating-tray')?.getBoundingClientRect();
    const topBtn = document.querySelector('#scroll-top-btn')?.getBoundingClientRect();
    const rmBtn = document.querySelector('.compare-tray-chip button')?.getBoundingClientRect();
    const ov = (a, b) => Boolean(a && b && a.width > 0 && b.width > 0 && !(a.bottom <= b.top + 1 || a.top >= b.bottom - 1 || a.right <= b.left + 1 || a.left >= b.right - 1));
    return {
      trayOverlapsDock: ov(tray, dock),
      topBtnOverlapsTray: ov(topBtn, tray),
      topBtnOverlapsDock: ov(topBtn, dock),
      rmBtnH: rmBtn ? Math.round(rmBtn.height) : 0
    };
  })()`);
  assert.equal(trayOverlap.trayOverlapsDock, false, 'Mobile compare tray must not overlap bottom dock');
  assert.equal(trayOverlap.topBtnOverlapsTray, false, 'Mobile scroll-top button must not overlap compare tray');
  assert.equal(trayOverlap.topBtnOverlapsDock, false, 'Mobile scroll-top button must not overlap bottom dock');
  assert(trayOverlap.rmBtnH >= 28, `Mobile compare tray remove button must be >=28px tall, got: ${trayOverlap.rmBtnH}px`);
  await cdp.eval(`(() => { [...document.querySelectorAll('.compare-floating-tray button')].find(b => b.textContent.includes('비우기'))?.click(); })()`);
  await cdp.waitFor(`() => !document.querySelector('.compare-floating-tray')`);
  // v98: Dark-mode #scroll-top-btn contrast & compact circle guard (while scrolled visible)
  const scrollTopDark = await cdp.eval(`(() => {
    const wasDark = document.documentElement.classList.contains('is-dark-theme');
    document.documentElement.classList.add('is-theme-switching', 'is-dark-theme');
    document.body.classList.add('is-dark-theme');
    const btn = document.querySelector('#scroll-top-btn');
    const cs = getComputedStyle(btn);
    const fgStr = cs.color, bgStr = cs.backgroundColor;
    const r = btn.getBoundingClientRect();
    const parse = s => { const m = s.match(/rgba?\\((\\d+),\\s*(\\d+),\\s*(\\d+)(?:,\\s*([\\d.]+))?\\)/); return { r: +m[1], g: +m[2], b: +m[3], a: m[4] === undefined ? 1 : +m[4] }; };
    const fg = parse(fgStr), bg = parse(bgStr);
    const effBg = { r: bg.r * bg.a + 18 * (1 - bg.a), g: bg.g * bg.a + 24 * (1 - bg.a), b: bg.b * bg.a + 20 * (1 - bg.a) };
    const lum = c => [c.r, c.g, c.b].map(v => { v /= 255; return v <= 0.03928 ? v / 12.92 : ((v + 0.055) / 1.055) ** 2.4; }).reduce((a, v, i) => a + v * [0.2126, 0.7152, 0.0722][i], 0);
    const L1 = Math.max(lum(fg), lum(effBg)), L2 = Math.min(lum(fg), lum(effBg));
    const ratio = (L1 + 0.05) / (L2 + 0.05);
    if (!wasDark) { document.documentElement.classList.remove('is-dark-theme'); document.body.classList.remove('is-dark-theme'); }
    document.documentElement.classList.remove('is-theme-switching');
    return { ratio: Math.round(ratio * 100) / 100, w: Math.round(r.width), h: Math.round(r.height), bg: bgStr, fg: fgStr };
  })()`);
  assert(scrollTopDark.ratio >= 4.5, `Dark-mode #scroll-top-btn contrast must be >=4.5:1, got ${scrollTopDark.ratio}:1 (${scrollTopDark.fg} on ${scrollTopDark.bg})`);
  assert(scrollTopDark.w <= 44 && scrollTopDark.h >= 36 && scrollTopDark.h <= 44, `#scroll-top-btn must be compact 40x40 circle, got ${scrollTopDark.w}x${scrollTopDark.h}`);
  // v95: Light-mode WCAG AA contrast guard across 6 key routes + Dark-mode dialog contrast guard
  await setViewport(1280, 800);
  const lightContrastBad = [];
  for (const [hp, rt] of [['home', 'home'], ['invitation', 'invitation'], ['attire/all', 'attire'], ['honeymoon', 'honeymoon'], ['ceremony/rundown', 'ceremony'], ['tips/budget', 'tips']]) {
    await cdp.eval(`location.hash = '#/${hp}'`);
    await cdp.waitFor(`() => document.querySelector('#main')?.dataset.renderedRoute === '${rt}' && !document.querySelector('.loading-state')`);
    await new Promise(res => setTimeout(res, 60));
    const lows = await cdp.eval(`(() => {
      const parseRgb = str => { const m = String(str || '').match(/rgba?\\((\\d+),\\s*(\\d+),\\s*(\\d+)(?:,\\s*([\\d.]+))?\\)/); return m ? { r: +m[1], g: +m[2], b: +m[3], a: m[4] === undefined ? 1 : +m[4] } : null; };
      const blend = (fg, bg) => ({ r: Math.round(fg.r * fg.a + bg.r * (1 - fg.a)), g: Math.round(fg.g * fg.a + bg.g * (1 - fg.a)), b: Math.round(fg.b * fg.a + bg.b * (1 - fg.a)), a: 1 });
      const lum = c => [c.r, c.g, c.b].map(v => { v /= 255; return v <= 0.03928 ? v / 12.92 : Math.pow((v + 0.055) / 1.055, 2.4); }).reduce((a, v, i) => a + v * [0.2126, 0.7152, 0.0722][i], 0);
      const cr = (c1, c2) => { const l1 = lum(c1), l2 = lum(c2); return (Math.max(l1, l2) + 0.05) / (Math.min(l1, l2) + 0.05); };
      const effBg = el => {
        const layers = []; let cur = el;
        while (cur && cur !== document) { const c = parseRgb(getComputedStyle(cur).backgroundColor); if (c && c.a > 0.02) { layers.push(c); if (c.a >= 0.99) break; } cur = cur.parentElement; }
        let out = parseRgb(getComputedStyle(document.body).backgroundColor) || { r: 250, g: 249, b: 245, a: 1 };
        for (let i = layers.length - 1; i >= 0; i--) out = blend(layers[i], out);
        return out;
      };
      const bad = [];
      for (const el of document.querySelectorAll('#main .button, #main .badge, #main .spec-chip, #main .subtab-btn, #main .trip-filter-chip, #main .honeymoon-mode-tab')) {
        const r = el.getBoundingClientRect(); if (r.width < 8 || r.height < 8) continue;
        const cs = getComputedStyle(el); if (cs.display === 'none' || cs.visibility === 'hidden' || Number(cs.opacity) < 0.2) continue;
        if (!(el.textContent || '').trim()) continue;
        const fg = parseRgb(cs.color), bg = effBg(el);
        if (!fg || !bg) continue;
        const ratio = cr(fg.a < 0.99 ? blend(fg, bg) : fg, bg);
        if (ratio < 4.5) bad.push(el.tagName.toLowerCase() + '.' + String(el.className || '').split(/\\s+/)[0] + ':' + ratio.toFixed(2));
      }
      return [...new Set(bad)];
    })()`);
    if (lows.length) lightContrastBad.push(`${hp}: ${lows.join(', ')}`);
  }
  assert.deepEqual(lightContrastBad, [], 'Light-mode WCAG AA contrast failures (<4.5:1):\n' + lightContrastBad.join('\n'));
  await cdp.eval(`location.hash = '#/home'`);
  await cdp.waitFor(`() => document.querySelector('#main')?.dataset.renderedRoute === 'home' && Boolean(document.querySelector('[data-open-shortlist]'))`);
  // v102+v103: Shortlist Hub modal aggregates saved trips/bohol/attire/studios/tips, supports category filtering & 1-click remove with Undo
  await cdp.eval(`document.querySelector('[data-open-shortlist]').click()`);
  await cdp.waitFor(`() => document.querySelector('#editor-dialog')?.open === true && Boolean(document.querySelector('.shortlist-hub-modal')) && document.querySelectorAll('.shortlist-group-card').length >= 1`);
  assert.equal(await cdp.eval(`document.querySelectorAll('[data-shortlist-filter]').length`), 6, 'Shortlist Hub must expose 6 interactive filter chips');
  const firstGroupKey = await cdp.eval(`document.querySelector('.shortlist-group-card')?.dataset.shortlistGroup || ''`);
  await cdp.eval(`document.querySelector('[data-shortlist-filter="' + ${JSON.stringify(firstGroupKey)} + '"]').click()`);
  await cdp.waitFor(`() => document.querySelectorAll('.shortlist-group-card').length === 1`);
  await cdp.eval(`document.querySelector('[data-shortlist-filter="all"]').click()`);
  const beforeRemoveRows = await cdp.eval(`document.querySelectorAll('.shortlist-item-row').length`);
  if (await cdp.eval(`Boolean(document.querySelector('[data-shortlist-remove]'))`)) {
    await cdp.eval(`document.querySelector('[data-shortlist-remove]').click()`);
    await cdp.waitFor(`() => Boolean(document.querySelector('.toast-undo-btn'))`);
    await cdp.eval(`document.querySelector('.toast-undo-btn').click()`);
    await cdp.waitFor(`() => document.querySelectorAll('.shortlist-item-row').length === ${beforeRemoveRows}`);
  }
  await cdp.eval(`document.querySelector('#close-dialog').click()`);
  await cdp.waitFor(`() => !document.querySelector('#editor-dialog')?.open`);
  // v103 P0 #1 & v105 P0 #1 / P1 #4 regression guard: mobile 390px #/honeymoon/bohol date chip + collapsed map drawer + #/home zero-scroll journey SVG + #/ceremony collapsed cue cards
  await setViewport(390, 844);
  await cdp.eval(`location.hash = '#/home'`);
  await cdp.waitFor(`() => document.querySelector('#main')?.dataset.renderedRoute === 'home' && Boolean(document.querySelector('svg.wedding-journey-svg'))`);
  const mobJourneyFit = await cdp.eval(`(() => { const w = document.querySelector('.journey-diagram-card .diagram-svg-wrap'); return w ? { sw: Math.round(w.scrollWidth), cw: Math.round(w.clientWidth) } : null; })()`);
  assert(mobJourneyFit && mobJourneyFit.sw <= mobJourneyFit.cw + 1, `Mobile 390px Home journey SVG must fit with zero horizontal scroll, got ${mobJourneyFit?.sw}/${mobJourneyFit?.cw}`);
  await cdp.eval(`location.hash = '#/ceremony/rundown'`);
  await cdp.waitFor(`() => document.querySelector('#main')?.dataset.renderedRoute === 'ceremony' && Boolean(document.querySelector('.ceremony-amor-cues-fold')) && Boolean(document.querySelector('svg.ceremony-hall-svg'))`);
  assert.equal(await cdp.eval(`document.querySelector('.ceremony-amor-cues-fold')?.open`), false, 'Mobile 390px ceremony duplicate cue cards must default-collapse');
  await cdp.eval(`location.hash = '#/honeymoon/bohol'`);
  await cdp.waitFor(`() => document.querySelector('#main')?.dataset.renderedRoute === 'honeymoon' && Boolean(document.querySelector('.cebu-quick-bar > .spec-chip')) && Boolean(document.querySelector('.bohol-map-drawer'))`);
  const boholChipH = await cdp.eval(`Math.round(document.querySelector('.cebu-quick-bar > .spec-chip')?.getBoundingClientRect().height || 0)`);
  assert(boholChipH > 0 && boholChipH <= 44, `Mobile 390px Bohol .cebu-quick-bar date chip must stay single-line <=44px, got: ${boholChipH}px`);
  assert.equal(await cdp.eval(`document.querySelector('.bohol-map-drawer')?.open`), false, 'Mobile 390px Bohol Panglao map drawer must default-collapse');
  await setViewport(1280, 800);
  // v104+v105 SVG diagrams, marriage benefit flowchart, diagram zoom modal & global search Shortlist Hub E2E checks
  await cdp.eval(`location.hash = '#/ceremony/rundown'`);
  await cdp.waitFor(`() => document.querySelector('#main')?.dataset.renderedRoute === 'ceremony' && Boolean(document.querySelector('svg.ceremony-hall-svg'))`);
  await cdp.eval(`location.hash = '#/prenatal/subsidy'`);
  await cdp.waitFor(`() => document.querySelector('#main')?.dataset.renderedRoute === 'prenatal' && Boolean(document.querySelector('svg.prenatal-flow-svg'))`);
  await cdp.eval(`location.hash = '#/tips/benefits'`);
  await cdp.waitFor(`() => document.querySelector('#main')?.dataset.renderedRoute === 'tips' && Boolean(document.querySelector('svg.marriage-benefit-flow-svg')) && document.querySelectorAll('[data-benefit-step]').length === 4`);
  await cdp.eval(`document.querySelector('[data-diagram-zoom="marriage-benefits"]').click()`);
  await cdp.waitFor(`() => document.querySelector('#editor-dialog')?.open === true && Boolean(document.querySelector('.diagram-zoom-modal svg.diagram-zoom-svg'))`);
  await cdp.eval(`document.querySelector('#close-dialog').click()`);
  await cdp.waitFor(`() => !document.querySelector('#editor-dialog')?.open`);
  await cdp.eval(`location.hash = '#/honeymoon/plans'`);
  await cdp.waitFor(`() => document.querySelector('#main')?.dataset.renderedRoute === 'honeymoon' && Boolean(document.querySelector('.travel-overview-compact'))`);
  await cdp.eval(`document.querySelector('.travel-overview-compact summary').click()`);
  await cdp.waitFor(`() => Boolean(document.querySelector('svg.honeymoon-range-svg')) && document.querySelectorAll('[data-budget-range-trip]').length === 5`);
  await cdp.eval(`document.querySelector('.travel-overview-compact summary').click()`);
  // v105 P1 #5: Global search '찜' opens Shortlist Hub modal directly
  await cdp.eval(`document.querySelector('#global-search-btn').click()`);
  await cdp.waitFor(`() => document.querySelector('#editor-dialog')?.open === true && Boolean(document.querySelector('#global-search-input'))`);
  await cdp.eval(`(() => { const inp = document.querySelector('#global-search-input'); inp.value = '찜'; inp.dispatchEvent(new Event('input', { bubbles: true })); })()`);
  await cdp.waitFor(`() => [...document.querySelectorAll('.global-search-item')].some(b => b.textContent.includes('찜·견적 모아보기'))`);
  await cdp.eval(`[...document.querySelectorAll('.global-search-item')].find(b => b.textContent.includes('찜·견적 모아보기')).click()`);
  await cdp.waitFor(`() => document.querySelector('#editor-dialog')?.open === true && Boolean(document.querySelector('.shortlist-hub-modal'))`);
  await cdp.eval(`document.querySelector('#close-dialog').click()`);
  await cdp.waitFor(`() => !document.querySelector('#editor-dialog')?.open`);
  await cdp.eval(`location.hash = '#/home'`);
  await cdp.waitFor(`() => document.querySelector('#main')?.dataset.renderedRoute === 'home' && Boolean(document.querySelector('[data-open-shortlist]')) && Boolean(document.querySelector('svg.wedding-journey-svg'))`);
  assert.equal(await cdp.eval(`document.querySelectorAll('[data-journey-area]').length`), 6, 'Home journey diagram must render 6 clickable domain progress bars');
  await cdp.eval(`if (!document.body.classList.contains('is-dark-theme')) document.querySelector('#theme-toggle-btn').click()`);
  await cdp.waitFor(`() => document.body.classList.contains('is-dark-theme')`);
  for (const [label, clickJs] of [
    ['global-search', `document.querySelector('#global-search-btn').click()`],
    ['content-manager', `document.querySelector('#manage-content').click()`],
    ['couple-sync', `[...document.querySelectorAll('button')].find(b => b.textContent.includes('2인 동기화'))?.click()`],
    ['shortlist-hub', `document.querySelector('[data-open-shortlist]')?.click()`],
    ['diagram-zoom', `document.querySelector('[data-diagram-zoom="home-journey"]')?.click()`]
  ]) {
    await cdp.eval(clickJs);
    await cdp.waitFor(`() => document.querySelector('#editor-dialog')?.open === true`);
    await new Promise(res => setTimeout(res, 120));
    const dlgCheck = await cdp.eval(`(() => {
      const dlg = document.querySelector('#editor-dialog[open]');
      const bright = [];
      for (const el of dlg.querySelectorAll('*')) {
        if (el.closest('svg, .qr-preview-box') || el.matches('img, svg, canvas, input[type="checkbox"], input[type="radio"]')) continue;
        const r = el.getBoundingClientRect(); if (r.width < 20 || r.height < 14) continue;
        const cs = getComputedStyle(el); if (cs.display === 'none' || cs.visibility === 'hidden') continue;
        const m = cs.backgroundColor.match(/rgba?\\((\\d+),\\s*(\\d+),\\s*(\\d+)(?:,\\s*([\\d.]+))?\\)/);
        if (m && (m[4] === undefined || +m[4] > 0.6) && +m[1] > 200 && +m[2] > 195 && +m[3] > 185) bright.push(el.tagName + '.' + el.className);
      }
      return { overflowX: Math.round(dlg.scrollWidth - dlg.clientWidth), bright: [...new Set(bright)] };
    })()`);
    assert(dlgCheck.overflowX <= 0, `Dark modal ${label} overflowX: ${dlgCheck.overflowX}px`);
    assert.deepEqual(dlgCheck.bright, [], `Dark modal ${label} bright surfaces: ${dlgCheck.bright.join(', ')}`);
    await cdp.eval(`document.querySelector('#close-dialog').click()`);
    await cdp.waitFor(`() => !document.querySelector('#editor-dialog')?.open`);
  }
  await cdp.eval(`if (document.body.classList.contains('is-dark-theme')) document.querySelector('#theme-toggle-btn').click()`);
  console.log('E2E PASS 8/8: 24-view Dark+Light WCAG AA + Modal Dark + Heading/Label A11y + 1280/768/390/360px zero overflow & tray non-overlap OK');

  assert.deepEqual(consoleErrors, [], 'Browser console errors detected:\n' + consoleErrors.join('\n'));
  console.log(`ALL E2E SMOKE TESTS PASSED (${IS_DIST ? 'dist/' : 'source'}) WITH ZERO CONSOLE ERRORS!`);
} finally {
  if (cdp) await cdp.close();
  try { activeChrome?.kill('SIGKILL'); } catch {}
  try { server.kill('SIGKILL'); } catch {}
  for (const dir of tempDirs) {
    await rm(dir, { recursive: true, force: true }).catch(() => {});
  }
}
