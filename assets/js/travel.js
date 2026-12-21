export const TRAVEL_CAP=10000000;
export const COST_LABELS={airfare:'항공',lodging:'숙박·패키지',other:'기타 여행비',reserve:'예비비'};
export const CLIMATE_CATEGORIES={dry:'☀️ 건기 경향',sunny:'☀️ 덥고 맑은 시기',hot:'🌡️ 더위 유의',summer:'🌤️ 여름철 · 지역별 강수 차이',variable:'🌦️ 산발적 비 · 변동성',transition:'🌦️ 건기·우기 전환기',wet:'🌧️ 우기 경향'};
export function climateBadgeInfo(trip){
  const review=climateReview(trip),summary=trip.plan?.climateSummary;
  if(!review.entered)return {label:'🌤️ 기후 미입력',dry:false};
  const valid=summary&&Object.hasOwn(CLIMATE_CATEGORIES,summary.category)&&summary.month===review.month&&!review.changedMonth;
  if(!valid)return {label:review.changedMonth||summary?`🌤️ ${review.month===null?'기준 월 미입력':review.month+'월 자료'} · 기후 요약 재확인`:`🌤️ ${review.month===null?'기준 월 미입력':review.month+'월'} · 기후 요약 미분류`,dry:false};
  const [icon,...words]=CLIMATE_CATEGORIES[summary.category].split(' ');
  return {label:`${icon} ${summary.month}월 ${words.join(' ')}`,dry:['dry','sunny'].includes(summary.category)};
}
export function climateReview(trip){
  const plan=trip.plan,entered=Boolean(plan?.climate?.trim());
  const month=entered&&Number.isInteger(plan.climateMonth)&&plan.climateMonth>=1&&plan.climateMonth<=12?plan.climateMonth:null;
  const changedMonth=month!==null&&[trip.startDate,trip.endDate].some(value=>/^\d{4}-\d{2}-\d{2}$/.test(value)&&Number(value.slice(5,7))!==month);
  return {entered,month,changedMonth,title:!entered?'기후 자료 미입력':month===null?'기후 경향·출처 (기준 월 미입력)':`${month}월 기후 경향·출처`,
    summary:!entered?'기후 자료 미입력':`${month===null?'기준 월 미입력':month+'월 기준'} · ${plan.climate}`};
}
export const emptyQuote=()=>({costs:{airfare:null,lodging:null,other:null},checkedOn:'',flightSource:'',lodgingSource:'',departureAt:'',arrivalAt:'',includesRequiredCosts:false,basis:{startDate:'',endDate:'',country:'',stays:''}});
export function quoteBasis(trip){return {startDate:trip.startDate,endDate:trip.endDate,country:trip.country,stays:JSON.stringify((trip.plan?.stays||[]).map(s=>[s.region,s.nights,s.checkIn||'',s.checkOut||'']))};}
export function quoteReview(trip,today=new Intl.DateTimeFormat('sv-SE',{timeZone:'Asia/Seoul'}).format(new Date())){
  const q=trip.plan?.quote||emptyQuote(),missing=[];
  for(const [key,label] of Object.entries(COST_LABELS))if(key!=='reserve'&&q.costs[key]===null)missing.push(label+' 견적');
  if(!q.checkedOn)missing.push('조회일');else if(q.checkedOn>today)missing.push('미래 조회일 수정');
  if(!q.flightSource.trim()||!q.lodgingSource.trim())missing.push('항공·숙박 근거');
  if(!q.includesRequiredCosts)missing.push('세금·수하물·식사·이동비 포함 조건');
  const basis=quoteBasis(trip),stale=Object.keys(basis).some(key=>basis[key]!==q.basis[key]);
  if(stale)missing.push('현재 여행·숙박 조건 재확인');
  if(!(trip.plan?.stays.length)||stayReview(trip).warnings.length)missing.push('숙박 일정 재확인');
  const flightDates=Boolean(q.departureAt&&q.arrivalAt&&q.departureAt.slice(0,10)===trip.startDate&&q.arrivalAt.slice(0,10)===trip.endDate&&q.arrivalAt>q.departureAt);
  if(!flightDates)missing.push('한국 출발·도착 시각');
  const reserve=trip.plan?.costs.reserve??null;if(reserve===null||reserve<=0)missing.push('예비비');
  const entered=Object.values(q.costs).filter(value=>value!==null),known=entered.length?entered.reduce((a,b)=>a+b,0):null;
  const assessed=known===null?null:known+(reserve??0),excess=Math.max(0,(assessed??0)-TRAVEL_CAP);
  const amountMessage=known===null?'':`입력 견적 소계 ${known.toLocaleString('ko-KR')}원 · ${reserve===null?'예비비 미입력':`기입 예비비 포함 ${assessed.toLocaleString('ko-KR')}원`}`;
  const complete=!missing.length,total=complete?Object.values(q.costs).reduce((a,b)=>a+b,0)+reserve:null;
  const message=complete?`입력 견적 + 예비비 ${total.toLocaleString('ko-KR')}원 · 필수 항목 확인 완료 (입력 근거 기준 · 예약 확정 아님)`:[amountMessage,'실제 예산 충족 미확인 · '+missing.join(' · ')].filter(Boolean).join('\n');
  return {complete,total,known,assessed,excess,amountMessage,stale,flightDates,missing,message};
}
export function isBundledPackageTrip(trip){
  const title=trip?.title||'',id=trip?.id||'';
  return /^\[[^\]]+\]/.test(title)||/^pkg-/.test(id)||/(패키지|세미패키지|올인클루시브)/.test(title);
}
export function formatCostAllocation(trip,key,fallback='미확인'){
  const costs=trip?.plan?.costs||{},val=costs[key];
  if(val===null||val===undefined)return fallback;
  if(key==='airfare'&&val===0&&(costs.lodging||0)>0&&isBundledPackageTrip(trip))return '패키지 통합 포함 (0원)';
  return `${val.toLocaleString('ko-KR')}원`;
}
export function currentBudgetText(trip){
  const costs=trip.plan?.costs||{},nights=(trip.plan?.stays||[]).reduce((sum,s)=>sum+s.nights,0);
  return Object.entries(COST_LABELS).map(([key,label])=>`${label} ${formatCostAllocation(trip,key)}`).join(' · ')+(nights&&costs.lodging!==null&&costs.lodging!==undefined?` · 현재 ${nights}박 기준 숙박·패키지 1박당 배분 약 ${Math.round(costs.lodging/nights).toLocaleString('ko-KR')}원`: '');
}
export function budgetSummary(trip){
  const costs=trip.plan?.costs;
  const entered=costs?Object.values(costs).filter(value=>value!==null):[];
  const known=entered.length?entered.reduce((a,b)=>a+b,0):null;
  const missing=costs?Object.keys(COST_LABELS).filter(key=>costs[key]===null):Object.keys(COST_LABELS);
  const assessed=Math.max(trip.budget??0,known??0);
  return {known,missing,balance:trip.budget===null?null:TRAVEL_CAP-trip.budget,
    unallocated:trip.budget===null||known===null?null:trip.budget-known,
    excess:Math.max(0,assessed-TRAVEL_CAP),reserve:costs?.reserve??null};
}
function calendarDay(value){
  if(typeof value!=='string'||!/^\d{4}-\d{2}-\d{2}$/.test(value))return null;
  const time=Date.parse(value+'T00:00:00Z');
  return Number.isFinite(time)&&new Date(time).toISOString().slice(0,10)===value?time/86400000:null;
}
export function dateSpan(start,end){
  const a=calendarDay(start),b=calendarDay(end);
  return a===null||b===null||b<a?null:b-a;
}
export function stayReview(trip){
  const stays=trip.plan?.stays||[],nights=stays.reduce((sum,stay)=>sum+stay.nights,0);
  const span=dateSpan(trip.startDate,trip.endDate),basis=trip.plan?.dateBasis;
  const changed=Boolean(basis&&['startDate','endDate'].some(key=>calendarDay(basis[key])!==null&&basis[key]!==trip[key]));
  const warnings=[];
  if(span!==null&&nights>span+1)warnings.push(`숙박 ${nights}박 가안이 한국 달력상 ${span+1}일 범위보다 큽니다. 숙박 수와 여행 기간을 재검토해 주세요.`);
  if(changed)warnings.push('여행 날짜가 가안 기준과 달라졌습니다. 숙박·이동 구성을 다시 확인해 주세요.');
  const dates=stays.map(stay=>({start:calendarDay(stay.checkIn),end:calendarDay(stay.checkOut)}));
  const departure=calendarDay(trip.startDate),arrival=calendarDay(trip.endDate);
  const outside=[],overlaps=[],reversed=[],gaps=[],lastKnown={start:null,end:null};
  for(let i=0;i<dates.length;i++){
    const current=dates[i];
    // Korean and hotel dates use different zones: allow one calendar day either side.
    if([current.start,current.end].some(day=>day!==null&&(departure!==null&&day<departure-1||arrival!==null&&day>arrival+1)))outside.push(i+1);
    if(current.start!==null&&current.end!==null&&current.end<=current.start)warnings.push(`숙박 ${i+1}의 체크아웃 날짜는 체크인 이후여야 합니다.`);
    for(let j=0;j<i;j++){
      const previous=dates[j];
      if([previous.start,previous.end,current.start,current.end].every(day=>day!==null)&&previous.end>previous.start&&current.end>current.start&&Math.max(previous.start,current.start)<Math.min(previous.end,current.end))overlaps.push(`${j+1}·${i+1}`);
    }
    for(const key of ['start','end']){
      if(current[key]===null)continue;
      const prior=lastKnown[key],pair=prior===null?'':`${prior+1}→${i+1}`;
      if(prior!==null&&current[key]<dates[prior][key]&&!reversed.includes(pair))reversed.push(pair);
      lastKnown[key]=i;
    }
    const previous=dates[i-1];
    if(previous&&previous.end!==null&&current.start!==null&&current.start>previous.end)gaps.push(`${i}→${i+1} (${current.start-previous.end}박)`);
  }
  const brief=items=>items.slice(0,5).join(', ')+(items.length>5?` 외 ${items.length-5}건`:'');
  if(outside.length)warnings.push(`숙박 ${brief(outside)}의 현지 날짜가 한국 여행 기간의 앞뒤 1일 여유 범위를 벗어납니다. 날짜·연도를 확인해 주세요.`);
  if(overlaps.length)warnings.push(`숙박 일정이 겹칩니다: ${brief(overlaps)}. 중복 숙박 여부를 확인해 주세요.`);
  if(reversed.length)warnings.push(`숙박 입력 순서와 현지 날짜 순서가 다릅니다: ${brief(reversed)}.`);
  if(gaps.length)warnings.push(`숙박 사이에 기록되지 않은 기간이 있습니다: ${brief(gaps)}. 숙박 또는 야간 이동을 확인해 주세요.`);
  const dated=dates.filter(({start,end})=>start!==null&&end!==null&&end>start).length;
  if(span===null)warnings.push('한국 출발·도착 날짜를 모두 입력해 주세요.');
  if(!stays.length)warnings.push('숙박 지역과 박 수를 입력해 주세요.');
  return {warnings,nights,dated,span,changed,
    message:warnings.length?warnings.join(' '):dated===stays.length&&stays.length?'입력한 현지 숙박 날짜의 박 수 확인 · 항공·시차 정합성은 별도 검토':`현지 숙박 날짜 ${dated}/${stays.length}곳 입력 · 미입력 숙박의 박 수는 가안입니다.`};
}
export function staySummary(trip){
  const stays=trip.plan?.stays||[];
  return stays.length?stays.map(stay=>`${stay.region} ${stay.nights}박`).join(' → ')+` · 총 ${stays.reduce((sum,stay)=>sum+stay.nights,0)}박 가안`:'숙박 가안 미입력';
}
const cleanAmounts=text=>text.split('\n').map(line=>{
  if(!line.startsWith('초기 계획예산상 '))return line;
  return line.match(/원이며\s*(.+)$/)?.[1]||'';
}).filter(Boolean).join('\n');
// Upgrade only the previously published PRD template; arbitrary user notes stay untouched.
export function upgradeLegacyTrip(trip){
  if(trip.plan!==undefined||!trip.body.includes('Honeymoon_2027_PRD.md'))return trip;
  const blocks=Object.fromEntries(trip.body.split('\n\n').map(block=>{const [heading,...lines]=block.split('\n');return [heading,lines.join('\n')];}));
  const amounts=blocks['2인 전체 여행 비용 배분']?.match(/항공 (\d+)만 \+ 숙박(?: 패키지)? (\d+)만 \+ 기타 여행비 (\d+)만 \+ 예비비 (\d+)만/);
  if(!amounts||!blocks['숙박·체류 제안']||!blocks['5월의 기후 경향'])return trip;
  const lodging=blocks['숙박·체류 제안'];
  const stays=lodging.split('.')[0].split('+').map(part=>{
    const match=part.trim().match(/^(.+?)\s*(\d+)박/);
    return match?{region:match[1].trim().replace(/\s*총$/,''),nights:Number(match[2])}:null;
  }).filter(Boolean);
  const flow=(blocks['일정 가안']||'').replace(/5월 17일 한국 도착 목표/g,'한국 도착 목표');
  const knownHeadings=['여행 조건','숙박·체류 제안','일정 가안','경험 제안','2인 전체 여행 비용 배분','항공·귀국 확인','5월의 기후 경향','자료와 출처'];
  return {...trip,pros:cleanAmounts(trip.pros),cons:cleanAmounts(trip.cons),
    body:Object.entries(blocks).filter(([heading])=>!knownHeadings.includes(heading)).map(([heading,text])=>heading+'\n'+text).join('\n\n'),
    plan:{version:1,costs:Object.fromEntries(Object.keys(COST_LABELS).map((key,index)=>[key,Number(amounts[index+1])*10000])),stays,
      lodgingNotes:lodging.slice(lodging.indexOf('.')+1).trim(),itinerary:flow,experiences:blocks['경험 제안']||'',
      transport:flow||'항공편과 현지 이동 조건 확인 필요',
      climate:blocks['5월의 기후 경향'],climateMonth:5,sourceTitle:(blocks['자료와 출처']||'').split('기후 경향: ')[1]?.split(' · 원문')[0]||'공식 기후 안내',
      checkedOn:'2026-11-04',budgetNotes:trip.id==='maldives'?'숙박 패키지에 식사와 리조트 왕복 이동을 포함시키려는 계획입니다. 실제 포함 범위는 미확인이며 같은 비용을 중복 합산하지 않습니다.':'세금·수하물·식사·이동의 포함 범위는 견적별로 확인해야 합니다.',legacyText:trip.body}};
}

