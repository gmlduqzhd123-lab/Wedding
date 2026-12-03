export const MAX_IMPORT_BYTES = 8 * 1024 * 1024;

export const isObject = value => value !== null && typeof value === 'object' && !Array.isArray(value);
export const checkString = (value, max = 12000) => {
  if (typeof value !== 'string' || value.length > max) throw new Error('내용의 형식이나 길이를 확인해 주세요.');
  return value;
};
export function validDate(value) {
  if (!/^\d{4}-\d{2}-\d{2}$/.test(value)) return false;
  const parsed = new Date(`${value}T00:00:00Z`);
  return Number.isFinite(parsed.getTime()) && parsed.toISOString().slice(0, 10) === value;
}
function calendarDay(value) {
  if (typeof value !== 'string' || !/^\d{4}-\d{2}-\d{2}$/.test(value)) return null;
  const time = Date.parse(`${value}T00:00:00Z`);
  return Number.isFinite(time) && new Date(time).toISOString().slice(0, 10) === value ? time / 86400000 : null;
}
export function dateSpanDays(start, end) {
  const a = calendarDay(start), b = calendarDay(end);
  return a === null || b === null || b < a ? null : b - a;
}
export function checkDate(value) {
  const result = checkString(value, 10);
  if (result && !validDate(result)) throw new Error('날짜를 확인해 주세요.');
  return result;
}
export function safeUrl(value, { image = false } = {}) {
  if (typeof value !== 'string' || !value || value !== value.trim() || /[\x00-\x20\x7f]/.test(value)) return '';
  if (image && /^data:image\/(jpeg|png|webp);base64,[a-z0-9+/=]+$/i.test(value)) return value;
  try {
    const parsed = new URL(value, 'https://wedding.invalid/Wedding/');
    if (!['https:', 'http:'].includes(parsed.protocol) || parsed.username || parsed.password) return '';
    return value;
  } catch { return ''; }
}
export function checkLink(value, image = false) {
  const result = checkString(value, image ? MAX_IMPORT_BYTES : 4000);
  if (result && !safeUrl(result, { image })) throw new Error('링크 형식을 확인해 주세요. http 또는 https 주소를 사용할 수 있습니다.');
  return result;
}
export function checkList(value, normalize) {
  if (!Array.isArray(value) || value.length > 1000) throw new Error('기록 목록의 형식을 확인해 주세요.');
  const result = value.map(normalize);
  const ids = new Set(result.map(item => item.id));
  if (ids.size !== result.length) throw new Error('중복된 기록 ID가 있습니다.');
  return result;
}
export function checkRecord(value) {
  if (!isObject(value) || typeof value.id !== 'string' || !/^[\w-]{1,100}$/.test(value.id)) throw new Error('기록 ID를 확인해 주세요.');
  const title = checkString(value.title, 160).trim();
  if (!title) throw new Error('제목을 입력해 주세요.');
  return { id: value.id, title };
}
export function validateInvitation(source) {
  if (!isObject(source)) throw new Error('이 앱에서 저장한 콘텐츠 파일을 선택해 주세요.');
  const time = checkString(source.time, 5);
  if (time && !/^([01]\d|2[0-3]):[0-5]\d$/.test(time)) throw new Error('예식 시간을 확인해 주세요.');
  const groomParents = source.groomParents === undefined ? '' : checkString(source.groomParents, 200);
  const brideParents = source.brideParents === undefined ? '' : checkString(source.brideParents, 200);
  const transit = source.transit === undefined ? '' : checkString(source.transit, 2000);
  const notice = source.notice === undefined ? '' : checkString(source.notice, 2000);
  const contacts = source.contacts === undefined ? '' : checkString(source.contacts, 2000);
  const groomAccounts = source.groomAccounts === undefined ? '' : checkString(source.groomAccounts, 2000);
  const brideAccounts = source.brideAccounts === undefined ? '' : checkString(source.brideAccounts, 2000);
  const rsvpUrl = source.rsvpUrl === undefined ? '' : checkLink(source.rsvpUrl);
  const venueMapImage = source.venueMapImage === undefined ? '' : checkLink(source.venueMapImage, true);
  return {
    partner1: checkString(source.partner1, 100), partner2: checkString(source.partner2, 100),
    ...(groomParents ? { groomParents } : {}),
    ...(brideParents ? { brideParents } : {}),
    date: checkDate(source.date), time,
    venue: checkString(source.venue, 300), address: checkString(source.address, 500),
    mapUrl: checkLink(source.mapUrl), message: checkString(source.message),
    ...(transit ? { transit } : {}),
    ...(notice ? { notice } : {}),
    ...(contacts ? { contacts } : {}),
    ...(groomAccounts ? { groomAccounts } : {}),
    ...(brideAccounts ? { brideAccounts } : {}),
    ...(rsvpUrl ? { rsvpUrl } : {}),
    ...(venueMapImage ? { venueMapImage } : {})
  };
}
export function validateStories(stories) {
  return checkList(stories, item => ({
    ...checkRecord(item),
    date: checkDate(item.date),
    body: checkString(item.body),
    image: checkLink(item.image, true)
  }));
}
export function validateAlbums(albums) {
  return checkList(albums, item => {
    if (!Array.isArray(item.images) || item.images.length > 100) throw new Error('앨범당 사진은 100장까지 추가할 수 있습니다.');
    return {
      ...checkRecord(item),
      date: checkDate(item.date),
      body: checkString(item.body),
      images: item.images.map(src => checkLink(src, true)).filter(Boolean)
    };
  });
}
export function validateGuestContent(input) {
  if (!isObject(input) || input.schemaVersion !== 1 || !isObject(input.invitation)) {
    throw new Error('이 앱에서 저장한 콘텐츠 파일을 선택해 주세요.');
  }
  if ((Array.isArray(input.honeymoon) && input.honeymoon.length > 0) || (Array.isArray(input.tips) && input.tips.length > 0)) {
    throw new Error('하객용 콘텐츠 형식에 비공개 계획 데이터가 포함되어 있습니다.');
  }
  return {
    schemaVersion: 1,
    invitation: validateInvitation(input.invitation),
    stories: validateStories(input.stories),
    albums: validateAlbums(input.albums),
    honeymoon: [],
    tips: []
  };
}
export function parseGuestContent(raw) {
  if (new TextEncoder().encode(raw).length > MAX_IMPORT_BYTES) throw new Error('콘텐츠 파일은 8MB 이하로 선택해 주세요.');
  let parsed;
  try { parsed = JSON.parse(raw); } catch { throw new Error('올바른 JSON 콘텐츠 파일이 아닙니다.'); }
  return validateGuestContent(parsed);
}
export function formatDate(value) {
  if (!validDate(value)) return '';
  return new Intl.DateTimeFormat('ko-KR', { timeZone: 'Asia/Seoul', year: 'numeric', month: 'long', day: 'numeric', weekday: 'long' }).format(new Date(`${value}T12:00:00+09:00`));
}
export function weddingDday(value, today = new Intl.DateTimeFormat('sv-SE', { timeZone: 'Asia/Seoul' }).format(new Date())) {
  if (!validDate(value) || !validDate(today)) return '';
  if (value === today) return 'D-Day';
  return value > today ? `D-${dateSpanDays(today, value)}` : `D+${dateSpanDays(value, today)}`;
}
export function invitationCountdownInfo(value, today = new Intl.DateTimeFormat('sv-SE', { timeZone: 'Asia/Seoul' }).format(new Date())) {
  if (!validDate(value) || !validDate(today)) return null;
  if (value === today) return { status: 'today', days: 0 };
  return value > today ? { status: 'future', days: dateSpanDays(today, value) } : { status: 'past', days: dateSpanDays(value, today) };
}
export function invitationLiveCountdown(dateStr, timeStr = '', nowMs = Date.now()) {
  if (!validDate(dateStr) || !Number.isFinite(nowMs)) return null;
  const hasTime = /^([01]\d|2[0-3]):[0-5]\d$/.test(timeStr || '');
  const targetMs = Date.parse(`${dateStr}T${hasTime ? timeStr : '00:00'}:00+09:00`);
  if (!Number.isFinite(targetMs)) return null;
  const diffMs = targetMs - nowMs;
  if (diffMs > 0) {
    const totalSec = Math.floor(diffMs / 1000);
    return {
      status: 'future',
      days: Math.floor(totalSec / 86400),
      hours: Math.floor((totalSec % 86400) / 3600),
      minutes: Math.floor((totalSec % 3600) / 60),
      seconds: totalSec % 60,
      hasTime
    };
  }
  const ongoingWindowMs = hasTime ? 3 * 3600 * 1000 : 24 * 3600 * 1000;
  if (diffMs >= -ongoingWindowMs) {
    return { status: 'ongoing', days: 0, hours: 0, minutes: 0, seconds: 0, hasTime };
  }
  const absSec = Math.floor(Math.abs(diffMs) / 1000);
  return {
    status: 'past',
    days: Math.floor(absSec / 86400),
    hours: Math.floor((absSec % 86400) / 3600),
    minutes: Math.floor((absSec % 3600) / 60),
    seconds: absSec % 60,
    hasTime
  };
}
export function extractPhoneNumber(line) {
  const text = String(line || '');
  const match = text.match(/(?:^|[^\d-])((?:01[016789]|02|0[3-6][1-5]|070|1[568]\d\d)(?:[-\s.]\d{3,4}[-\s.]\d{4}|-\d{4})|01[016789]\d{7,8})(?=$|[^\d-])/);
  if (!match) return null;
  const display = match[1].trim();
  const digits = display.replace(/\D/g, '');
  if (digits.length < 8 || digits.length > 11) return null;
  return { display, digits, isMobile: /^01[016789]/.test(digits) };
}
export function extractAccountNumber(line, { allowPhoneLike = false } = {}) {
  const text = String(line || '');
  const hasBankHint = /(은행|뱅크|토스|농협|수협|신협|새마을|우체국|카카오|케이|국민|신한|우리|하나|기업|부산|대구|경남|광주|전북|제주|씨티|SC|IBK|KB|NH|iM|계좌)/i.test(text);
  const candidates = [...text.matchAll(/(?:^|[^\d-])(\d{2,6}(?:-\d{2,8}){1,3}|\d{10,16})(?=$|[^\d-])/g)]
    .map(m => {
      const display = m[1].trim();
      const digits = display.replace(/\D/g, '');
      return { display, digits, isPhoneLike: /^(?:01[016789]|02|0[3-6][1-5]|070)\d{7,8}$/.test(digits) && digits.length <= 11 };
    })
    .filter(item => item.digits.length >= 10 && item.digits.length <= 16);
  const primary = candidates.find(item => !item.isPhoneLike);
  if (primary) return { display: primary.display, digits: primary.digits };
  if (allowPhoneLike || hasBankHint) {
    const fallback = candidates[0];
    if (fallback) return { display: fallback.display, digits: fallback.digits };
  }
  return null;
}

