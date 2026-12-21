import { triggerBlobDownload } from './dom.js?v=wedding-features-105';
import { formatDate, weddingDday, safeUrl } from './content-core.js?v=wedding-features-105';
import { isInAppBrowser, formatKoreanTimeLabel, wrapCardMessageLines } from './invitation-card.js?v=wedding-features-105';

export { triggerBlobDownload };

function drawRoundedRect(ctx, x, y, w, h, r) {
  ctx.beginPath();
  ctx.moveTo(x + r, y);
  ctx.arcTo(x + w, y, x + w, y + h, r);
  ctx.arcTo(x + w, y + h, x, y + h, r);
  ctx.arcTo(x, y + h, x, y, r);
  ctx.arcTo(x, y, x + w, y, r);
  ctx.closePath();
}

function drawCanvasLeaf(ctx, x, y, rotDeg, scale, fill) {
  ctx.save();
  ctx.translate(x, y);
  ctx.rotate((rotDeg * Math.PI) / 180);
  ctx.scale(scale, scale);
  ctx.beginPath();
  ctx.moveTo(0, 0);
  ctx.bezierCurveTo(-9, -11, -7.5, -28, 0, -38);
  ctx.bezierCurveTo(7.5, -28, 9, -11, 0, 0);
  ctx.fillStyle = fill;
  ctx.fill();
  ctx.beginPath();
  ctx.moveTo(0, -3);
  ctx.lineTo(0, -30);
  ctx.strokeStyle = 'rgba(68,100,77,0.45)';
  ctx.lineWidth = 1.4;
  ctx.stroke();
  ctx.restore();
}

function drawCanvasBotanicalArch(ctx, cx, topY) {
  const w = 440, h = 360, left = cx - w / 2, bottom = topY + h, arcY = topY + w / 2;
  const grad = ctx.createLinearGradient(cx, topY, cx, bottom);
  grad.addColorStop(0, '#f1f6f1');
  grad.addColorStop(0.55, '#fffdf9');
  grad.addColorStop(1, '#fcf4f0');
  ctx.save();
  ctx.beginPath();
  ctx.moveTo(left, bottom);
  ctx.lineTo(left, arcY);
  ctx.arc(cx, arcY, w / 2, Math.PI, 0, false);
  ctx.lineTo(left + w, bottom);
  ctx.closePath();
  ctx.fillStyle = grad;
  ctx.fill();
  ctx.strokeStyle = '#c1d1c4';
  ctx.lineWidth = 2.4;
  ctx.stroke();

  const innerR = w / 2 - 16;
  ctx.beginPath();
  ctx.moveTo(cx - innerR, bottom - 14);
  ctx.lineTo(cx - innerR, arcY);
  ctx.arc(cx, arcY, innerR, Math.PI, 0, false);
  ctx.lineTo(cx + innerR, bottom - 14);
  ctx.closePath();
  ctx.strokeStyle = '#e4cfc7';
  ctx.lineWidth = 1.6;
  ctx.stroke();

  const halo = ctx.createRadialGradient(cx, arcY - 20, 12, cx, arcY - 20, 140);
  halo.addColorStop(0, 'rgba(255,246,238,0.95)');
  halo.addColorStop(0.65, 'rgba(248,235,230,0.42)');
  halo.addColorStop(1, 'rgba(255,255,255,0)');
  ctx.fillStyle = halo;
  ctx.beginPath();
  ctx.arc(cx, arcY - 20, 140, 0, Math.PI * 2);
  ctx.fill();

  // Botanical leaves framing arch sides
  const leftLeaves = [
    [left - 12, bottom - 40, -45, 1.05, '#8daa94'],
    [left + 4, bottom - 76, 30, 0.96, '#56785f'],
    [left - 14, bottom - 135, -38, 1.08, '#6e9077'],
    [left + 12, bottom - 172, 36, 0.98, '#9ab4a0'],
    [left + 24, bottom - 220, -28, 0.94, '#53755c'],
    [left + 64, bottom - 262, 36, 0.86, '#7ea087']
  ];
  for (const [lx, ly, rot, sc, fill] of leftLeaves) drawCanvasLeaf(ctx, lx, ly, rot, sc, fill);
  for (const [lx, ly, rot, sc, fill] of leftLeaves) drawCanvasLeaf(ctx, cx * 2 - lx, ly, -rot, sc, fill);

  // Rose blossoms on each side
  for (const [rx, ry] of [[left + 8, bottom - 108], [left + w - 8, bottom - 114]]) {
    ctx.beginPath(); ctx.arc(rx, ry, 20, 0, Math.PI * 2); ctx.fillStyle = '#f5dcd7'; ctx.fill();
    ctx.beginPath(); ctx.arc(rx - 4, ry - 3, 13, 0, Math.PI * 2); ctx.fillStyle = '#ebbab2'; ctx.fill();
    ctx.beginPath(); ctx.arc(rx + 4, ry + 3, 11, 0, Math.PI * 2); ctx.fillStyle = '#c97a70'; ctx.fill();
    ctx.beginPath(); ctx.arc(rx, ry, 3.2, 0, Math.PI * 2); ctx.fillStyle = '#d7ab6e'; ctx.fill();
  }

  // Interlocking rings
  const ringY = arcY - 12;
  ctx.lineWidth = 5.5;
  ctx.strokeStyle = '#c99b5d';
  ctx.beginPath(); ctx.arc(cx - 26, ringY, 44, 0, Math.PI * 2); ctx.stroke();
  ctx.strokeStyle = '#d49689';
  ctx.beginPath(); ctx.arc(cx + 26, ringY, 44, 0, Math.PI * 2); ctx.stroke();
  ctx.strokeStyle = '#c99b5d';
  ctx.beginPath(); ctx.arc(cx - 26, ringY, 44, -0.75, 0.35); ctx.stroke();

  // Cradle sprig under rings
  ctx.beginPath();
  ctx.moveTo(cx - 72, ringY + 56);
  ctx.quadraticCurveTo(cx, ringY + 82, cx + 72, ringY + 56);
  ctx.strokeStyle = '#93ad99';
  ctx.lineWidth = 2.2;
  ctx.stroke();
  ctx.beginPath(); ctx.arc(cx, ringY + 71, 5, 0, Math.PI * 2); ctx.fillStyle = '#c97a70'; ctx.fill();

  // Caption line
  ctx.beginPath();
  ctx.moveTo(cx - 118, bottom - 68);
  ctx.lineTo(cx + 118, bottom - 68);
  ctx.strokeStyle = '#dce5de';
  ctx.lineWidth = 1.8;
  ctx.stroke();

  ctx.fillStyle = '#56745e';
  ctx.font = '700 18px SUITE, sans-serif';
  ctx.textAlign = 'center';
  ctx.fillText('OUR NEW BEGINNING', cx, bottom - 36);
  ctx.restore();
}

