import { E, externalLink } from './dom.js?v=wedding-features-103';
import { safeUrl } from './content-core.js?v=wedding-features-103';

export function youtubeVideoId(raw) {
  try {
    const parsed = new URL(raw), host = parsed.hostname.toLocaleLowerCase();
    if (host === 'youtu.be') {
      const id = parsed.pathname.slice(1).split('/')[0];
      return /^[A-Za-z0-9_-]{11}$/.test(id) ? id : '';
    }
    if (host === 'youtube.com' || host.endsWith('.youtube.com')) {
      const v = parsed.searchParams.get('v');
      if (v && /^[A-Za-z0-9_-]{11}$/.test(v)) return v;
      const parts = parsed.pathname.split('/').filter(Boolean);
      if (['shorts', 'embed', 'live'].includes(parts[0]) && /^[A-Za-z0-9_-]{11}$/.test(parts[1] || '')) return parts[1];
    }
  } catch {}
  return '';
}

export function isYoutubeUrl(raw) {
  try {
    const host = new URL(raw).hostname.toLocaleLowerCase();
    return host === 'youtu.be' || host === 'youtube.com' || host.endsWith('.youtube.com');
  } catch {
    return false;
  }
}

export function youtubeThumbUrl(raw) {
  const id = youtubeVideoId(raw);
  return id ? `https://i.ytimg.com/vi/${id}/hqdefault.jpg` : '';
}

export function openYoutubeModal(ctx, rawUrl, title) {
  const url = safeUrl(rawUrl), id = youtubeVideoId(url);
  if (!url || !id) return;
  const body = E('div', { class: 'yt-modal-player' },
    E('div', { class: 'yt-iframe-wrap' },
      E('iframe', {
        src: `https://www.youtube-nocookie.com/embed/${id}?autoplay=1&rel=0`,
        title: `${title} 유튜브 영상 플레이어`,
        allow: 'accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture; web-share',
        allowfullscreen: true,
        referrerpolicy: 'strict-origin-when-cross-origin',
        loading: 'eager'
      })),
    E('div', { class: 'yt-modal-foot' },
      E('p', { class: 'small muted' }, '일부 채널은 업로더 설정에 따라 외부 사이트 내 재생이 제한될 수 있습니다. 화면이 나오지 않으면 아래 버튼으로 유튜브에서 바로 열 수 있어요.'),
      externalLink('유튜브 새 탭에서 열기 ↗', url, 'button quiet')));
  ctx.showDialog(title, body);
}

export function youtubeThumbBanner(rawUrl, title) {
  const url = safeUrl(rawUrl), thumb = youtubeThumbUrl(url);
  if (!url || !thumb) return null;
  const img = E('img', { class: 'yt-thumb-img', src: thumb, alt: `${title} 유튜브 썸네일`, loading: 'lazy', decoding: 'async', width: '480', height: '270' });
  img.addEventListener('error', () => { img.hidden = true; });
  return E('a', { class: 'yt-thumb-banner', href: url, target: '_blank', rel: 'noopener noreferrer', 'aria-label': `${title} 유튜브 영상 새 탭에서 재생` },
    img,
    E('span', { class: 'yt-play-icon', 'aria-hidden': 'true' }, '▶'),
    E('span', { class: 'yt-badge', 'aria-hidden': 'true' }, 'YouTube ↗'));
}