export function tripFlightBadge(item){
  const line=(item?.plan?.transport||'').split(/\r?\n/)[0]||'';
  const cleaned=line
    .replace(/^\d{4}-\d{2}-\d{2}\s*(?:[^\n:]{0,24})?항공:\s*/,'')
    .replace(/\s*직항\s*(?:왕복\s*)?기준\s*패키지\s*구성\.?$/,'')
    .replace(/\s*Economy\s*(Standard|Saver)/i,'')
    .replace(/\s*\([^)]*\)/g,'')
    .trim();
  const text=`${line} ${item?.plan?.itinerary||''} ${item?.plan?.quote?.flightSource||''}`;
  if(/직항/.test(text)&&!/경유/.test(line)){
    const airline=cleaned.split('.')[0]?.replace(/\s*직항(?:\s*왕복)?$/,'').trim();
    return {direct:true,short:'✈️ 직항',detail:airline?`✈️ ${airline} · 직항`:'✈️ 보홀(TAG) 직항'};
  }
  if(/경유/.test(text)){
    const airline=cleaned.split('.')[0]?.trim()||'';
    const hop=line.match(/(?:왕복\s*)?([A-Z·]+\s*)?\d회 경유/)?.[0]?.replace(/^왕복\s*/,'')||'경유';
    return {direct:false,short:`✈️ ${hop}`,detail:airline?`✈️ ${airline} · ${hop}`:`✈️ ${hop}`};
  }
  return {direct:false,short:'✈️ 항공 미정',detail:'✈️ 항공편 별도 확인'};
}

