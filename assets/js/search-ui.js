import { E, button } from './dom.js?v=wedding-features-105';
import { activeVendorSchedules } from './planning.js?v=wedding-features-105';
import { isConfirmedHoneymoonTrip } from './travel.js?v=wedding-features-105';
import { ATTIRE_SHOPS } from './attire-data.js?v=wedding-features-105';
import { BOHOL_DIRECT_RESORTS } from './bohol-direct-data.js?v=wedding-features-105';

const BGM_SLOT_LABELS = {
  'bgm-pre': '식전영상 · 하객 입장',
  'bgm-candle': 'STEP 03 · 화촉점화',
  'bgm-groom': 'STEP 04 · 신랑 입장',
  'bgm-bride': 'STEP 05 · 신부 입장',
  'bgm-vow': 'STEP 07 · 혼인서약서',
  'bgm-speech': 'STEP 08 · 성혼선언·축사',
  'bgm-parents': 'STEP 09 · 양가·내빈 인사',
  'bgm-song': 'STEP 10 · 축가',
  'bgm-march': 'STEP 11 · 신랑·신부 행진'
};

const STATIC_COMMANDS = [
  { id: 'nav-home', category: '메뉴', icon: '🏡', title: '홈 · 웨딩 준비 대시보드', subtitle: '여정 타임라인 도식·6대 영역 진행률·마스터 캘린더·체크리스트', keywords: '홈 대시보드 여정 타임라인 진행률 도식 마스터 캘린더 체크리스트 일정 dday', route: 'home' },
  { id: 'nav-invitation', category: '메뉴', icon: '💌', title: '모바일 청첩장', subtitle: '예식 일시·오시는 길·초대 문구·QR·이미지 저장', keywords: '청첩장 초대장 계좌 혼주 오시는길 지도 약도 qr 공유 rsvp 순천아모르', route: 'invitation' },
  { id: 'nav-story', category: '메뉴', icon: '📖', title: '우리의 일대기', subtitle: '첫 만남부터 결혼까지 타임라인 기록', keywords: '일대기 스토리 이야기 연애 기록', route: 'story' },
  { id: 'nav-albums', category: '메뉴', icon: '📷', title: '포토 앨범', subtitle: '웨딩 사진 앨범·대표 커버 지정', keywords: '포토 앨범 사진 갤러리 대표 커버 웨딩사진', route: 'albums' },
  { id: 'nav-studios', category: '스튜디오', icon: '📸', title: '라크마 스튜디오 촬영 브리핑·동선 (2027-02-03 12:00)', subtitle: '4단계 촬영 동선 플로우 · 루나메이크업(천변좌로 432) → 중앙로 117 · 헬퍼비 현금 25만 원', keywords: '스튜디오 라크마 lacma 촬영 브리핑 동선 플로우 도식 루나메이크업 헬퍼비 25만원 현금 위약금 야간촬영 062-714-1970', route: 'studios', subTab: 'briefing' },
  { id: 'nav-studios-prep', category: '스튜디오', icon: '🎒', title: '라크마 촬영 준비물 · 착장 시안 · A4 인쇄', subtitle: '신랑·신부 필수 준비물 14개 체크 · 착장별 헤어/소품/포즈 시안 보드', keywords: '라크마 촬영 준비물 누브라 양말 구두 간식 착장 시안 드레스 포즈 a4 인쇄 체크리스트', route: 'studios', subTab: 'prep' },
  { id: 'nav-studios-archive', category: '스튜디오', icon: '🗂️', title: '참고 스튜디오 30곳 비교 아카이브 (샘플 60장)', subtitle: '확정 전 검토했던 30개 스튜디오 장단점·추가금·2곳 비교·개인 메모', keywords: '참고 스튜디오 30곳 아카이브 샘플 사진 비교 포에버마인 그사순 릴리움 원규', route: 'studios', subTab: 'archive' },
  { id: 'nav-attire', category: '한복·예복', icon: '👘', title: '목포·순천 한복 & 양복·예복 (29곳 비교)', subtitle: '생활권 분포 바 · 순천 16곳(한복 10·양복 6) · 목포/남악 13곳 · 실견적·3곳 비교·예약', keywords: '목포 순천 남악 한복 양복 예복 맞춤 정장 테일러 혼주 턱시도 비스포크 생활권 분포 차트 도식 구구한복 태태한복 표미진 단한복 포튼가먼트 루쏘소 맨투맨 유진테일러 부토니에 벨리노 스토프테일러 실견적 피팅 예약', route: 'attire', subTab: 'all' },
  { id: 'nav-attire-hanbok', category: '한복·예복', icon: '👘', title: '목포·순천 웨딩·혼주 한복 16곳', subtitle: '순천 10곳(구구·태태·더날·다채·우화·순천주단·윤슬·끌리다·예인·다홍치마) · 목포/남악 6곳(표미진·단한복·김진향·결·예술·고전)', keywords: '한복 혼주한복 웨딩한복 대여 맞춤 순천 목포 남악 구구한복 태태한복 더날한복 다채 우화한복 순천주단 윤슬한복 한복에끌리다 예인한복 다홍치마 표미진 단한복 김진향 결한복 예술한복 고전한복', route: 'attire', subTab: 'hanbok' },
  { id: 'nav-attire-suit', category: '한복·예복', icon: '🤵', title: '목포·순천 맞춤양복·예복 13곳', subtitle: '순천 6곳(포튼가먼트·루쏘소·맨투맨·해리슨·우정·남성라사) · 목포/남악 7곳(루쏘소·부토니에·벨리노·유진·하당미진사·신영·스토프)', keywords: '양복 예복 정장 맞춤정장 비스포크 턱시도 테일러 신랑예복 혼주정장 순천 목포 남악 포튼가먼트 루쏘소 맨투맨양복점 해리슨테일러 우정양복점 남성라사 부토니에 벨리노에스티로 유진테일러 백년가게 하당미진사 신영라사 스토프테일러', route: 'attire', subTab: 'suit' },
  { id: 'nav-attire-guide', category: '한복·예복', icon: '✅', title: '한복·예복 준비 체크리스트 & 목포·순천 투어 동선', subtitle: '10단계 시기별 체크 · 순천/목포 반나절 피팅 동선 · 방문 상담 필수 질문 8선', keywords: '한복 예복 체크리스트 피팅 투어 동선 상담 질문 가봉 리폼 픽업 반납 피팅비', route: 'attire', subTab: 'guide' },
  { id: 'nav-honeymoon', category: '메뉴', icon: '🇵🇭', title: '신혼여행 · 세부·보홀 4박 6일 패키지 (6/6~6/11 · 5패키지)', subtitle: '5대사 예산 분포 차트 · 2027-06-06~06-11 · 리조트 14(보홀 4)·비교표 · 3패턴·5코스', keywords: '신혼여행 허니문 세부 막탄 보홀 팡라오 4박6일 패키지 예산 분포 비교 차트 도식 6월6일 6월11일 샹그릴라 사우스팜 크림슨 헤난 쉐라톤 비그랜드 두짓타니 플랜테이션 아모리타 하나투어 모두투어 nol 인터파크 노랑풍선 교원투어 여행이지 실견적 짐 체크리스트', route: 'honeymoon' },
  { id: 'guide-cebu-deep', category: '신혼여행 · 세부·보홀', icon: '🇵🇭', title: '세부·보홀 4박 6일 완전정복 백과 (리조트 14 · 보홀 4 · 3패턴 · 계약체크 6)', subtitle: '샹그릴라·크림슨·쉐라톤·두짓타니·플랜테이션·더리프·제이파크·솔레아·누스타·래디슨 + 사우스팜·아모리타·헤난·비그랜드', keywords: '세부 딥가이드 보홀 막탄 팡라오 리조트 샹그릴라 크림슨 쉐라톤 두짓타니 플랜테이션 더리프 제이파크 솔레아 누스타 래디슨 사우스팜 엠갤러리 아모리타 헤난 비그랜드 4박6일 오션젯 오슬롭 모알보알 호핑 balicasag 초콜릿힐 타르시어 로복강 다구간 패키지 계약 체크', route: 'honeymoon', action: 'dest-guide:cebu' },
  { id: 'guide-cebu-dining', category: '세부 · 미식·쇼핑', icon: '🍽️', title: '세부 미쉐린 8선(빕구르망/셀렉티드) · 필리핀 음식 8 · 스파 · 쇼핑·기념품', subtitle: '피그앤팜·아바세리아·라사·하우스오브레촌·에녜·딥니케이·코코·시알로·마리바고그릴·시시그·스캘럽', keywords: '세부 맛집 미쉐린 빕구르망 레촌 하우스오브레촌 피그앤팜 라사 시알로 에녜 딥니케이 코코세부 아바세리아 마리바고그릴 골드망고 란타우 치스파 아움스파 0.5박 마사지 쇼핑 아얄라몰 sm씨사이드 누스타몰 기념품 건망고 바나나칩 시시그 감바스 스캘럽 시니강 할로할로 산미구엘', route: 'honeymoon', action: 'cebu-tab:dining' },
  { id: 'guide-cebu-transport', category: '세부 · 공항·교통·물가', icon: '✈️', title: '세부 MCIA T2 도착절차 · 오션젯 시간표 · eSIM(Globe/Smart) · 현지 물가·팁표', subtitle: '인천↔막탄/보홀 직항 · T2 도착 6단계 · CCLEX 107PHP · 오션젯 800/1200PHP · 물가 8종', keywords: '세부 보홀 항공 대한항공 아시아나 진에어 제주항공 티웨이 세부퍼시픽 mcia 공항 도착 절차 공항세 라운지 그랩 grab cclex 통행료 오션젯 시간표 비즈니스석 페리 터미널피 esim 유심 globe smart 통신 환전 atm 트래블카드 팁 물가 가격 경비', route: 'honeymoon', action: 'cebu-tab:transport' },
  { id: 'guide-cebu-safety', category: '세부 · 입국·면세·긴급', icon: '🚨', title: '세부 입국(eTravel) · 한국 귀국 면세(주류 2L) · 6월 일몰 · 긴급 연락처 · 24시 병원 · 회화', subtitle: '무료 etravel.gov.ph · 주류 2병 제한 폐지 · 주세부 분관(032-231-1516) · ARC/총화병원 · 회화 12선', keywords: '세부 입국 무비자 etravel 세관 관세 면세 주류 2리터 400달러 800달러 생망고 검역 날씨 6월 일출 일몰 스콜 뎅기열 안전 긴급 연락처 영사관 분관 주세부 병원 응급실 arc 총화 chong hua 세부닥터스 911 회화 세부아노 비사야 살라맛', route: 'honeymoon', action: 'cebu-tab:safety' },
  { id: 'guide-bohol-direct', category: '보홀 직항 · TAG', icon: '✈️', title: '보홀 직항(TAG) 4박 6일 완전정복 (팡라오 미니맵 · 3테마 · 항공 · 900 PHP · 리조트 10)', subtitle: '팡라오 섬 동선 SVG 미니맵 · 제주항공·진에어(운항확인)·TAG 공항세·버진아일랜드 재개장·24시 병원', keywords: '보홀직항 보홀 직항 tag 팡라오공항 팡라오 미니맵 동선 지도 도식 제주항공 진에어 에어서울 부산 김해 pus 900페소 공항세 확인데스크 0.5박 라운지 레이트체크아웃 오션니카 보홀비치클럽 bbc 헤난프리미어 헤난타왈라 더벨뷰 모드라 에스카야 모아토 알투라스 icm bq몰 버진아일랜드 재개장 나팔링 정어리떼 히낙다난 동굴 릴라 고래상어 apekop 오슬롭 페리 파밀라칸 아바탄 반딧불이 툭툭 트라이시클 바우 미스트 시사비스트로 주세페 보홀비팜 하야하이 라미로병원 ace메디컬 보홀닥터스', route: 'honeymoon', action: 'cebu-tab:bohol-direct' },
  { id: 'nav-ceremony-rundown', category: '본식', icon: '💍', title: '본식 식순 · 1층 홀 평면도 · 사회자 대본 · BGM 큐시트 · 서약서', subtitle: '순천아모르 1층 좌석 배치·입장 동선 평면도 · 12단계 주례 없는 식순 · 라이브 큐시트', keywords: '본식 식순 평면도 좌석 배치 동선도 도식 사회자 대본 혼인서약서 성혼선언문 큐시트 축가 연회홀 아모르 bgm 음향', route: 'ceremony', subTab: 'rundown' },
  { id: 'nav-ceremony-guests', category: '본식', icon: '👥', title: '하객 명단 · 카톡 붙여넣기·CSV 일괄 등록', subtitle: '청첩장 연속 발송·참석 확정·식권 집계·축의대 명부 인쇄', keywords: '하객 명단 rsvp csv 구글폼 카톡 붙여넣기 일괄 등록 청첩장 발송 식권 예상인원 인쇄', route: 'ceremony', subTab: 'guests' },
  { id: 'nav-ceremony-gifts', category: '본식', icon: '⚡', title: '축의금 장부 · 축의대 빠른 입력·내역 일괄 등록', subtitle: '현금/계좌 축의금·계좌내역 붙여넣기·CSV·식권·답례품·연속 감사문자', keywords: '축의금 장부 축의대 빠른입력 일괄 등록 계좌내역 붙여넣기 csv 정산 답례품 감사문자 감사인사 식권', route: 'ceremony', subTab: 'gifts' },
  { id: 'nav-ceremony-dayops', category: '본식', icon: '💼', title: '본식 당일 역할 · 현금 봉투 · 원판 순서', subtitle: '축의대·가방순이·봉투 준비·현장용 A4 1장 인쇄', keywords: '당일 역할 분담 가방순이 현금 봉투 원판 촬영 순서표 운영표 a4 인쇄', route: 'ceremony', subTab: 'dayops' },
  { id: 'nav-prenatal-hospital', category: '산전검사', icon: '🏥', title: '순천 현대여성아동병원 안내', subtitle: '조례동 · 061-720-1111 · 진료시간·예약·보건소 연계', keywords: '산전검사 현대여성아동병원 순천 조례동 061-720-1111 산부인과 예약', route: 'prenatal', subTab: 'hospital' },
  { id: 'nav-prenatal-subsidy', category: '산전검사', icon: '💰', title: '산전검사 국가·순천시 지원금 & 4단계 기한 플로우·계산기', subtitle: '신청→3개월→검사→1개월 청구 플로우 · 여성 13만 · 남성 5만 · 순천시 각 4만', keywords: '산전검사 지원금 기한 플로우 도식 3개월 1개월 e보건소 임신 사전건강관리 13만원 5만원 4만원 엽산제 마감일 청구', route: 'prenatal', subTab: 'subsidy' },
  { id: 'nav-prenatal-guide', category: '산전검사', icon: '🩺', title: '산전검사 항목 & 준비 체크리스트', subtitle: 'AMH·초음파·정액검사·준비물 체크', keywords: '산전검사 항목 amh 초음파 정액검사 체크리스트 준비물', route: 'prenatal', subTab: 'guide' },
  { id: 'nav-tips-tips', category: '결혼 정보', icon: '🎬', title: '결혼 준비 꿀팁 유튜브 50선', subtitle: '예산·스드메·웨딩홀·본식·신혼여행 영상 큐레이션', keywords: '꿀팁 유튜브 영상 50선 스드메 드레스 메이크업 본식스냅', route: 'tips', subTab: 'tips' },
  { id: 'nav-tips-budget', category: '결혼 정보', icon: '📊', title: '통합 예산 · 계약금/잔금 현금흐름 · 시뮬레이터', subtitle: '6대 항목 도넛 · 계약금/잔금·월 적립·2인 분담 · 웨딩홀/스드메 시뮬레이터', keywords: '예산 계산기 6대예산 도넛 차트 계약금 잔금 현금흐름 월적립 분담 웨딩홀 식대 보증인원 대관료 스드메 시뮬레이터', route: 'tips', subTab: 'budget' },
  { id: 'nav-tips-schedule', category: '결혼 정보', icon: '🗓️', title: '주요 업체 일정 · 피팅 · 잔금 보드', subtitle: '촬영·가봉·시식·계약금/잔금 날짜 관리', keywords: '업체 일정 피팅 가봉 시식 잔금 계약금 보드', route: 'tips', subTab: 'schedule' },
  { id: 'nav-tips-home', category: '결혼 정보', icon: '🏠', title: '신혼집 · 혼수(가전·가구) 품목 관리', subtitle: '품목별 견적·계약금·잔금·배송일 캘린더', keywords: '신혼집 혼수 가전 가구 냉장고 세탁기 침대 tv 배송일', route: 'tips', subTab: 'home' },
  { id: 'nav-tips-benefits', category: '결혼 정보', icon: '🏛️', title: '혼인신고 · 순천/전남/정부 신혼부부 혜택 (4단계 기한 플로우)', subtitle: '순천시청 장명로 30 · 6~18개월 결혼축하금 200만 원 · 증여·세액공제 플로우', keywords: '혼인신고 기한 플로우 도식 6개월 18개월 순천시청 장명로 30 결혼축하금 200만원 신혼부부 혜택 보금자리 세액공제 증여공제 전남아이톡', route: 'tips', subTab: 'benefits' },
  { id: 'act-shortlist-hub', category: '빠른 실행', icon: '⭐', title: '우리 커플 찜·견적 모아보기 (5개 탭 통합 · 필터 · 카톡 복사)', subtitle: '패키지·보홀 리조트·한복·예복·스튜디오·꿀팁 찜과 실견적 총합을 한곳에서 모아보기', keywords: '찜 견적 모아보기 숏리스트 shortlist 관심 리조트 한복 양복 패키지 스튜디오 꿀팁 즐겨찾기', route: 'home', action: 'shortlist-hub' },
  { id: 'act-quick-gift', category: '빠른 실행', icon: '⚡', title: '축의대 현장 빠른 연속 입력 바로 열기', subtitle: '양가·방식 고정, 1-tap 금액·식권 연속 접수', keywords: '축의대 빠른 입력 연속 접수 현장 당일', route: 'ceremony', subTab: 'gifts', action: 'quick-gift' },
  { id: 'act-couple-sync', category: '빠른 실행', icon: '💑', title: '신랑·신부 3초 기록 동기화 (카톡 복붙 코드)', subtitle: '하객·축의금·예산·혼수·시안·BGM·실견적을 두 기기 간 즉시 병합', keywords: '동기화 신랑 신부 카톡 백업 합치기 코드 공유 sync', route: 'home', action: 'couple-sync' },
  { id: 'act-shoot-day', category: '빠른 실행', icon: '📸', title: '라크마 촬영 당일 현장 브리핑 모드', subtitle: '루나메이크업→중앙로 117 동선·현금 25만·착장별 시안 카드·타임테이블', keywords: '촬영 당일 현장 브리핑 라크마 루나메이크업 착장 시안 타임테이블', route: 'studios', action: 'shoot-day' },
  { id: 'act-wedding-day', category: '빠른 실행', icon: '💍', title: '본식 당일 현장 통합 모드 (큐시트·축의대·봉투·원판·BGM)', subtitle: '화면 켜짐 유지 + 본식 핵심 현장 도구 1-tap 전환', keywords: '본식 당일 현장 통합 스위처 큐시트 봉투 원판 bgm 음향 브리핑', route: 'ceremony', action: 'wedding-day' }
];