const KNOWN_BANKS = [
  'KB국민은행', '국민은행', 'KB국민', 'KB',
  '신한은행', '신한',
  '우리은행', '우리',
  '하나은행', 'KEB하나은행', 'KEB하나', '하나',
  'NH농협은행', '농협은행', 'NH농협', '농협', 'NH',
  'IBK기업은행', '기업은행', 'IBK기업', '기업', 'IBK',
  '카카오뱅크', '카카오',
  '토스뱅크', '토스',
  '케이뱅크', 'K뱅크',
  'SC제일은행', '제일은행', 'SC제일',
  'iM뱅크', '대구은행', '부산은행', '경남은행', '광주은행', '전북은행', '제주은행',
  '수협은행', '수협', '우체국', '새마을금고', '새마을', '신협', '씨티은행', '씨티'
];

export function parseAccountLine(line) {
  const raw = String(line || '').trim();
  if (!raw) return { bank: '', account: '', digits: '', holder: '', raw: '' };
  const acct = extractAccountNumber(raw, { allowPhoneLike: true });
  let rest = acct ? raw.replace(acct.display, ' ') : raw;
  let bank = '';
  for (const name of KNOWN_BANKS) {
    const escaped = name.replace(/[.*+?^${}()|[\]\\]/g, '\\$&');
    const re = new RegExp(`(?:^|[\\s·:/|,(\\[])(${escaped})(?=$|[\\s·:/|,)\\]])`, 'i');
    const m = rest.match(re);
    if (m) {
      bank = m[1];
      rest = rest.replace(m[1], ' ');
      break;
    }
  }
  const holder = rest
    .replace(/[\s·:/|,()[\]]+/g, ' ')
    .replace(/\b(?:계좌번호|계좌|예금주)\b/g, ' ')
    .replace(/\s+/g, ' ')
    .trim();
  return {
    bank,
    account: acct ? acct.display : '',
    digits: acct ? acct.digits : '',
    holder,
    raw
  };
}