export const CORE_REGION_KEYS = ['cebu', 'bali', 'hawaii', 'guam'];

export const REGION_DEFS = [
  { key: 'cebu', label: '보홀', flag: '🇵🇭', core: true, currencyCode: 'PHP', currencyUnit: 1, rateHint: '예: 1 PHP ≈ 25원 (직접 입력)' },
  { key: 'bali', label: '발리', flag: '🇮🇩', core: true, currencyCode: 'IDR', currencyUnit: 100, rateHint: '예: 100 IDR ≈ 8.5원 (직접 입력)' },
  { key: 'hawaii', label: '하와이', flag: '🇺🇸', core: true, currencyCode: 'USD', currencyUnit: 1, rateHint: '예: 1 USD ≈ 1,380원 (직접 입력)' },
  { key: 'guam', label: '괌', flag: '🇬🇺', core: true, currencyCode: 'USD', currencyUnit: 1, rateHint: '예: 1 USD ≈ 1,380원 (직접 입력)' },
  { key: 'nhatrang', label: '나트랑', flag: '🇻🇳', core: false, currencyCode: 'VND', currencyUnit: 1000, rateHint: '예: 1,000 VND ≈ 55원 (직접 입력)' },
  { key: 'danang', label: '다낭·호이안', flag: '🇻🇳', core: false, currencyCode: 'VND', currencyUnit: 1000, rateHint: '예: 1,000 VND ≈ 55원 (직접 입력)' },
  { key: 'other', label: '기타 지역', flag: '✈️', core: false, currencyCode: 'USD', currencyUnit: 1, rateHint: '예: 1 USD ≈ 1,380원 (직접 입력)' }
];

export function tripRegionInfo(item = {}) {
  const text = `${item.id || ''} ${item.title || ''} ${item.country || ''}`;
  if (/cebu|세부|막탄|보홀|bohol|팡라오|panglao|필리핀/i.test(text)) return REGION_DEFS[0];
  if (/bali|발리|짐바란|누사두아|우붓|스미냑/i.test(text)) return REGION_DEFS[1];
  if (/hawaii|하와이|와이키키|오아후/i.test(text)) return REGION_DEFS[2];
  if (/guam|괌|투몬/i.test(text)) return REGION_DEFS[3];
  if (/nhatrang|나트랑|깜라인|깜란/i.test(text)) return REGION_DEFS[4];
  if (/danang|다낭|호이안|미케/i.test(text)) return REGION_DEFS[5];
  return REGION_DEFS[6];
}

export const CONFIRMED_HONEYMOON_REGION = 'cebu';
export const CONFIRMED_HONEYMOON_AGENCY = '하나투어';
const ARCHIVED_CEBU_AND_LEGACY_IDS = new Set([
  'cebu',
  'cebu-bohol',
  'cebu-crimson-villa',
  'cebu-city-nustar',
  'cebu-oslob-moalboal',
  'pkg-cebu-hanatour',
  'pkg-cebu-modetour',
  'pkg-cebu-interpark',
  'pkg-cebu-ybtour',
  'pkg-cebu-kyowon'
]);

export function isConfirmedHoneymoonTrip(item = {}) {
  if (tripRegionInfo(item).key !== CONFIRMED_HONEYMOON_REGION) return false;
  if (ARCHIVED_CEBU_AND_LEGACY_IDS.has(item?.id)) return false;
  if (String(item?.id || '').startsWith('pkg-bohol-hana-')) return true;
  const text = `${item?.id || ''} ${item?.title || ''} ${item?.country || ''}`;
  return /보홀|bohol|팡라오|panglao/i.test(text) && !/세부|막탄|cebu|mactan/i.test(text);
}

export function isCoreRegionTrip(item = {}) {
  return CORE_REGION_KEYS.includes(tripRegionInfo(item).key);
}

