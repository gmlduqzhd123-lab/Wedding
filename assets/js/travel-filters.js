import {
  stayReview,
  climateBadgeInfo,
  tripFlightBadge,
  tripRegionInfo,
  isPoolvillaTrip,
  isNoShoppingTrip,
  isSemiPackageTrip
} from './travel.js?v=wedding-features-106';

export const tripFilterState = {
  favoritesOnly: false,
  withNoteOnly: false,
  withQuoteOnly: false,
  quickFilter: 'all',
  regionFilter: 'all',
  agencyFilter: 'all',
  searchQuery: '',
  visibleLimit: null,
  archiveRegionFilter: 'all'
};

export function defaultTripPageStep(width = typeof window !== 'undefined' ? window.innerWidth : 1280) {
  return width <= 680 ? 6 : 12;
}

export function tripStyleInfo(item) {
  const title = (item.title || '').trim(), id = item.id || '';
  const bracketMatch = title.match(/^\[([^\]]{1,32})\]/);
  if (bracketMatch || /^pkg-/.test(id) || /(패키지|세미패키지|올인클루시브|에어텔|하나팩|스마트초이스)/.test(title)) {
    const rawTag = bracketMatch ? bracketMatch[1].trim() : '';
    let agencyKey = 'package', agencyLabel = '패키지';
    let tierKey = '', tierLabel = '';
    if (rawTag.startsWith('하나투어') || /-hanatour$/.test(id) || /^pkg-bohol-hana-/.test(id)) {
      agencyKey = 'hanatour';
      agencyLabel = '하나투어';
      if (/프리미엄/.test(rawTag) || /하나팩\s*2\.0\s*프리미엄/.test(title)) { tierKey = 'hana-premium'; tierLabel = '하나팩 2.0 프리미엄'; }
      else if (/스탠다드/.test(rawTag) || /하나팩\s*2\.0\s*스탠다드/.test(title)) { tierKey = 'hana-standard'; tierLabel = '하나팩 2.0 스탠다드'; }
      else if (/스마트초이스|세이브/.test(rawTag) || /스마트초이스/.test(title)) { tierKey = 'hana-smart'; tierLabel = '스마트초이스 (자유형)'; }
      else if (/에어텔|세미자유/.test(rawTag) || /에어텔\+/.test(title)) { tierKey = 'hana-airtel'; tierLabel = '에어텔+ 세미자유'; }
    }
    else if (rawTag.startsWith('모두투어') || /-modetour$/.test(id)) { agencyKey = 'modetour'; agencyLabel = '모두투어'; }
    else if (rawTag.includes('인터파크') || /-interpark$/.test(id)) { agencyKey = 'interpark'; agencyLabel = 'NOL 인터파크투어'; }
    else if (rawTag.startsWith('노랑풍선') || /-ybtour$/.test(id)) { agencyKey = 'ybtour'; agencyLabel = '노랑풍선'; }
    else if (rawTag.startsWith('교원투어') || rawTag.includes('여행이지') || /-kyowon$/.test(id)) { agencyKey = 'kyowon'; agencyLabel = '교원투어 여행이지'; }
    else if (rawTag) {
      const brand = rawTag.replace(/\s*(허니문|시그니처|세미패키지|패키지|직판|특전|단독|TOP\s*PICK).*$/i, '').trim() || rawTag;
      agencyKey = `custom:${brand}`;
      agencyLabel = brand;
    }
    const subType = tierLabel
      || (/세미패키지|세미자유|에어텔|반자유|우리끼리/.test(title) ? '반자유·세미패키지' : /올인클루시브/.test(title) ? '올인클루시브 패키지' : '허니문 패키지');
    const shortBadge = tierLabel ? `📦 ${tierLabel}` : `📦 ${agencyLabel}`;
    return { isPackage: true, agencyKey, agencyLabel, tierKey, tierLabel, subType, shortBadge, badge: `📦 ${agencyLabel} · ${subType}` };
  }
  const hasCheckedQuote = Boolean(item.plan?.quote?.checkedOn);
  return {
    isPackage: false,
    agencyKey: 'fit',
    agencyLabel: '자유여행',
    tierKey: '',
    tierLabel: '',
    subType: '직접 구성 가안',
    shortBadge: '🧳 자유여행 가안',
    badge: hasCheckedQuote ? '🧳 자유여행 · 날짜지정 직접조회' : '🧳 자유여행 · 직접 구성 가안'
  };
}

export function tripRegionKey(item) {
  return tripRegionInfo(item).key;
}