export function searchWeddingWorkspace(query, { content = {}, prefs = {}, studio = null, studios = [] } = {}) {
  const q = String(query || '').trim().toLocaleLowerCase();
  const tokens = q ? q.split(/\s+/).filter(Boolean) : [];
  const matches = hay => {
    if (!tokens.length) return true;
    const lower = String(hay || '').toLocaleLowerCase();
    return tokens.every(tok => lower.includes(tok));
  };

  const results = [];
  const push = item => {
    if (results.length < 36) results.push(item);
  };

  for (const cmd of STATIC_COMMANDS) {
    if (matches(`${cmd.title} ${cmd.subtitle} ${cmd.keywords} ${cmd.category}`)) {
      push(cmd);
    }
  }

  if (!tokens.length) {
    return results.slice(0, 10);
  }

  // Confirmed Cebu+Bohol package trips + any trip with private quote or note
  for (const trip of content?.honeymoon || []) {
    const pq = prefs?.tripQuotes?.[trip.id];
    const hasPrivateMemo = Boolean(prefs?.tripNotes?.[trip.id]?.trim());
    if (!isConfirmedHoneymoonTrip(trip) && !pq && !hasPrivateMemo) continue;
    const pqHay = pq ? `${pq.agency || ''} ${pq.perks || ''} ${pq.cancelUntil || ''} 실견적` : '';
    const stayHay = (trip.plan?.stays || []).map(s => s.region).join(' ');
    const hay = `${trip.title} ${trip.country} ${trip.pros || ''} ${trip.cons || ''} ${stayHay} ${trip.plan?.lodgingNotes || ''} ${trip.plan?.experiences || ''} ${prefs?.tripNotes?.[trip.id] || ''} ${pqHay}`;
    if (matches(hay)) {
      const qAmt = pq && (pq.total != null || pq.airfare != null || pq.lodging != null)
        ? (pq.total ?? ((pq.airfare || 0) + (pq.lodging || 0)))
        : null;
      push({
        id: `trip-${trip.id}`,
        category: pq ? '신혼여행 · 실견적' : '세부·보홀 패키지',
        icon: '🇵🇭',
        title: trip.title,
        subtitle: [
          trip.country || '',
          trip.budget ? `계획 ${Math.round(trip.budget / 10000).toLocaleString('ko-KR')}만` : '예산 미정',
          qAmt != null ? `실견적 ${Math.round(qAmt / 10000).toLocaleString('ko-KR')}만` : '',
          pq?.agency || ''
        ].filter(Boolean).join(' · '),
        route: 'honeymoon',
        focusTripId: trip.id
      });
    }
  }

  // Bohol Direct (TAG) 10 Panglao resorts + favorites & private notes
  const boholFavSet = new Set(prefs?.boholResortFavorites || []);
  for (const resort of BOHOL_DIRECT_RESORTS) {
    const isFav = boholFavSet.has(resort.id);
    const memo = prefs?.boholResortNotes?.[resort.id] || '';
    const hay = `보홀 직항 팡라오 리조트 ${resort.name} ${resort.areaLabel} ${resort.fromTag} ${resort.tier} ${resort.highlight} ${resort.roomTip} ${resort.bestFor} ${isFav ? '관심 리조트 즐겨찾기' : ''} ${memo}`;
    if (matches(hay)) {
      push({
        id: `bohol-resort-${resort.id}`,
        category: isFav ? '보홀 직항 · ♥ 관심 리조트' : `보홀 직항 · ${resort.areaLabel}`,
        icon: isFav ? '♥' : '🏨',
        title: resort.name,
        subtitle: [
          `${resort.areaLabel} (${resort.fromTag})`,
          resort.tier,
          memo ? `📝 ${memo}` : resort.bestFor
        ].filter(Boolean).join(' · '),
        route: 'honeymoon',
        subTab: 'bohol',
        action: 'cebu-tab:bohol-direct:resorts'
      });
    }
  }

  // Mokpo & Suncheon Hanbok / Bespoke Suit directory (29 shops)
  for (const shop of ATTIRE_SHOPS) {
    const memo = prefs?.attireNotes?.[shop.id] || '';
    const aq = prefs?.attireQuotes?.[shop.id];
    const aqHay = aq ? `${aq.note || ''} 실견적` : '';
    const hay = `${shop.name} ${shop.city} ${shop.category === 'hanbok' ? '한복 혼주' : '양복 예복 정장 테일러 턱시도'} ${shop.district} ${shop.address} ${shop.phone || ''} ${shop.services.join(' ')} ${shop.summary} ${shop.priceNote || ''} ${memo} ${aqHay}`;
    if (matches(hay)) {
      const cityTag = shop.district === '남악신도시' ? '목포·남악' : shop.city;
      push({
        id: `attire-${shop.id}`,
        category: aq ? `${cityTag} · 실견적` : `${cityTag} · ${shop.category === 'hanbok' ? '한복' : '양복·예복'}`,
        icon: shop.category === 'hanbok' ? '👘' : '🤵',
        title: shop.name,
        subtitle: [
          shop.district,
          shop.services.join('/'),
          aq?.total != null ? `실견적 ${Math.round(aq.total / 10000).toLocaleString('ko-KR')}만` : (shop.phone || '플레이스 확인')
        ].filter(Boolean).join(' · '),
        route: 'attire',
        subTab: 'all',
        focusAttireQuery: shop.name
      });
    }
  }

  // Private shoot brief outfits
  for (const o of prefs?.shootBrief?.outfits || []) {
    const hay = `${o.label || ''} ${o.hair || ''} ${o.props || ''} ${o.poses || ''} 라크마 촬영 착장 시안`;
    if (matches(hay)) {
      push({
        id: `shoot-outfit-${o.id}`,
        category: '라크마 착장 시안',
        icon: '🎨',
        title: o.label,
        subtitle: [o.hair, o.props, o.poses].filter(Boolean).join(' · ') || '라크마 촬영 시안 카드',
        route: 'studios',
        subTab: 'prep'
      });
    }
  }

  // Private ceremony BGM cue sheet entries
  for (const [slotId, entry] of Object.entries(prefs?.ceremonyBgm || {})) {
    if (!entry?.song && !entry?.cue) continue;
    const slotLabel = BGM_SLOT_LABELS[slotId] || slotId;
    const hay = `${slotLabel} ${entry.song || ''} ${entry.cue || ''} 본식 bgm 음향 큐시트 ${slotId}`;
    if (matches(hay)) {
      push({
        id: `ceremony-bgm-${slotId}`,
        category: '본식 BGM',
        icon: '🎼',
        title: entry.song ? `${slotLabel} — ${entry.song}` : slotLabel,
        subtitle: `${entry.ready ? '음원 준비 완료' : '음원 준비 중'}${entry.cue ? ` · ${entry.cue}` : ''}`,
        route: 'ceremony',
        subTab: 'rundown'
      });
    }
  }

  // Wedding tips (50)
  for (const tip of content?.tips || []) {
    const hay = `${tip.title} ${tip.category || ''} ${tip.channel || ''} ${tip.body || ''} ${prefs?.tipNotes?.[tip.id] || ''}`;
    if (matches(hay)) {
      push({
        id: `tip-${tip.id}`,
        category: '결혼 꿀팁',
        icon: '🎬',
        title: tip.title,
        subtitle: [tip.category, tip.channel].filter(Boolean).join(' · '),
        route: 'tips',
        subTab: 'tips',
        focusTipQuery: tip.title
      });
    }
  }

  // Stories
  for (const story of content?.stories || []) {
    const hay = `${story.title || ''} ${story.body || ''} ${story.date || ''}`;
    if (matches(hay)) {
      push({
        id: `story-${story.id}`,
        category: '우리의 일대기',
        icon: '📖',
        title: story.title,
        subtitle: story.date || '날짜 없는 기록',
        route: 'story',
        focusStoryQuery: story.title
      });
    }
  }

  // Albums
  for (const album of content?.albums || []) {
    const hay = `${album.title || ''} ${album.body || ''} ${album.date || ''}`;
    if (matches(hay)) {
      push({
        id: `album-${album.id}`,
        category: '포토 앨범',
        icon: '📷',
        title: album.title,
        subtitle: [album.date || '', `사진 ${(album.images || []).length}장`].filter(Boolean).join(' · '),
        route: 'albums',
        focusRecordType: 'albums',
        focusRecordId: album.id
      });
    }
  }

  // Private guests
  for (const g of prefs?.guestList || []) {
    if (matches(`${g.name} ${g.side} ${g.group} ${g.rsvp} ${g.note || ''}`)) {
      push({
        id: `guest-${g.id}`,
        category: '하객 명단',
        icon: '👥',
        title: `${g.name} (${g.side} · ${g.partySize}명)`,
        subtitle: `${g.group} · ${g.rsvp}${g.note ? ` · ${g.note}` : ''}`,
        route: 'ceremony',
        subTab: 'guests',
        focusGuestQuery: g.name
      });
    }
  }

  // Private gifts
  for (const gift of prefs?.giftLedger || []) {
    if (matches(`${gift.name} ${gift.side} ${gift.group} ${gift.channel} ${gift.note || ''}`)) {
      push({
        id: `gift-${gift.id}`,
        category: '축의금 장부',
        icon: '💌',
        title: `${gift.name} · ${Number(gift.amount || 0).toLocaleString('ko-KR')}원`,
        subtitle: `${gift.side} · ${gift.channel} · 식권 ${gift.mealTickets}매`,
        route: 'ceremony',
        subTab: 'gifts',
        focusGiftQuery: gift.name
      });
    }
  }

  // Private wedding-day roles & envelopes
  for (const role of prefs?.weddingDayRoles || []) {
    if (matches(`${role.group || ''} ${role.role || ''} ${role.assignee || ''} ${role.phone || ''} ${role.note || ''}`)) {
      push({
        id: `dayrole-${role.id}`,
        category: '본식 당일 역할',
        icon: '💼',
        title: `${role.role}${role.assignee ? ` · ${role.assignee}` : ''}`,
        subtitle: [role.group, role.note].filter(Boolean).join(' · '),
        route: 'ceremony',
        subTab: 'dayops'
      });
    }
  }
  for (const env of prefs?.weddingDayEnvelopes || []) {
    if (matches(`${env.payee || ''} ${env.recipient || ''} ${env.note || ''}`)) {
      push({
        id: `dayenv-${env.id}`,
        category: '본식 현금 봉투',
        icon: '✉️',
        title: `${env.payee}${env.recipient ? ` (${env.recipient})` : ''}`,
        subtitle: env.amount ? `${Number(env.amount).toLocaleString('ko-KR')}원 · ${env.ready ? '준비 완료' : '미준비'}` : (env.ready ? '준비 완료' : '금액 미입력'),
        route: 'ceremony',
        subTab: 'dayops'
      });
    }
  }

  // Private home items
  for (const item of prefs?.homeItems || []) {
    if (matches(`${item.name} ${item.brand || ''} ${item.category || ''} ${item.status || ''} ${item.note || ''}`)) {
      push({
        id: `home-${item.id}`,
        category: '혼수·가전',
        icon: '🏠',
        title: `${item.name}${item.brand ? ` (${item.brand})` : ''}`,
        subtitle: `${item.status || ''}${item.deliveryDate ? ` · 배송 ${item.deliveryDate}` : ''}`,
        route: 'tips',
        subTab: 'home',
        focusHomeQuery: item.name
      });
    }
  }

  // Custom home checklist items
  for (const chk of prefs?.customChecklist || []) {
    const note = prefs?.checklistNotes?.[chk.id] || '';
    if (matches(`${chk.stage || ''} ${chk.title || ''} ${note}`)) {
      push({
        id: `chk-${chk.id}`,
        category: '홈 체크리스트',
        icon: '✅',
        title: chk.title,
        subtitle: [chk.stage, note].filter(Boolean).join(' · '),
        route: 'home',
        focusElementId: 'home-checklist-title'
      });
    }
  }

  // Vendor schedules
  for (const v of activeVendorSchedules(prefs)) {
    if (matches(`${v.name} ${v.category || ''} ${v.date || ''} ${v.note || ''}`)) {
      push({
        id: `vendor-${v.id}`,
        category: '업체 일정',
        icon: '🗓️',
        title: v.name,
        subtitle: `${v.date || '날짜 미정'} · ${v.category || ''}`,
        route: 'tips',
        subTab: 'schedule'
      });
    }
  }

  // Studio guide deep items
  if (studio?.deepGuide?.prepChecklist) {
    for (const grp of studio.deepGuide.prepChecklist) {
      if (matches(`${grp.category} ${(grp.items || []).join(' ')}`)) {
        push({
          id: `studio-prep-${grp.category}`,
          category: '라크마 준비물',
          icon: '🎒',
          title: `라크마 준비물 · ${grp.category}`,
          subtitle: (grp.items || []).slice(0, 2).join(', '),
          route: 'studios'
        });
      }
    }
  }

  // All 30 preserved reference studios
  for (const s of Array.isArray(studios) ? studios : []) {
    const hay = `${s.name || ''} ${s.style || ''} ${s.pros || ''} ${s.cons || ''} ${s.fit || ''} ${s.fee || ''} ${s.contact?.phone || ''} ${s.contact?.note || ''} ${prefs?.notes?.[s.id] || ''}`;
    if (matches(hay)) {
      push({
        id: `studio-ref-${s.id}`,
        category: '스튜디오 참고',
        icon: '📸',
        title: s.name,
        subtitle: [s.style, s.contact?.phone || '연락처 미기재'].filter(Boolean).join(' · '),
        route: 'studios',
        focusStudioQuery: s.name
      });
    }
  }

  return results;
}