export const CORE_DESTINATION_GUIDES = {
  cebu: {
    key: 'cebu',
    name: '보홀 단독 · 하나투어 4박 6일 패키지',
    flag: '🇵🇭',
    tagline: '2027-06-06(일) 출발 ~ 06-11(금) 도착 · 4박 6일 · 보홀(TAG) 직항 · 하나투어 5종 (하나팩 2.0·스마트초이스·에어텔+)',
    flightTime: '인천(ICN T1 · 7C2125/7C2126) 4.5~5h 또는 부산 김해(PUS · 7C2157/7C2158) 4.3h 직항 · 시차 -1h',
    stayPattern: '보홀 팡라오 5성 리조트 4박 연박 (공항 차 10~20분 · 페리 이동 ZERO · 6/10 귀국일 T라운지 3~5h)',
    juneWeather: '🌦️ 6월 전환기 · PAGASA 기준 평년 26~31℃ · 180.7mm 오후 스콜 (오전 호핑 · 오후 스파/리조트)',
    entryRule: '30일 무비자 · 무료 공식 eTravel(etravel.gov.ph · 입국 72h 전) · TAG 출국 공항세 900 PHP 포함(확인 데스크 스탬프 필수) · PHP',
    vibe: '예식 다음 날(6/6 일) 저녁 제주항공 보홀(TAG) 직항으로 출발해 6/11(금) 오전에 귀국하는 보홀 단독 하나투어 패키지입니다. 페리 이동 없이 공항에서 10~20분 만에 팡라오 5성 리조트로 직행하며, 귀국일에는 공항 1분 거리 보홀 T라운지(3~5시간)로 새벽 출국 피로를 줄일 수 있습니다.',
    areas: '하나투어 대표 리조트는 알로나 비치프론트(헤난 프리미어 코스트·헤난 알로나 비치), 두말루안 화이트샌드(2025.08 신축 사우스팜 엠갤러리·보홀비치클럽), 다나오(비 그랜드 리조트)에 집중되어 있어 모두 TAG 공항에서 10~15분 거리입니다.',
    highlights: [
      '하나팩 2.0 프리미엄(NO쇼핑·NO옵션·NO팁·T라운지 5h) vs 스탠다드(NO쇼핑·NO팁) vs 스마트초이스(사우스팜 2일 자유) vs 에어텔+',
      '발리카삭 거북이 호핑·버진아일랜드(2026 재개장)·나팔링 정어리떼(고프로)·초콜릿힐·타르시어·로복강·반딧불이',
      '순천 출발 시 부산 김해(PUS · 7C2157/7C2158) 직항으로 공항 이동 시간·피로 대폭 절감 가능 (요일 확인)',
      '계약 전 체크: 예약 후 3일 내 계약금 30만/인 · 121일 전 환급 · 일반 특별약관 vs 선발권 특가 규정 & 리조트 컨펌 확인'
    ],
    bestFor: '6월 6일(일)~11일(금) 4박 6일 동안 페리 결항 걱정 없이 보홀 직항과 하나투어 안전 보장(SAFETY&JOY · H-care · T라운지)으로 편하게 다녀오고 싶은 커플',
    caution: '하나투어 패키지 온라인 OK 직후에도 리조트 최종 컨펌을 확인해야 하며, 선발권 특가 상품은 일반 특별약관보다 취소수수료(50~100%)가 높고 평일 09:00~18:00 유선(1577-1233)으로만 취소 접수 가능합니다.'
  },
  bali: {
    key: 'bali',
    name: '발리 · 누사두아·짐바란·우붓',
    flag: '🇮🇩',
    tagline: '6월 최적 건기 · 프라이빗 풀빌라 & 선셋 미식의 정석',
    flightTime: '인천 직항 약 7시간 · 시차 -1시간',
    stayPattern: '현지 6박 (6/6 출발 → 6/13 오전 도착)',
    juneWeather: '☀️ 6월 최적 건기 · BMKG 기준 4~10월 건기 한가운데',
    entryRule: '도착비자(e-VOA) + Love Bali 관광세 · IDR',
    vibe: '4대 핵심 여행지 중 6월 날씨 만족도가 가장 높은 대표 건기 휴양지입니다. 오션뷰 대형 리조트와 숲·절벽 프라이빗 풀빌라를 조합해 플로팅 조식, 짐바란 일몰 씨푸드, 발리 전통 스파, 우붓 정글 감성까지 허니문 로망을 균형 있게 채울 수 있습니다.',
    areas: '누사두아(조용한 5성 해변 리조트), 짐바란·울루와뚜(절벽 풀빌라·선셋 명소), 우붓(정글 인피니티풀·발리 스윙) 중 1~2개 권역을 믹스하는 동선이 인기입니다.',
    highlights: [
      '프라이빗 풀빌라 플로팅 조식 & 인피니티풀 여유 휴양',
      '짐바란 비치 씨푸드 선셋 디너 & 울루와뚜 절벽 사원·비치클럽',
      '발리 전통 아로마 커플 스파 & 우붓 정글 카페·논뷰 인생샷'
    ],
    bestFor: '6월 가장 쾌적한 건기 속에서 프라이빗 풀빌라·스파·감성 미식을 고루 누리고 싶은 커플',
    caution: '꾸따·스미냑·우붓 간 차량 정체가 잦아 하루 1개 권역 중심으로 동선을 짜고, 발리밸리 대비 생수 음용·샤워기 필터 및 도착비자·관광부담금을 챙겨 두세요.'
  },
  hawaii: {
    key: 'hawaii',
    name: '하와이 · 오아후 와이키키',
    flag: '🇺🇸',
    tagline: '6월 맑은 여름 · 와이키키 휴양·쇼핑·드라이브 허니문 로망',
    flightTime: '인천 직항 약 8~9시간 · 시차 -19시간',
    stayPattern: '현지 6박 (6/6 출발·당일 오전 도착 → 6/13 오후 귀국)',
    juneWeather: '🌴 6월 맑은 여름철 · HTA 기준 5~10월 무역풍 여름 시즌',
    entryRule: '미국 ESTA 사전 승인 필수 · USD (팁 15~20%)',
    vibe: '평생 한 번뿐인 허니문 로망으로 꾸준히 꼽히는 종합 휴양·도시 여행지입니다. 6월 무역풍이 불어 쾌적한 와이키키 해변을 거점으로 도보 쇼핑과 파인다이닝, 에메랄드빛 동부·노스쇼어 해안 드라이브까지 한 섬(오아후) 안에서 모두 누릴 수 있습니다.',
    areas: '와이키키 비치 중심(해변·레스토랑·알라모아나 접근성 최고)이 기본이며, 여유로운 휴양을 원하면 카할라·코올리나 권역을 연계합니다. 6박 일정은 섬 간 이동 없이 오아후 집중이 효율적입니다.',
    highlights: [
      '와이키키 비치 선셋 산책 & 다이아몬드 헤드 아침 전망 트레킹',
      '카일루아·라니카이·노스쇼어 오픈카 해안 드라이브 & 새우트럭',
      '알라모아나 센터·와이켈레 아울렛 쇼핑 & 스테이크·포케 미식'
    ],
    bestFor: '휴양만 하기보다 바다·도시 미식·쇼핑·해안 드라이브를 한 번에 즐기고 싶은 허니문 로망파 커플',
    caution: '숙박 세금·리조트피(1박 $40~$55+ 별도 확인)·식비·팁 부담이 커 820만~980만 원 이상 예산 여유가 필요하며, 렌터카 시 국제+국내면허증 원본을 지참해야 합니다.'
  },
  guam: {
    key: 'guam',
    name: '괌 · 투몬 비치',
    flag: '🇬🇺',
    tagline: '4.5시간 최단거리 · 공항 15분 투몬 비치 & 여유로운 7박',
    flightTime: '인천 직항 약 4시간 30분 · 시차 +1시간',
    stayPattern: '현지 7박 가능 (6/6 낮 출발 → 6/13 저녁 한국 도착)',
    juneWeather: '🌦️ 6월 전환기 · GVB 기준 건기→우기 초입(짧은 소나기 유의)',
    entryRule: 'G-CNMI ETA(무료) 또는 ESTA + 전자세관신고(EDF) · USD',
    vibe: '비행 4시간 30분·시차 +1시간·공항에서 투몬 비치 호텔까지 차로 10~15분으로 4대 핵심 지역 중 이동 피로가 가장 적습니다. 깔끔한 미국령 인프라 속에서 에메랄드빛 투몬 베이 휴양, 남부 해안 드라이브, 면세 쇼핑을 여유롭게 7박 일정으로 즐길 수 있습니다.',
    areas: '투몬 비치 한 권역(더 츠바키 타워·두짓타니·롯데호텔·하얏트 등)에 5성 호텔·레스토랑·면세 쇼핑몰이 모여 있어 도보 및 단거리 이동만으로 쾌적하게 지낼 수 있습니다.',
    highlights: [
      '투몬 베이 맑은 바다 스노클링 & 5성 호텔 인피니티풀 선셋',
      '사랑의 절벽·세티베이·메리조 부두 남부 해안 1일 렌터카 드라이브',
      '돌핀 크루즈·별빛 투어 & T갤러리아·마이크로네시아몰·GPO 면세 쇼핑'
    ],
    bestFor: '장거리 비행·시차 부담 없이 짧은 동선으로 깔끔한 리조트 휴양·면세 쇼핑·여유로운 7박을 원하는 커플',
    caution: '6월 전환기 소나기·바람에 대비해 쇼핑몰·스파 등 실내 대안을 함께 두고, 객실 세금(약 11%)·리조트피·미국령 식비·팁·렌터카 보험료를 총예산에 미리 반영하세요.'
  }
};

