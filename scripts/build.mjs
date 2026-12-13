import { cp, mkdir, rm, writeFile, readFile } from 'node:fs/promises';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import { parseContent, extractGuestContent } from '../assets/js/content.js';
import { applyShareMetadata } from '../assets/js/sharing.js';
import { isConfirmedHoneymoonTrip } from '../assets/js/travel.js';

export function minifyCss(css) {
  const parts = [];
  let i = 0;
  const len = css.length;
  while (i < len) {
    const ch = css[i];
    if (ch === '"' || ch === "'") {
      const q = ch;
      let s = ch;
      i++;
      while (i < len) {
        const c = css[i++];
        s += c;
        if (c === '\\' && i < len) s += css[i++];
        else if (c === q) break;
      }
      parts.push(s);
      continue;
    }
    if (ch === '/' && css[i + 1] === '*') {
      const end = css.indexOf('*/', i + 2);
      i = end === -1 ? len : end + 2;
      continue;
    }
    const start = i;
    while (i < len && css[i] !== '"' && css[i] !== "'" && !(css[i] === '/' && css[i + 1] === '*')) i++;
    parts.push(
      css.slice(start, i)
        .replace(/\s+/g, ' ')
        .replace(/\s*([{};,])\s*/g, '$1')
        .replace(/:\s+/g, ':')
        .replace(/;\}/g, '}')
    );
  }
  return parts.join('').replace(/;\}/g, '}').trim() + '\n';
}

export async function buildSite() {
  const root = new URL('../', import.meta.url);
  const dist = new URL('../dist/', import.meta.url);
  await rm(dist, { recursive: true, force: true });
  await mkdir(dist, { recursive: true });
  const html = await readFile(new URL('index.html', root), 'utf8');
  const siteRaw = await readFile(new URL('data/site.json', root), 'utf8');
  const content = parseContent(siteRaw);
  await writeFile(new URL('index.html', dist), applyShareMetadata(html, content));
  for (const rootFile of ['manifest.webmanifest', '404.html', 'sw.js']) {
    await cp(new URL(rootFile, root), new URL(rootFile, dist));
  }
  await cp(new URL('assets/', root), new URL('assets/', dist), { recursive: true });
  for (const cssFile of ['assets/css/app.css', 'assets/css/planner.css', 'assets/css/travel.css']) {
    const rawCss = await readFile(new URL(cssFile, root), 'utf8');
    await writeFile(new URL(cssFile, dist), minifyCss(rawCss));
  }
  await mkdir(new URL('data/', dist), { recursive: true });
  await writeFile(new URL('data/site.json', dist), JSON.stringify(JSON.parse(siteRaw)) + '\n');
  const confirmedTrips = content.honeymoon.filter(isConfirmedHoneymoonTrip);
  const archivedTrips = content.honeymoon.filter(t => !isConfirmedHoneymoonTrip(t));
  await writeFile(new URL('data/planner-site.json', dist), JSON.stringify({ ...content, honeymoon: confirmedTrips }) + '\n');
  await writeFile(new URL('data/honeymoon-archive.json', dist), JSON.stringify({ order: content.honeymoon.map(t => t.id), trips: archivedTrips }) + '\n');
  const studiosRaw = await readFile(new URL('data/studios.json', root), 'utf8');
  await writeFile(new URL('data/studios.json', dist), JSON.stringify(JSON.parse(studiosRaw)) + '\n');
  await writeFile(new URL('data/guest-site.json', dist), JSON.stringify(extractGuestContent(content)) + '\n');
  await writeFile(new URL('.nojekyll', dist), '');
  console.log('Built static site: dist/');
}

if (process.argv[1] && fileURLToPath(import.meta.url) === path.resolve(process.argv[1])) {
  await buildSite();
}