export function openGlobalSearchModal(ctx) {
  if (ctx.isGuestMode()) return;
  const input = E('input', {
    type: 'search',
    id: 'global-search-input',
    class: 'global-search-input',
    placeholder: '메뉴, 스튜디오 30곳, 목포·순천 한복·양복 29곳, 세부·보홀 패키지·리조트, 하객, 혼수 등 검색…',
    'aria-label': '전체 메뉴·스튜디오·한복·예복·기록·세부 보홀 여행·꿀팁 통합 검색',
    autocomplete: 'off'
  });
  const quickChips = E('div', { class: 'global-search-chips' },
    [
      ['라크마', '📸 라크마 동선·헬퍼비'],
      ['한복', '👘 목포·순천 한복·예복'],
      ['세부', '🇵🇭 세부·보홀 4박6일'],
      ['보홀 직항', '✈️ 보홀 직항·리조트'],
      ['예산', '📊 통합 예산'],
      ['찜', '⭐ 찜·견적 모아보기'],
      ['하객', '👥 하객·RSVP'],
      ['축의대', '⚡ 축의대 빠른 입력'],
      ['미쉐린', '🍽️ 세부 맛집·쇼핑'],
      ['긴급', '🚨 세부 긴급·병원'],
      ['산전검사', '🩺 산전검사 지원금'],
      ['결혼축하금', '🏛️ 순천 200만 원']
    ].map(([kw, label]) => button(label, () => {
      input.value = kw;
      activeIndex = 0;
      draw();
      input.focus();
    }, 'button quiet small-copy-btn')));

  const listWrap = E('div', { class: 'global-search-results', role: 'listbox', 'aria-label': '검색 결과' });
  const countEl = E('p', { class: 'small muted global-search-count', 'aria-live': 'polite' });
  let currentItems = [];
  let activeIndex = 0;

  const activate = item => {
    if (!item) return;
    if (item.action === 'shortlist-hub') {
      ctx.loadModule?.('homeDashboard')
        ?.then(mod => mod.openShortlistHubModal?.(ctx))
        .catch(() => ctx.closeDialog());
      return;
    }
    ctx.closeDialog();
    ctx.navigateToRoute(item.route, item.subTab || '', item.action || '');
    if (item.focusTripId) {
      setTimeout(() => ctx.focusTrip(item.focusTripId), 160);
    } else if (item.focusStudioQuery && ctx.focusStudioArchive) {
      setTimeout(() => ctx.focusStudioArchive(item.focusStudioQuery), 160);
    } else if (item.focusAttireQuery && ctx.focusAttireSearch) {
      setTimeout(() => ctx.focusAttireSearch(item.focusAttireQuery), 160);
    } else if (item.focusTipQuery && ctx.focusTipSearch) {
      setTimeout(() => ctx.focusTipSearch(item.focusTipQuery), 160);
    } else if (item.focusGuestQuery && ctx.focusGuestSearch) {
      setTimeout(() => ctx.focusGuestSearch(item.focusGuestQuery), 160);
    } else if (item.focusGiftQuery && ctx.focusGiftSearch) {
      setTimeout(() => ctx.focusGiftSearch(item.focusGiftQuery), 160);
    } else if (item.focusHomeQuery && ctx.focusHomeSearch) {
      setTimeout(() => ctx.focusHomeSearch(item.focusHomeQuery), 160);
    } else if (item.focusStoryQuery && ctx.focusStorySearch) {
      setTimeout(() => ctx.focusStorySearch(item.focusStoryQuery), 160);
    } else if (item.focusRecordType && item.focusRecordId) {
      setTimeout(() => ctx.focusRecord(item.focusRecordType, item.focusRecordId), 160);
    } else if (item.focusElementId) {
      setTimeout(() => document.getElementById(item.focusElementId)?.scrollIntoView({ behavior: 'smooth', block: 'start' }), 160);
    }
  };

  const draw = () => {
    const contentData = ctx.getContent();
    const studiosData = ctx.getStudiosList?.() || [];
    currentItems = searchWeddingWorkspace(input.value, {
      content: contentData,
      prefs: ctx.getPrefs(),
      studio: ctx.getStudiosState().activeLachma,
      studios: studiosData
    });
    if (activeIndex >= currentItems.length) activeIndex = 0;
    const cebuCount = (contentData?.honeymoon || []).filter(isConfirmedHoneymoonTrip).length;
    const studioCount = studiosData.length || 30;
    const tipCount = (contentData?.tips || []).length || 50;
    countEl.textContent = input.value.trim()
      ? `검색 결과 ${currentItems.length}건 (↑↓ 이동 · Enter로 바로 가기)`
      : `자주 찾는 핵심 화면 (키워드를 입력하면 ${studioCount}개 스튜디오·목포/순천 한복·예복 ${ATTIRE_SHOPS.length}곳·세부·보홀 ${cebuCount}개 패키지·보홀 리조트 ${BOHOL_DIRECT_RESORTS.length}곳·${tipCount}개 꿀팁까지 검색됩니다)`;
    if (!currentItems.length) {
      listWrap.replaceChildren(E('p', { class: 'small muted global-search-empty' }, '일치하는 메뉴나 기록이 없습니다. 다른 키워드로 검색해 보세요.'));
      return;
    }
    listWrap.replaceChildren(...currentItems.map((item, idx) => E('button', {
      type: 'button',
      role: 'option',
      class: 'global-search-item' + (idx === activeIndex ? ' is-selected' : ''),
      'aria-selected': String(idx === activeIndex),
      onclick: () => activate(item)
    },
      E('span', { class: 'global-search-icon', 'aria-hidden': 'true' }, item.icon || '•'),
      E('span', { class: 'global-search-copy' },
        E('strong', {}, item.title),
        E('span', { class: 'small muted' }, item.subtitle || '')),
      E('span', { class: 'badge' }, item.category))));
  };

  input.addEventListener('input', () => { activeIndex = 0; draw(); });
  input.addEventListener('keydown', event => {
    if (event.key === 'ArrowDown' && currentItems.length) {
      event.preventDefault();
      activeIndex = (activeIndex + 1) % currentItems.length;
      draw();
      listWrap.children[activeIndex]?.scrollIntoView({ block: 'nearest' });
    } else if (event.key === 'ArrowUp' && currentItems.length) {
      event.preventDefault();
      activeIndex = (activeIndex - 1 + currentItems.length) % currentItems.length;
      draw();
      listWrap.children[activeIndex]?.scrollIntoView({ block: 'nearest' });
    } else if (event.key === 'Enter' && currentItems.length) {
      event.preventDefault();
      activate(currentItems[activeIndex]);
    }
  });

  draw();
  const body = E('div', { class: 'global-search-modal' },
    input,
    quickChips,
    countEl,
    listWrap);

  if (ctx.showDialog('🔍 전체 빠른 검색 (Ctrl+K)', body)) {
    input.focus();
  }
}