export const MORE_DESTINATION_NOTES = {
  nhatrang: '🇻🇳 나트랑 (깜라인 6박) — 6월 덥고 맑은 시기 · 480만~610만 원대 가성비 풀빌라 중심',
  danang: '🇻🇳 다낭·호이안 (7박) — 418만~780만 원대 · 해변 리조트 + 호이안 야경·올인클루시브 스파'
};

export function isPoolvillaTrip(item = {}) {
  return /풀빌라/.test(`${item.title || ''} ${(item.plan?.stays || []).map(s => s.region).join(' ')} ${item.plan?.lodgingNotes || ''}`);
}

export function isNoShoppingTrip(item = {}) {
  return /노쇼핑|노옵션|no쇼핑|no옵션/i.test(`${item.title || ''} ${item.pros || ''} ${item.plan?.lodgingNotes || ''} ${item.plan?.transport || ''}`);
}

export function isSemiPackageTrip(item = {}) {
  return isBundledPackageTrip(item) && /세미패키지|세미자유|에어텔|반자유|2일 자유|우리끼리/.test(`${item.title || ''} ${item.pros || ''}`);
}

export function buildRegionMatrix(trips = [], { coreOnly = false } = {}) {
  const list = Array.isArray(trips) ? trips : [];
  const groups = new Map();
  for (const trip of list) {
    const info = tripRegionInfo(trip);
    if (coreOnly && !info.core) continue;
    if (!groups.has(info.key)) groups.set(info.key, { ...info, items: [] });
    groups.get(info.key).items.push(trip);
  }
  const orderedKeys = REGION_DEFS.map(d => d.key).filter(k => groups.has(k));
  return orderedKeys.map(key => {
    const group = groups.get(key);
    const items = [...group.items].sort((a, b) => (a.budget ?? Infinity) - (b.budget ?? Infinity));
    const budgets = items.map(t => t.budget).filter(b => typeof b === 'number' && Number.isFinite(b));
    const fitTrip = items.find(t => !isBundledPackageTrip(t)) || null;
    const pkgTrips = items.filter(t => isBundledPackageTrip(t));
    const pkgBudgets = pkgTrips.map(t => t.budget).filter(b => typeof b === 'number' && Number.isFinite(b));
    const minBudget = budgets.length ? Math.min(...budgets) : null;
    const maxBudget = budgets.length ? Math.max(...budgets) : null;
    const avgBudget = budgets.length ? Math.round(budgets.reduce((s, v) => s + v, 0) / budgets.length) : null;
    const pkgMinBudget = pkgBudgets.length ? Math.min(...pkgBudgets) : null;
    const fitVsPkgDiff = (fitTrip?.budget != null && pkgMinBudget != null) ? (pkgMinBudget - fitTrip.budget) : null;
    return {
      key: group.key,
      label: group.label,
      flag: group.flag,
      core: Boolean(group.core),
      currencyCode: group.currencyCode,
      count: items.length,
      minBudget,
      maxBudget,
      avgBudget,
      fitTrip,
      pkgTrips,
      pkgMinBudget,
      fitVsPkgDiff,
      dryCount: items.filter(t => climateBadgeInfo(t).dry).length,
      poolvillaCount: items.filter(isPoolvillaTrip).length,
      noshoppingCount: items.filter(isNoShoppingTrip).length,
      items
    };
  });
}