const INVITATION_DIFF_LABELS = {
  partner1: '첫 번째 이름',
  partner2: '두 번째 이름',
  groomParents: '신랑 측 혼주',
  brideParents: '신부 측 혼주',
  date: '예식 날짜',
  time: '예식 시간',
  venue: '예식장',
  address: '예식장 주소',
  mapUrl: '지도 링크',
  venueMapImage: '예식장 약도 이미지',
  message: '초대 인사',
  transit: '교통·주차 안내',
  notice: '예식 안내 메모',
  contacts: '연락처 안내',
  groomAccounts: '신랑 측 계좌',
  brideAccounts: '신부 측 계좌',
  rsvpUrl: 'RSVP 설문 링크'
};

export function summarizeContentDiff(baseInput, draftInput) {
  const base = baseInput || {};
  const draft = draftInput || {};
  const baseInv = base.invitation || {};
  const draftInv = draft.invitation || {};
  const invitationFields = [];
  for (const [key, label] of Object.entries(INVITATION_DIFF_LABELS)) {
    const before = String(baseInv[key] ?? '').trim();
    const after = String(draftInv[key] ?? '').trim();
    if (before !== after) {
      invitationFields.push({
        key,
        label,
        status: !before ? 'added' : (!after ? 'removed' : 'modified')
      });
    }
  }
  const collections = {};
  let totalCollectionChanges = 0;
  for (const key of ['stories', 'albums', 'honeymoon', 'tips']) {
    const baseList = Array.isArray(base[key]) ? base[key] : [];
    const draftList = Array.isArray(draft[key]) ? draft[key] : [];
    const baseMap = new Map(baseList.map(item => [item.id, item]));
    const draftMap = new Map(draftList.map(item => [item.id, item]));
    const addedTitles = [];
    const removedTitles = [];
    const modifiedTitles = [];
    for (const item of draftList) {
      if (!baseMap.has(item.id)) {
        addedTitles.push(item.title || '제목 없음');
      } else if (JSON.stringify(baseMap.get(item.id)) !== JSON.stringify(item)) {
        modifiedTitles.push(item.title || '제목 없음');
      }
    }
    for (const item of baseList) {
      if (!draftMap.has(item.id)) {
        removedTitles.push(item.title || '제목 없음');
      }
    }
    const baseOrder = baseList.filter(item => draftMap.has(item.id)).map(item => item.id);
    const draftOrder = draftList.filter(item => baseMap.has(item.id)).map(item => item.id);
    const reordered = baseOrder.length > 1 && baseOrder.some((id, idx) => draftOrder[idx] !== id);
    const count = addedTitles.length + removedTitles.length + modifiedTitles.length + (reordered ? 1 : 0);
    totalCollectionChanges += count;
    collections[key] = {
      added: addedTitles.length,
      removed: removedTitles.length,
      modified: modifiedTitles.length,
      reordered,
      addedTitles,
      removedTitles,
      modifiedTitles,
      total: count
    };
  }
  const totalChanges = invitationFields.length + totalCollectionChanges;
  return {
    hasChanges: totalChanges > 0,
    totalChanges,
    invitationFields,
    collections
  };
}