function wrapCanvasLines(ctx, text, maxWidth, maxLines = 4) {
  return wrapCardMessageLines(t => ctx.measureText(t).width, text, maxWidth, maxLines).filter(line => line !== null);
}

async function loadImageSafe(src) {
  const safe = safeUrl(src, { image: true });
  if (!safe) return null;
  return new Promise(resolve => {
    const img = new Image();
    img.crossOrigin = 'anonymous';
    img.onload = () => resolve(img);
    img.onerror = () => resolve(null);
    img.src = safe;
  });
}

async function loadQrSvgImage(url) {
  if (!url) return null;
  try {
    const { renderQrSvgString } = await import('./qrcode.js?v=wedding-features-105');
    const svgMarkup = renderQrSvgString(url, { margin: 2 });
    const blob = new Blob([svgMarkup], { type: 'image/svg+xml;charset=utf-8' });
    const blobUrl = URL.createObjectURL(blob);
    return await new Promise(resolve => {
      const img = new Image();
      img.onload = () => { URL.revokeObjectURL(blobUrl); resolve(img); };
      img.onerror = () => { URL.revokeObjectURL(blobUrl); resolve(null); };
      img.src = blobUrl;
    });
  } catch {
    return null;
  }
}

export async function renderInvitationCardCanvas(info = {}, albums = [], options = {}) {
  if (document.fonts?.ready) {
    try { await document.fonts.ready; } catch {}
  }
  const W = 1080;
  const canvas = document.createElement('canvas');
  canvas.width = W;
  canvas.height = 1520;
  const ctx = canvas.getContext('2d');

  // Pre-measure dynamic text blocks & optional QR image before committing canvas height
  const p1 = (info.partner1 || '').replace(/^신랑\s*/, '').trim();
  const p2 = (info.partner2 || '').replace(/^신부\s*/, '').trim();
  const gp = (info.groomParents || '').trim();
  const bp = (info.brideParents || '').trim();
  const plaqueY = 710;
  const plaqueH = (gp && bp) ? 190 : ((gp || bp) ? 156 : 114);

  ctx.font = '400 24px SUITE, sans-serif';
  const msgLines = (info.message || '').trim()
    ? wrapCardMessageLines(t => ctx.measureText(t).width, info.message, 740, 12)
    : [];

  ctx.font = '400 22px SUITE, sans-serif';
  const addrLines = (info.address || '').trim() ? wrapCanvasLines(ctx, info.address, 740, 2) : [];

  const shareUrl = options.includeQr ? String(options.shareUrl || '').trim() : '';
  const qrImg = shareUrl ? await loadQrSvgImage(shareUrl) : null;

  const msgStartY = plaqueY + plaqueH + 42;
  const msgBlockHeight = msgLines.reduce((acc, line) => acc + (line === null ? 20 : 38), 0);
  const afterMsgY = msgLines.length ? (msgStartY + msgBlockHeight + 24) : (plaqueY + plaqueH + 34);
  const dateBoxY = Math.max(afterMsgY, 870);
  const dateBoxH = 136;
  const venueBoxY = dateBoxY + dateBoxH + 22;
  const venueBoxH = addrLines.length >= 2 ? 178 : (addrLines.length === 1 ? 150 : 122);
  const qrBoxY = venueBoxY + venueBoxH + 24;
  const qrBoxH = qrImg ? 214 : 0;
  const contentBottomY = qrImg ? (qrBoxY + qrBoxH) : (venueBoxY + venueBoxH);
  const H = Math.max(1520, contentBottomY + 174);
  const footerY = H - 108;

  canvas.height = H;

  // Outer botanical paper backdrop
  const bg = ctx.createLinearGradient(0, 0, W, H);
  bg.addColorStop(0, '#f3f6f2');
  bg.addColorStop(0.5, '#faf9f4');
  bg.addColorStop(1, '#f6f3ea');
  ctx.fillStyle = bg;
  ctx.fillRect(0, 0, W, H);

  // Stationery card
  const pad = 48;
  drawRoundedRect(ctx, pad, pad, W - pad * 2, H - pad * 2, 46);
  const cardBg = ctx.createLinearGradient(0, pad, 0, H - pad);
  cardBg.addColorStop(0, '#fffdf9');
  cardBg.addColorStop(0.45, '#ffffff');
  cardBg.addColorStop(1, '#faf8f1');
  ctx.fillStyle = cardBg;
  ctx.fill();
  ctx.strokeStyle = '#dfdacc';
  ctx.lineWidth = 2.5;
  ctx.stroke();

  // Inner double border
  drawRoundedRect(ctx, pad + 24, pad + 24, W - (pad + 24) * 2, H - (pad + 24) * 2, 32);
  ctx.strokeStyle = 'rgba(176,196,181,0.68)';
  ctx.lineWidth = 2;
  ctx.stroke();

  // Top ribbon pill
  const ribbonText = info.date ? `WEDDING INVITATION · ${info.date.replaceAll('-', '. ')}` : 'WE ARE GETTING MARRIED';
  ctx.font = '700 22px SUITE, sans-serif';
  const ribbonW = Math.min(640, ctx.measureText(ribbonText).width + 76);
  drawRoundedRect(ctx, (W - ribbonW) / 2, 114, ribbonW, 50, 25);
  ctx.fillStyle = '#eef4ef';
  ctx.fill();
  ctx.strokeStyle = '#cbdacd';
  ctx.lineWidth = 2;
  ctx.stroke();
  ctx.fillStyle = '#3b5944';
  ctx.textAlign = 'center';
  ctx.textBaseline = 'middle';
  ctx.fillText(ribbonText, W / 2, 139);

  // Title & subtitle
  ctx.fillStyle = '#23201e';
  ctx.font = '700 48px Paperlogy, SUITE, sans-serif';
  ctx.fillText('우리 두 사람, 결혼합니다', W / 2, 224);

  ctx.fillStyle = '#c97a70';
  ctx.font = '700 20px SUITE, sans-serif';
  ctx.fillText('—  WITH LOVE, TOGETHER  —', W / 2, 272);

  // Center arch visual (cover photo if clean same-origin/data-URL, else botanical arch)
  const coverSrc = albums?.find(a => Array.isArray(a.images) && a.images.length)?.images?.[0] || '';
  let drewPhoto = false;
  if (coverSrc && (coverSrc.startsWith('data:image/') || coverSrc.startsWith('./') || coverSrc.startsWith(location.origin))) {
    const img = await loadImageSafe(coverSrc);
    if (img) {
      const aw = 340, ah = 380, ax = W / 2 - aw / 2, ay = 308;
      ctx.save();
      ctx.beginPath();
      ctx.moveTo(ax, ay + ah);
      ctx.lineTo(ax, ay + aw / 2);
      ctx.arc(W / 2, ay + aw / 2, aw / 2, Math.PI, 0, false);
      ctx.lineTo(ax + aw, ay + ah);
      ctx.closePath();
      ctx.clip();
      const scale = Math.max(aw / img.width, ah / img.height);
      const dw = img.width * scale, dh = img.height * scale;
      ctx.drawImage(img, W / 2 - dw / 2, ay + (ah - dh) / 2, dw, dh);
      ctx.restore();
      ctx.beginPath();
      ctx.moveTo(ax, ay + ah);
      ctx.lineTo(ax, ay + aw / 2);
      ctx.arc(W / 2, ay + aw / 2, aw / 2, Math.PI, 0, false);
      ctx.lineTo(ax + aw, ay + ah);
      ctx.closePath();
      ctx.strokeStyle = '#c5d4c8';
      ctx.lineWidth = 4;
      ctx.stroke();
      drewPhoto = true;
    }
  }
  if (!drewPhoto) drawCanvasBotanicalArch(ctx, W / 2, 314);

  // Couple plaque
  drawRoundedRect(ctx, 146, plaqueY, W - 292, plaqueH, 28);
  const plaqueGrad = ctx.createLinearGradient(0, plaqueY, 0, plaqueY + plaqueH);
  plaqueGrad.addColorStop(0, '#fcfbf7');
  plaqueGrad.addColorStop(1, '#f3f8f4');
  ctx.fillStyle = plaqueGrad;
  ctx.fill();
  ctx.strokeStyle = '#dbe5dd';
  ctx.lineWidth = 2;
  ctx.stroke();

  const coupleLine = (p1 && p2) ? `신랑 ${p1}   ♥   신부 ${p2}` : (p1 || p2 || '우리의 결혼식');
  ctx.fillStyle = '#23201e';
  ctx.font = '700 44px Paperlogy, SUITE, sans-serif';
  ctx.fillText(coupleLine, W / 2, plaqueY + 58);

  if (gp || bp) {
    ctx.strokeStyle = '#d5e0d7';
    ctx.lineWidth = 1.5;
    ctx.beginPath();
    ctx.moveTo(220, plaqueY + 102);
    ctx.lineTo(W - 220, plaqueY + 102);
    ctx.stroke();
    ctx.font = '600 22px SUITE, sans-serif';
    ctx.fillStyle = '#4f554f';
    if (gp) ctx.fillText(`${gp}${p1 ? ` ${p1}` : ''}`, W / 2, plaqueY + 132);
    if (bp) ctx.fillText(`${bp}${p2 ? ` ${p2}` : ''}`, W / 2, plaqueY + (gp ? 166 : 134));
  }

  // Optional invitation greeting (preserves 3-stanza paragraph breaks)
  if (msgLines.length) {
    ctx.font = '400 24px SUITE, sans-serif';
    ctx.fillStyle = '#44403c';
    let cursorY = msgStartY;
    for (const line of msgLines) {
      if (line === null) {
        cursorY += 20;
      } else {
        ctx.fillText(line, W / 2, cursorY);
        cursorY += 38;
      }
    }
  }

  // Date & Time card
  const dday = weddingDday(info.date);
  const dateText = info.date ? formatDate(info.date) : '예식 일정 준비 중';
  const timeText = info.time ? formatKoreanTimeLabel(info.time) : '';
  drawRoundedRect(ctx, 146, dateBoxY, W - 292, dateBoxH, 26);
  ctx.fillStyle = '#ffffff';
  ctx.fill();
  ctx.strokeStyle = '#dfe5de';
  ctx.lineWidth = 2;
  ctx.stroke();

  ctx.fillStyle = '#c97a70';
  ctx.font = '700 18px SUITE, sans-serif';
  ctx.fillText('SAVE THE DATE', W / 2, dateBoxY + 34);
  ctx.fillStyle = '#23201e';
  ctx.font = '700 32px Paperlogy, SUITE, sans-serif';
  ctx.fillText(`${dateText}${timeText ? ` · ${timeText}` : ''}`, W / 2, dateBoxY + 84);
  if (dday) {
    ctx.fillStyle = '#a3554b';
    ctx.font = '700 18px SUITE, sans-serif';
    ctx.fillText(dday, W / 2, dateBoxY + 116);
  }

  // Venue card
  drawRoundedRect(ctx, 146, venueBoxY, W - 292, venueBoxH, 26);
  ctx.fillStyle = '#f5f8f5';
  ctx.fill();
  ctx.strokeStyle = '#d3e0d6';
  ctx.lineWidth = 2;
  ctx.stroke();

  ctx.fillStyle = '#3b5944';
  ctx.font = '700 18px SUITE, sans-serif';
  ctx.fillText('LOCATION', W / 2, venueBoxY + 34);
  ctx.fillStyle = '#23201e';
  ctx.font = '700 34px Paperlogy, SUITE, sans-serif';
  ctx.fillText(info.venue || '예식 장소 준비 중', W / 2, venueBoxY + 80);
  if (addrLines.length) {
    ctx.fillStyle = '#4f554f';
    ctx.font = '400 22px SUITE, sans-serif';
    addrLines.forEach((line, idx) => {
      ctx.fillText(line, W / 2, venueBoxY + 120 + idx * 30);
    });
  }

  // Optional embedded QR block
  if (qrImg) {
    drawRoundedRect(ctx, 146, qrBoxY, W - 292, qrBoxH, 26);
    ctx.fillStyle = '#ffffff';
    ctx.fill();
    ctx.strokeStyle = '#d3e0d6';
    ctx.lineWidth = 2;
    ctx.stroke();

    const qrBoxSize = 166;
    const qrX = 186;
    const qrY = qrBoxY + (qrBoxH - qrBoxSize) / 2;
    drawRoundedRect(ctx, qrX - 8, qrY - 8, qrBoxSize + 16, qrBoxSize + 16, 16);
    ctx.fillStyle = '#ffffff';
    ctx.fill();
    ctx.strokeStyle = '#e4eae5';
    ctx.lineWidth = 1.5;
    ctx.stroke();
    ctx.drawImage(qrImg, qrX, qrY, qrBoxSize, qrBoxSize);

    const textX = qrX + qrBoxSize + 40;
    ctx.save();
    ctx.textAlign = 'left';
    ctx.fillStyle = '#3b5944';
    ctx.font = '700 18px SUITE, sans-serif';
    ctx.fillText('MOBILE INVITATION QR', textX, qrBoxY + 56);
    ctx.fillStyle = '#23201e';
    ctx.font = '700 30px Paperlogy, SUITE, sans-serif';
    ctx.fillText('모바일 청첩장 바로가기', textX, qrBoxY + 104);
    ctx.fillStyle = '#565c56';
    ctx.font = '400 21px SUITE, sans-serif';
    ctx.fillText('스마트폰 카메라로 QR 코드를 스캔하면', textX, qrBoxY + 144);
    ctx.fillText('예식 일정·지도·안내를 확인하실 수 있습니다.', textX, qrBoxY + 174);
    ctx.restore();
  }

  // Footer closing
  ctx.fillStyle = '#5c5752';
  ctx.font = '600 22px SUITE, sans-serif';
  ctx.textAlign = 'center';
  ctx.fillText('귀한 걸음으로 축복해 주시는 모든 분께 진심으로 감사드립니다.', W / 2, footerY);

  return canvas;
}

export async function renderInvitationCardBlob(info, albums = [], options = {}) {
  const filename = options.includeQr ? 'wedding-invitation-card-qr.png' : 'wedding-invitation-card.png';
  const canvas = await renderInvitationCardCanvas(info, albums, options);
  const blob = await new Promise((resolve, reject) => {
    canvas.toBlob(result => {
      if (!result) reject(new Error('이미지 생성에 실패했습니다.'));
      else resolve(result);
    }, 'image/png');
  });
  const dataUrl = canvas.toDataURL('image/png');
  return { blob, dataUrl, filename };
}

export async function downloadInvitationCardPng(info, albums = [], notify = () => {}, options = {}) {
  try {
    const payload = await renderInvitationCardBlob(info, albums, options);
    if (typeof options.onPreview === 'function' && (options.preferModal || isInAppBrowser())) {
      options.onPreview(payload);
      return true;
    }
    triggerBlobDownload(payload.blob, payload.filename);
    notify(`청첩장 이미지(${payload.filename})를 저장했습니다.`);
    return true;
  } catch (error) {
    notify(error?.message || '청첩장 이미지를 저장하지 못했습니다.', true);
    return false;
  }
}