export function recommendHoneymoonTrips(trips = [], { maxBudget = 10000000, style = 'any', priority = 'balanced', region = 'all' } = {}) {
  const pool = (Array.isArray(trips) ? trips : []).filter(t => {
    if (region === 'all') return true;
    if (region === 'core') return isCoreRegionTrip(t);
    return tripRegionInfo(t).key === region;
  });
  const scored = pool.map(trip => {
    let score = 50;
    const reasons = [];
    const budget = typeof trip.budget === 'number' ? trip.budget : null;
    const isPkg = isBundledPackageTrip(trip);
    const isSemi = isSemiPackageTrip(trip);
    const isPool = isPoolvillaTrip(trip);
    const isNoShop = isNoShoppingTrip(trip);
    const isDry = climateBadgeInfo(trip).dry;
    const hasTLounge = /T라운지|라운지/.test(`${trip.title || ''} ${trip.pros || ''}`);
    const isNoTip = /NO팁|노팁|가이드\s*경비\s*없음/.test(`${trip.title || ''} ${trip.pros || ''}`);

    if (budget !== null) {
      if (budget <= maxBudget) {
        score += 24;
        reasons.push(`예산 ${Math.round(maxBudget / 10000).toLocaleString('ko-KR')}만 이내`);
      } else if (budget <= maxBudget * 1.1) {
        score += 4;
      } else {
        score -= 24;
      }
    }

    if (style === 'fit') {
      if (!isPkg) { score += 26; reasons.push('자유여행 직접조회'); }
      else score -= 10;
    } else if (style === 'semi') {
      if (isSemi) { score += 26; reasons.push('반자유·에어텔+'); }
      else if (!isPkg) score += 6;
      else score -= 4;
    } else if (style === 'package') {
      if (isPkg && !isSemi) { score += 22; reasons.push('하나팩 2.0 풀패키지'); }
      else if (isPkg) score += 10;
      else score -= 10;
    }

    if (priority === 'poolvilla') {
      if (isPool) { score += 28; reasons.push('풀빌라·럭셔리'); }
      if (hasTLounge) { score += 8; reasons.push('T라운지 포함'); }
    } else if (priority === 'noshopping') {
      if (isNoShop) { score += 20; reasons.push('NO쇼핑'); }
      if (isNoTip) { score += 14; reasons.push('NO팁·경비포함'); }
    } else if (priority === 'tlounge') {
      if (hasTLounge) { score += 28; reasons.push('보홀 T라운지 포함'); }
      if (isNoTip) { score += 8; reasons.push('NO팁·경비포함'); }
    } else if (priority === 'dry') {
      if (isDry) { score += 28; reasons.push('6월 건기·맑음'); }
      if (isPool) score += 6;
    } else if (priority === 'value') {
      if (budget !== null) {
        const savingRatio = Math.max(0, Math.min(1, (5000000 - budget) / 2000000));
        score += Math.round(savingRatio * 30);
        if (budget <= 3900000) reasons.push('300만 원대 실속');
      }
      if (isNoTip) score += 6;
    } else {
      if (hasTLounge) { score += 11; reasons.push('보홀 T라운지 포함'); }
      if (isNoTip) { score += 10; reasons.push('NO팁·경비포함'); }
      if (isNoShop) { score += 8; reasons.push('NO쇼핑'); }
      if (budget !== null && budget <= 4200000) score += 6;
    }

    if (!reasons.length && isNoShop) reasons.push('NO쇼핑 보홀 직항');
    return { trip, score, reasons: [...new Set(reasons)].slice(0, 3) };
  });

  scored.sort((a, b) => b.score - a.score || (a.trip.budget ?? Infinity) - (b.trip.budget ?? Infinity));
  return scored.slice(0, 3);
}

