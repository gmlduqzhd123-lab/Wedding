import { E, button, externalLink, downloadText, triggerBlobDownload } from './dom.js?v=wedding-features-106';
import { buildInvitationShareMessages, isKakaoInApp } from './invitation-card.js?v=wedding-features-106';

export function openInvitationCardPreviewModal(ctx, { blob, dataUrl, filename, title = '🖼️ 모바일 청첩장 이미지 저장', alt = '모바일 청첩장 카드 이미지', shareTitle = '모바일 청첩장 이미지' }) {
  const shareImgBtn = ctx.canShareBackupFiles() ? button('📤 이미지 공유', async () => {
    try {
      const file = new File([blob], filename, { type: 'image/png' });
      if (!navigator.canShare({ files: [file] })) {
        triggerBlobDownload(blob, filename);
        ctx.toast(`이미지(${filename})를 저장했습니다.`);
        return;
      }
      await navigator.share({ files: [file], title: shareTitle });
    } catch (err) {
      if (err?.name !== 'AbortError') ctx.toast('공유 창을 열지 못했습니다. 위 이미지를 길게 눌러 사진 저장을 이용해 주세요.', true);
    }
  }, 'button quiet') : null;
  const body = E('div', { class: 'card-preview-modal' },
    E('p', { class: 'small muted' }, '📱 스마트폰(카카오톡·아이폰 사파리 포함)에서는 아래 이미지를 길게 눌러 ‘사진 저장’을 선택하시면 가장 확실하게 저장됩니다.'),
    E('img', { src: dataUrl, alt, class: 'card-preview-img' }),
    E('div', { class: 'page-actions card-preview-actions' },
      button('📥 파일로 바로 저장', () => {
        triggerBlobDownload(blob, filename);
        ctx.toast(`이미지(${filename})를 저장했습니다.`);
      }, 'button'),
      shareImgBtn));
  ctx.showDialog(title, body);
}

export async function openInvitationQrModal(ctx, exportInvitationCardPng) {
  let renderQrSvgString;
  try {
    ({ renderQrSvgString } = await ctx.loadModule('qrcode'));
  } catch (error) {
    ctx.toast(error.message || 'QR 생성 모듈을 불러오지 못했습니다.', true);
    return;
  }
  const runCardExport = exportInvitationCardPng || (async (c, inv, albums, opts) => {
    try {
      const mod = await c.loadModule('invitationCardExport');
      return await mod.downloadInvitationCardPng(inv, albums, c.toast, opts);
    } catch (err) {
      c.toast(err?.message || '청첩장 이미지 저장 기능을 불러오지 못했습니다.', true);
      return false;
    }
  });
  const content = ctx.getContent();
  const url = new URL('./?view=guest#/invitation', location.href).href;
  const info = content.invitation || {};
  const names = [info.partner1, info.partner2].filter(Boolean).join(' & ') || '우리의 모바일 청첩장';
  const svgMarkup = renderQrSvgString(url, { margin: 4, label: `${names} 모바일 청첩장 QR 코드` });
  const qrWrap = E('div', { class: 'qr-preview-box' });
  qrWrap.innerHTML = svgMarkup;
  const exportQrPng = (preferPreview = false) => {
    const svgBlob = new Blob([svgMarkup], { type: 'image/svg+xml;charset=utf-8' });
    const blobUrl = URL.createObjectURL(svgBlob);
    const img = new Image();
    img.onload = () => {
      const canvas = document.createElement('canvas');
      canvas.width = canvas.height = 720;
      const ctx2d = canvas.getContext('2d');
      ctx2d.fillStyle = '#ffffff';
      ctx2d.fillRect(0, 0, 720, 720);
      ctx2d.drawImage(img, 0, 0, 720, 720);
      URL.revokeObjectURL(blobUrl);
      const dataUrl = canvas.toDataURL('image/png');
      canvas.toBlob(pngBlob => {
        if (!pngBlob) return;
        if (preferPreview || isKakaoInApp()) {
          openInvitationCardPreviewModal(ctx, {
            blob: pngBlob,
            dataUrl,
            filename: 'wedding-invitation-qr.png',
            title: '📱 모바일 청첩장 QR 이미지 저장',
            alt: `${names} 모바일 청첩장 QR 코드 이미지`,
            shareTitle: `${names} 모바일 청첩장 QR`
          });
          return;
        }
        triggerBlobDownload(pngBlob, 'wedding-invitation-qr.png');
        ctx.toast('모바일 청첩장 QR 이미지(PNG)를 저장했습니다.');
      }, 'image/png');
    };
    img.src = blobUrl;
  };
  const downloadSvgBtn = button('📥 QR 코드(SVG) 저장', () => {
    downloadText(svgMarkup, 'wedding-invitation-qr.svg', 'image/svg+xml;charset=utf-8');
    ctx.toast('모바일 청첩장 QR 코드(SVG)를 저장했습니다.');
  }, 'button quiet');
  const downloadPngBtn = button('🖼️ QR 이미지(PNG) 저장', () => exportQrPng(false), 'button');
  const previewPngBtn = button('📱 QR 미리보기·사진저장', () => exportQrPng(true), 'button quiet');
  const onPreview = payload => openInvitationCardPreviewModal(ctx, payload);
  const body = E('div', { class: 'qr-modal-body' },
    E('p', { class: 'small muted' }, '스마트폰 카메라로 스캔하면 방문자용 모바일 청첩장 화면(?view=guest#/invitation)이 바로 열립니다. 종이 청첩장 인쇄나 메신저 안내 이미지로 활용할 수 있습니다.'),
    qrWrap,
    E('p', { class: 'small qr-url-text' }, url),
    E('div', { class: 'page-actions qr-modal-actions' },
      downloadPngBtn,
      previewPngBtn,
      downloadSvgBtn,
      button('🖼️ QR 포함 청첩장 카드(PNG)', () => runCardExport(ctx, content.invitation, content.albums, { includeQr: true, shareUrl: url, onPreview }), 'button quiet'),
      button('🖼️ 청첩장 카드(PNG) 미리보기·저장', () => runCardExport(ctx, content.invitation, content.albums, { preferModal: true, onPreview }), 'button quiet'),
      button('💌 청첩장 공유하기', ctx.shareInvitationLink, 'button quiet'),
      button('🔗 링크 복사', ctx.copyInvitationLink, 'button quiet')));
  ctx.showDialog('📱 모바일 청첩장 QR · 공유', body);
}

