#!/usr/bin/env node
/**
 * Generate the custom editorial venue map PNG (assets/venue-map.png)
 * for Suncheon Amor Wedding Convention using local Paperlogy/SUITE fonts and headless Chromium.
 *
 * Usage:
 *   npm run venue-map
 *   node scripts/generate-venue-map.mjs --out /tmp/venue-map.png
 */
import fs from 'node:fs/promises';
import path from 'node:path';
import http from 'node:http';
import os from 'node:os';
import { spawn, execFile as execFileCb } from 'node:child_process';
import { promisify } from 'node:util';
import { fileURLToPath } from 'node:url';

const execFile = promisify(execFileCb);

const ROOT = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..');
const WIDTH = 1200;
const HEIGHT = 820;

function parseArgs(argv) {
  const opts = {
    outPath: path.join(ROOT, 'assets/venue-map.png')
  };
  for (let i = 0; i < argv.length; i++) {
    if (argv[i] === '--out' && argv[i + 1]) opts.outPath = path.resolve(argv[++i]);
  }
  return opts;
}

function buildVenueMapHtml() {
  return `<!doctype html>
<html lang="ko">
<head>
<meta charset="utf-8">
<style>
  @font-face {
    font-family: 'Paperlogy';
    src: url('/assets/fonts/Paperlogy-7Bold.woff2') format('woff2');
    font-weight: 700;
    font-display: swap;
  }
  @font-face {
    font-family: 'SUITE';
    src: url('/assets/fonts/SUITE-Regular.woff2') format('woff2');
    font-weight: 400;
    font-display: swap;
  }
  @font-face {
    font-family: 'SUITE';
    src: url('/assets/fonts/SUITE-SemiBold.woff2') format('woff2');
    font-weight: 600;
    font-display: swap;
  }
  @font-face {
    font-family: 'SUITE';
    src: url('/assets/fonts/SUITE-Bold.woff2') format('woff2');
    font-weight: 700;
    font-display: swap;
  }
  * { box-sizing: border-box; margin: 0; padding: 0; }
  html, body {
    width: ${WIDTH}px;
    height: ${HEIGHT}px;
    overflow: hidden;
    background: #faf9f5;
    font-family: 'SUITE', -apple-system, BlinkMacSystemFont, sans-serif;
    color: #222622;
  }
  .canvas {
    position: relative;
    width: ${WIDTH}px;
    height: ${HEIGHT}px;
    padding: 28px 34px 26px;
    background:
      radial-gradient(circle at 86% 18%, rgba(235, 224, 214, 0.45), transparent 44%),
      radial-gradient(circle at 12% 84%, rgba(212, 226, 215, 0.4), transparent 42%),
      #faf9f5;
    display: grid;
    grid-template-rows: auto 1fr auto;
    gap: 15px;
  }
  .sheet-border {
    position: absolute;
    inset: 14px;
    border-radius: 26px;
    border: 1.5px solid #d5dfd7;
    pointer-events: none;
  }
  .header {
    position: relative;
    z-index: 2;
    display: flex;
    align-items: center;
    justify-content: space-between;
    padding: 4px 10px 8px;
    border-bottom: 1px solid #e1e8e2;
  }
  .eyebrow {
    font-size: 13px;
    font-weight: 700;
    letter-spacing: 0.16em;
    color: #4f6f58;
    margin-bottom: 5px;
  }
  .title {
    font-family: 'Paperlogy', 'SUITE', sans-serif;
    font-size: 34px;
    font-weight: 700;
    color: #212a23;
    letter-spacing: -0.02em;
    line-height: 1.15;
  }
  .subtitle {
    margin-top: 6px;
    font-size: 16.5px;
    font-weight: 600;
    color: #4f5851;
  }
  .compass {
    width: 74px;
    height: 74px;
    flex-shrink: 0;
  }
  .map-stage {
    position: relative;
    z-index: 2;
    border-radius: 22px;
    border: 1.5px solid #d3dfd6;
    background: #ffffff;
    box-shadow: 0 10px 28px -20px rgba(34, 52, 39, 0.28);
    overflow: hidden;
  }
  .map-svg {
    display: block;
    width: 100%;
    height: 100%;
  }
  .footer {
    position: relative;
    z-index: 2;
    display: grid;
    grid-template-columns: 1.06fr 0.94fr;
    gap: 14px;
  }
  .info-pill {
    display: flex;
    align-items: center;
    gap: 11px;
    padding: 13px 16px;
    border-radius: 16px;
    background: #ffffff;
    border: 1px solid #d7e2da;
    font-size: 15px;
    font-weight: 600;
    color: #2d3830;
    line-height: 1.35;
    white-space: nowrap;
  }
  .info-badge {
    display: inline-flex;
    align-items: center;
    justify-content: center;
    padding: 5px 11px;
    border-radius: 999px;
    background: #edf3ee;
    color: #31503a;
    font-size: 13.5px;
    font-weight: 700;
    flex-shrink: 0;
  }
  .info-badge.is-bus {
    background: #fdf0ed;
    color: #a54e45;
  }
</style>
</head>
<body>
<main class="canvas">
  <div class="sheet-border"></div>

  <header class="header">
    <div>
      <p class="eyebrow">LOCATION MAP · 오시는 길 약도</p>
      <h1 class="title">순천아모르웨딩컨벤션 1층</h1>
      <p class="subtitle">전라남도 순천시 서면 압곡길 94 (압곡리 607) · T. 061-752-1000</p>
    </div>
    <svg class="compass" viewBox="0 0 88 88" xmlns="http://www.w3.org/2000/svg" aria-hidden="true">
      <circle cx="44" cy="48" r="32" fill="#f7faf7" stroke="#c7d6cb" stroke-width="1.5"/>
      <circle cx="44" cy="48" r="25" fill="none" stroke="#e4ece5" stroke-width="1" stroke-dasharray="3 3"/>
      <polygon points="44,23 50,46 44,42 38,46" fill="#c97a70"/>
      <polygon points="44,73 50,50 44,54 38,50" fill="#9fb5a4"/>
      <circle cx="44" cy="48" r="3" fill="#3b5944"/>
      <text x="44" y="13" text-anchor="middle" font-family="SUITE, sans-serif" font-size="13" font-weight="700" fill="#3b5944">N</text>
    </svg>
  </header>

  <section class="map-stage" aria-label="순천아모르웨딩컨벤션 주변 도로 약도">
    <svg class="map-svg" viewBox="0 0 1132 544" xmlns="http://www.w3.org/2000/svg">
      <defs>
        <pattern id="mapGrid" width="44" height="44" patternUnits="userSpaceOnUse">
          <path d="M 44 0 L 0 0 0 44" fill="none" stroke="#f2f4f1" stroke-width="1"/>
        </pattern>
        <filter id="cardShadow" x="-10%" y="-10%" width="120%" height="125%">
          <feDropShadow dx="0" dy="6" stdDeviation="8" flood-color="#223426" flood-opacity="0.12"/>
        </filter>
        <linearGradient id="routeGrad" x1="0%" y1="0%" x2="100%" y2="0%">
          <stop offset="0%" stop-color="#4e7459"/>
          <stop offset="100%" stop-color="#c97a70"/>
        </linearGradient>
      </defs>

      <!-- Subtle base grid and area context -->
      <rect width="1132" height="544" fill="#fcfcfa"/>
      <rect width="1132" height="544" fill="url(#mapGrid)"/>

      <rect x="34" y="122" width="270" height="202" rx="22" fill="#f3f5f7" stroke="#e3e8ec" stroke-width="1.2"/>
      <text x="169" y="149" text-anchor="middle" font-size="13.5" font-weight="700" fill="#677785">순천일반산업단지 방면</text>

      <path d="M 650 112 Q 860 96 1098 118 L 1098 340 Q 860 348 640 318 Z" fill="#f2f7f2" opacity="0.9"/>
      <text x="1076" y="136" text-anchor="end" font-size="13.5" font-weight="700" fill="#6d8774">서면 압곡리</text>

      <!-- Secondary cross street: 산단1길 - 매천로 (공단사거리) -->
      <line x1="28" y1="88" x2="1104" y2="88" stroke="#dfe5e0" stroke-width="18" stroke-linecap="round"/>
      <line x1="28" y1="88" x2="1104" y2="88" stroke="#ffffff" stroke-width="12" stroke-linecap="round"/>

      <!-- Secondary cross street: 왕지사거리 -->
      <line x1="88" y1="472" x2="624" y2="472" stroke="#dfe5e0" stroke-width="16" stroke-linecap="round"/>
      <line x1="88" y1="472" x2="624" y2="472" stroke="#ffffff" stroke-width="10" stroke-linecap="round"/>

      <!-- Main vertical arterial: 백강로 (17번 국도) -->
      <line x1="364" y1="34" x2="364" y2="512" stroke="#d5e0d7" stroke-width="28" stroke-linecap="round"/>
      <line x1="364" y1="34" x2="364" y2="512" stroke="#ffffff" stroke-width="20" stroke-linecap="round"/>
      <line x1="364" y1="38" x2="364" y2="508" stroke="#b9cabd" stroke-width="1.5" stroke-dasharray="8 7"/>

      <!-- 남해고속도로 (10) E-W across lower map -->
      <path d="M 28 392 Q 540 386 1104 392" fill="none" stroke="#c2a773" stroke-width="24" stroke-linecap="round"/>
      <path d="M 28 392 Q 540 386 1104 392" fill="none" stroke="#f7eed9" stroke-width="16" stroke-linecap="round"/>
      <path d="M 28 392 Q 540 386 1104 392" fill="none" stroke="#d0b782" stroke-width="1.5" stroke-dasharray="10 8"/>

      <!-- 무평로 (17번 국도) SE branch from 순천IC/왕지분기점 -->
      <path d="M 382 392 L 916 498" fill="none" stroke="#d5e0d7" stroke-width="18" stroke-linecap="round"/>
      <path d="M 382 392 L 916 498" fill="none" stroke="#ffffff" stroke-width="11" stroke-linecap="round"/>

      <!-- Access road: 압곡길 leading cleanly to 순천아모르웨딩컨벤션 -->
      <path d="M 364 256 L 648 256 Q 690 256 710 232 L 732 232" fill="none" stroke="#dce7de" stroke-width="20" stroke-linecap="round"/>
      <path d="M 364 256 L 648 256 Q 690 256 710 232 L 732 232" fill="none" stroke="url(#routeGrad)" stroke-width="6.5" stroke-linecap="round"/>
      <polygon points="736,232 722,224 722,240" fill="#c97a70"/>

      <!-- 공단사거리 -->
      <rect x="48" y="73" width="174" height="30" rx="15" fill="#f1f4f1" stroke="#cbd6cd"/>
      <text x="135" y="93" text-anchor="middle" font-size="14" font-weight="700" fill="#465549">◀ 산단1길 (산단)</text>

      <rect x="298" y="70" width="132" height="36" rx="18" fill="#3b5944"/>
      <text x="364" y="93" text-anchor="middle" font-size="15.5" font-weight="700" fill="#ffffff">공단사거리</text>

      <rect x="786" y="73" width="292" height="30" rx="15" fill="#f1f4f1" stroke="#cbd6cd"/>
      <text x="932" y="93" text-anchor="middle" font-size="14" font-weight="700" fill="#465549">매천로 (840번 지방도 · 광양) ▶</text>

      <!-- 백강로 top & road label -->
      <rect x="240" y="13" width="248" height="32" rx="16" fill="#edf3ee" stroke="#bdd0c1"/>
      <text x="364" y="34" text-anchor="middle" font-size="14.5" font-weight="700" fill="#2e4d37">▲ 서면 · 선평 · 구례 방면</text>

      <rect x="298" y="124" width="132" height="30" rx="15" fill="#31503a"/>
      <text x="364" y="144" text-anchor="middle" font-size="14.5" font-weight="700" fill="#ffffff">백강로 (17)</text>

      <!-- 압곡길 badge cleanly spaced above route stroke -->
      <rect x="498" y="213" width="168" height="30" rx="15" fill="#3b5944"/>
      <text x="582" y="233" text-anchor="middle" font-size="15" font-weight="700" fill="#ffffff">압곡길 (진입도로)</text>

      <!-- Landmarks along 백강로 West side -->
      <rect x="132" y="180" width="196" height="44" rx="12" fill="#ffffff" stroke="#c8d3ca" stroke-width="1.4"/>
      <text x="230" y="207" text-anchor="middle" font-size="15.5" font-weight="700" fill="#344037">BMW 순천전시장</text>

      <!-- Landmarks along 백강로 East side (North -> South) -->
      <rect x="454" y="120" width="224" height="40" rx="12" fill="#ffffff" stroke="#c8d3ca" stroke-width="1.4"/>
      <text x="566" y="145" text-anchor="middle" font-size="15.5" font-weight="700" fill="#344037">한국도로공사 순천지사</text>

      <rect x="454" y="168" width="244" height="38" rx="12" fill="#ffffff" stroke="#c8d3ca" stroke-width="1.4"/>
      <text x="576" y="192" text-anchor="middle" font-size="15" font-weight="700" fill="#344037">화물공영차고지 (SK내트럭)</text>

      <!-- Bus stop West: 화물공영차고지 -->
      <g transform="translate(338 258)">
        <circle cx="0" cy="0" r="11.5" fill="#c97a70" stroke="#ffffff" stroke-width="2.5"/>
        <text x="0" y="4" text-anchor="middle" font-size="11" font-weight="700" fill="#ffffff">B</text>
      </g>
      <rect x="64" y="240" width="258" height="36" rx="18" fill="#fdf2ef" stroke="#e4b7af" stroke-width="1.4"/>
      <text x="193" y="263" text-anchor="middle" font-size="14" font-weight="700" fill="#9c483f">🚌 화물공영차고지 (59·100·101)</text>

      <!-- Bus stop East: 화정·압곡 -->
      <g transform="translate(394 298)">
        <circle cx="0" cy="0" r="11.5" fill="#c97a70" stroke="#ffffff" stroke-width="2.5"/>
        <text x="0" y="4" text-anchor="middle" font-size="11" font-weight="700" fill="#ffffff">B</text>
      </g>
      <rect x="416" y="279" width="282" height="38" rx="19" fill="#fdf2ef" stroke="#e0aba2" stroke-width="1.5"/>
      <text x="557" y="303" text-anchor="middle" font-size="14.5" font-weight="700" fill="#9c483f">🚌 화정·압곡 정류장 (59·100·101)</text>
      <text x="557" y="334" text-anchor="middle" font-size="13.5" font-weight="700" fill="#607365">정류장 하차 후 압곡길 도보 약 5분</text>

      <!-- IC주유소 -->
      <rect x="192" y="298" width="136" height="38" rx="11" fill="#ffffff" stroke="#c8d3ca" stroke-width="1.4"/>
      <text x="260" y="322" text-anchor="middle" font-size="15" font-weight="700" fill="#344037">IC주유소</text>

      <!-- VENUE HERO CARD -->
      <g filter="url(#cardShadow)">
        <rect x="744" y="150" width="352" height="174" rx="24" fill="#ffffff" stroke="#3b5944" stroke-width="2.5"/>
        <rect x="744" y="150" width="352" height="46" rx="22" fill="#3b5944"/>
        <rect x="744" y="174" width="352" height="22" fill="#3b5944"/>
      </g>
      <g transform="translate(778 173)">
        <circle cx="0" cy="0" r="14" fill="#c97a70" stroke="#ffffff" stroke-width="2.5"/>
        <circle cx="0" cy="0" r="5" fill="#ffffff"/>
      </g>
      <text x="802" y="180" font-size="16" font-weight="700" fill="#ffffff">WEDDING VENUE · 예식장</text>
      <text x="920" y="230" text-anchor="middle" font-family="Paperlogy, SUITE, sans-serif" font-size="25" font-weight="700" fill="#1f2821">순천아모르웨딩컨벤션 1층</text>
      <text x="920" y="259" text-anchor="middle" font-size="15.5" font-weight="600" fill="#505c53">전라남도 순천시 서면 압곡길 94</text>
      <rect x="786" y="276" width="268" height="32" rx="16" fill="#edf4ee" stroke="#c3d7c8"/>
      <text x="920" y="297" text-anchor="middle" font-size="14.5" font-weight="700" fill="#2d4f38">🅿️ 예식장 전용 주차장 이용</text>

      <!-- Highway Namhae Expressway labels & 순천IC -->
      <rect x="40" y="374" width="222" height="36" rx="18" fill="#8b6928"/>
      <text x="151" y="397" text-anchor="middle" font-size="14.5" font-weight="700" fill="#ffffff">◀ 서순천IC · 광주 방면</text>

      <rect x="278" y="370" width="172" height="44" rx="22" fill="#2d4e38" stroke="#ffffff" stroke-width="2.5"/>
      <text x="364" y="397" text-anchor="middle" font-size="16" font-weight="700" fill="#ffffff">순천IC (11) · 분기</text>

      <rect x="656" y="374" width="214" height="36" rx="18" fill="#705827"/>
      <text x="763" y="397" text-anchor="middle" font-size="14.5" font-weight="700" fill="#ffffff">남해고속도로 (10)</text>

      <rect x="886" y="374" width="214" height="36" rx="18" fill="#8b6928"/>
      <text x="993" y="397" text-anchor="middle" font-size="14.5" font-weight="700" fill="#ffffff">순천JC · 광양 · 부산 ▶</text>

      <!-- 무평로 SE label -->
      <rect x="668" y="456" width="388" height="36" rx="18" fill="#edf3ee" stroke="#bfd1c3" stroke-width="1.4"/>
      <text x="862" y="479" text-anchor="middle" font-size="14.5" font-weight="700" fill="#2f4d38">무평로 (17) · 산단교차로 · 여수 방면 ↘</text>

      <!-- 왕지사거리 + NC백화점 + 순천역 direction -->
      <rect x="114" y="452" width="170" height="40" rx="12" fill="#ffffff" stroke="#c8d3ca" stroke-width="1.4"/>
      <text x="199" y="477" text-anchor="middle" font-size="15" font-weight="700" fill="#344037">NC백화점 순천점</text>

      <rect x="304" y="454" width="120" height="36" rx="18" fill="#4f6655"/>
      <text x="364" y="477" text-anchor="middle" font-size="14.5" font-weight="700" fill="#ffffff">왕지사거리</text>

      <rect x="176" y="501" width="376" height="33" rx="16.5" fill="#edf3ee" stroke="#bdd0c1"/>
      <text x="364" y="523" text-anchor="middle" font-size="14.5" font-weight="700" fill="#2e4d37">▼ 조례동 · 순천역(KTX) · 순천종합버스터미널 방면</text>
    </svg>
  </section>

  <footer class="footer">
    <div class="info-pill">
      <span class="info-badge">🚗 자가용 · 내비</span>
      <span>‘순천아모르웨딩컨벤션’ · ‘압곡길 94’ (순천IC 인근 · 전용 주차장)</span>
    </div>
    <div class="info-pill">
      <span class="info-badge is-bus">🚌 시내버스</span>
      <span>59 · 100 · 101번 (‘화정·압곡’ / ‘화물공영차고지’ 정류장)</span>
    </div>
  </footer>
</main>
</body>
</html>`;
}