export const REGION_PACKING_SUGGESTIONS = {
  cebu: {
    label: '🇵🇭 보홀 · 하나투어 4박 6일 맞춤 준비물',
    items: [
      { category: '📄 필수 서류·결제', title: '필리핀 무료 공식 eTravel(etravel.gov.ph) 도착 72시간 전 QR 스크린샷 & 여권(잔여 6개월+)' },
      { category: '📄 필수 서류·결제', title: '하나투어 확정 일정표·이티켓(TAG 공항세 900 PHP 포함 여부 확인)·3억/1억 여행자보험 증서·청첩장 사본' },
      { category: '📄 필수 서류·결제', title: '리조트 체크인 현금 디포짓 (헤난 룸/박당 2,000 PHP 현금 권장 — 카드는 승인취소 1~2개월 소요) + 소액 PHP·USD' },
      { category: '📄 필수 서류·결제', title: '스마트초이스/세이브 선택 시 투어매니저·기사 경비 현금(4박 6일 USD 60/인) + 선택관광·호핑 헬퍼 매너팁(100 PHP) 예비' },
      { category: '🔌 전자기기·통신', title: '필리핀 Globe/Smart eSIM · 보홀 오프라인 구글맵 · Grab/Maxim 앱(심야엔 하나투어 차량/셔틀 이용)' },
      { category: '🔌 전자기기·통신', title: '220V 멀티어댑터(A/C 겸용) · 보조배터리(기내 반입) · 스마트폰 방수팩 · 발리카삭/나팔링 방수 드라이백' },
      { category: '🏖️ 의류·해변 용품', title: '산호친화(Reef-Safe) 선크림 (2026 버진아일랜드 재개장 검사 필수!) · 아쿠아슈즈 · 래시가드 · 수영복 2벌+' },
      { category: '🏖️ 의류·해변 용품', title: '버진아일랜드 모래톱용 식수·간식·다회용 텀블러 (모래톱 상점 금지 · 일회용 플라스틱 최소화)' },
      { category: '🏖️ 의류·해변 용품', title: '6/10 귀국일 T라운지(3~5h) 샤워·휴식용 편한 여벌 옷·기내 세면 파우치 + 6월 스콜 대비 접이식 우양산' },
      { category: '💊 상비약·세면·기타', title: '여행용 샤워기 필터 & 리필 2개 (보홀 팡라오 석회질 수질 민감 커플 필수)' },
      { category: '💊 상비약·세면·기타', title: '방카 호핑용 배멀미약 + 지사제·정장제·전해질 분말 (물갈이 대비)' },
      { category: '💊 상비약·세면·기타', title: '모기기피제(DEET/이카리딘 · 초콜릿힐·로복강·반딧불이 투어) · 알로에 수딩젤 · 방수 밴드' }
    ]
  },
  bali: {
    label: '🇮🇩 발리 맞춤 필수 준비물',
    items: [
      { category: '📄 필수 서류·결제', title: '발리 관광부담금(Love Bali) 납부 QR · All Indonesia 전자입국 · e-VOA 확인' },
      { category: '📄 필수 서류·결제', title: '트래블카드(IDR 환전·ATM) + 팁·로컬와룽·마사지용 소액 루피아(IDR) 현금' },
      { category: '💊 상비약·세면·기타', title: '발리밸리 대비 정장제·지사제·전해질 분말 및 여행용 샤워기 리필 필터' },
      { category: '🔌 전자기기·통신', title: '그랩(Grab)·고젝(Gojek) 앱 사전 가입·카드 등록 및 220V 멀티어댑터·eSIM' },
      { category: '🏖️ 의류·해변 용품', title: '우붓 사원·스윙 방문용 가벼운 겉옷·스카프·모기기피제 및 풀빌라 수영복' },
      { category: '🏖️ 의류·해변 용품', title: '짐바란·비치클럽 선셋 디너용 리조트 룩·선글라스 및 산호 친화 선크림' }
    ]
  },
  hawaii: {
    label: '🇺🇸 하와이 맞춤 필수 준비물',
    items: [
      { category: '📄 필수 서류·결제', title: '미국 ESTA 전자여행허가 승인서 출력본 및 국제운전면허증+한국 면허증 원본' },
      { category: '📄 필수 서류·결제', title: '팁용 소액 달러 지폐 ($1·$5 다수) 및 컨택리스 해외겸용 신용·트래블카드' },
      { category: '🔌 전자기기·통신', title: '110V 돼지코 어댑터 (미국 A타입, 프리볼트 확인) 및 차량용 스마트폰 거치대·케이블' },
      { category: '🏖️ 의류·해변 용품', title: '산호 친화(Reef-Safe) 선크림 (하와이 법규) · 래시가드 및 스노클링 장비' },
      { category: '🏖️ 의류·해변 용품', title: '다이아몬드 헤드 아침 산행용 운동화·모자 및 파인다이닝·선셋 크루즈 겉옷' },
      { category: '💊 상비약·세면·기타', title: '개인 상비약(영문 처방전 확인)·에코백(주별 유료 봉투 규정) 및 텀블러' }
    ]
  },
  guam: {
    label: '🇬🇺 괌 맞춤 필수 준비물',
    items: [
      { category: '📄 필수 서류·결제', title: '괌 전자세관신고서(EDF) QR 및 G-CNMI ETA(무료) 또는 ESTA 확인' },
      { category: '📄 필수 서류·결제', title: '한국 운전면허증 원본 + 국제운전면허증 (남부 드라이브 렌터카 픽업 필수)' },
      { category: '🔌 전자기기·통신', title: '110V 돼지코 어댑터 (미국 A타입) 및 차량용 충전기·스마트폰 거치대' },
      { category: '🏖️ 의류·해변 용품', title: '산호 친화 선크림 · 팁용 소액 달러 ($1·$5) 및 돌핀크루즈·워터파크 방수 파우치' },
      { category: '🏖️ 의류·해변 용품', title: '6월 전환기 소나기 대비 가벼운 접이식 우산 및 에어컨 실내 쇼핑몰용 얇은 가디건' },
      { category: '💊 상비약·세면·기타', title: '멀미약(돌핀 크루즈용)·아쿠아슈즈·수딩젤 및 면세쇼핑용 여유 접이식 보조백' }
    ]
  },
  nhatrang: {
    label: '🇻🇳 나트랑 · 깜라인 맞춤 필수 준비물',
    items: [
      { category: '📄 필수 서류·결제', title: '여권 잔여 유효기간 6개월+ 확인 (45일 무비자 입국) 및 왕복 E-티켓·호텔 바우처 출력' },
      { category: '📄 필수 서류·결제', title: '트래블카드(VND 환전) + 팁·야시장용 소액 동(VND) 현금 (2만·50만 동 색상 구분 주의)' },
      { category: '🔌 전자기기·통신', title: '그랩(Grab) 앱 사전 설치·결제 카드 등록 · 무제한 eSIM 및 220V 멀티탭·보조배터리' },
      { category: '🏖️ 의류·해변 용품', title: '호핑투어·바이자이 비치용 여분 수영복·래시가드·아쿠아슈즈 및 스마트폰 방수팩' },
      { category: '🏖️ 의류·해변 용품', title: '깜라인 선셋 비치 디너·포나가르 스냅용 리조트 룩·선글라스 및 챙 넓은 모자' },
      { category: '💊 상비약·세면·기타', title: '여행용 샤워기 필터(일수+여분)·수딩젤·선크림·모기기피제 및 소화제·지사제' }
    ]
  },
  danang: {
    label: '🇻🇳 다낭 · 호이안 맞춤 필수 준비물',
    items: [
      { category: '📄 필수 서류·결제', title: '여권 잔여 유효기간 6개월+ 확인 (45일 무비자 입국) 및 왕복 E-티켓·풀빌라 바우처' },
      { category: '📄 필수 서류·결제', title: '트래블카드(VND) + 호이안 야시장·바구니배·마사지 팁용 소액 동(VND) 현금' },
      { category: '🔌 전자기기·통신', title: '그랩(Grab) 앱 사전 설치·카드 등록 · eSIM 및 바나힐·호이안 야경 촬영용 보조배터리' },
      { category: '🏖️ 의류·해변 용품', title: '바나힐 고지대(1,400m) 서늘함·기내 냉방 대비 얇은 긴팔 겉옷 및 호이안 야경 스냅 의상' },
      { category: '🏖️ 의류·해변 용품', title: '미케 비치·리조트 인피니티풀용 수영복 2벌·방수팩·아쿠아슈즈 및 선글라스' },
      { category: '💊 상비약·세면·기타', title: '여행용 샤워기 필터·우양산(소나기·한낮 강한 자외선 대비) 및 소화제·상비약' }
    ]
  }
};

export const BOHOL_DIRECT_PACKING_PRESET = {
  label: '✈️ 보홀 직항 · 하나투어 T라운지 핵심 준비물',
  items: [
    { category: '📄 필수 서류·결제', title: 'TAG 출국 공항세 900 PHP/인 하나투어 포함 확인 + 출국 시 왼편 확인 데스크 도장·티켓 부착 필수' },
    { category: '📄 필수 서류·결제', title: '보홀 팡라오 소액 페소 현금 (헤난 현금 디포짓 2,000 PHP/박 · 호핑 헬퍼 팁 100 PHP · 툭툭 총액용)' },
    { category: '🏖️ 의류·해변 용품', title: '산호친화(Reef-safe) 선크림 (2026 버진아일랜드 재개장 검사 필수 · 일반 선크림 제한)' },
    { category: '🏖️ 의류·해변 용품', title: '버진아일랜드 모래톱용 식수·간식·다회용 텀블러 (모래톱 상점 금지 · 플라스틱 최소화)' },
    { category: '🏖️ 의류·해변 용품', title: '6/10 보홀 T라운지(3~5h) 샤워용 여벌 옷·기내 파우치 + 6월 스콜 대비 방수팩·아쿠아슈즈' },
    { category: '💊 상비약·세면·기타', title: '하나투어 1577-1233 · H-care 24h · 탁빌라란 24시 병원 3곳 연락처 저장 & 영문 보험 증서' }
  ]
};