export function openInvitationMessageModal(ctx) {
  const info = ctx.getContent().invitation || {};
  const publicUrl = new URL('./?view=guest#/invitation', location.href).href;
  const presets = buildInvitationShareMessages(info, publicUrl);
  let activeId = presets[0].id;
  const audienceEl = E('p', { class: 'small muted share-msg-audience' }, presets[0].audience);
  const ta = E('textarea', { rows: '11', class: 'share-msg-textarea', 'aria-label': '상황별 초대 문구 편집' }, presets[0].text);
  const tabsWrap = E('div', { class: 'trip-quick-filters share-msg-tabs', role: 'group', 'aria-label': '초대 문구 상황 선택' });
  const selectPreset = preset => {
    activeId = preset.id;
    audienceEl.textContent = preset.audience;
    ta.value = preset.text;
    for (const btn of tabsWrap.querySelectorAll('button')) {
      btn.setAttribute('aria-pressed', String(btn.dataset.presetId === activeId));
    }
  };
  for (const preset of presets) {
    const btn = E('button', {
      type: 'button',
      class: 'button quiet trip-filter-chip',
      'data-preset-id': preset.id,
      'aria-pressed': String(preset.id === activeId),
      onclick: () => selectPreset(preset)
    }, preset.label);
    tabsWrap.append(btn);
  }
  const names = [info.partner1, info.partner2].filter(Boolean).join(' & ');
  const shareTitle = names ? `${names} · 모바일 청첩장` : '우리의 모바일 청첩장';
  const shareBtn = navigator.share ? button('💌 바로 공유', async () => {
    try { await navigator.share({ title: shareTitle, text: ta.value }); }
    catch (err) { if (err?.name !== 'AbortError') ctx.toast('공유 창을 열지 못했습니다. 복사 버튼을 이용해 주세요.', true); }
  }, 'button quiet') : null;
  const body = E('div', { class: 'share-msg-modal' },
    E('p', { class: 'small muted' }, '받는 분에 맞는 인사말을 선택하고 필요하면 자유롭게 수정한 뒤 복사해 카카오톡·문자로 바로 보내실 수 있어요.'),
    tabsWrap,
    audienceEl,
    ta,
    E('div', { class: 'page-actions share-msg-actions' },
      button('📋 문구 + 링크 복사', () => ctx.copyTextToClipboard(ta.value, '초대 문구와 모바일 청첩장 링크를 복사했습니다.', '초대 문구 복사'), 'button'),
      shareBtn,
      button('기본 문구로 되돌리기', () => {
        const found = presets.find(p => p.id === activeId);
        if (found) { ta.value = found.text; ctx.toast('선택한 기본 문구로 되돌렸습니다.'); }
      }, 'button quiet')));
  ctx.showDialog('💬 상황별 초대 문구 복사', body);
}

export function openMobilePreviewModal(ctx) {
  if (ctx.isGuestMode()) return;
  const guestUrl = new URL('./?view=guest#/invitation', location.href).href;
  const iframe = E('iframe', {
    class: 'mobile-preview-iframe',
    src: guestUrl,
    title: '390px 모바일 청첩장 하객 화면 미리보기',
    loading: 'eager'
  });
  const body = E('div', { class: 'mobile-preview-modal' },
    E('p', { class: 'small muted' }, '하객이 스마트폰(390px 폭)에서 보게 되는 실제 공개 모바일 청첩장 화면입니다. 이 기기의 미반영 초안은 data/site.json 배포 후 반영됩니다.'),
    E('div', { class: 'mobile-preview-frame' },
      E('div', { class: 'mobile-preview-notch', 'aria-hidden': 'true' }),
      iframe),
    E('div', { class: 'page-actions' },
      externalLink('새 창으로 열기 ↗', guestUrl, 'button quiet'),
      button('닫기', ctx.closeDialog, 'button')));
  ctx.showDialog('📱 390px 모바일 청첩장 미리보기', body);
}