export function matchesTripQuickFilter(item, key = tripFilterState.quickFilter) {
  if (key === 'package') return tripStyleInfo(item).isPackage;
  if (key === 'fit') return !tripStyleInfo(item).isPackage;
  if (key === 'semi') return isSemiPackageTrip(item);
  if (key === 'direct') return tripFlightBadge(item).direct;
  if (key === 'dry') return climateBadgeInfo(item).dry;
  if (key === 'under4m') return item.budget !== null && item.budget <= 4000000;
  if (key === 'under45m') return item.budget !== null && item.budget <= 4500000;
  if (key === 'under6m') return item.budget !== null && item.budget <= 6000000;
  if (key === 'mid6to8m') return item.budget !== null && item.budget > 6000000 && item.budget <= 8000000;
  if (key === 'over8m') return item.budget !== null && item.budget > 8000000;
  if (key === 'poolvilla') return isPoolvillaTrip(item);
  if (key === 'noshopping') return isNoShoppingTrip(item);
  if (key === 'notip') return /NO팁|노팁|가이드[^.\n]*경비\s*없음/.test(`${item.title || ''} ${item.pros || ''}`);
  if (key === 'tlounge') return /T라운지|보홀\s*라운지/.test(`${item.title || ''} ${item.pros || ''} ${item.plan?.transport || ''}`);
  if (key === 'longstay') return stayReview(item).nights >= 6;
  return true;
}

export function matchesTripAgency(item, agencyFilter = tripFilterState.agencyFilter) {
  if (agencyFilter === 'all') return true;
  const style = tripStyleInfo(item);
  if (agencyFilter === 'fit') return !style.isPackage;
  if (agencyFilter === 'package-all') return style.isPackage;
  if (agencyFilter.startsWith('hana-')) return style.tierKey === agencyFilter;
  return style.agencyKey === agencyFilter;
}

export function activeTripFilterCount(guestMode = false) {
  return [
    !guestMode && tripFilterState.favoritesOnly,
    !guestMode && tripFilterState.withNoteOnly,
    !guestMode && tripFilterState.withQuoteOnly,
    tripFilterState.quickFilter !== 'all',
    tripFilterState.regionFilter !== 'all',
    tripFilterState.agencyFilter !== 'all',
    Boolean(tripFilterState.searchQuery.trim())
  ].filter(Boolean).length;
}

export function hasActiveTripFilters(guestMode = false) {
  return activeTripFilterCount(guestMode) > 0;
}

export function resetTripFilters() {
  tripFilterState.favoritesOnly = false;
  tripFilterState.withNoteOnly = false;
  tripFilterState.withQuoteOnly = false;
  tripFilterState.quickFilter = 'all';
  tripFilterState.regionFilter = 'all';
  tripFilterState.agencyFilter = 'all';
  tripFilterState.searchQuery = '';
  tripFilterState.visibleLimit = defaultTripPageStep();
  tripFilterState.archiveRegionFilter = 'all';
}

export function matchesTripPool(ctx, item, omitKey = '') {
  const guestMode = ctx.isGuestMode();
  const prefs = ctx.getPrefs();
  if (!guestMode && omitKey !== 'favorites' && tripFilterState.favoritesOnly && !prefs.tripFavorites?.includes(item.id)) return false;
  if (!guestMode && omitKey !== 'notes' && tripFilterState.withNoteOnly && !prefs.tripNotes?.[item.id]?.trim()) return false;
  if (!guestMode && omitKey !== 'quotes' && tripFilterState.withQuoteOnly && !prefs.tripQuotes?.[item.id]) return false;
  if (omitKey !== 'quick' && !matchesTripQuickFilter(item, tripFilterState.quickFilter)) return false;
  if (omitKey !== 'region' && tripFilterState.regionFilter !== 'all' && tripRegionKey(item) !== tripFilterState.regionFilter) return false;
  if (omitKey !== 'agency' && !matchesTripAgency(item, tripFilterState.agencyFilter)) return false;
  if (omitKey !== 'search') {
    const q = tripFilterState.searchQuery.trim().toLocaleLowerCase();
    if (q) {
      const hay = `${item.title} ${item.country || ''} ${item.pros || ''} ${item.cons || ''} ${(item.plan?.stays || []).map(s => s.region).join(' ')} ${item.plan?.lodgingNotes || ''} ${item.plan?.experiences || ''}`.toLocaleLowerCase();
      if (!hay.includes(q)) return false;
    }
  }
  return true;
}

export function matchesAllTripFilters(ctx, item) {
  return matchesTripPool(ctx, item, '');
}