export const HONEYMOON_AGENCY_QUESTIONS = [
  '2027-06-06(일) 출발 ~ 06-11(금) 도착 4박 6일 기준, 순천 출발에 유리한 부산 김해(7C2157/7C2158) 또는 인천(7C2125/7C2126) 직항 좌석과 요금이 어떻게 되나요?',
  '선택 상품이 [하나팩 2.0 프리미엄 / 스탠다드 / 스마트초이스 / 에어텔+] 중 어느 등급이며, NO쇼핑·NO옵션·NO팁(투어매니저·기사 경비 USD 60/인 포함 여부)이 서면 명시되나요?',
  '유류할증료·국내공항세·보홀 TAG 출국 공항세(900 PHP)와 제주항공 무료 위탁수하물(15kg)이 총액에 모두 포함인가요?',
  '귀국일(6/10 목) 체크아웃 후 공항 1분 거리 보홀 T라운지(3~5시간 무료 · 호텔 픽업·공항 드랍) 또는 레이트 체크아웃이 포함되나요?',
  '온라인 예약 직후 리조트(헤난 프리미어/알로나 · 사우스팜 엠갤러리 · 비그랜드) 최종 객실 컨펌까지 며칠 걸리며, 풀억세스/아쿠아룸 업그레이드 추가금은 얼마인가요?',
  '적용 약관이 [일반 국외여행 특별약관(120일전 10%~)]인지 [선발권 특가 특별약관(50~100%)]인지, 그리고 계약금(3일 내 1인 30만 원) 환불 마감일(121일 전)이 언제인가요?',
  '여행자보험 보장 한도(하나팩 2.0 3억 vs 세이브 1억 · H-care 24h 긴급의료)와 허니문 특전(청첩장 제출 기한·베드데코 등) 적용 조건이 궁금합니다.'
];

export function calculateLocalSpending({ nights = 6, dailyFood = 0, activities = 0, spa = 0, transport = 0, tips = 0, shopping = 0, fxRate = 0, currencyUnit = 1 } = {}) {
  const safe = v => (Number.isFinite(Number(v)) && Number(v) > 0 ? Math.round(Number(v)) : 0);
  const stayNights = Math.max(1, Math.min(30, safe(nights) || 6));
  const foodTotal = safe(dailyFood) * stayNights;
  const totalKrw = foodTotal + safe(activities) + safe(spa) + safe(transport) + safe(tips) + safe(shopping);
  const perDayKrw = Math.round(totalKrw / stayNights);
  const perPersonKrw = Math.round(totalKrw / 2);
  const rate = Number(fxRate);
  const unit = Number(currencyUnit) > 0 ? Number(currencyUnit) : 1;
  const foreignTotal = Number.isFinite(rate) && rate > 0 ? Math.round((totalKrw / rate) * unit) : null;
  return { stayNights, foodTotal, totalKrw, perDayKrw, perPersonKrw, foreignTotal };
}

function formatPrivateQuoteLine(item, pq) {
  if (!pq || typeof pq !== 'object') return '';
  const fmt = v => `${v.toLocaleString('ko-KR')}원`;
  const eff = typeof pq.total === 'number'
    ? pq.total
    : ((typeof pq.airfare === 'number' || typeof pq.lodging === 'number') ? (pq.airfare || 0) + (pq.lodging || 0) : null);
  let delta = '';
  if (eff !== null && typeof item?.budget === 'number' && Number.isFinite(item.budget)) {
    const diff = eff - item.budget;
    const man = Math.round(Math.abs(diff) / 10000).toLocaleString('ko-KR');
    delta = diff < 0 ? `계획 대비 -${man}만 절감` : diff > 0 ? `계획 대비 +${man}만 초과` : '계획예산 동일';
  }
  const parts = [
    eff !== null ? fmt(eff) : '',
    delta ? `(${delta})` : '',
    pq.agency ? pq.agency : '',
    pq.perks ? pq.perks : '',
    pq.cancelUntil ? `무료취소 ~${pq.cancelUntil}` : ''
  ].filter(Boolean);
  return parts.join(' · ');
}

export function buildTripComparisonText(items = [], prefs = {}) {
  const list = Array.isArray(items) ? items : [];
  if (!list.length) return '';
  const fmt = v => (v === null || v === undefined ? '미정' : `${v.toLocaleString('ko-KR')}원`);
  const lines = [`[신혼여행 후보 ${list.length}곳 비교 요약]`, ''];
  list.forEach((item, idx) => {
    const note = prefs?.tripNotes?.[item.id] ? ` | 메모: ${prefs.tripNotes[item.id]}` : '';
    const pqLine = formatPrivateQuoteLine(item, prefs?.tripQuotes?.[item.id]);
    lines.push(`${idx + 1}. ${item.title}`);
    lines.push(`   • 일정: ${item.startDate || '미정'} ~ ${item.endDate || '미정'} (${staySummary(item)})`);
    lines.push(`   • 2인 계획예산: ${fmt(item.budget)} (${tripFlightBadge(item).short} · ${climateBadgeInfo(item).label})`);
    if (pqLine) lines.push(`   • 내 실견적(개인): ${pqLine}`);
    if (item.pros) lines.push(`   • 장점: ${item.pros.split(/\r?\n/)[0]}`);
    if (item.cons) lines.push(`   • 고민: ${item.cons.split(/\r?\n/)[0]}${note}`);
  });
  const budgets = list.filter(i => typeof i.budget === 'number');
  if (budgets.length >= 2) {
    const sorted = [...budgets].sort((a, b) => a.budget - b.budget);
    const gap = sorted[sorted.length - 1].budget - sorted[0].budget;
    lines.push('', `▶ 최저 예산: ${sorted[0].title} (${fmt(sorted[0].budget)}, 최고안 대비 ${fmt(gap)} 절감)`);
  }
  return lines.join('\n');
}

export function buildSelectedTripSummaryText(item, note = '', privateQuote = null) {
  if (!item) return '';
  const fmt = v => (v === null || v === undefined ? '미정' : `${v.toLocaleString('ko-KR')}원`);
  const pqLine = formatPrivateQuoteLine(item, privateQuote);
  const lines = [
    `[신혼여행 최종 선택 후보 요약 · ${item.title}]`,
    `• 여행지: ${item.country || '미정'}`,
    `• 일정: ${item.startDate || '미정'} 한국 출발 → ${item.endDate || '미정'} 한국 도착`,
    `• 숙박 구성: ${staySummary(item)}`,
    `• 항공·기후: ${tripFlightBadge(item).detail} · ${climateBadgeInfo(item).label}`,
    `• 2인 계획예산: ${fmt(item.budget)} (${currentBudgetText(item)})`
  ];
  if (pqLine) lines.push(`• 내 실견적(개인 기록): ${pqLine}`);
  if (note?.trim()) lines.push(`• 상담 메모: ${note.trim()}`);
  return lines.join('\n');
}