async function findChromeBinary() {
  const candidates = [
    process.env.CHROME_BIN,
    '/usr/bin/google-chrome',
    '/usr/bin/chromium',
    '/usr/bin/chromium-browser',
    '/Applications/Google Chrome.app/Contents/MacOS/Google Chrome'
  ].filter(Boolean);
  for (const bin of candidates) {
    try {
      await fs.access(bin);
      return bin;
    } catch {}
  }
  throw new Error('로컬 Chrome/Chromium 실행 파일을 찾지 못했습니다. CHROME_BIN 환경 변수로 경로를 지정해 주세요.');
}

async function captureHtmlToPng(html, outPath) {
  const server = http.createServer(async (req, res) => {
    const reqPath = (req.url || '/').split('?')[0];
    if (reqPath === '/' || reqPath === '/map.html') {
      res.writeHead(200, { 'content-type': 'text/html; charset=utf-8' });
      res.end(html);
      return;
    }
    if (reqPath.startsWith('/assets/fonts/')) {
      const target = path.resolve(ROOT, reqPath.slice(1));
      if (target.startsWith(path.join(ROOT, 'assets', 'fonts') + path.sep)) {
        try {
          const data = await fs.readFile(target);
          res.writeHead(200, { 'content-type': 'font/woff2' });
          res.end(data);
          return;
        } catch {}
      }
    }
    res.writeHead(404);
    res.end('Not found');
  });

  await new Promise(resolve => server.listen(0, '127.0.0.1', resolve));
  const { port } = server.address();
  const chromeBin = await findChromeBinary();
  const userDataDir = await fs.mkdtemp(path.join(os.tmpdir(), 'wedding-venue-map-'));

  let chrome;
  let ws;
  try {
    chrome = spawn(chromeBin, [
      '--headless=new',
      '--no-sandbox',
      '--disable-gpu',
      '--disable-dev-shm-usage',
      '--remote-debugging-port=0',
      `--window-size=${WIDTH},${HEIGHT}`,
      `--user-data-dir=${userDataDir}`,
      'about:blank'
    ], { stdio: ['ignore', 'ignore', 'pipe'] });

    const wsUrl = await new Promise((resolve, reject) => {
      const timer = setTimeout(() => reject(new Error('Chromium DevTools 포트를 열지 못했습니다.')), 15000);
      let stderr = '';
      chrome.stderr.on('data', chunk => {
        stderr += chunk.toString();
        const match = stderr.match(/DevTools listening on (ws:\/\/[^\s]+)/);
        if (match) { clearTimeout(timer); resolve(match[1]); }
      });
      chrome.once('exit', code => { clearTimeout(timer); reject(new Error(`Chromium 종료됨 (code=${code})`)); });
    });

    const browserPort = new URL(wsUrl).port;
    const targets = await fetch(`http://127.0.0.1:${browserPort}/json/list`).then(r => r.json());
    const pageTarget = targets.find(t => t.type === 'page') || targets[0];
    if (!pageTarget?.webSocketDebuggerUrl) throw new Error('Chromium 페이지 타깃을 찾지 못했습니다.');

    ws = new WebSocket(pageTarget.webSocketDebuggerUrl);
    await new Promise((resolve, reject) => { ws.onopen = resolve; ws.onerror = reject; });

    let nextId = 1;
    const pending = new Map();
    const waiters = [];
    ws.onmessage = ev => {
      const msg = JSON.parse(ev.data);
      if (msg.id && pending.has(msg.id)) {
        const { resolve, reject } = pending.get(msg.id);
        pending.delete(msg.id);
        if (msg.error) reject(new Error(msg.error.message));
        else resolve(msg.result);
      } else if (msg.method) {
        for (let i = waiters.length - 1; i >= 0; i--) {
          if (waiters[i].method === msg.method) {
            const w = waiters.splice(i, 1)[0];
            w.resolve(msg.params);
          }
        }
      }
    };
    const send = (method, params = {}) => new Promise((resolve, reject) => {
      const id = nextId++;
      pending.set(id, { resolve, reject });
      ws.send(JSON.stringify({ id, method, params }));
    });
    const waitEvent = method => new Promise(resolve => waiters.push({ method, resolve }));

    await send('Page.enable');
    await send('Emulation.setDeviceMetricsOverride', {
      width: WIDTH,
      height: HEIGHT,
      deviceScaleFactor: 1,
      mobile: false
    });
    const loaded = waitEvent('Page.loadEventFired');
    await send('Page.navigate', { url: `http://127.0.0.1:${port}/map.html` });
    await loaded;
    await send('Runtime.evaluate', {
      expression: 'document.fonts.ready',
      awaitPromise: true
    });
    const { data } = await send('Page.captureScreenshot', { format: 'png', clip: { x: 0, y: 0, width: WIDTH, height: HEIGHT, scale: 1 } });
    await fs.mkdir(path.dirname(outPath), { recursive: true });
    await fs.writeFile(outPath, Buffer.from(data, 'base64'));
  } finally {
    try { ws?.close(); } catch {}
    try { chrome?.kill('SIGTERM'); } catch {}
    await new Promise(resolve => server.close(resolve));
    await fs.rm(userDataDir, { recursive: true, force: true }).catch(() => {});
  }
}

async function optimizePngIfAvailable(outPath, { dither = false } = {}) {
  const pyScript = `
import os, sys
from PIL import Image
p = sys.argv[1]
dither = sys.argv[2] == '1'
before = os.path.getsize(p)
method = Image.Quantize.MAXCOVERAGE if dither else Image.Quantize.FASTOCTREE
dmode = Image.Dither.FLOYDSTEINBERG if dither else Image.Dither.NONE
tmp = p + '.opt.png'
Image.open(p).convert('RGB').quantize(colors=256, method=method, dither=dmode).save(tmp, format='PNG', optimize=True)
after = os.path.getsize(tmp)
if after > 0 and after < before:
    os.replace(tmp, p)
else:
    os.remove(tmp)
`;
  try {
    await execFile('python3', ['-c', pyScript, outPath, dither ? '1' : '0'], { timeout: 15000 });
  } catch {
    // Graceful skip if python3 or Pillow is unavailable
  }
}

async function main() {
  const { outPath } = parseArgs(process.argv.slice(2));
  const html = buildVenueMapHtml();
  await captureHtmlToPng(html, outPath);
  await optimizePngIfAvailable(outPath, { dither: false });
  const stat = await fs.stat(outPath);
  console.log(`Generated venue map: ${path.relative(ROOT, outPath) || outPath} (${WIDTH}x${HEIGHT}, ${(stat.size / 1024).toFixed(1)} KB)`);
}

main().catch(err => {
  console.error(err.message || err);
  process.exit(1);
});
