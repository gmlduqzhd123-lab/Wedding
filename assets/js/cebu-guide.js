import { E, button, externalLink, enhanceTablistKeyboard } from './dom.js?v=wedding-features-100';
import { buildDestinationPrintSheetData, printDestinationDeepGuide } from './guide-print.js?v=wedding-features-100';
import {
  BOHOL_DIRECT_META,
  BOHOL_DIRECT_OVERVIEW,
  BOHOL_DIRECT_FLIGHTS,
  BOHOL_DIRECT_SUBCOURSES,
  BOHOL_DIRECT_RESORTS,
  BOHOL_DIRECT_SPOTS,
  BOHOL_DIRECT_TRANSIT,
  BOHOL_DIRECT_DINING,
  BOHOL_DIRECT_MALLS,
  BOHOL_DIRECT_HOSPITALS,
  BOHOL_DIRECT_CHECKLIST,
  buildBoholDirectItineraryText,
  buildBoholDirectCheatSheetText
} from './bohol-direct-data.js?v=wedding-features-100';
import {
  openBoholDirectGuideState,
  getBoholDirectState as getBoholUiState,
  scrollToBoholDirectHub,
  getBoholDirectChecks,
  getBoholResortFavorites,
  getBoholResortNotes,
  buildBoholDirectPrintConfig,
  buildBoholDirectPrintSheetData,
  renderBoholDirectHub
} from './bohol-direct-ui.js?v=wedding-features-100';
export {
  buildDestinationPrintSheetData,
  printDestinationDeepGuide,
  BOHOL_DIRECT_META,
  BOHOL_DIRECT_OVERVIEW,
  BOHOL_DIRECT_FLIGHTS,
  BOHOL_DIRECT_SUBCOURSES,
  BOHOL_DIRECT_RESORTS,
  BOHOL_DIRECT_SPOTS,
  BOHOL_DIRECT_TRANSIT,
  BOHOL_DIRECT_DINING,
  BOHOL_DIRECT_MALLS,
  BOHOL_DIRECT_HOSPITALS,
  BOHOL_DIRECT_CHECKLIST,
  buildBoholDirectItineraryText,
  buildBoholDirectCheatSheetText,
  scrollToBoholDirectHub,
  getBoholDirectChecks,
  getBoholResortFavorites,
  getBoholResortNotes,
  buildBoholDirectPrintConfig,
  buildBoholDirectPrintSheetData,
  renderBoholDirectHub
};

export const CEBU_ZONE_OVERVIEW = [
  {
    zone: 'punta',
    name: '🏝️ 막탄 푼타엔가뇨',
    airport: '공항 20~25분',
    vibe: '5성 럭셔리 · 해양보호구역 산호비치 · 조용한 휴양',
    summary: '샹그릴라·쉐라톤·두짓타니가 자리한 막탄 북동부 끝단 고급 리조트 벨트입니다. 전용 비치·오션윙 라운지·선셋 인피니티풀 퀄리티가 가장 높아 리조트 중심 호캉스에 최적입니다.'
  },
  {
    zone: 'maribago',
    name: '🌴 막탄 마리바고 · 코르도바',
    airport: '공항 20~30분',
    vibe: '풀빌라 · 맛집/마사지 거리 · 호핑 선착장 밀집',
    summary: '크림슨·플랜테이션 베이·더 리프·제이파크·솔레아가 모여 있는 핵심 상권입니다. 마리바고 그릴·골드망고·인기 스파·호핑 선착장·세이브모어 접근성이 가장 좋습니다.'
  },
  {
    zone: 'city',
    name: '🌆 세부시티 · SRP (CCLEX)',
    airport: '공항 30~45분',
    vibe: '누스타 럭셔리 · 미쉐린 다이닝 · 쇼핑 · 우천 최강 대안',
    summary: 'CCLEX 대교로 막탄에서 30분대 연결되는 도심 권역입니다. 누스타(NUSTAR)·아얄라몰·SM 씨사이드·미쉐린 맛집·TOPS 전망대 야경이 있어 6월 스콜 대비 1~2박 연계가 훌륭합니다.'
  },
  {
    zone: 'bohol',
    name: '🐢 보홀 팡라오 섬 (패키지 핵심)',
    airport: '오션젯 페리 2시간 / 보홀 TAG 공항 10~15분',
    vibe: '두말루안·알로나 비치 · 발리카삭 거북이 · 초콜릿힐 자연투어',
    summary: '세부 Pier 1에서 고속 페리로 2시간(또는 보홀 팡라오 직항 출·입국)이면 닿는 청정 휴양 섬입니다. 4박 6일 세부 2박 + 보홀 2박 패키지 시 두 섬의 바다·리조트·자연투어를 한 번에 담을 수 있습니다.'
  }
];

export const CEBU_BOHOL_PACKAGE_PATTERNS = [
  {
    id: 'cebu-inout',
    badge: '패턴 1 · 가장 보편적',
    title: '세부 IN/OUT · 막탄 2박 + 보홀 2박',
    route: '인천 → 세부(CEB) 2박 → 오션젯(2h) → 보홀 2박 → 오션젯(2h) → 세부 0.5박 출국',
    pros: '항공편 선택 폭이 가장 넓고 5대 여행사 상품 수·가격 경쟁력이 가장 좋음',
    caution: '6/10(목) 귀국 당일 오션젯 페리 결항·지연 변수를 피하려면 오전 배편 또는 귀국 전날 세부 복귀 확인 필수'
  },
  {
    id: 'open-jaw',
    badge: '패턴 2 · 6월 우기 강력 추천',
    title: '세부 IN · 보홀(TAG) OUT 다구간 패키지',
    route: '인천 → 세부(CEB) 2박 → 오션젯 편도(2h) → 보홀 2박 → 보홀 팡라오(TAG) 직항 귀국',
    pros: '오션젯을 편도 1회만 타 이동 피로가 절반으로 줄고, 6/10 귀국일 우기 페리 결항 리스크를 원천 차단!',
    caution: '세부 왕복 대비 항공 좌석 조합이 제한적일 수 있으며 보홀(TAG) 출국 공항세 포함 여부 확인 필요'
  },
  {
    id: 'bohol-direct',
    badge: '패턴 3 · 페리·짐 이동 ZERO',
    title: '보홀 직항(TAG) 4박 · 연박 또는 2+2 팡라오',
    route: '인천(ICN)·부산(PUS) → 보홀(TAG) 직항 4박 (연박 또는 알로나 2박+두말루안/돌호 2박) → 보홀 귀국',
    pros: '오션젯 없이 공항↔리조트 10~20분! 6월 우기 페리 결항 0%, 짐 이동 없이 4박 연박 또는 팡라오 내 2+2 휴양 가능 (순천은 김해 PUS 직항도 비교)',
    caution: 'FSC 국적기는 미운항(LCC 중심 · 에어서울 중단·진에어 2026.10 일시중단 이슈 공식 재확인 필수), TAG 출국 공항세 900 PHP/인 및 확인 데스크 체크'
  }
];

export const CEBU_VS_BOHOL_COMPARE = [
  { aspect: '핵심 매력', cebu: '5성 대형 리조트·풀빌라·미쉐린·쇼핑·스파', bohol: '청정 바다거북·돌고래·초콜릿힐·안경원숭이·반딧불이' },
  { aspect: '대표 5성 리조트', cebu: '샹그릴라·크림슨 풀빌라·쉐라톤·두짓타니·플랜테이션', bohol: '사우스팜 엠갤러리·아모리타·헤난 알로나·비그랜드' },
  { aspect: '공항 → 리조트', cebu: '막탄 공항(CEB) → 리조트 20~30분', bohol: '보홀 공항(TAG) → 10~15분 / 항구 → 30분' },
  { aspect: '대표 투어', cebu: '올랑고·힐루뚱안·날루수안 호핑 · 시티/TOPS 야경', bohol: '발리카삭 거북이 호핑 · 초콜릿힐 · 로복강 크루즈' },
  { aspect: '6월 우천 대안', cebu: '누스타·아얄라몰·SM 씨사이드·5성 스파 강점', bohol: '리조트 스파·풀 휴식·알로나 실내 레스토랑' }
];

export const CEBU_PACKAGE_CHECKPOINTS = [
  { label: '💵 가이드·기사 경비', detail: '4박 6일 기준 보통 1인 USD 60(2인 USD 120) 별도인지, 노팁(3NO) 포함인지 계약 전 확인' },
  { label: '🛍️ 쇼핑센터 방문 여부', detail: 'NO쇼핑 상품인지, 1~3회 쇼핑(노니·라텍스·잡화 등) 포함인지 반드시 서면 확인' },
  { label: '🤿 선택관광(옵션) 범위', detail: '발리카삭 호핑·초콜릿힐·반딧불이·전신 마사지가 기본 포함인지 현장 추가 결제인지 비교' },
  { label: '⛴️ 오션젯 좌석 · 수하물', detail: '투어리스트(1F) vs 비즈니스석(2F, 약 1~2만 원 차이 권장), 항구 터미널피(25/30 PHP)·대형 캐리어 위탁비 포함 확인' },
  { label: '🌙 6/10(목) 0.5박 동선', detail: '12:00 체크아웃 후 새벽 귀국편까지 마사지+샤워+석식+공항 드롭(또는 레이트 체크아웃) 포함 여부 확인' },
  { label: '🌧️ 6월 우기 페리 대안', detail: '강풍·너울로 6/10 오션젯 지연·결항 시 환불·숙박·항공 대처 규정 확인(세부IN·보홀OUT 다구간 가장 안전)' }
];

export const CEBU_ROUTE_MAP_HUBS = [
  { id: 'punta', label: '🏝️ 세부 푼타엔가뇨', time: 'CEB 공항 20~25분', spots: '샹그릴라·쉐라톤·두짓타니', actionTab: 'resorts', zone: 'punta' },
  { id: 'maribago', label: '🌴 세부 마리바고', time: 'CEB 공항 20~30분', spots: '크림슨 풀빌라·플랜테이션·호핑', actionTab: 'resorts', zone: 'maribago' },
  { id: 'city', label: '🌆 세부시티·SRP', time: 'CCLEX 30~45분', spots: '누스타·미쉐린·TOPS 24시', actionTab: 'resorts', zone: 'city' },
  { id: 'bohol', label: '🐢 보홀 팡라오 (핵심)', time: '오션젯 2h / TAG 15분', spots: '사우스팜·아모리타·헤난·비그랜드', actionTab: 'resorts', zone: 'bohol' },
  { id: 'south', label: '🐋 보홀 직항·오슬롭 연계', time: 'TAG 직항 / 남부 연계', spots: '보홀 4박 연박·고래상어·발리카삭', actionTab: 'itineraries', course: 'bohol-direct' }
];

export const CEBU_RESORT_CATALOG = [
  {
    id: 'shangrila-mactan',
    name: '샹그릴라 막탄 리조트 앤 스파',
    zone: 'punta',
    zoneLabel: '세부 푼타엔가뇨',
    airportTime: '공항 20~25분',
    checkInOut: '15:00 / 12:00',
    beachPool: '13ha · 350m 전용 산호비치 + 해양보호구역',
    hasVilla: '오션윙·스위트 (전용 라운지)',
    tags: ['전용 산호비치', '오션윙', '5성 럭셔리'],
    roomPick: '오션윙 파노라마 · 오션윙 프리미어 (오션윙 전용 라운지·조식 여유)',
    diningSpa: 'Cowrie Cove(해변 씨푸드), Acqua, Tides 뷔페 · CHI, The Spa',
    budgetBand: '참고 460만~520만 원대 (2인 4박 6일 세부·보홀 패키지 · 확정가 아님)',
    strength: '13헥타르 정원과 350m 전용 화이트샌드 앞바다가 해양보호구역이라 스노클링만으로 열대어·산호를 감상하기 가장 좋습니다. 하나투어 등 세부·보홀 5성 패키지 대표 숙소입니다.',
    caution: '메인윙 기본 객실보다 오션윙 객실이 조용해 허니문에 적합하며 인기 날짜 조기 마감을 확인해야 합니다.',
    url: 'https://www.shangri-la.com/cebu/mactanresort/',
    linkedTripId: 'pkg-cebu-hanatour'
  },
  {
    id: 'crimson-mactan',
    name: '크림슨 리조트 앤 스파 막탄',
    zone: 'maribago',
    zoneLabel: '세부 마리바고',
    airportTime: '공항 20~25분',
    checkInOut: '15:00 / 11:00~12:00',
    beachPool: '6ha · 3단 인피니티풀 + 전용 비치',
    hasVilla: '단독 플런지 풀빌라 보유',
    tags: ['단독 풀빌라', '3단 인피니티풀', '미쉐린 Enye'],
    roomPick: '프라이빗 풀빌라 2박 (보홀 2박과 조합 시 4박 6일 럭셔리 패키지 정석)',
    diningSpa: 'Azure Beach Club(선셋 바), Enye(미쉐린 선정), Saffron · AUM 스파',
    budgetBand: '참고 500만~540만 원대 (풀빌라 포함 2인 4박 6일 패키지 · 확정가 아님)',
    strength: '6헥타르 부지 안에 단독 플런지 풀빌라·3단 인피니티풀·미쉐린 레스토랑(Enye)·비치클럽(Azure)이 모여 있어 짧은 2박에도 프라이빗 허니문 만족도가 매우 높습니다.',
    caution: '풀빌라 객실 수가 제한적이므로 출발 4~6개월 전 조기 예약과 객실 지정 확정을 확인하세요.',
    url: 'https://www.crimsonhotel.com/mactan',
    linkedTripId: 'pkg-cebu-modetour'
  },
  {
    id: 'sheraton-mactan',
    name: '쉐라톤 세부 막탄 리조트',
    zone: 'punta',
    zoneLabel: '세부 푼타엔가뇨',
    airportTime: '공항 20~25분',
    checkInOut: '15:00 / 12:00',
    beachPool: '신축 오션프론트 풀 + 아담한 비치',
    hasVilla: '허니문 스위트·오션뷰 킹',
    tags: ['신축 5성', '동굴 바(Buhi)', '미쉐린 DIP'],
    roomPick: '오션뷰 킹 · 허니문 스위트 (고층 파노라마 바다 전망)',
    diningSpa: 'Buhi Cave Bar(천연 동굴 바), DIP Nikkei(미쉐린 선정), 5 Cien · Shine 스파',
    budgetBand: '참고 430만~470만 원대 (2인 4박 6일 세부·보홀 패키지 · 확정가 아님)',
    strength: '막탄의 신축급 메리어트 계열 5성 리조트라 객실 컨디션·인테리어가 깔끔하고 해안 동굴 바 Buhi와 미쉐린 선정 DIP 다이닝이 돋보입니다.',
    caution: '전용 해변 폭은 샹그릴라보다 아담하므로 산호 스노클링은 막탄/보홀 호핑과 묶는 구성이 좋습니다.',
    url: 'https://www.marriott.com/en-us/hotels/cebsi-sheraton-cebu-mactan-resort/dining/',
    linkedTripId: 'pkg-cebu-interpark'
  },
  {
    id: 'dusit-mactan',
    name: '두짓타니 막탄 세부 리조트',
    zone: 'punta',
    zoneLabel: '세부 푼타엔가뇨',
    airportTime: '공항 20~25분',
    checkInOut: '15:00 / 12:00',
    beachPool: '100m 대형 인피니티풀 (노을 명소)',
    hasVilla: '클럽 씨뷰·스위트',
    tags: ['100m 인피니티풀', '가성비 5성', '노을 맛집'],
    roomPick: '디럭스 씨뷰 · 두짓 클럽 씨뷰 (라운지 애프터눈티·이브닝 칵테일)',
    diningSpa: 'Benjarong(태국 파인다이닝), Tradewinds Café, The View 바 · Namm 스파',
    budgetBand: '참고 400만~440만 원대 (가성비 2인 4박 6일 패키지 · 확정가 아님)',
    strength: '400만 원대 초반 예산으로도 바다와 맞닿은 100m 대형 인피니티풀의 탁 트인 선셋과 태국 브랜드 스파·미식을 누릴 수 있어 3NO 패키지 단골 리조트입니다.',
    caution: '자연 산호 해변보다 인피니티풀 비중이 높고 푼타엔가뇨 끝단이라 자유 외출 시 그랩 호출 시간을 여유 있게 잡으세요.',
    url: 'https://www.dusit.com/dusitthani-mactancebu/',
    linkedTripId: 'pkg-cebu-ybtour'
  },
  {
    id: 'plantation-bay',
    name: '플랜테이션 베이 리조트 앤 스파',
    zone: 'maribago',
    zoneLabel: '세부 마리곤돈',
    airportTime: '공항 25~30분',
    checkInOut: '15:00 / 12:00',
    beachPool: '2.3ha 초대형 해수 라군 + 담수풀',
    hasVilla: '워터스엣지·라군사이드 룸',
    tags: ['초대형 해수 라군', '워터스엣지', '고급 스파'],
    roomPick: '라군사이드 또는 워터스엣지 (발코니에서 바로 해수 라군 연결)',
    diningSpa: 'Kilimanjaro Kafé(24시간), Fiji 해산물, Palermo · Mogambo Springs 스파',
    budgetBand: '참고 440만~480만 원대 (우리끼리 2인 4박 6일 패키지 · 확정가 아님)',
    strength: '리조트 중앙을 가득 채운 거대한 해수 라군과 저층 빌리지 감성이 독보적이며, 카약·패들보드·모감보 스파까지 리조트 안에서 하루 종일 즐길 수 있습니다.',
    caution: '부지가 넓고 클래식한 콜로니얼 스타일이므로 최신 모던 인테리어 선호 시 쉐라톤·더 리프와 비교해 고르세요.',
    url: 'https://plantationbay.com/',
    linkedTripId: 'pkg-cebu-kyowon'
  },
  {
    id: 'the-reef-mactan',
    name: '더 리프 아일랜드 리조트 막탄',
    zone: 'maribago',
    zoneLabel: '세부 마리바고',
    airportTime: '공항 20~25분',
    checkInOut: '15:00 / 12:00',
    beachPool: '오션프론트 인피니티풀 + 데크 비치',
    hasVilla: '코너 오션 스위트',
    tags: ['감성 신축 부티크', '오션뷰 풀', '인생샷'],
    roomPick: '디럭스 씨뷰 · 코너 오션 스위트 (통창 바다 뷰)',
    diningSpa: '오션뷰 인피니티풀 데크 · 더 웨이브 레스토랑 · 베이커리 카페',
    budgetBand: '참고 400만~460만 원대 (4박 6일 참고 · 확정가 아님)',
    strength: '모던하고 세련된 리조트 디자인과 오션프론트 인피니티풀이 돋보여 커플 만족도가 높고 마리바고 맛집 거리 접근성이 좋습니다.',
    caution: '대형 리조트 대비 비치·부대시설 규모는 콤팩트해 조용한 커플 휴식·세미패키지에 맞습니다.',
    url: 'https://www.thereef.ph/',
    linkedTripId: 'pkg-cebu-interpark'
  },
  {
    id: 'jpark-mactan',
    name: '제이파크 아일랜드 리조트 앤 워터파크',
    zone: 'maribago',
    zoneLabel: '세부 마리바고',
    airportTime: '공항 20~25분',
    checkInOut: '15:00 / 12:00',
    beachPool: '워터파크 + 전용 비치 + 빌라풀',
    hasVilla: '단독 풀빌라·자쿠지 빌라 보유',
    tags: ['마리바고 중심', '자쿠지/풀빌라', '한국인 편의'],
    roomPick: '막탄 스위트 오션뷰 또는 프라이빗 풀빌라/자쿠지 빌라 (허니문 전용)',
    diningSpa: '아발론 뷔페, 마루(한식), 코랄 씨사이드 · 카라스파/근처 스파 다수',
    budgetBand: '참고 430만~490만 원대 (2인 4박 6일 패키지 · 확정가 아님)',
    strength: '리조트 정문 앞에 마트·환전소·마사지·한식/로컬 맛집이 밀집해 자유 외출이 압도적으로 편하고 빌라동은 워터파크 소음과 분리되어 있습니다.',
    caution: '메인 풀은 가족 여행객이 많아 조용한 커플 휴식을 원하면 빌라동 지정 또는 샹그릴라·크림슨과 비교하세요.',
    url: 'https://www.jparkislandresort.com/',
    linkedTripId: 'pkg-cebu-modetour'
  },
  {
    id: 'solea-mactan',
    name: '솔레아 막탄 리조트 앤 워터파크',
    zone: 'maribago',
    zoneLabel: '세부 코르도바',
    airportTime: '공항 25~35분',
    checkInOut: '15:00 / 11:00',
    beachPool: '다중 라군 인피니티풀 + 루프탑 바',
    hasVilla: '씨뷰 디럭스·프리미어',
    tags: ['가성비 인피니티풀', 'CCLEX 인접', '루프탑 바'],
    roomPick: '씨뷰 디럭스 · 프리미어 오션뷰 (솔레아 팜/메인동 선셋 전망)',
    diningSpa: 'Earth 레스토랑, Salt & Sky 루프탑 바(선셋 명소) · 라군 인피니티풀',
    budgetBand: '참고 360만~410만 원대 (가성비 2인 4박 6일 · 확정가 아님)',
    strength: 'CCLEX 대교 진입로와 가까워 세부시티·누스타·란타우 코르도바 이동이 빠르고, 합리적 예산으로 여러 개의 라군 풀과 루프탑 노을을 즐길 수 있습니다.',
    caution: '막탄 남부 끝 코르도바 지역이라 마리바고 중심가까지는 차량 15~20분 소요되며, 5성 럭셔리 서비스 대비 캐주얼한 리조트입니다.',
    url: 'https://www.soleahotels.com/mactan-cebu/',
    linkedTripId: 'pkg-cebu-ybtour'
  },
  {
    id: 'nustar-fili',
    name: '누스타 리조트 세부 · 필리 호텔 (NUSTAR)',
    zone: 'city',
    zoneLabel: '세부시티 SRP',
    airportTime: '공항 30~40분 (CCLEX)',
    checkInOut: '15:00 / 12:00~13:00',
    beachPool: '오션뷰 야외 풀 + 실내 명품몰 직결',
    hasVilla: '씨뷰 킹·스위트 (전용 비치 없음)',
    tags: ['최신 5성 복합리조트', '명품몰·미식', '우천 대안'],
    roomPick: '씨뷰 킹 · 프리미어 씨뷰 (막탄 해협·CCLEX 야경 전망)',
    diningSpa: 'Fili Café 뷔페, Il Primo(스테이크), Xin Tian Di, Axis 라운지 · 럭셔리 몰 직결',
    budgetBand: '참고 450만~510만 원대 (보홀 2박+시티 2박 조합 · 확정가 아님)',
    strength: '비사야 최초 5성급 복합리조트로 객실·수영장·명품 쇼핑몰·파인다이닝이 실내로 연결돼 6월 오후 스콜 시 가장 쾌적한 시티 스테이입니다.',
    caution: '전용 해변이 없으므로 보홀 팡라오 2박 비치 휴양과 묶어 시티 미식·쇼핑·TOPS 야경 2박으로 조합하면 효율적입니다.',
    url: 'https://www.nustar.ph/hotels/fili/',
    linkedTripId: 'cebu-city-nustar'
  },
  {
    id: 'radisson-blu-cebu',
    name: '래디슨 블루 호텔 세부',
    zone: 'city',
    zoneLabel: '세부시티 · Pier 1 인접',
    airportTime: '공항 25~35분',
    checkInOut: '15:00 / 12:00',
    beachPool: '가든 야외 풀 + SM 시티 보행로 직결',
    hasVilla: '20층 비즈니스 클래스 라운지',
    tags: ['SM몰 도보 연결', 'Pier 1 10분', '20층 클럽라운지'],
    roomPick: '비즈니스 클래스 룸 (20층 이그제큐티브 라운지 조식·이브닝 칵테일 포함)',
    diningSpa: 'Feria 뷔페(세부 대표 호텔 뷔페), 로비 라운지, 풀 바 · 스파',
    budgetBand: '참고 420만~470만 원대 (보홀 연계 4박 6일 · 확정가 아님)',
    strength: 'SM 시티 세부 쇼핑몰과 지붕 있는 보행로로 바로 연결되고 보홀 오션젯 선착장(Pier 1)까지 차량 10분이라 보홀 이동 전후 거점으로 매우 실용적입니다.',
    caution: '도심 호텔 특성상 전용 해변은 없으므로 보홀 비치 리조트 2박과 조합해 활용하세요.',
    url: 'https://www.radissonhotels.com/en-us/hotels/radisson-blu-cebu/rooms',
    linkedTripId: 'cebu-city-nustar'
  },
  {
    id: 'south-palms-bohol',
    name: '사우스팜 리조트 앤 스파 팡라오 - 엠갤러리',
    zone: 'bohol',
    zoneLabel: '보홀 두말루안 비치',
    airportTime: '보홀공항 5~10분 / 항구 20~30분',
    checkInOut: '15:00 / 12:00',
    beachPool: '6ha · 두말루안 프라이빗 화이트비치 + 야외 풀 5곳',
    hasVilla: '비치프론트 스위트·빌라 보유',
    tags: ['아코르 엠갤러리 5성', 'NO쇼핑 패키지 대표', '보홀공항 10분'],
    roomPick: '오션뷰 룸 · 비치프론트 스위트 (보홀 최고 백사장 두말루안 직결)',
    diningSpa: '팜투테이블 다이닝 3곳 · 오션뷰 로맨틱 디너 · 웰니스 스파',
    budgetBand: '참고 470만~530만 원대 (2인 4박 6일 세부·보홀 패키지 · 확정가 아님)',
    strength: '아코르 럭셔리 브랜드 MGallery 컬렉션의 5성 리조트로, 알로나보다 한적하고 고운 두말루안 전용 해변과 5개 수영장을 갖춰 하나투어 등 럭셔리 패키지 만족도가 최상급입니다.',
    caution: '알로나 비치 번화가까지는 차량 약 15분 소요되므로 조용한 호캉스·리조트 디너 중심 커플에게 가장 잘 맞습니다.',
    url: 'https://mgallery.accor.com/en/hotels/C0Q8.html',
    linkedTripId: 'pkg-cebu-hanatour'
  },
  {
    id: 'be-grand-bohol',
    name: '비 그랜드 리조트 보홀 (BE Grand)',
    zone: 'bohol',
    zoneLabel: '보홀 팡라오 다나오',
    airportTime: '보홀공항 10분 / 항구 30분',
    checkInOut: '15:00 / 12:00',
    beachPool: '대형 다중 풀 + 전용 해변 + 다이빙센터',
    hasVilla: '디럭스 아쿠아/오세아나 · 단독 풀빌라(The Villas)',
    tags: ['5대 여행사 패키지 단골', '전용 비치·다이빙', '단독 풀빌라 보유'],
    roomPick: '디럭스 아쿠아/오세아나 룸 또는 단독 풀빌라(The Villas)',
    diningSpa: '5개 레스토랑·바(The Food Hall·Monkey Bar·Bridge) · 스파',
    budgetBand: '참고 430만~480만 원대 (2인 4박 6일 세부·보홀 패키지 · 확정가 아님)',
    strength: '하나투어·인터파크 등 국내 주요 여행사 보홀 4박 6일 패키지에 가장 자주 편성되는 검증된 5성급 리조트로 수영장·전용 해변·다이빙센터·식음 시설 밸런스가 좋습니다.',
    caution: '알로나 중심가에서 차량 5~10분 거리이므로 리조트 무료 셔틀 시간표나 트라이시클 요금을 확인해 이용하세요.',
    url: 'https://begrandbohol.com/',
    linkedTripId: 'pkg-cebu-interpark'
  },
  {
    id: 'amorita-bohol',
    name: '아모리타 리조트 보홀 (Amorita)',
    zone: 'bohol',
    zoneLabel: '보홀 알로나 절벽',
    airportTime: '보홀공항 10분 / 항구 30분',
    checkInOut: '14:00~15:00 / 12:00',
    beachPool: '절벽 인피니티풀 2곳 + 알로나 계단 직결',
    hasVilla: '원베드룸 씨뷰 풀빌라 보유',
    tags: ['절벽 인피니티풀', '허니문 프라이빗', '풀빌라 보유'],
    roomPick: '원베드룸 씨뷰 풀빌라 또는 오션뷰 스위트 (알로나 절벽 파노라마)',
    diningSpa: 'Saffron 레스토랑, Tomar 타파스 바 · Sea Tree 스파',
    budgetBand: '참고 460만~520만 원대 (2인 4박 6일 세부·보홀 패키지 · 확정가 아님)',
    strength: '알로나 비치 남쪽 석회암 절벽 위에 자리해 북적이는 해변과 분리된 조용한 프라이버시, 2개의 절벽 인피니티풀, 품격 있는 허니문 서비스로 손꼽힙니다.',
    caution: '알로나 비치 진입 계단 경사가 있으며 인기 풀빌라는 조기 마감되므로 최소 3~5개월 전 예약이 안전합니다.',
    url: 'https://www.amoritaresort.com/amoritabohol',
    linkedTripId: 'pkg-cebu-kyowon'
  },
  {
    id: 'henann-alona-bohol',
    name: '헤난 리조트 알로나 비치 보홀',
    zone: 'bohol',
    zoneLabel: '보홀 알로나 비치프론트',
    airportTime: '보홀공항 10분 / 항구 30분',
    checkInOut: '15:00 / 12:00',
    beachPool: '6.5ha · 대형 풀 3곳 + 알로나 해변 직결',
    hasVilla: '풀억세스 룸·단독 풀빌라 보유',
    tags: ['알로나 최대 규모', '풀억세스 룸', '비치 직결'],
    roomPick: '프리미어 풀억세스 룸 또는 풀빌라 (테라스에서 바로 대형 수영장 연결)',
    diningSpa: 'Sea Breeze 뷔페, Christina’s, 풀 바 3곳 · Kai 스파',
    budgetBand: '참고 410만~490만 원대 (2인 4박 6일 세부·보홀 패키지 · 확정가 아님)',
    strength: '보홀 팡라오 최대 6.5헥타르 규모로 알로나 비치 정중앙에 맞닿아 있어 발리카삭 호핑 집결·맛집·야간 산책 동선이 압도적으로 편리합니다.',
    caution: '대형 인기 리조트라 체크인 대기·조식 혼잡 시간대가 있으므로 오전 이른 조식이나 풀빌라 전용 조식 구역을 활용하면 쾌적합니다.',
    url: 'https://www.henann.com/bohol/henannalonabeach/',
    linkedTripId: 'pkg-cebu-modetour'
  }
];

export const CEBU_SAMPLE_ITINERARIES = [
  {
    key: 'bohol',
    tabLabel: '코스 A · 세부 2박+보홀 2박 정석',
    staySplit: '세부 막탄 2박 + 보홀 2박 (CEB 왕복)',
    ratio: '휴양 50% · 투어 50%',
    rainSafety: '보통 (6/10 페리 기상 확인)',
    bestFor: '5대 여행사 세부·보홀 4박 6일 표준 패키지',
    title: '세부 막탄 2박 + 보홀 팡라오 2박 4박 6일 패키지 정석 (6/6 일 ~ 6/11 금)',
    summary: '가장 상품 선택지가 넓은 세부 IN/OUT 4박 6일 정석! 막탄 5성 호핑·스파 2박 후 오션젯으로 보홀 입도해 발리카삭·초콜릿힐을 담고 6/10 세부 복귀·0.5박 마사지 후 새벽 귀국',
    days: [
      { day: '1일차 · 6/6(일)', title: '인천 저녁 직항 출발 → 세부(CEB) 도착 · 막탄 체크인', detail: '20~21시 인천 출발(4.5h) → 현지 자정 전후 막탄 공항(T2) 도착 · 패키지 전용 차량 픽업(20~25분) 후 막탄 5성 리조트 1박째 체크인.' },
      { day: '2일차 · 6/7(월)', title: '막탄 리조트 휴양 · 오전 호핑투어 · 커플 스파', detail: '조식 후 오전 08:30 막탄 아일랜드 호핑(올랑고·날루수안 — 스콜 전 맑은 시간대) → 오후 리조트 전용 비치·인피니티풀 휴식 & 5성 커플 스파 → 선셋 디너.' },
      { day: '3일차 · 6/8(화)', title: '오션젯 페리(2h) 보홀 입도 · 팡라오 5성 체크인', detail: '오전 체크아웃 후 세부 Pier 1 이동 → 오션젯 고속페리(2시간 · 비즈니스석 권장 · 겉옷 필수) → 보홀 탁빌라란 도착·전용차량 30분 → 팡라오 리조트(사우스팜/헤난/비그랜드) 체크인 & 알로나 비치 산책.' },
      { day: '4일차 · 6/9(수)', title: '보홀 하이라이트 · 발리카삭 거북이 + 초콜릿힐·로복강', detail: '이른 오전 돌고래 워칭 & 발리카삭 야생 바다거북 호핑 → 오후 초콜릿힐(150 PHP)·타르시어 안경원숭이 보호구역(Corella)·로복강 선상 크루즈(또는 휴식 후 저녁 반딧불이 투어).' },
      { day: '5일차 · 6/10(목)', title: '보홀 체크아웃 → 오션젯 세부 복귀 → 0.5박 마사지·출국', detail: '오전 리조트 수영·12:00 체크아웃 → 오후 오션젯 페리로 세부 복귀(우기 기상 감안해 이른 오후 배편 권장) → 세부 석식·마사지 90분+샤워 0.5박 → 22:30 막탄 공항(T2) 드롭.' },
      { day: '6일차 · 6/11(금)', title: '새벽 직항편 탑승(기내 1박) → 6/11(금) 오전 인천 도착', detail: '01:00~03:00 세부(CEB) 직항 출국 → 기내 1박 후 06:30~08:30 인천국제공항 도착 · 해산 및 순천 귀가.' }
    ]
  },
  {
    key: 'bohol-openjaw',
    tabLabel: '코스 B · 세부IN·보홀OUT 다구간',
    staySplit: '세부 막탄 2박 + 보홀 2박 (다구간)',
    ratio: '휴양 55% · 투어 45%',
    rainSafety: '높음 (귀국일 페리 이동 ZERO)',
    bestFor: '6월 우기 페리 결항 차단 · 이동 피로 최소화',
    title: '세부 IN · 보홀(TAG) OUT 다구간 4박 6일 패키지 (오션젯 편도 1회 · 강력 추천)',
    summary: '오션젯 페리를 편도 딱 1번만 타고 마지막 날 보홀 팡라오 국제공항(TAG)에서 바로 귀국! 6월 우기 귀국일 페리 결항 변수를 없애고 체력을 아끼는 최적 동선',
    days: [
      { day: '1일차 · 6/6(일)', title: '인천 저녁 직항 출발 → 세부(CEB) 입국 · 막탄 체크인', detail: '인천→세부(CEB) 직항 도착 후 패키지 전용 차량으로 막탄 5성 리조트(플랜테이션 베이/샹그릴라 등) 체크인.' },
      { day: '2일차 · 6/7(월)', title: '막탄 5성 비치 호캉스 · 호핑 · 시티/스파 선택', detail: '오전 막탄 산호 비치 스노클링 또는 호핑투어 → 오후 리조트 라군/인피니티풀 휴식 & 커플 스파 → 리조트 선셋 디너.' },
      { day: '3일차 · 6/8(화)', title: '오션젯 편도(2h) 보홀 이동 → 아모리타/사우스팜 체크인', detail: '체크아웃 후 세부 Pier 1에서 오션젯 단 1회 탑승(2시간) → 보홀 입도 후 팡라오 5성 리조트(아모리타/사우스팜 엠갤러리) 체크인 & 여유로운 풀사이드 선셋.' },
      { day: '4일차 · 6/9(수)', title: '보홀 발리카삭 바다거북 · 초콜릿힐 · 반딧불이', detail: '오전 돌고래 워칭·발리카삭 거북이 스노클링 → 오후 초콜릿힐·타르시어·로복강 크루즈 또는 리조트 휴식 후 저녁 반딧불이 체험.' },
      { day: '5일차 · 6/10(목)', title: '보홀 여유 체크아웃 → 보홀 0.5박 스파 → TAG 직항 출국', detail: '페리 복귀 없이 오전 두말루안/알로나 해변·수영장 여유 이용 → 12:00 체크아웃(레이트 체크아웃 상담) → 보홀 마사지·석식 → 보홀 팡라오 공항(TAG, 차로 10~15분) 출국.' },
      { day: '6일차 · 6/11(금)', title: '보홀(TAG) 새벽 직항 → 6/11(금) 오전 인천 도착', detail: '새벽 보홀 팡라오 직항 출발(보홀 공항세 패키지 포함 여부 확인) → 6/11(금) 오전 인천국제공항 도착.' }
    ]
  },
  {
    key: 'bohol-direct',
    tabLabel: '코스 C · 보홀 직항 4박+세부 연계',
    staySplit: '보홀 팡라오 4박 연박/2+2 (TAG 왕복)',
    ratio: '휴양 50% · 투어 50%',
    rainSafety: '최상 (페리·짐 이동 ZERO)',
    bestFor: '오션젯 없이 4박 연박·2+2 + 아래 전용 3테마 가이드',
    title: '보홀 직항(TAG) 4박 6일 완전 코스 (연박/2+2 · 세부 오슬롭 선택 연계)',
    summary: '오션젯 페리 없이 인천(ICN)·부산(PUS)에서 보홀 팡라오(TAG)로 직행! 공항 10~20분 초근접 동선으로 발리카삭·버진아일랜드(2026.02 재개장)·나팔링·초콜릿힐·세부 오슬롭(선택)까지 즐깁니다. 아래 [보홀 직항 완전정복 가이드]에서 3가지 테마별 시간표·리조트 10곳·24시 병원을 확인하세요.',
    days: [
      { day: '1일차 · 6/6(일)', title: '저녁 직항 출발 → 보홀(TAG) 도착 · 리조트 10~20분 체크인', detail: '20:40~21:30 인천(ICN) 또는 부산(PUS) 출발 → 00:30~01:15 보홀(TAG) 도착(무료 eTravel QR). 새벽 도착이므로 6/6(일) 밤 1박째로 체크인 예약 + 사전 픽업(심야 Grab 부족)으로 사우스팜·오션니카·헤난·아모리타 등 체크인.' },
      { day: '2일차 · 6/7(월)', title: '늦잠 호캉스 · 전용 비치 & 알로나 저녁 (선택: 나팔링)', detail: '예식 피로를 푸는 늦잠 조식 → 두말루안·알로나 해변 및 수영장 호캉스 → 알로나 메인로드 환전(공항은 최소 금액만!) · 커플 마사지 · 저녁 맛집(바우·미스트·시사 비스트로 등). 액티브 커플은 오전 나팔링 정어리떼(300 PHP) 추가 가능.' },
      { day: '3일차 · 6/8(화)', title: '돌고래 워칭 · 발리카삭 거북이 · 버진아일랜드(재개장)', detail: '06:00~06:30 출발 돌고래 워칭 → 발리카삭 바다거북·드롭오프 스노클링(스쿠버 일 150명 사전예약) → 버진아일랜드(2026.02.03 재개장: 2시간당 250명 제한·모래톱 상점 금지라 물/간식 지참·산호친화 선크림 필수) → 오후 리조트 낮잠·수영.' },
      { day: '4일차 · 6/9(수)', title: '보홀 육상투어 (초콜릿힐·타르시어·로복강) + 반딧불이', detail: '코렐라 타르시어 보호구역(15:00/15:30 마감) → 맨메이드 포레스트 → 초콜릿힐(150 PHP) → 로복강 선상 크루즈(약 1,000 PHP) → 저녁 로복강 보트/아바탄강 카약 반딧불이. 고래상어는 보홀 릴라(2026.11 재개 추진·먹이금지·사전 확인) 또는 세부 오슬롭 Apekop 페리(06:30→08:00, 편도 1,030 PHP) 연계 선택.' },
      { day: '5일차 · 6/10(목)', title: '오전 나팔링/동굴(선택) → 12시 체크아웃 → 0.5박 → TAG 출국', detail: '오전 나팔링(300 PHP)+히낙다난 동굴(50/125 PHP) 또는 마지막 수영(비행 18~24h 전 스쿠버 금지!) → 12:00 체크아웃 → 모아토 스트립/알투라스/ICM 쇼핑 → 레이트 체크아웃·공항 앞 0.5박 라운지·스파 팩 중 택1 → 22:30~23:30 TAG 도착(카운터 1h 전 마감 · 왼편 공항세 900 PHP 확인 데스크 필수!).' },
      { day: '6일차 · 6/11(금)', title: '새벽 직항편 탑승(기내 1박) → 6/11(금) 오전 한국 도착', detail: '01:30~02:15 보홀(TAG) 새벽 직항 출국(외국인 출국 eTravel 불필요) → 06:55~07:50 인천(ICN) 또는 부산(PUS) 도착 · 순천 귀가.' }
    ]
  },
  {
    key: 'relax',
    tabLabel: '코스 D · 두 섬 풀빌라 럭셔리 호캉스',
    staySplit: '크림슨 풀빌라 2박 + 사우스팜/아모리타 2박',
    ratio: '프라이빗 휴양 80% · 투어 20%',
    rainSafety: '최상 (단독 풀빌라·스파)',
    bestFor: '투어 최소화 · 둘만의 프라이빗 풀빌라·스파',
    title: '세부 크림슨 풀빌라 2박 + 보홀 사우스팜/아모리타 2박 럭셔리 호캉스 4박 6일',
    summary: '패키지 전용 차량·페리 편의는 누리면서 외부 강행군 투어를 줄이고, 세부 풀빌라 2박 + 보홀 5성 해변/절벽 리조트 2박과 스파·미식에 집중하는 NO쇼핑·노옵션 휴양 코스',
    days: [
      { day: '1일차 · 6/6(일)', title: '인천 저녁 직항 출발 → 크림슨 풀빌라 체크인', detail: '막탄 공항 단독 픽업으로 크림슨 프라이빗 풀빌라(허니문 베드 데코·웰컴 와인 사전 요청) 체크인.' },
      { day: '2일차 · 6/7(월)', title: '단독 풀빌라 휴양 · AUM 스파 · 미쉐린 Enye 디너', detail: '외출 없이 풀빌라 수영·3단 인피니티풀 휴식 → 오후 AUM 스파 120분 → Azure 선셋 칵테일 & 미쉐린 선정 Enye 스페인 디너.' },
      { day: '3일차 · 6/8(화)', title: '오션젯 비즈니스석(2h) → 보홀 사우스팜/아모리타 체크인', detail: '전용 차량으로 Pier 1 이동 → 오션젯 2층 비즈니스석으로 보홀 입도 → 두말루안 해변(사우스팜) 또는 알로나 절벽 풀빌라(아모리타) 체크인.' },
      { day: '4일차 · 6/9(수)', title: '오전 발리카삭 단독 호핑 → 오후 보홀 5성 스파·로맨틱 디너', detail: '오전 맑은 시간대만 발리카삭 거북이 스노클링 → 오후 리조트 프라이빗 해변·카바나 휴식 → 오션뷰 로맨틱 허니문 디너.' },
      { day: '5일차 · 6/10(목)', title: '여유 조식·레이트 체크아웃 → 0.5박 스파 → 공항 드롭', detail: '오전 마지막 수영 후 체크아웃 → 세부 복귀(또는 보홀 TAG 다구간 출국) · 전신 마사지+샤워 후 공항 이동.' },
      { day: '6일차 · 6/11(금)', title: '새벽 직항 탑승 → 6/11(금) 오전 인천 도착', detail: '기내 1박 후 6/11(금) 오전 인천공항 도착.' }
    ]
  },
  {
    key: 'city-luxury',
    tabLabel: '코스 E · 보홀 2박+세부 누스타 2박',
    staySplit: '보홀 팡라오 2박 + 세부 시티 누스타 2박',
    ratio: '해양 휴양 50% · 미식/쇼핑 50%',
    rainSafety: '최상 (실내 복합몰 직결)',
    bestFor: '6월 스콜 완벽 대비 · 보홀 바다+미쉐린·쇼핑',
    title: '보홀 팡라오 2박 + 세부시티 누스타(NUSTAR)·TOPS 2박 4박 6일 (우천 완벽 대비)',
    summary: '6월 오후 스콜 변수를 완벽히 분산! 초반 2박은 보홀 청정 바다에서 호핑·자연투어를 즐기고, 후반 2박은 세부시티 5성 복합리조트 누스타에서 실내 명품몰·미쉐린·TOPS 야경으로 마무리',
    days: [
      { day: '1일차 · 6/6(일)', title: '인천 저녁 출발 → 보홀(TAG) 직항 입국 · 리조트 체크인', detail: '보홀 팡라오 도착 후 10~15분 이동, 5성 비치 리조트(헤난/비그랜드/사우스팜) 2박 체크인.' },
      { day: '2일차 · 6/7(월)', title: '보홀 발리카삭 거북이 호핑 + 초콜릿힐·알로나 선셋', detail: '오전 발리카삭 바다거북 스노클링 → 오후 초콜릿힐·타르시어 또는 리조트 비치 휴양 → 알로나 해변 만찬.' },
      { day: '3일차 · 6/8(화)', title: '오션젯 페리(2h) 세부 이동 → 세부시티 누스타(필리) 체크인', detail: '오전 보홀 출발 오션젯(2h)으로 세부 Pier 1 도착 → 차량 15분 세부시티 SRP 5성 복합리조트 누스타 체크인 → 실내 명품몰·SM 씨사이드 구경 & 미쉐린 피그앤팜 디너.' },
      { day: '4일차 · 6/9(수)', title: '세부 역사 유적 · 미쉐린 레촌 · TOPS 360° 야경', detail: '오전 산페드로 요새·산토니뇨 성당 → House of Lechon(미쉐린) 점심 → 아얄라몰 기념품 쇼핑 → 17:30 TOPS 전망대 노을·야경(우천 시 누스타 실내 스파/다이닝).' },
      { day: '5일차 · 6/10(목)', title: '누스타 여유 체크아웃 → CCLEX 막탄 0.5박 스파 → CEB 출국', detail: '12:00 누스타 체크아웃 → CCLEX 대교(30분) 경유 막탄 스파 90분+샤워·짐 패킹 → 22:30 막탄 공항(T2) 드롭.' },
      { day: '6일차 · 6/11(금)', title: '새벽 직항 탑승 → 6/11(금) 오전 인천 도착', detail: '귀국 전날 이미 세부 본섬에 체류해 6월 우기 페리 결항 걱정 0%! 6/11(금) 오전 인천공항 도착.' }
    ]
  }
];

export const CEBU_HOPPING_ISLANDS = [
  {
    island: '올랑고 섬 (Olango)',
    boatTime: '막탄 15~20분',
    highlight: '가장 가까운 산호초·열대어 포인트 · 조류보호구역',
    bestFor: '배멀미가 걱정되거나 짧은 반일 호핑을 원하는 커플',
    note: '막탄에서 가까워 파도 부담이 적고 첫 스노클링 워밍업으로 좋습니다.'
  },
  {
    island: '힐루뚱안 (Hilutungan)',
    boatTime: '막탄 30~40분',
    highlight: '세부 대표 해양보호구역 · 물고기 떼 밀도 최상급',
    bestFor: '열대어 먹이주기 & 투명한 스노클링 사진',
    note: '수심이 다소 깊어(3~10m) 구명조끼 착용 필수 · 오전 맑은 시간대 추천.'
  },
  {
    island: '날루수안 (Nalusuan)',
    boatTime: '막탄 40~50분',
    highlight: '긴 나무 다리(제티) 포토존 · 에메랄드빛 얕은 산호초',
    bestFor: '허니문 인생샷 + 얕은 수심 초보 스노클링',
    note: '선상/리조트 레스토랑 점심 연계가 깔끔해 신혼부부 만족도 1순위 섬입니다.'
  },
  {
    island: '판다논 (Pandanon)',
    boatTime: '막탄 55~70분',
    highlight: '하얀 모래톱(샌드바) · 코티지 그늘막 · 인스타 명소',
    bestFor: '수영보다 백사장 화보·여유로운 해변 피크닉 선호 커플',
    note: '이동 시간이 가장 길어 오후 스콜·너울 예보가 있는 날은 가까운 섬으로 조정하세요.'
  },
  {
    island: '카오하간 (Caohagan)',
    boatTime: '막탄 45~60분',
    highlight: '소박한 원주민 마을 + 즉석 해산물 BBQ(알리망오·성게)',
    bestFor: '현지 섬 분위기와 신선한 해산물 런치 체험',
    note: '해산물 현장 추가 구매 시 반드시 무게·가격을 조리 전 먼저 합의하세요.'
  },
  {
    island: '보홀 발리카삭 (Balicasag)',
    boatTime: '팡라오 알로나 30~45분',
    highlight: '야생 바다거북 100%급 조우 · 수직 산호 절벽(드롭오프)',
    bestFor: '보홀 연계·직항 시 필수 하이라이트 (돌고래·버진아일랜드 동반)',
    note: '환경세·패들보트 가이드비 현장 현금 필수 · 스쿠버는 일 150명(1일 2회) 사전 예약! 연계하는 버진아일랜드(2026.02.03 재개장)는 2시간당 250명 제한·상점 금지(물/간식 지참)·산호친화 선크림 검사가 적용됩니다.'
  }
];

export const CEBU_ATTRACTIONS_INFO = [
  {
    name: 'TOPS 세부 360° 전망대 (Busay 610m)',
    area: '세부시티 부사이',
    hours: '매일 24시간 운영',
    fee: '성인 100 PHP · IT Park(Lane 11) 왕복셔틀+입장 200 PHP',
    tip: '공식 셔틀 07:00~03:00 운행(편도 약 20분). 6월 일몰(18:05) 30분 전 도착하면 노을→야경을 모두 감상!'
  },
  {
    name: '레아 신전 (Temple of Leah)',
    area: '세부시티 부사이',
    hours: '월~목 07:00~20:00 · 금~일 07:00~21:00',
    fee: '성인 평일 120 PHP / 주말 150 PHP (현금)',
    tip: 'TOPS 바로 인근 로마 양식 기념 신전. 주차 약 50 PHP, 편한 신발 권장.'
  },
  {
    name: '시라오 플라워 가든 (Sirao Garden)',
    area: '세부시티 부사이',
    hours: '매일 07:00~18:00',
    fee: '성인 140 PHP (2026.12 인상 기준 · 상업 스냅 별도)',
    tip: '‘작은 암스테르담’ 꽃밭·거대 손 조형물 포토존. 오전 07~09시 또는 16~18시 채광이 가장 예쁩니다.'
  },
  {
    name: '산 페드로 요새 (Fort San Pedro)',
    area: '세부 구시가지 (Pier 1 인근)',
    hours: '매일 08:00~17:00',
    fee: '성인 50 PHP · 학생/어린이 30 PHP',
    tip: '필리핀에서 가장 오래된 스페인 삼각 석조 요새. Pier 1 보홀 페리 전후 가볍게 들르기 좋습니다.'
  },
  {
    name: '마젤란 십자가 & 산토니뇨 성당',
    area: '세부 구시가지',
    hours: '매일 08:00~18:00 (미사 시간 유의)',
    fee: '무료 입장 (헌금 자율)',
    tip: '성당 내부는 민소매·짧은 반바지 출입이 제한되므로 가벼운 숄이나 가디건을 꼭 챙기세요.'
  },
  {
    name: '오슬롭 고래상어 (Tan-awan)',
    area: '세부 최남단 오슬롭',
    hours: '매일 06:00~12:00 (09시 이전 도착 권장)',
    fee: '외국인 스노클링 1,000 PHP + 환경세 100 PHP (오리발 100 PHP)',
    tip: '선크림·접촉·플래시 전면 금지! 막탄 새벽 출발 대신 남부 1~2박 연계를 강력 권장합니다.'
  },
  {
    name: '투말록 폭포 (Tumalog Falls)',
    area: '오슬롭 (고래상어 10~15분)',
    hours: '매일 07:00~16:30',
    fee: '입장료 50 PHP + 진입 오토바이 셔틀 약 100~150 PHP',
    tip: '커튼처럼 떨어지는 에메랄드빛 폭포. 6월 강수량에 따라 수량이 풍부해지는 시기입니다.'
  },
  {
    name: '보홀 초콜릿힐 전망대 (Carmen)',
    area: '보홀 내륙 (팡라오 1.5시간)',
    hours: '매일 08:00~17:00',
    fee: '성인 150 PHP',
    tip: '214개 계단을 올라 1,200여 개 원추형 언덕 파노라마 감상. 한낮 햇볕이 강해 양산·생수 필수.'
  },
  {
    name: '보홀 타르시어 보호구역 (Corella)',
    area: '보홀 코렐라 (공식 윤리 보호구역)',
    hours: '월~토 08:30~15:30 · 일 08:30~15:00',
    fee: '참고 약 170 PHP (현장 변동 확인)',
    tip: '세계 최소 영장류 안경원숭이 서식지. 스트레스 방지를 위해 정숙·플래시 OFF 필수.'
  },
  {
    name: '보홀 로복강 선상 크루즈',
    area: '보홀 로복 (초콜릿힐 동선)',
    hours: '점심 운영 10:30~14:30 (대기 발생 가능)',
    fee: '참고 약 1,000 PHP/인 (선상 뷔페 포함)',
    tip: '정글 강변을 따라 현지 뷔페와 원주민 공연을 즐기는 보홀 육상 투어 핵심 코스입니다.'
  }
];

export const CEBU_TOURS_AND_DINING = {
  tours: [
    {
      name: '막탄 아일랜드 호핑투어 (올랑고·힐루뚱안·날루수안·판다논)',
      area: '막탄 출발 (전용 방카 15~60분)',
      duration: '약 5~6시간 (08:30~14:30)',
      pickup: '막탄 리조트 왕복 픽업 · 단독 보트 강력 추천',
      stamina: '체력 하~중',
      costHint: '참고 2인 단독 약 12만~22만 원대 (섬 수·식사 포함 여부 상이 · 확정가 아님)',
      squallBackup: '6월 오후 스콜을 피해 08:30~09:00 이전 출항 필수. 파도 주의보로 출항 취소 시 전액 환불·일정 변경 조건을 사전 확인하세요.',
      tip: '열대어 먹이주기는 힐루뚱안·올랑고, 인생샷 나무다리·모래톱은 날루수안·판다논이 유명합니다. 선상 망고·구이 및 해양보호구역 입장료 포함 여부를 체크하세요.'
    },
    {
      name: '오슬롭 고래상어 + 투말록 폭포 + 수밀론 샌드바',
      area: '세부 최남단 오슬롭',
      duration: '막탄 당일 12~14시간 / 남부 숙박 시 반일',
      pickup: '막탄 출발 시 새벽 03:00~04:00 픽업',
      stamina: '체력 상 (장거리)',
      costHint: '참고 2인 단독 투어 약 20만~32만 원대 (공식 외국인 스노클링 1,000+100 PHP · 확정가 아님)',
      squallBackup: '고래상어 체험은 오전(06~12시) 한정 운영. 당일치기 피로가 크므로 남부 1~2박 코스에 묶으면 만족도가 훨씬 높습니다.',
      tip: '고래상어 보호 규정상 선크림 바르기 금지·만지기 금지·플래시 촬영 금지입니다. 수밀론 섬 모래톱은 간조 시간에 가장 아름답습니다.'
    },
    {
      name: '모알보알 100만 정어리떼 + 페스카도르 + 바다거북',
      area: '세부 남서부 모알보알 (파낙사마 비치)',
      duration: '오슬롭 연계 종일 또는 남부 1박 반일',
      pickup: '막탄 차량 3~3.5시간 / 남부 숙소 10분',
      stamina: '체력 중',
      costHint: '참고 스노클링 가이드+장비 1인 약 1,000~2,500 PHP대 (단독차량 별도 · 확정가 아님)',
      squallBackup: '파낙사마 비치 바로 앞 얕은 절벽에서 정어리떼·거북이를 볼 수 있어 보트 결항 영향을 상대적으로 덜 받습니다.',
      tip: '구명조끼·오리발·방수 액션캠 대여 가능. 바다거북을 만지거나 진로를 막지 말고 2m 이상 거리를 지켜 촬영하세요.'
    },
    {
      name: '가와산(바디안) 에메랄드 캐녀닝',
      area: '세부 남서부 바디안 (모알보알 30분)',
      duration: '약 3~4시간 (트레킹·점프·짚라인)',
      pickup: '모알보알/오슬롭 투어와 연계',
      stamina: '체력 최상 (액티브)',
      costHint: '참고 1인 약 2,000~3,500 PHP대 (가이드·장비·점심·짚라인 별도 옵션 · 확정가 아님)',
      squallBackup: '폭우 시 계곡 수위 상승으로 안전상 출입 통제될 수 있으므로 비가 잦은 날은 스파·호핑으로 즉시 대체하세요.',
      tip: '발목 고정 아쿠아슈즈·방수팩·장갑 필수. 초반 긴 도보를 줄여주는 짚라인 옵션을 추가하면 체력 부담이 크게 줄어듭니다.'
    },
    {
      name: '보홀 팡라오 해양·육상 투어 (발리카삭 + 초콜릿힐 + 반딧불이)',
      area: '보홀 팡라오 · 타그빌라란',
      duration: '보홀 1~2박 권장 (당일치기는 빠듯함)',
      pickup: '세부 Pier 1 오션젯 고속페리 2시간',
      stamina: '체력 중',
      costHint: '참고 오션젯 왕복 1인 약 1,600~2,400 PHP + 보홀 투어 별도 (확정가 아님)',
      squallBackup: '태풍·강풍 시 페리 지연/결항 변수가 있으므로 귀국 전날 보홀에서 바로 넘어오는 일정은 피하고 최소 하루 전 막탄 복귀를 권장합니다.',
      tip: '발리카삭 거북이 포인트·스쿠버(일 150명 제한)는 사전 예약 필수! 오션젯 실내는 에어컨이 매우 강하니 긴팔 겉옷을 꼭 챙기세요.'
    },
    {
      name: '세부시티 역사 유적 + 시라오 가든 + 레아 신전 + TOPS 360° 야경',
      area: '세부 구시가지 · 부사이 고지대',
      duration: '반일~6시간 (13:00~20:30 추천)',
      pickup: '전용차량 4~8시간 대절 또는 Grab/IT Park TOPS 셔틀',
      stamina: '체력 하',
      costHint: '참고 전용차량 6~8시간 약 3,500~5,500 PHP + 각 입장료 별도 (확정가 아님)',
      squallBackup: '오후 스콜 시 아얄라몰·SM 씨사이드·누스타 실내 쇼핑몰로 바로 피신했다가 비 그친 뒤 TOPS 야경으로 올라가면 완벽합니다.',
      tip: '산페드로 요새·마젤란 십자가·산토니뇨 성당은 민소매·짧은 반바지 출입 제한이 있을 수 있어 가벼운 숄/겉옷을 챙기세요.'
    },
    {
      name: '막탄 해양스포츠 & 선셋 요트 크루즈',
      area: '막탄 마리바고 · 코르도바 해안',
      duration: '1.5~3시간 (패러세일링/제트스키/선셋세일링)',
      pickup: '막탄 리조트 무료 픽업·드롭 (업체별 상이)',
      stamina: '체력 하~중',
      costHint: '참고 패러세일링 2인 약 5,000~7,000 PHP / 선셋 크루즈 별도 (확정가 아님)',
      squallBackup: '강풍·돌풍 시 패러세일링이 중단될 수 있으니 가급적 바람이 잔잔한 오전이나 일몰 직전 기상을 확인해 진행하세요.',
      tip: '호핑투어에 패러세일링·체험 스쿠버다이빙을 콤보로 묶으면 이동 시간을 아낄 수 있습니다. 비행기 탑승 18~24시간 전에는 스쿠버다이빙 금지!'
    },
    {
      name: '막탄 · 세부 허니문 커플 스냅 촬영',
      area: '투숙 리조트 비치·가든·인피니티풀',
      duration: '1~2시간 (골든아워 16:30~17:50 추천)',
      pickup: '작가 리조트 방문 (외부 작가 규정 확인 필수)',
      stamina: '체력 하',
      costHint: '참고 커플 스냅 약 15만~35만 원대 (보정본·외부 반입비 별도 · 확정가 아님)',
      squallBackup: '오후 스콜이 지나간 직후 노을 빛이 가장 드라마틱합니다. 우천 시 리조트 로비·아치 회랑·객실 발코니 촬영으로 전환하세요.',
      tip: '일부 5성 리조트(샹그릴라·크림슨 등)는 외부 상업 사진작가 출입 시 사전 허가나 반입 비용(Day Pass/Photo Fee)을 요구하므로 반드시 사전 확인하세요.'
    }
  ],
  dining: [
    {
      name: '더 피그 앤 팜 (The Pig & Palm)',
      category: 'michelin',
      badge: '⭐ 미쉐린 빕구르망',
      area: '세부시티 비즈니스 파크 MSY 타워',
      hours: '화~일 11:00~23:00 (월 휴무)',
      note: '미쉐린 가이드 필리핀 빕 구르망! 영국 미쉐린 셰프 제이슨 애서튼의 모던 유러피언 타파스·포크 콘피 파인다이닝. 허니문 기념 디너 1순위로 사전 예약 권장.'
    },
    {
      name: '아바세리아 델리 & 카페 (Abaseria)',
      category: 'michelin',
      badge: '⭐ 미쉐린 빕구르망',
      area: '세부시티 카삼바간',
      hours: '월~토 10:00~20:00 · 일 ~19:00',
      note: '미쉐린 가이드 필리핀 빕 구르망! 따뜻한 필리핀 가정식(아도보·훔바)과 앤티크·로컬 델리 소품 숍이 어우러진 감성 공간으로 세부시티 투어 점심에 딱 좋습니다.'
    },
    {
      name: '라사 부사이 (Lasa Busay)',
      category: 'michelin',
      badge: '⭐ 미쉐린 빕구르망',
      area: '세부시티 부사이 고지대 (TOPS 인근)',
      hours: '점심·저녁 (방문 전 최신 영업 확인)',
      note: '미쉐린 가이드 필리핀 빕 구르망! 부사이 산악 전망을 바라보며 모던 필리핀 요리(키닐라우·레촌 벨리)를 즐기는 레스토랑으로 TOPS 야경 코스와 묶기 완벽합니다.'
    },
    {
      name: '하우스 오브 레촌 (House of Lechon)',
      category: 'michelin',
      badge: '⭐ 미쉐린 셀렉티드',
      area: '세부시티 아카시아 본점 (아얄라몰 인근)',
      hours: '매일 10:00~21:00',
      note: '미쉐린 가이드 필리핀 셀렉티드! 세부 대표 요리 카르카르식 통돼지 바비큐(레촌)를 쾌적한 실내에서 맛볼 수 있습니다. 스페셜 레촌 + 시시그 + 갈릭라이스 + 망고 쉐이크 조합 강추.'
    },
    {
      name: '에녜 바이 첼레 곤잘레스 (Enye)',
      category: 'michelin',
      badge: '⭐ 미쉐린 셀렉티드',
      area: '막탄 크림슨 리조트 내',
      hours: '화~일 18:00~22:00 (월 휴무)',
      note: '미쉐린 가이드 필리핀 셀렉티드! 막탄 리조트 안에서 즐기는 수준 높은 모던 스페인 파인다이닝(이베리코·빠에야·타파스). 비투숙객도 사전 예약 방문이 가능합니다.'
    },
    {
      name: '딥 니케이 (DIP Nikkei)',
      category: 'michelin',
      badge: '⭐ 미쉐린 셀렉티드',
      area: '막탄 쉐라톤 리조트 내',
      hours: '디너 운영 (사전 예약 권장)',
      note: '미쉐린 가이드 필리핀 셀렉티드! 페루-일식 니케이 퓨전 다이닝으로 세비체·스시롤·그릴 요리와 세련된 분위기가 신혼부부 디너에 잘 어울립니다.'
    },
    {
      name: '코코 세부 (Coco Cebu)',
      category: 'michelin',
      badge: '⭐ 미쉐린 셀렉티드',
      area: '막탄 푼타엔가뇨 시포트 빌리지',
      hours: '매일 11:00~22:00',
      note: '미쉐린 가이드 필리핀 셀렉티드! 샹그릴라·쉐라톤·두짓타니에서 차량 5~10분 거리라 푼타엔가뇨 투숙 시 가볍게 나가 즐기기 좋은 검증 아시안 다이닝입니다.'
    },
    {
      name: '시알로 세부 (Sialo Cebu)',
      category: 'michelin',
      badge: '⭐ 미쉐린 셀렉티드',
      area: '세부시티 카삼바간 (7A Pres. Laurel St)',
      hours: '화~금 18:00~23:00 · 토~일 런치/디너 (월 휴무)',
      note: '미쉐린 가이드 필리핀 셀렉티드! 세부 현지 식재료를 현대적 테이스팅 코스로 재해석한 하이엔드 파인다이닝. 기념일 만찬 시 사전 예약 필수입니다.'
    },
    {
      name: '마리바고 그릴 (Maribago Grill)',
      category: 'local',
      area: '막탄 마리바고 (제이파크 인근)',
      hours: '매일 10:00~22:00',
      note: '열대 야외 방갈로 좌석에서 포크 바비큐·감바스·치킨·갈릭라이스를 합리적인 가격에 즐기는 막탄 대표 로컬 맛집. 저녁 모기기피제 지참 추천.'
    },
    {
      name: '골드망고 그릴 (Gold Mango Grill)',
      category: 'local',
      area: '막탄 마리바고',
      hours: '점심·저녁 (카톡 사전 예약/드롭 확인)',
      note: '한국인 입맛에 딱 맞는 크랩 로제 파스타·튜나 스테이크·생망고 쉐이크로 유명합니다. 막탄 리조트 무료 픽업/드롭 지원 여부를 예약 시 확인하세요.'
    },
    {
      name: '란타우 플로팅 / 코르도바 (Lantaw)',
      category: 'local',
      area: '막탄 남부 코르도바 해안',
      hours: '매일 11:00~22:00 (일몰 17:30 인기)',
      note: '바다 위 데크에서 세부시티 야경과 선셋을 보며 베이크드 스캘럽(Baked Scallops)·크리스피 파타·깔라만시 주스를 즐길 수 있는 노을 맛집입니다.'
    },
    {
      name: '막탄 3대 리조트 선셋·동굴 바',
      category: 'sunset',
      area: '샹그릴라 · 크림슨 · 쉐라톤',
      hours: '17:00~23:00 (6월 일몰 18:05 전후)',
      note: 'Cowrie Cove(샹그릴라 해변 씨푸드), Azure Beach Club(크림슨 선셋 풀·바), Buhi Cave Bar(쉐라톤 천연 동굴 바)는 비투숙객도 사전 예약 방문 가능한 허니문 낭만 스폿입니다.'
    },
    {
      name: 'TOPS 전망대 다이닝 & 수그보 메르카도 야시장',
      category: 'sunset',
      area: '세부시티 부사이 / IT Park',
      hours: 'TOPS 24시간 / 야시장 목~일 17:00~24:00',
      note: '새 단장한 TOPS 360° 전망대 식당가에서 야경을 보며 식사하거나, IT Park 수그보 메르카도(Sugbo Mercado) 야시장에서 레촌·망고 빙수·꼬치 등 길거리 미식을 한 번에 즐겨보세요.'
    },
    {
      name: '필리핀 로컬 디저트 · 카페 투어',
      category: 'sunset',
      area: '막탄 · 세부시티 전역',
      hours: '상시 (쇼핑몰/리조트)',
      note: '진한 생망고 쉐이크, 연유·우베 아이스크림·팥이 어우러진 빙수 할로할로(Halo-Halo), 필리핀 스페셜티 원두 Bo’s Coffee, 국민 패스트푸드 졸리비(치킨조이+스파게티)까지 가볍게 체험해 보세요.'
    }
  ],
  spaNote: '💆 스파 핵심 팁: 여행 중반 1회는 5성 리조트 시그니처 스파(CHI·AUM·Shine·Namm·Mogambo)에서 힐롯(Hilot) 전통 오일 커플룸으로, 마지막 귀국일 저녁에는 막탄 로컬 스파 0.5박 팩(짐 보관+90~120분 마사지+샤워+공항 무료 드롭)으로 조합하면 예산과 만족도가 가장 높습니다.'
};

export const CEBU_FOOD_DICTIONARY = [
  { name: '레촌 (Cebu Lechon)', taste: '바삭한 껍질 + 허브 향 촉촉한 통돼지', tip: '세부가 필리핀 최고 본고장! 소금간이 강해 갈릭라이스·깔라만시 식초 소스와 곁들이세요.' },
  { name: '시시그 (Pork Sisig)', taste: '뜨거운 철판 위 다진 돼지고기·양파·고추·계란', tip: '깔라만시 즙을 짜고 산미구엘 맥주와 함께 먹으면 최고의 안주 겸 밥도둑입니다.' },
  { name: '베이크드 스캘럽 (Baked Scallops)', taste: '가리비에 버터·마늘·치즈를 올려 구운 요리', tip: '세부 로컬 씨푸드 식당·란타우 필수 메뉴. 1접시 가성비가 좋아 부담 없이 주문하세요.' },
  { name: '감바스 · 갈릭 버터 새우', taste: '올리브오일·마늘·새우 볶음 (빵 또는 밥과 궁합)', tip: '호불호 0% 한국인 최애 메뉴. 덜 짜게 원하면 주문 시 “Less salty, please”를 요청하세요.' },
  { name: '포크 바비큐 & 치킨 이나살', taste: '달콤 짭조름한 숯불 꼬치 & 레몬그라스 치킨', tip: '마리바고 그릴·야시장 대표 메뉴. 붉은 아추에테(Atsuete) 오일을 밥에 살짝 비벼 먹습니다.' },
  { name: '시니강 (Sinigang)', taste: '타마린드 베이스의 새콤·칼칼한 돼지고기/새우 국물', tip: '느끼한 튀김·고기 요리 사이 속을 개운하게 잡아주는 필리핀 대표 국물 요리입니다.' },
  { name: '할로할로 & 생망고 쉐이크', taste: '우베 아이스크림·코코넛 젤리 빙수 & 진한 생망고', tip: '길거리 노점 얼음 대신 리조트·쇼핑몰·검증 카페에서 정수 얼음으로 드시는 게 안전합니다.' },
  { name: '산미구엘 (San Miguel) 4종', taste: 'Pilsen(정통) · Light(가벼움) · Apple(달콤) · Red Horse(강함)', tip: '편의점/마트 1병 약 60~90 PHP! 사과향 산미구엘 애플은 술 약한 분께도 인기입니다.' }
];

export const CEBU_SHOPPING_AND_SPA = {
  spaCompare: [
    {
      title: '✨ 5성 리조트 시그니처 스파',
      places: '샹그릴라 CHI · 크림슨 AUM · 쉐라톤 Shine · 두짓 Namm · 플랜테이션 Mogambo',
      priceHint: '참고 1인 약 4,500~8,500 PHP대 (세금·봉사료 별도 · 확정가 아님)',
      features: '단독 커플 빌라·전용 정원·스팀/자쿠지·필리핀 전통 힐롯(Hilot) 따뜻한 바나나잎/코코넛 오일 트리트먼트. 리조트 투숙 중 하루는 꼭 경험할 만한 허니문 하이라이트입니다.'
    },
    {
      title: '🌙 막탄 로컬 스파 & 0.5박 심야 귀국팩',
      places: '궁스파 · 트리쉐이드 · 카라스파 · 노아스파 · 마리바고 웰니스 스파 등',
      priceHint: '참고 마사지 1인 약 1,200~2,500 PHP / 0.5박+공항드롭 팩 별도 (확정가 아님)',
      features: '12:00 리조트 체크아웃 후 짐 보관 + 마사지 90~120분 + 개별 샤워 + 수면/휴식 + 22:30 MCIA T2 무료 드롭까지 한 번에 해결! 한국에서 카톡 사전 예약 필수.'
    }
  ],
  malls: [
    {
      name: '아얄라 센터 세부 (Ayala Center Cebu)',
      area: '세부 비즈니스 파크 (막탄 40~60분)',
      note: '중앙 야외 테라스 가든이 쾌적한 세부 대표 고급 몰. 지하 메트로 슈퍼마켓 기념품 장보기·공인 환전소·Bo’s Coffee·인기 레스토랑이 모여 있어 반일 코스로 최고입니다.'
    },
    {
      name: 'SM 씨사이드 시티 세부 (SM Seaside)',
      area: '세부시티 SRP (막탄 CCLEX 30분)',
      note: '비사야 최대 규모 초대형 쇼핑몰. 누스타 바로 인근이라 묶기 좋고, 6월 오후 폭우·스콜 시 실내에서 반나절을 쾌적하게 보낼 수 있는 최고의 우천 대안입니다.'
    },
    {
      name: '누스타 몰 (The Mall | NUSTAR)',
      area: '세부시티 SRP (CCLEX 30분)',
      note: '비사야 최초 하이엔드 명품 쇼핑몰·파인다이닝·라운지 복합 공간. 깔끔한 시설과 바다 전망 레스토랑으로 커플 데이트에 잘 어울립니다.'
    },
    {
      name: '막탄 마리나몰 · 뉴타운 · 세이브모어 / 로빈슨 마트',
      area: '막탄 섬 내 (리조트 5~15분)',
      note: '세부시티까지 나가지 않아도 건망고·바나나칩·컵라면·생수·맥주·선크림을 빠르게 살 수 있는 막탄 생활 쇼핑 거점입니다. 마리바고 세이브모어·아일랜드 센트럴 막탄이 특히 편리합니다.'
    },
    {
      name: '카본 마켓 / 타보안 건어물 시장 (로컬 체험)',
      area: '세부 구시가지',
      note: '현지 활기와 저렴한 건어물·망고를 구경할 수 있으나 혼잡하고 소매치기 주의가 필요합니다. 야간 방문은 피하고, 기념품은 위생·포장이 깔끔한 대형 마트를 권장합니다.'
    }
  ],
  souvenirs: [
    { name: '7D / 세부 브랜드 건망고 · 초코망고', tip: '막탄 세이브모어·아얄라 메트로 마트가 공항 면세점보다 훨씬 저렴합니다. 초코 디핑 건망고는 녹지 않게 귀국 직전 구매!' },
    { name: '조비스(JOVY’S) 바나나칩', tip: '바삭하고 달콤해 회사·지인 단체 선물 1순위. 캔/지퍼백 제품이 캐리어 안에서 덜 부서집니다.' },
    { name: '스펀지(Sponge) 초코 크런치 · 필로우 과자', tip: '가볍고 호불호 적은 가성비 간식. 부피가 크므로 대형 마트에서 필요한 만큼만 구매하세요.' },
    { name: '깔라만시 원액 / 꿀 · 퓨레', tip: '액체류이므로 반드시 위탁 수하물로 포장(지퍼백 이중 밀봉)하세요.' },
    { name: '버진 코코넛 오일 · 파파야/노니 비누', tip: '세부 특산 보습·천연 비누. 오일류는 기내 반입 100ml 제한에 걸리므로 위탁 수하물에 넣으세요.' },
    { name: '돈파파(Don Papa) 럼 · 산미구엘 맥주', tip: '필리핀 프리미엄 다크럼 돈파파는 애주가 선물로 인기! 한국 입국 주류 면세(병 수 제한 폐지 · 총 2L 이하 & $400 이하) 한도를 확인하세요.' },
    { name: '세부 진주 · 라탄 백 · 우쿨렐레/기타', tip: '막탄은 전통 기타 공방 거리로도 유명합니다. 아얄라몰 컬투라(Kultura) 매장에서 필리핀 공예품·라탄 소품을 정찰가로 편하게 고를 수 있습니다.' },
    { name: '탕(Tang) 깔라만시·망고 분말 / 커피 원두', tip: '무게 부담이 없고 Bo’s Coffee 필리핀 아라비카 원두는 집에서 신혼여행 여운을 즐기기 좋습니다.' }
  ]
};

export const CEBU_TRANSPORT_AND_COSTS = {
  airlines: [
    {
      group: 'FSC 국적기 (대한항공 · 아시아나)',
      pattern: '인천 저녁(18:30~20:30) 출발 → 세부 자정 전후 도착 / 세부 새벽(01:00~02:30) 출발 → 인천 오전 06:30~08:00 도착',
      note: '기내식·위탁수하물 23kg 기본 포함, 좌석 간격·지연 대응이 안정적이라 허니문 피로도가 가장 낮습니다. 마일리지 적립/발권 여부를 먼저 확인하세요.'
    },
    {
      group: 'LCC 직항 (진에어 · 제주항공 · 티웨이 · 세부퍼시픽)',
      pattern: '인천 저녁/밤(19:00~22:00) 출발 주력 · 일부 오전편 시즌 운항 / 귀국 새벽 01:00~03:00 출발 주력',
      note: '항공권 가성비가 뛰어나 절감 예산으로 리조트 객실을 업그레이드(오션윙·풀빌라)하기 좋습니다. 위탁수하물(15~20kg) 포함 운임인지 결제 전 꼭 확인하세요.'
    },
    {
      group: 'MCIA 막탄-세부 국제공항 터미널 2 (T2)',
      pattern: '국제선 전용 목조 아치 신축 터미널 · 국제선 공항세 항공권 기본 포함 · Plaza Premium Lounge',
      note: '한국행 출국 시 탑승 2.5~3시간 전 도착 권장(심야 편 집중 시간대 수속 대기). 국제선 공항세는 발권 항공권에 포함되며, 출국장 Plaza Premium Lounge는 이용 전 최신 운영 시간을 확인하세요.'
    }
  ],
  airportFlow: [
    '① 착륙 후 입국장 이동 → 사전 발급한 무료 공식 eTravel QR 제시(익스프레스 레인 약 10~30초 통과)',
    '② 입국 심사 → 여권(잔여 6개월+) · 왕복 항공권 · 첫날 리조트 바우처 제시(필요 시)',
    '③ 위탁 수하물 수취 → 컨베이어 벨트 확인(파손·분실 시 출구 나가기 전 항공사 데스크 신고)',
    '④ 세관 통과 → 신고 물품 없으면 그린 채널 통과(현금 50,000 PHP / USD 10,000 초과 시 신고)',
    '⑤ 도착 로비 → 소액 환전·ATM 출금(큰 금액은 시내 몰 환전이 유리) · 사전 eSIM 미설치 시 Globe/Smart 부스',
    '⑥ 출구 밖 픽업존 → 예약 리조트/여행사 영문 이름 피켓 확인 또는 Grab 승차장 안내 표지판 이동'
  ],
  oceanJet: {
    schedule: '세부 Pier 1 → 보홀 Tagbilaran 대표 운항 시각(참고): 06:00 · 07:00 · 08:20 · 09:20 · 10:40 · 11:40 · 13:00 · 14:00 · 15:20 · 16:20 · 17:40 (출발 전 공식 사이트 재확인)',
    classes: 'Tourist Class(실내 냉방, 참고 편도 약 800 PHP + 수수료 70 PHP) / Business Class(2층 넓은 좌석·여유, 참고 편도 약 1,200 PHP + 수수료 80 PHP) — 허니문엔 비즈니스석 추천!',
    fees: '현장 현금 필수: 항구 터미널피 세부 Pier 1 25 PHP · 보홀 Tagbilaran 30 PHP / 대형 캐리어 위탁 약 100 PHP/개 (출항 40~60분 전 체크인 권장)'
  },
  telecom: [
    {
      title: '📶 로밍형 여행 eSIM (가장 추천 · RA 11934 등록 불필요)',
      body: '필리핀 현지 유심은 SIM 등록법(RA 11934)에 따라 여권·숙소 주소 등록이 필요하지만, 한국에서 구매하는 로밍형 여행 eSIM(Globe/Smart 자동 전환 지원 상품)은 등록 절차 없이 세부 착륙 즉시 켜져 가장 간편합니다.'
    },
    {
      title: '📡 Globe vs Smart 권역별 통신 품질',
      body: '막탄·세부시티는 Globe·Smart 모두 4G/5G가 쾌적(Grab·지도·카톡 무리 없음)하며, 보홀 팡라오·알로나 비치도 4G가 안정적입니다. 단, 보홀 초콜릿힐 내륙이나 먼 호핑 섬 해상에서는 간헐적 약신호가 발생하므로 바우처·오프라인 지도를 저장해 두세요.'
    }
  ],
  routes: [
    { route: 'MCIA 공항(T2) ↔ 막탄 리조트 (푼타엔가뇨·마리바고)', time: '15~30분', mode: '리조트/여행사 픽업 또는 Grab Car', cost: '참고 Grab 약 250~450 PHP' },
    { route: '막탄 리조트 ↔ 세부시티 SRP (누스타 · SM 씨사이드)', time: '30~40분', mode: 'Grab Car (CCLEX 대교 경유)', cost: '참고 약 450~700 PHP + CCLEX 통행료 107 PHP' },
    { route: '막탄 리조트 ↔ 세부시티 아얄라몰 · IT Park', time: '40~65분 (퇴근시간 정체)', mode: 'Grab Car 또는 반일 차량 대절', cost: '참고 약 450~750 PHP' },
    { route: '세부 Pier 1 ↔ 보홀 Tagbilaran (오션젯 페리)', time: '약 2시간 (1일 8~11회)', mode: 'OceanJet (Tourist / Business Class)', cost: '편도 참고 800/1,200 PHP + 터미널피 25/30 PHP · 캐리어 ~100 PHP' },
    { route: '막탄 ↔ 남부 오슬롭 · 모알보알', time: '편도 3~4시간', mode: '한국어/현지 단독 전용밴 투어', cost: '참고 2인 단독 투어·차량 포함 약 20만~32만 원대' },
    { route: '세부시티 IT Park ↔ TOPS 전망대 (부사이)', time: '20~35분', mode: 'IT Park 공식 셔틀(Lane 11) 또는 전용차량', cost: '공식 셔틀 왕복+입장료 200 PHP (07:00~03:00 · Grab 하산 어려움)' }
  ],
  currencyGuide: [
    {
      title: '💳 최적 환전 조합 (USD 신권 + 트래블카드)',
      body: '한국에서 페소(PHP)를 전액 환전하면 환율 스프레드가 큽니다. 한국에서 USD 100달러 신권(구겨짐·낙서 없는 2013년 이후 블루밴드)을 준비해 세부 아얄라몰·SM·막탄 공인 환전소에서 바꾸거나, 트래블월렛/트래블로그 카드로 현지 ATM(BPI·BDO·Metrobank 등)에서 PHP를 출금하는 방식이 가장 유리합니다.'
    },
    {
      title: '🏧 ATM 출금 · 카드 결제 실전 팁',
      body: '필리핀 ATM은 1회 출금 시 현지 기기 수수료(보통 250 PHP)가 붙고 1회 한도(10,000 PHP 전후)가 있으므로 한 번에 필요액을 모아서 뽑으세요. 5성 리조트·대형 쇼핑몰·Grab은 카드 결제가 편하지만, 로컬 맛집·마사지·호핑·입장료·팁·항구 터미널피는 현금(소액 20·50·100·500 PHP)이 필수입니다.'
    }
  ],
  localPrices: [
    { item: '편의점 생수(500mL) / 산미구엘 맥주(캔·병)', price: '25~40 PHP / 60~95 PHP', note: '마트(세이브모어)가 리조트 미니바보다 3~5배 저렴' },
    { item: '카페 아메리카노 / 생망고 쉐이크', price: '140~220 PHP / 150~250 PHP', note: 'Bo’s Coffee · 쇼핑몰 카페 기준' },
    { item: '로컬 맛집 2인 식사 (마리바고 그릴·레촌 등)', price: '1,000~1,800 PHP (약 2.5~4.5만 원)', note: '음료 포함 넉넉한 한 끼 기준' },
    { item: '5성 리조트 / 미쉐린 디너 (2인)', price: '3,000~7,000 PHP (약 7.5~17.5만 원)', note: '와인·칵테일 추가 및 10% 봉사료·세금 별도' },
    { item: 'Grab Car 이동 (막탄 내 / 막탄↔시티)', price: '180~350 PHP / 450~750 PHP', note: 'CCLEX 경유 시 통행료 107 PHP 별도 합산' },
    { item: '로컬 스파 마사지 90분 (1인)', price: '1,200~2,200 PHP (약 3~5.5만 원)', note: '0.5박+공항드롭 패키지는 별도 문의' },
    { item: '5성 리조트 시그니처 스파 90분 (1인)', price: '4,500~8,500 PHP (약 11~21만 원)', note: 'CHI·AUM·Shine 등 세금·봉사료 별도' },
    { item: '7D 건망고(200g) / 조비스 바나나칩', price: '230~300 PHP / 150~220 PHP', note: '대형 마트 기준(공항 면세점 대비 대폭 저렴)' }
  ],
  tippingTable: [
    { item: '벨보이 (캐리어 운반)', amount: '50 ~ 100 PHP', note: '객실당 / 짐 개수에 따라 1~2달러 상당' },
    { item: '하우스키핑 (객실 청소)', amount: '50 ~ 100 PHP / 일', note: '매일 아침 베개 위나 탁자에 지폐로 비치' },
    { item: '로컬 마사지 · 스파 테라피스트', amount: '100 ~ 200 PHP / 인', note: '90~120분 기준 (5성 리조트는 10% 봉사료 별도 확인)' },
    { item: '호핑투어 헬퍼 · 보트 스태프', amount: '100 ~ 200 PHP / 인', note: '단독 보트에서 사진 촬영·케어가 훌륭했을 때' },
    { item: '전용 차량 기사님 (반일~종일)', amount: '200 ~ 500 PHP / 일', note: '남부 장거리(오슬롭·모알보알) 종일 운행 시 300~500 PHP' },
    { item: '레스토랑 · 카페', amount: '영수증 Service Charge 확인', note: '대부분 10% 봉사료가 이미 포함! 포함 시 잔돈 정도만, 미포함 시 5~10%' }
  ],
  dailyBudgetGuide: [
    { tier: '라이트 (3NO·풀포함 패키지 기준)', estimate: '2인 4박 6일 추가 약 35만~55만 원 (확정가 아님)', detail: '가이드팁 포함(노팁) 가정 · 자유 간식·매너팁·항구/수하물비·기념품 소량' },
    { tier: '밸런스 (표준 세부·보홀 패키지)', estimate: '2인 4박 6일 추가 약 65만~95만 원 (확정가 아님)', detail: '가이드/기사 경비(2인 USD 120) + 자유 디너 2회 + 선택 스파/마사지 + 오션젯 업그레이드 + 기념품' },
    { tier: '럭셔리 (반자유·파인다이닝 추가)', estimate: '2인 4박 6일 추가 약 110만~160만 원 (확정가 아님)', detail: '5성 커플 스파 + 미쉐린/오션뷰 로맨틱 디너 + 단독 요트/스냅 업그레이드 + 쇼핑' }
  ]
};

export const CEBU_SAFETY_AND_EMERGENCY = {
  weatherCloth: [
    {
      title: '🌦️ PAGASA 공식 6월 세부·보홀 기후 · 일출/일몰',
      body: '세부·보홀은 필리핀 기상청(PAGASA) 제3기후형으로 6월 평균 26~31℃(체감 34~38℃), 월평균 강수량 약 180.7mm입니다. 6월 일출은 05:21~05:24, 일몰은 18:02~18:08(낮 12.7시간)이며 오후 늦게 30~60분 스콜이 지나간 뒤 맑아지는 패턴이 잦습니다.'
    },
    {
      title: '👗 6월 세부·보홀 옷차림 · 스콜/오션젯 냉방 대처',
      body: '한낮은 통풍 좋은 린넨·반팔·원피스와 자외선 차단 모자·선글라스가 필수지만, 세부↔보홀 오션젯 페리(2시간)·공항·쇼핑몰은 냉방이 매우 강하므로 얇은 긴팔 가디건이나 바람막이를 항상 기내·배낭에 챙기세요.'
    }
  ],
  safetyRules: [
    {
      title: '💧 수질 · 물갈이 예방',
      body: '필리핀 수돗물은 석회질과 불순물이 있어 음용 금지! 양치도 민감하면 생수로 하고, 샤워기 필터를 챙기면 피부·모발 트러블을 크게 줄일 수 있습니다. 로컬 노점 얼음은 피하고, 리조트·대형 식당 정수 얼음 위주로 드세요.'
    },
    {
      title: '🦟 뎅기열 모기 · 해양 안전',
      body: '6월 우기 초입에는 뎅기열 매개 모기 활동이 늘어나므로 보홀 야외 투어(초콜릿힐·반딧불이)·야외 식당 방문 시 DEET/이카리딘 모기기피제를 꼭 뿌리세요. 스노클링 시 아쿠아슈즈·래시가드를 착용하고, 귀국 비행 18~24시간 전에는 스쿠버다이빙을 피하세요.'
    },
    {
      title: '🚕 이동 안전 · 사기 예방 · 법규',
      body: '패키지 외 자유 이동 시 세부에서는 Grab 앱, 보홀 알로나에서는 리조트 셔틀이나 사전 합의된 툭툭(트라이시클)을 이용하세요. 가짜 유료 eTravel 사이트·길거리 사설 환전·해외 카지노 도박(우리 형법 처벌 대상)을 주의하세요.'
    }
  ],
  koreaCustoms: [
    { item: '기본 여행자 면세 한도 (1인)', rule: '미화 USD 800 이하', note: '면세점 + 현지 쇼핑 합산 기준(초과 시 자진신고 30% 감면)' },
    { item: '주류 면세 한도 (1인 · 2025년 개정)', rule: '병 수 제한 폐지 · 총 2L 이하 & USD 400 이하', note: '돈파파 럼·와인 등 용량 2L와 400달러만 지키면 병 수 무관 면세!' },
    { item: '담배 · 향수 별도 면세 (1인)', rule: '담배 1보루(200개비) · 향수 100mL 이하', note: '전자담배·액상도 별도 면세 수량 기준 적용' },
    { item: '한국 입국 반입 금지 · 검역 주의', rule: '생망고 등 생과일 · 육가공품(레촌·소시지·육포) 반입 금지', note: '건망고·바나나칩·밀봉 과자는 가능, 생과일·육류 적발 시 과태료 주의!' }
  ],
  emergencyContacts: [
    {
      name: '🇰🇷 주세부 대한민국 분관 (평일 08:30~17:00)',
      phone: '+63-32-231-1516',
      detail: '12F Chinabank Corporate Center, Samar Loop, Cebu Business Park, Cebu City (아얄라몰 인근) · 세부·보홀 관할 여권 분실·영사 조력',
      mapQuery: 'Chinabank Corporate Center, Samar Loop, Cebu Business Park, Cebu City'
    },
    {
      name: '🚨 주세부 분관 24시간 긴급전화 (근무시간 외)',
      phone: '+63-917-808-3907',
      detail: '강력 사건·사고·여권 긴급 분실 등 야간/주말 위급 상황 전용 · 외교부 24시 영사콜센터 +82-2-3210-0404'
    },
    {
      name: '🚓 필리핀 통합 긴급신고 (경찰·소방·구급)',
      phone: '911 (적십자 143)',
      detail: '현지 휴대폰·호텔 내선에서 즉시 연결 · 영어 통화 (패키지 가이드 및 리조트 프런트 동시 도움 요청 권장)'
    },
    {
      name: '🏥 막탄 최인접 24시간 응급실 · ARC Hospitals',
      phone: '+63-32-260-9189',
      detail: 'Agus / Sitio Malinao Rd, Lapu-Lapu City, Mactan (마리바고·크림슨 인근 24시간 ER)',
      mapQuery: 'ARC Hospitals, Lapu-Lapu City, Mactan'
    },
    {
      name: '🏥 세부 최대급 종합병원 · Chong Hua Hospital Mandaue',
      phone: '+63-32-233-8000',
      detail: 'Mantawi Int’l Drive, Mandaue City (24시간 ER · Fuente 본원 +63-32-255-8000 · 영문 보험청구용 진단서/영수증 발급)',
      mapQuery: 'Chong Hua Hospital Mandaue, Mantawi International Drive, Mandaue City'
    },
    {
      name: '🏥 세부시티 대학병원 · Cebu Doctors’ University Hospital',
      phone: '+63-32-255-5555',
      detail: 'Osmeña Blvd, Cebu City (24시간 ER · 대표 +63-32-253-7511 · 막탄 Mactan Doctors’ +63-32-236-0000)',
      mapQuery: 'Cebu Doctors University Hospital, Osmena Blvd, Cebu City'
    }
  ],
  phrases: [
    { phrase: 'Maayong buntag / hapon / gabii', pron: '마아용 분탁 / 하폰 / 가비이', meaning: '안녕하세요 (아침 / 오후 / 저녁 · 세부·보홀 공통 비사야 인사)' },
    { phrase: 'Salamat kaayo!', pron: '살라맛 카아요!', meaning: '정말 감사합니다! (세부·보홀 현지인이 가장 좋아하는 표현)' },
    { phrase: 'Palihug', pron: '팔리훅', meaning: '부탁합니다 / 제발요 (Please)' },
    { phrase: 'Lami kaayo!', pron: '라미 카아요!', meaning: '정말 맛있어요! (식당에서 칭찬할 때)' },
    { phrase: 'Tagpila ni?', pron: '탁필라 니?', meaning: '이거 얼마예요? (기념품·시장)' },
    { phrase: 'We are on our honeymoon!', pron: '위 아 온 아워 허니문', meaning: '저희 신혼여행 왔어요! (체크인·식당 환대 포인트)' },
    { phrase: 'Could we request a late check-out or luggage storage?', pron: '레이트 체크아웃 / 러기지 스토리지', meaning: '레이트 체크아웃이나 짐 보관 가능할까요?' },
    { phrase: 'Please turn on the meter / We will use Grab.', pron: '턴 온 더 미터', meaning: '미터기 켜 주세요 / 그랩을 이용할게요.' },
    { phrase: 'No ice, please. Bottled water only.', pron: '노 아이스, 보틀드 워터 온리', meaning: '얼음 빼 주시고 생수로 주세요.' },
    { phrase: 'Less salty, please. / Is service charge included?', pron: '레스 솔티 / 서비스 차지 인클루디드', meaning: '덜 짜게 해 주세요. / 봉사료가 포함되어 있나요?' },
    { phrase: 'Lighter / Stronger pressure, please.', pron: '라이터 / 스트롱거 프레셔 플리즈', meaning: '(마사지 시) 조금 약하게 / 조금 세게 해 주세요.' },
    { phrase: 'Please call a doctor / Take us to the nearest hospital.', pron: '콜 어 닥터 / 니어리스트 호스피털', meaning: '의사를 불러 주세요 / 가장 가까운 병원으로 가 주세요.' }
  ]
};

export const CEBU_BOOKING_TIMELINE = [
  {
    id: 'cebu-rm-d180',
    stage: 'D-180 ~ D-120',
    title: '5대 여행사 세부·보홀 4박 6일 패키지 비교 & 선점',
    detail: '2027-06-06(일) 출발 ~ 06-11(금) 도착 4박 6일 일정으로 하나투어·모두투어·인터파크·노랑풍선·교원투어 견적을 비교하세요. 세부IN/보홀OUT 다구간 가능 여부와 샹그릴라·크림슨·사우스팜·아모리타 객실을 우선 확인합니다.'
  },
  {
    id: 'cebu-rm-d90',
    stage: 'D-90 ~ D-60',
    title: '패키지 조건 확정 · NO쇼핑/노옵션·오션젯 좌석 체크',
    detail: '계약서에 리조트 확정명, 가이드·기사 경비(USD 60/인 또는 노팁), 쇼핑센터 횟수, 발리카삭·초콜릿힐 포함 여부, 오션젯 비즈니스석 업그레이드와 허니문 특전(청첩장 제출 기한)을 서면으로 확정하세요.'
  },
  {
    id: 'cebu-rm-d30',
    stage: 'D-30',
    title: '여권 유효기간 · 여행자보험 · 통신(eSIM) · Grab 준비',
    detail: '여권 잔여 유효기간 6개월+ 재확인, 패키지 포함 여행자보험 보장 한도 점검(필요 시 개별 보강), Globe/Smart eSIM 구매, Grab 앱 카드 등록 완료.'
  },
  {
    id: 'cebu-rm-d14',
    stage: 'D-14 ~ D-7',
    title: '여행사 확정서 수령 · 6/10 0.5박 동선·가이드 연락처 확인',
    detail: '출발 1~2주 전 확정 일정표·이티켓·바우처·현지 가이드 비상연락처를 받아 오프라인 저장하고, 6/10(목) 마지막 날 체크아웃 후 마사지 0.5박+공항 드롭 동선을 최종 점검하세요.'
  },
  {
    id: 'cebu-rm-d3',
    stage: 'D-3 (출발 72시간 이내)',
    title: '무료 공식 eTravel 등록 · 환전(USD/PHP) · 짐 싸기 최종 점검',
    detail: '반드시 무료 공식 사이트(etravel.gov.ph)에서 입국·세관 통합 QR 발급 후 스크린샷 저장(외국인 출국 시 불필요)! 가이드 경비용 달러(해당 시)·소액 페소·오션젯용 가디건·멀미약·샤워기 필터 점검.'
  },
  {
    id: 'cebu-rm-depart',
    stage: '출발 당일 · 6/6(일)',
    title: '인천공항 저녁 출국 → 세부(CEB)/보홀(TAG) 도착 · 가이드 미팅',
    detail: '보조배터리·여권·eTravel QR·확정서·가디건은 기내 반입. 공항 출구에서 여행사 피켓·가이드 미팅 후 전용 차량으로 리조트 체크인.'
  }
];

export const CEBU_PRACTICAL_GUIDE = {
  flights: '2027-06-06(일) 저녁 출발 → 현지 4박(6/6~6/10 체크아웃) → 6/10 밤~6/11 새벽 귀국편(기내 1박) → 6/11(금) 오전 도착하는 4박 6일 표준 패턴입니다. 인천↔세부(CEB) 왕복(약 4.5h · 시차 -1h)이 가장 많고, 세부 IN·보홀(TAG) OUT 다구간이나 보홀(TAG) 직항(인천 4.5~5h / 부산 김해 4.3h · LCC 중심, 에어서울 중단·진에어 2026.10 일시중단 이슈 공식 재확인 필수)을 고르면 6월 우기 귀국일 페리 변수를 없앨 수 있습니다.',
  lastDayTimeline: [
    '12:00 리조트 체크아웃 (짐 패키지 차량 적재 또는 레이트 체크아웃 옵션 적용)',
    '12:30~15:30 [세부 OUT 시] 오션젯 고속페리 세부 복귀 (6월 우기 기상 감안해 이른 오후 배편 권장) / [보홀 TAG OUT 시] 팡라오 카페·해변 여유 휴식',
    '16:00~18:00 기념품 쇼핑(건망고·바나나칩 · 보홀은 모아토/알투라스/ICM) 및 패키지 포함 석식 또는 자유 디너',
    '18:30~21:30 마사지 90~120분 + 샤워 (보홀 TAG는 공항 맞은편 민간 0.5박 라운지도 가능) · 편한 옷 갈아입기·짐 최종 패킹',
    '22:00~23:00 막탄 공항(MCIA T2) 또는 보홀 팡라오 공항(TAG) 드롭 (2.5~3h 전 · TAG는 체크인 후 왼편 공항세 900 PHP 확인 데스크 필수!)',
    '01:00~03:00 새벽 직항편 탑승(기내 1박) → 6/11(금) 오전 06:30~08:30 인천·부산 도착'
  ],
  essentials: [
    {
      title: '🛂 30일 무비자 & 무료 공식 eTravel (외국인 입국 필수 · 출국 불필요)',
      body: '한국 여권은 30일 무비자(여권 잔여 6개월+ · 왕복항공권 필수). 도착 72시간 이내 무료 공식 사이트(etravel.gov.ph)에서 입국·세관 통합 QR을 발급해 캡처하세요. 공식 FAQ 기준 외국인 출국 시에는 eTravel 등록이 불필요합니다(사기 유료 대행 주의!).'
    },
    {
      title: '📦 필리핀 입국 세관 & 한국 귀국 면세 한도',
      body: '필리핀 입국 시 페소 50,000 PHP 또는 외화 USD 10,000 초과 소지 시 세관 신고 필수. 한국 귀국 시 기본 면세 USD 800, 주류는 병 수 제한 폐지(총 2L 이하 & $400 이하), 담배 1보루·향수 100mL이며 생망고·육가공품은 반입 금지입니다.'
    },
    {
      title: '✈️ 세부(CEB) vs 보홀(TAG) 공항세 & 라운지',
      body: '막탄-세부 국제공항(CEB) 국제선 공항세는 항공권 발권 시 기본 포함됩니다. 보홀 팡라오 국제공항(TAG · 2025.06 Aboitiz 인수) 국제선 출국 공항세는 2026 기준 1인 900 PHP(국내선 350 PHP · 2026.04 CAAP 인하 미적용)입니다. e-ticket에 포함돼 있더라도 체크인 후 왼편 공항세 확인 데스크에서 탑승권 도장·티켓을 부착받아야 하며, 출국장 외부(도보 3~5분)에 민간 0.5박 라운지가 운영됩니다.'
    },
    {
      title: '🔌 전압 · 콘센트 · 통신(eSIM) · Grab',
      body: '전압은 한국과 같은 220V·60Hz이나 구형 11자(A형) 콘센트가 많아 멀티어댑터 2개 지참을 권장합니다. 로밍형 여행 eSIM(Globe/Smart 겸용·SIM 등록 불필요)과 한국에서 카드 등록을 마친 Grab 앱이 자유 시간 이동의 핵심입니다.'
    },
    {
      title: '⛴️ 보홀 오션젯 고속페리 좌석 · 터미널피 · 수하물',
      body: '세부 Pier 1↔보홀 탁빌라란 고속페리는 약 2시간 소요(출항 1시간 전 도착·30분 전 마감). 2층 비즈니스석(에어컨 강하므로 가디건 필수)이 쾌적하며, 항구 터미널피(25/30 PHP)와 대형 캐리어 위탁비(50~100 PHP) 패키지 포함 여부를 확인하세요.'
    },
    {
      title: '🌦️ 6월 PAGASA 기후 · 일출/일몰 & 우기 대책',
      body: '6월 세부·보홀(평균 26~31℃ · 180.7mm · 일출 05:22 / 일몰 18:05)은 오후 짧은 스콜이 잦아 해양 투어는 오전 출발이 유리합니다. 생수 음용·샤워기 필터·모기기피제·배멀미약을 꼭 챙기세요.'
    }
  ],
  officialLinks: [
    ['필리핀 공식 eTravel (무료)', 'https://etravel.gov.ph/'],
    ['주세부 대한민국 분관 (영사/안전)', 'https://overseas.mofa.go.kr/ph-cebu-ko/index.do'],
    ['미쉐린 가이드 세부 공식 목록', 'https://guide.michelin.com/ph/en/central-visayas/restaurants'],
    ['필리핀 기상청 PAGASA', 'https://www.pagasa.dost.gov.ph/'],
    ['막탄-세부 국제공항 (MCIA)', 'https://mactancebuairport.com/'],
    ['보홀 오션젯 고속페리 (OceanJet)', 'https://www.oceanjet.net/'],
    ['총화 종합병원 (Chong Hua)', 'https://chonghua.com.ph/'],
    ['필리핀 관광부 한국사무소', 'https://philippinetourism.co.kr/']
  ]
};

export const CEBU_AGENCY_QUESTIONS = [
  '2027-06-06(일) 출발 ~ 06-11(금) 도착 4박 6일 일정에서 6/10(목) 심야 귀국편 전까지 레이트 체크아웃 또는 마사지 0.5박(짐 보관+샤워+공항 드롭)이 포함되나요?',
  '세부 IN · 보홀(TAG) OUT 다구간 항공 조합(오션젯 편도 1회)으로 진행 가능한가요? 세부 왕복 시 6/10 우기 페리 결항·지연 대처 규정이 어떻게 되나요?',
  '안내된 패키지 요금에 4박 6일 가이드·기사 경비(통상 1인 USD 60), 유류할증료, 세부(CEB)/보홀(TAG) 공항세가 모두 포함되어 있나요?',
  '완전 NO쇼핑·노옵션 상품인가요? 쇼핑센터 방문 횟수와 현지 선택관광(발리카삭·초콜릿힐·반딧불이·스파) 기본 포함 범위를 서면으로 확인하고 싶습니다.',
  '세부↔보홀 오션젯 고속페리 좌석이 투어리스트석인지 비즈니스석인지, 항구 터미널피(25/30 PHP)와 대형 캐리어 위탁비가 포함되어 있나요?',
  '세부 막탄(샹그릴라·크림슨 풀빌라·쉐라톤 등)과 보홀(사우스팜 엠갤러리·아모리타·헤난·비그랜드 등) 숙소가 동급 대체가 아닌 지정 확정인가요?',
  '우리 커플 단독 차량·가이드(우리끼리) 행사인지, 다른 팀 조인 단체 행사인지와 최소 출발 인원(모객 미달 시 취소 기준)을 알려 주세요.',
  '허니문 특전(베드 데코·와인·케이크·커플 스파 업그레이드) 적용을 위한 청첩장 제출 기한과 영문/국문 조건이 어떻게 되나요?',
  '6월 오후 스콜·강풍으로 막탄 호핑이나 보홀 발리카삭 투어가 취소될 경우 환불 또는 실내 마사지·시티투어 대체 규정이 명시되어 있나요?',
  '항공 발권 전·후 취소 및 날짜 변경 시 무료 취소 마감일(D-며칠)과 국외여행표준약관 대비 특별약관 위약금 기준을 서면으로 받을 수 있나요?'
];

export const CEBU_PRINT_CONFIG = {
  title: '🇵🇭 세부 · 보홀 4박 6일 패키지 신혼여행 가이드',
  subtitle: '2027-06-06(일) 출발 ~ 2027-06-11(금) 도착 · 4박 6일 · 세부+보홀 패키지 · 성인 2인 기준',
  itineraries: CEBU_SAMPLE_ITINERARIES,
  lastDayTitle: '6/10(목) 심야 귀국 마지막 날 타임라인 (오션젯 복귀/TAG 출국 · 0.5박 마사지 동선)',
  lastDayTimeline: CEBU_PRACTICAL_GUIDE.lastDayTimeline,
  essentials: CEBU_PRACTICAL_GUIDE.essentials,
  emergencyContacts: CEBU_SAFETY_AND_EMERGENCY.emergencyContacts,
  bookingTimeline: CEBU_BOOKING_TIMELINE,
  questions: CEBU_AGENCY_QUESTIONS,
  footerNote: '※ 모든 참고 예산·입장료·요금은 2026-12 기준 안내(확정가 아님)이며 항공·패키지 조건·입국(eTravel)·관세 규정은 계약·출발 전 공식 사이트와 확정서에서 최종 재확인하세요.'
};

export function buildCebuPrintSheetData(itineraryKey = 'bohol') {
  return buildDestinationPrintSheetData(CEBU_PRINT_CONFIG, itineraryKey);
}

const VALID_TABS = ['resorts', 'itineraries', 'tours', 'dining', 'transport', 'safety', 'checklist'];

let activeTab = 'resorts';
let resortZoneFilter = 'all';
let resortAttrFilter = 'all';
let resortSortBy = 'recommended';
let resortViewMode = 'table';
let routeMapExpanded = false;
let diningCategoryFilter = 'all';
let selectedItineraryKey = 'bohol';
let courseCSummaryExpanded = false;
let stickySearchOpen = false;
let guideSearchQuery = '';
let deepOpen = true;
let lastAutoOpenState = false;
const subDrawerOpenState = {
  zones: false,
  cebuVsBohol: false,
  hopping: false,
  attractions: false,
  food: false,
  spa: false,
  shopping: false,
  airport: false,
  routes: true,
  prices: false,
  customs: false,
  weather: false,
  phrases: false
};

let stickyNavWatchInstalled = false;
let stickyNavRaf = 0;
function syncCebuStickyNavState() {
  stickyNavRaf = 0;
  if (typeof document === 'undefined') return;
  const nav = document.querySelector('.cebu-sticky-nav');
  if (!nav) return;
  const headerH = parseFloat(getComputedStyle(document.documentElement).getPropertyValue('--site-header-h')) || 0;
  const wasStuck = nav.classList.contains('is-stuck');
  const top = nav.getBoundingClientRect().top;
  const stuck = window.scrollY > 0 && top <= headerH + (wasStuck ? 4 : 2);
  nav.classList.toggle('is-stuck', stuck);
}
function scheduleCebuStickyNavSync() {
  if (typeof window === 'undefined' || stickyNavRaf) return;
  stickyNavRaf = window.requestAnimationFrame(syncCebuStickyNavState);
}
function installCebuStickyNavWatch() {
  if (stickyNavWatchInstalled || typeof window === 'undefined') return;
  stickyNavWatchInstalled = true;
  window.addEventListener('scroll', scheduleCebuStickyNavSync, { passive: true });
  window.addEventListener('resize', scheduleCebuStickyNavSync, { passive: true });
}

function parseResortMinBudgetMan(r) {
  const m = String(r?.budgetBand || '').match(/(\d+)만/);
  return m ? Number(m[1]) : 9999;
}

function parseResortMaxAirportMin(r) {
  const txt = String(r?.airportTime || '');
  if (txt.includes('오션젯') || txt.includes('보홀공항')) return 150;
  const nums = txt.match(/\d+/g);
  return nums && nums.length ? Math.max(...nums.map(Number)) : 99;
}

export function filterAndSortCebuResorts({ zone = 'all', attr = 'all', sort = 'recommended' } = {}) {
  let list = zone === 'all' ? [...CEBU_RESORT_CATALOG] : CEBU_RESORT_CATALOG.filter(r => r.zone === zone);
  if (attr === 'villa') list = list.filter(r => /풀빌라/.test(r.hasVilla || ''));
  else if (attr === 'beach') list = list.filter(r => /비치|해변/.test(r.beachPool || '') && !/전용 비치 없음/.test(r.hasVilla || ''));
  else if (attr === 'near30') list = list.filter(r => parseResortMaxAirportMin(r) <= 30);
  if (sort === 'budget') list.sort((a, b) => parseResortMinBudgetMan(a) - parseResortMinBudgetMan(b));
  else if (sort === 'airport') list.sort((a, b) => parseResortMaxAirportMin(a) - parseResortMaxAirportMin(b));
  return list;
}

export function buildCebuDDayProgress(todayIso = '', checkedIds) {
  const departIso = '2027-06-06';
  const baseIso = todayIso || new Intl.DateTimeFormat('sv-SE', { timeZone: 'Asia/Seoul' }).format(new Date());
  const departMs = Date.parse(`${departIso}T00:00:00+09:00`);
  const todayMs = Date.parse(`${baseIso}T00:00:00+09:00`);
  const daysLeft = Number.isFinite(todayMs) ? Math.ceil((departMs - todayMs) / 86400000) : 180;
  const milestones = [
    { id: 'cebu-rm-d180', stage: 'D-180', label: '패키지·객실 선점', maxDays: 9999, minDays: 91 },
    { id: 'cebu-rm-d90', stage: 'D-90', label: 'NO쇼핑·오션젯 확정', maxDays: 90, minDays: 31 },
    { id: 'cebu-rm-d30', stage: 'D-30', label: '여권·eSIM·Grab', maxDays: 30, minDays: 15 },
    { id: 'cebu-rm-d14', stage: 'D-14', label: '확정서·6/10 0.5박', maxDays: 14, minDays: 4 },
    { id: 'cebu-rm-d3', stage: 'D-3', label: '무료 eTravel QR', maxDays: 3, minDays: 1 },
    { id: 'cebu-rm-depart', stage: '6/6 출발', label: '인천→세부·보홀', maxDays: 0, minDays: -999 }
  ];
  const tracking = Array.isArray(checkedIds);
  const checked = new Set(tracking ? checkedIds : []);
  const steps = milestones.map(m => {
    let dateStatus = 'upcoming';
    if (daysLeft < m.minDays) dateStatus = 'done';
    else if (daysLeft <= m.maxDays) dateStatus = 'current';
    let status = dateStatus;
    if (tracking) {
      if (checked.has(m.id)) status = 'checked';
      else if (dateStatus === 'done') status = 'overdue';
    }
    return { ...m, status, dateStatus };
  });
  const current = steps.find(s => s.dateStatus === 'current') || steps[0];
  const doneCount = steps.filter(s => checked.has(s.id)).length;
  const overdueCount = steps.filter(s => s.status === 'overdue').length;
  return { departIso, daysLeft, current, steps, doneCount, overdueCount, total: steps.length };
}

export function setCebuActiveTab(tabKey = 'resorts') {
  if (VALID_TABS.includes(tabKey)) activeTab = tabKey;
}

export function getCebuActiveTab() {
  return activeTab;
}

export function openBoholDirectGuide(subTab = 'courses', variant = '') {
  activeTab = 'itineraries';
  selectedItineraryKey = 'bohol-direct';
  openBoholDirectGuideState(subTab, variant);
  deepOpen = true;
}

export function getBoholDirectState() {
  const ui = getBoholUiState();
  return { subTab: ui.boholSubTab, variant: ui.boholCourseVariant, resortArea: ui.boholResortArea, selectedItineraryKey };
}

export function searchCebuEncyclopedia(query = '') {
  const q = String(query || '').trim().toLocaleLowerCase();
  if (!q) return [];
  const tokens = q.split(/\s+/).filter(Boolean);
  const hit = text => {
    const lower = String(text || '').toLocaleLowerCase();
    return tokens.every(tok => lower.includes(tok));
  };
  const out = [];
  const push = (tab, badge, title, detail, drawerKey = '', extra = null) => {
    const titleLower = String(title || '').toLocaleLowerCase();
    const primaryTitle = titleLower.replace(/\([^)]*\)/g, ' ');
    const score = tokens.every(tok => primaryTitle.includes(tok))
      ? 3
      : (tokens.every(tok => titleLower.includes(tok)) ? 2 : 1);
    out.push({ tab, badge, title, detail, drawerKey, score, ...(extra || {}) });
  };

  for (const r of CEBU_RESORT_CATALOG) {
    if (hit(`${r.name} ${r.zoneLabel} ${r.tags.join(' ')} ${r.roomPick} ${r.diningSpa} ${r.strength} ${r.beachPool}`)) {
      push('resorts', `🏨 리조트 · ${r.zoneLabel}`, r.name, `${r.airportTime} · ${r.beachPool}`);
    }
  }
  for (const p of CEBU_BOHOL_PACKAGE_PATTERNS) {
    if (hit(`${p.badge} ${p.title} ${p.route} ${p.pros} ${p.caution} 패키지 다구간 보홀`)) {
      push('itineraries', '📦 4박6일 패턴', p.title, p.route);
    }
  }
  for (const it of CEBU_SAMPLE_ITINERARIES) {
    const dayHay = it.days.map(d => `${d.title} ${d.detail}`).join(' ');
    if (hit(`${it.tabLabel} ${it.title} ${it.summary} ${dayHay} 4박6일 패키지`)) {
      push('itineraries', '🗓️ 4박6일 코스', it.title, it.summary);
    }
  }
  for (const cp of CEBU_PACKAGE_CHECKPOINTS) {
    if (hit(`${cp.label} ${cp.detail} 패키지 체크 가이드팁 노쇼핑 노옵션`)) {
      push('checklist', '✅ 패키지 체크', cp.label, cp.detail);
    }
  }
  for (const t of CEBU_TOURS_AND_DINING.tours) {
    if (hit(`${t.name} ${t.area} ${t.costHint} ${t.tip} ${t.squallBackup}`)) {
      push('tours', '🤿 투어', t.name, `${t.area} · ${t.duration}`);
    }
  }
  for (const isl of CEBU_HOPPING_ISLANDS) {
    if (hit(`${isl.island} ${isl.highlight} ${isl.bestFor} ${isl.note} 호핑섬`)) {
      push('tours', '🏝️ 호핑 섬', isl.island, `${isl.boatTime} · ${isl.highlight}`, 'hopping');
    }
  }
  for (const att of CEBU_ATTRACTIONS_INFO) {
    if (hit(`${att.name} ${att.area} ${att.hours} ${att.fee} ${att.tip} 입장료`)) {
      push('tours', '🎟️ 입장료·명소', att.name, `${att.fee} · ${att.hours}`, 'attractions');
    }
  }
  for (const d of CEBU_TOURS_AND_DINING.dining) {
    if (hit(`${d.name} ${d.badge || ''} ${d.area} ${d.note} 미쉐린 맛집`)) {
      push('dining', d.badge || '🍽️ 맛집', d.name, `${d.area} · ${d.hours}`);
    }
  }
  for (const f of CEBU_FOOD_DICTIONARY) {
    if (hit(`${f.name} ${f.taste} ${f.tip} 음식 메뉴`)) {
      push('dining', '🥘 필리핀 음식', f.name, f.taste, 'food');
    }
  }
  for (const m of CEBU_SHOPPING_AND_SPA.malls) {
    if (hit(`${m.name} ${m.area} ${m.note} 쇼핑몰`)) {
      push('dining', '🛍️ 쇼핑몰', m.name, `${m.area}`, 'shopping');
    }
  }
  for (const s of CEBU_SHOPPING_AND_SPA.souvenirs) {
    if (hit(`${s.name} ${s.tip} 기념품 선물`)) {
      push('dining', '🎁 기념품', s.name, s.tip, 'shopping');
    }
  }
  for (const r of CEBU_TRANSPORT_AND_COSTS.routes) {
    if (hit(`${r.route} ${r.mode} ${r.cost} 교통 오션젯 그랩 cclex`)) {
      push('transport', '🚕 이동 구간', r.route, `${r.time} · ${r.cost}`, 'routes');
    }
  }
  for (const tel of CEBU_TRANSPORT_AND_COSTS.telecom) {
    if (hit(`${tel.title} ${tel.body} esim 유심 통신 globe smart`)) {
      push('transport', '📶 통신·eSIM', tel.title, tel.body, 'routes');
    }
  }
  for (const p of CEBU_TRANSPORT_AND_COSTS.localPrices) {
    if (hit(`${p.item} ${p.price} ${p.note} 물가 가격`)) {
      push('transport', '💵 현지 물가', p.item, `${p.price} · ${p.note}`, 'prices');
    }
  }
  for (const t of CEBU_TRANSPORT_AND_COSTS.tippingTable) {
    if (hit(`${t.item} ${t.amount} ${t.note} 팁`)) {
      push('transport', '🪙 적정 팁', t.item, `${t.amount} · ${t.note}`, 'prices');
    }
  }
  for (const k of CEBU_SAFETY_AND_EMERGENCY.koreaCustoms) {
    if (hit(`${k.item} ${k.rule} ${k.note} 면세 세관 관세 주류 담배`)) {
      push('safety', '🛃 한국 귀국 면세', k.item, `${k.rule} · ${k.note}`, 'customs');
    }
  }
  for (const c of CEBU_SAFETY_AND_EMERGENCY.emergencyContacts) {
    if (hit(`${c.name} ${c.phone} ${c.detail} 긴급 영사관 병원 응급실`)) {
      push('safety', '🚨 긴급·병원', c.name, `${c.phone} · ${c.detail}`);
    }
  }
  for (const ph of CEBU_SAFETY_AND_EMERGENCY.phrases) {
    if (hit(`${ph.phrase} ${ph.pron} ${ph.meaning} 회화 세부아노`)) {
      push('safety', '🗣️ 현지 회화', ph.phrase, `${ph.pron} · ${ph.meaning}`, 'phrases');
    }
  }
  for (const b of CEBU_BOOKING_TIMELINE) {
    if (hit(`${b.stage} ${b.title} ${b.detail} 로드맵 예약`)) {
      push('checklist', `📅 ${b.stage}`, b.title, b.detail);
    }
  }
  for (const c of BOHOL_DIRECT_SUBCOURSES) {
    const slotHay = c.days.map(d => `${d.title} ${d.slots.map(([, txt]) => txt).join(' ')}`).join(' ');
    if (hit(`${c.label} ${c.badge} ${c.stay} ${c.summary} ${slotHay} 보홀직항 보홀 직항 tag 4박6일`)) {
      push('itineraries', '✈️ 보홀직항 코스', c.label, `${c.stay} · ${c.ratio}`, '', { boholSubTab: 'courses', boholVariant: c.key });
    }
  }
  for (const a of BOHOL_DIRECT_FLIGHTS.airlines) {
    if (hit(`${a.carrier} ${a.route} ${a.schedule} ${a.status} ${a.note} 보홀직항 보홀 직항 tag 항공 부산 김해`)) {
      push('itineraries', '✈️ 보홀직항 항공', a.carrier, `${a.schedule} · ${a.status}`, '', { boholSubTab: 'flights' });
    }
  }
  for (const r of BOHOL_DIRECT_RESORTS) {
    if (hit(`${r.name} ${r.areaLabel} ${r.tier} ${r.highlight} ${r.roomTip} ${r.bestFor} 보홀직항 리조트 팡라오`)) {
      push('itineraries', `🏨 보홀 · ${r.areaLabel}`, r.name, `${r.fromTag} · ${r.tier}`, '', { boholSubTab: 'resorts' });
    }
  }
  for (const sp of BOHOL_DIRECT_SPOTS) {
    if (hit(`${sp.name} ${sp.kind} ${sp.hours} ${sp.fee} ${sp.status} ${sp.tip} 보홀직항 투어 입장료 2026`)) {
      push('itineraries', '🐢 보홀 투어·규정', sp.name, `${sp.status} · ${sp.fee}`, '', { boholSubTab: 'spots' });
    }
  }
  for (const rt of BOHOL_DIRECT_TRANSIT.routes) {
    if (hit(`${rt.route} ${rt.mode} ${rt.cost} 보홀직항 교통 툭툭 트라이시클 그랩`)) {
      push('itineraries', '🚕 보홀 교통', rt.route, `${rt.time} · ${rt.cost}`, '', { boholSubTab: 'transit' });
    }
  }
  for (const d of BOHOL_DIRECT_DINING) {
    if (hit(`${d.name} ${d.area} ${d.tag} ${d.note} 보홀직항 맛집 알로나`)) {
      push('itineraries', '🍽️ 보홀 맛집', d.name, `${d.area} · ${d.tag}`, '', { boholSubTab: 'transit' });
    }
  }
  for (const m of BOHOL_DIRECT_MALLS) {
    if (hit(`${m.name} ${m.area} ${m.note} 보홀직항 쇼핑 마트`)) {
      push('itineraries', '🛍️ 보홀 쇼핑', m.name, `${m.area} · ${m.hours}`, '', { boholSubTab: 'transit' });
    }
  }
  for (const h of BOHOL_DIRECT_HOSPITALS) {
    if (hit(`${h.name} ${h.phone} ${h.detail} 보홀직항 병원 응급실 긴급`)) {
      push('itineraries', '🏥 보홀 병원', h.name, `${h.phone}`, '', { boholSubTab: 'safety' });
    }
  }
  return out.sort((a, b) => b.score - a.score).slice(0, 18);
}

export function buildCebuItineraryText(key = selectedItineraryKey) {
  const plan = CEBU_SAMPLE_ITINERARIES.find(it => it.key === key) || CEBU_SAMPLE_ITINERARIES[0];
  return [
    `[🇵🇭 세부 신혼여행 추천 일정 · ${plan.title}]`,
    plan.summary,
    '',
    ...plan.days.map(d => `• ${d.day} | ${d.title}\n  - ${d.detail}`),
    '',
    '※ 항공편 시각·6월 현지 날씨(일출 05:22 / 일몰 18:05 · 오후 스콜)에 맞춰 세부 순서를 탄력적으로 조정하세요.'
  ].join('\n');
}

export function buildCebuQuestionsText() {
  return [
    `[🇵🇭 세부 신혼여행 예약 전 필수 상담 질문 ${CEBU_AGENCY_QUESTIONS.length}가지]`,
    ...CEBU_AGENCY_QUESTIONS.map((q, i) => `${i + 1}. ${q}`)
  ].join('\n');
}

export function extractCebuDialNumbers(text = '') {
  const out = [];
  const src = String(text || '');
  for (const m of src.matchAll(/\+\d[\d-]{6,}\d/g)) out.push({ label: m[0], tel: m[0].replace(/-/g, '') });
  if (!out.length) {
    for (const m of src.matchAll(/(?<![\d+])(\d{3})(?!\d)/g)) out.push({ label: m[1], tel: m[1] });
  }
  return out;
}

export function cebuMapSearchUrl(query = '') {
  const q = String(query || '').trim();
  return q ? `https://www.google.com/maps/search/?api=1&query=${encodeURIComponent(q)}` : '';
}

function renderCebuEmergencyCard(c, cardClass = 'cebu-emergency-card') {
  const primary = extractCebuDialNumbers(c.phone);
  const secondary = extractCebuDialNumbers(c.detail).filter(n => n.tel.startsWith('+'));
  return E('article', { class: `cebu-info-card ${cardClass}` },
    E('strong', {}, c.name),
    E('p', { class: 'cebu-emergency-phone' },
      primary.length
        ? primary.map(n => E('a', { class: 'cebu-tel-link', href: `tel:${n.tel}`, 'aria-label': `${c.name} ${n.label} 전화 걸기` }, `📞 ${n.label}`))
        : c.phone),
    E('p', { class: 'small muted' }, c.detail),
    secondary.length || c.mapQuery
      ? E('div', { class: 'cebu-emergency-actions' },
        secondary.map(n => E('a', { class: 'cebu-tel-chip', href: `tel:${n.tel}`, 'aria-label': `${n.label} 전화 걸기` }, `📞 ${n.label}`)),
        c.mapQuery ? externalLink('🗺️ 지도·길찾기 ↗', cebuMapSearchUrl(c.mapQuery), 'cebu-tel-chip is-map') : null)
      : null);
}

export function buildCebuEmergencyCardText() {
  return [
    '[🚨 필리핀 세부·보홀 신혼여행 긴급 연락처 · 24시간 병원]',
    ...CEBU_SAFETY_AND_EMERGENCY.emergencyContacts.map(c => `• ${c.name}: ${c.phone} (${c.detail})`),
    '',
    '[🐢 보홀 탁빌라란 24시간 병원]',
    ...BOHOL_DIRECT_HOSPITALS.map(c => `• ${c.name}: ${c.phone} (${c.detail})`),
    '',
    '• 필리핀 무료 공식 eTravel: https://etravel.gov.ph/ (입국 72시간 내 · 외국인 출국 불필요)'
  ].join('\n');
}

export function buildCebuCheatSheetText() {
  return [
    '[🎟️ 필리핀 세부·보홀 신혼여행 핵심 치트시트 (2026-12 검증 · 참고가)]',
    '• 6월 일출 05:22 / 일몰 18:05 (시차 -1시간 · 220V · PHP)',
    '• 입국: 30일 무비자 · 무료 eTravel (etravel.gov.ph, 입국 72h 전 / 외국인 출국 불필요)',
    '• 공항세/통행/항구비: 보홀 TAG 출국 공항세 900 PHP(포함돼도 확인 데스크 필수) · CCLEX 통행료 107 PHP · 오션젯 터미널피 세부 25 PHP / 보홀 30 PHP / 대형캐리어 ~100 PHP',
    '• 주요 입장료: TOPS 100 PHP(IT Park 왕복셔틀+입장 200 PHP) · 레아신전 120/150 PHP · 시라오 140 PHP · 산페드로 50 PHP · 오슬롭 고래상어 1,000+100 PHP · 보홀 초콜릿힐 150 PHP · 나팔링 300 PHP · 히낙다난 50/125 PHP',
    '• 적정 팁: 벨보이/청소 50~100 PHP · 로컬 마사지/호핑 헬퍼 100~200 PHP · 전용차 기사 200~500 PHP · 식당 봉사료 10% 포함 확인',
    '• 한국 귀국 면세: 기본 $800 · 주류 병 수 제한 폐지(총 2L 이하 & $400 이하) · 담배 1보루 · 향수 100mL (생망고·육류 반입 금지)'
  ].join('\n');
}

export function openCebuEmergencyModal(ctx) {
  if (!ctx?.showDialog) return;
  const body = E('div', { class: 'cebu-modal-stack' },
    E('p', { class: 'small muted' }, '현지에서 위급 상황이나 병원 방문이 필요할 때 바로 확인할 수 있는 검증된 세부·보홀 연락처입니다. 출국 전 카톡 나에게 보내기로 복사해 두세요.'),
    E('div', { class: 'cebu-emergency-grid' }, CEBU_SAFETY_AND_EMERGENCY.emergencyContacts.map(c => renderCebuEmergencyCard(c))),
    E('strong', { class: 'bohol-emergency-label' }, '🐢 보홀 팡라오 체류 시 · 탁빌라란 24시간 병원 (차량 30~40분)'),
    E('div', { class: 'cebu-emergency-grid bohol-emergency-grid' }, BOHOL_DIRECT_HOSPITALS.map(c => renderCebuEmergencyCard(c, 'bohol-hospital-card'))),
    E('div', { class: 'page-actions' },
      button('📋 긴급 연락처 복사 (세부 6+보홀 3)', () => ctx.copyTextToClipboard(buildCebuEmergencyCardText(), '세부·보홀 긴급 연락처·병원 정보를 복사했습니다.', '세부·보홀 긴급 연락처 복사'), 'button small-copy-btn'),
      externalLink('무료 공식 eTravel ↗', 'https://etravel.gov.ph/', 'button quiet small-copy-btn'),
      externalLink('주세부 분관 ↗', 'https://overseas.mofa.go.kr/ph-cebu-ko/index.do', 'button quiet small-copy-btn')));
  ctx.showDialog('🚨 필리핀 세부·보홀 긴급 연락처 · 24시 병원', body);
}

export function openCebuCheatSheetModal(ctx) {
  if (!ctx?.showDialog) return;
  const boholExtras = ['나팔링', '히낙다난']
    .map(kw => BOHOL_DIRECT_SPOTS.find(s => s.name.includes(kw)))
    .filter(Boolean)
    .map(s => ({ name: s.name, hours: s.hours, fee: s.fee }));
  const cheatRows = [...CEBU_ATTRACTIONS_INFO, ...boholExtras];
  const body = E('div', { class: 'cebu-modal-stack' },
    E('p', { class: 'small muted' }, '현지에서 자주 꺼내 보는 세부·보홀 입장료·TAG 공항세·적정 팁·한국 귀국 면세 핵심만 1장에 압축했습니다. (2026 기준 · 확정가 아님)'),
    E('p', { class: 'small bohol-alert-banner' }, '🧾 보홀 팡라오(TAG) 출국 공항세: 1인 900 PHP (국내선 350 PHP · 항공권 포함돼도 체크인 후 왼편 확인 데스크 도장·티켓 부착 필수) · 오션젯 터미널피 세부 25 / 보홀 30 PHP'),
    E('h2', { class: 'cebu-subhead' }, `🎟️ 세부·보홀 주요 관광지 입장료 (${cheatRows.length}곳 · 현금)`),
    E('div', { class: 'cebu-table-wrap' },
      E('table', { class: 'cebu-data-table' },
        E('thead', {}, E('tr', {}, E('th', { scope: 'col' }, '명소'), E('th', { scope: 'col' }, '운영'), E('th', { scope: 'col' }, '참고 입장료'))),
        E('tbody', {}, cheatRows.map(a => E('tr', {},
          E('th', { scope: 'row' }, a.name),
          E('td', {}, a.hours),
          E('td', {}, E('strong', {}, a.fee))))))),
    E('h2', { class: 'cebu-subhead' }, '🪙 필리핀 적정 팁 & 한국 귀국 면세'),
    E('div', { class: 'cebu-practical-grid' },
      E('article', { class: 'cebu-info-card' },
        E('strong', {}, '🪙 현지 적정 팁 (PHP)'),
        E('ul', { class: 'core-guide-list' }, CEBU_TRANSPORT_AND_COSTS.tippingTable.map(t => E('li', { class: 'small' }, `${t.item}: `, E('strong', {}, t.amount))))),
      E('article', { class: 'cebu-info-card' },
        E('strong', {}, '🛃 한국 귀국 면세 · 검역'),
        E('ul', { class: 'core-guide-list' }, CEBU_SAFETY_AND_EMERGENCY.koreaCustoms.map(k => E('li', { class: 'small' }, `${k.item}: `, E('strong', {}, k.rule)))))),
    E('div', { class: 'page-actions' },
      button('📋 핵심 치트시트 복사', () => ctx.copyTextToClipboard(buildCebuCheatSheetText(), '세부·보홀 핵심 치트시트를 복사했습니다.', '세부·보홀 치트시트 복사'), 'button small-copy-btn'),
      button('🖨️ 세부·보홀 가이드 A4 인쇄 / PDF', () => printDestinationDeepGuide(CEBU_PRINT_CONFIG, selectedItineraryKey), 'button quiet small-copy-btn')));
  ctx.showDialog('🎟️ 세부·보홀 입장료 · 팁 · 면세 1장 치트시트', body);
}

function svgEl(tag, attrs = {}, text = '') {
  const el = document.createElementNS('http://www.w3.org/2000/svg', tag);
  for (const [k, v] of Object.entries(attrs)) el.setAttribute(k, String(v));
  if (text) el.textContent = text;
  return el;
}

function renderCebuGoldenClockBar() {
  const slots = [
    { cls: 'is-dawn', time: '05:22', label: '일출·조식', flex: 12 },
    { cls: 'is-sea', time: '08~13시', label: '맑은 오전 · 호핑·해양투어', flex: 34 },
    { cls: 'is-squall', time: '14~16시', label: '스콜 · 스파·휴식·몰', flex: 20 },
    { cls: 'is-sunset', time: '17~18시', label: '18:05 선셋·스냅', flex: 14 },
    { cls: 'is-night', time: '19~21시', label: '미쉐린·TOPS 야경', flex: 20 }
  ];
  return E('div', { class: 'cebu-visual-strip cebu-clock-strip', 'aria-label': '6월 세부 하루 골든타임 리듬' },
    E('div', { class: 'cebu-strip-head' },
      E('strong', { class: 'small' }, '☀️ 6월 세부 하루 골든타임 시계 (낮 12.7시간 · 오후 스콜 회피)'),
      E('span', { class: 'small muted' }, '해양은 오전 · 스파/쇼핑은 14~16시')),
    E('div', { class: 'cebu-clock-bar' },
      slots.map(s => E('div', { class: `cebu-clock-seg ${s.cls}`, style: `flex:${s.flex}` },
        E('span', { class: 'cebu-clock-time' }, s.time),
        E('span', { class: 'cebu-clock-label' }, s.label)))));
}

function renderCebu6n7dStrip(activePlan) {
  return E('div', { class: 'cebu-visual-strip cebu-6n7d-strip', 'aria-label': `${activePlan.tabLabel} 4박 6일 한눈에 흐름` },
    E('div', { class: 'cebu-strip-head' },
      E('strong', { class: 'small' }, `🗓️ ${activePlan.tabLabel} · 4박 6일 한눈에 흐름`),
      E('span', { class: 'spec-chip highlight' }, `${activePlan.staySplit} · ${activePlan.ratio}`)),
    E('ol', { class: 'cebu-6n7d-track is-6day' }, activePlan.days.map((d, idx) => {
      const shortDay = d.day.split(' ')[0];
      const shortTitle = d.title.split('·')[0].trim();
      const tone = idx === 0 || idx === activePlan.days.length - 1 ? 'is-flight' : idx === activePlan.days.length - 2 ? 'is-lastday' : 'is-stay';
      return E('li', { class: `cebu-6n7d-cell ${tone}` },
        E('span', { class: 'cebu-6n7d-day' }, shortDay),
        E('strong', { class: 'cebu-6n7d-title' }, shortTitle));
    })));
}

function getCebuRoadmapChecks(ctx) {
  const list = ctx?.getPrefs?.()?.cebuRoadmapChecks;
  return Array.isArray(list) ? list : [];
}

async function toggleCebuRoadmapCheck(ctx, stepId) {
  if (!ctx?.savePrefs || !ctx?.getPrefs) return;
  const prefs = ctx.getPrefs();
  const next = new Set(getCebuRoadmapChecks(ctx));
  if (next.has(stepId)) next.delete(stepId);
  else next.add(stepId);
  const ok = await ctx.savePrefs({ ...prefs, cebuRoadmapChecks: [...next] });
  ctx.render();
  if (ok) {
    requestAnimationFrame(() => document.querySelector(`[data-cebu-roadmap="${stepId}"]`)?.focus({ preventScroll: true }));
  } else {
    ctx.toast?.('예약 진행 체크를 저장하지 못했습니다. 브라우저 저장 공간을 확인해 주세요.', true);
  }
}

function renderCebuDDayBar(ctx) {
  const prog = buildCebuDDayProgress('', getCebuRoadmapChecks(ctx));
  const dLabel = prog.daysLeft > 0 ? `D-${prog.daysLeft}` : prog.daysLeft === 0 ? 'D-DAY' : `D+${Math.abs(prog.daysLeft)}`;
  const statusText = { checked: '완료', overdue: '시기 지남 · 미완료', current: '지금 할 단계', upcoming: '예정', done: '지난 단계' };
  return E('div', { class: 'cebu-visual-strip cebu-dday-strip', 'aria-label': '세부·보홀 출발 D-Day 6단계 진행 바' },
    E('div', { class: 'cebu-strip-head' },
      E('strong', { class: 'small' }, `⏱️ 2027-06-06 출발 준비 로드맵 (${dLabel})`),
      E('span', { class: 'spec-chip highlight' }, `지금 단계: ${prog.current.stage} · ${prog.current.label}`),
      E('span', { class: 'spec-chip cebu-dday-count' + (prog.doneCount === prog.total ? ' is-complete' : '') }, `✅ 예약 완료 ${prog.doneCount}/${prog.total}`),
      prog.overdueCount ? E('span', { class: 'spec-chip cebu-dday-overdue-chip' }, `⚠️ 놓친 단계 ${prog.overdueCount}`) : null),
    E('ol', { class: 'cebu-dday-track' }, prog.steps.map(step => E('li', {
      class: `cebu-dday-step is-${step.status}${step.dateStatus === 'current' ? ' is-now' : ''}`,
      title: `${step.stage} · ${step.label} — ${statusText[step.status] || ''}`
    },
      E('span', { class: 'cebu-dday-stage' }, step.status === 'checked' ? `✓ ${step.stage}` : step.status === 'overdue' ? `⚠️ ${step.stage}` : step.stage),
      E('span', { class: 'cebu-dday-label' }, step.label)))));
}

export function renderCebuRouteMap(ctx, { onSelectHub, onOpenBohol } = {}) {
  const activateHub = hub => {
    if (!hub) return;
    if (hub.zone) {
      activeTab = 'resorts';
      resortZoneFilter = resortZoneFilter === hub.zone ? 'all' : hub.zone;
    } else if (hub.course) {
      activeTab = 'itineraries';
      selectedItineraryKey = hub.course;
    }
    deepOpen = true;
    onSelectHub?.(hub);
    ctx.render();
    document.querySelector('.cebu-sticky-nav')?.scrollIntoView({ behavior: 'smooth', block: 'nearest' });
  };

  const svg = svgEl('svg', {
    class: 'cebu-route-svg',
    viewBox: '0 0 760 232',
    role: 'img',
    'aria-label': '세부·보홀 5대 핵심 권역 소요시간 동선 요약 지도 (권역 핀 클릭 가능)'
  });

  svg.append(
    svgEl('rect', { x: 0, y: 0, width: 760, height: 232, rx: 14, class: 'cebu-map-sea' }),
    svgEl('path', { d: 'M150,20 C215,20 252,60 250,114 C248,162 218,208 148,216 C108,220 86,196 92,158 C98,118 112,66 150,20 Z', class: 'cebu-map-land' }),
    svgEl('path', { d: 'M338,62 C392,46 468,50 494,84 C514,110 486,144 426,144 C368,144 320,120 338,62 Z', class: 'cebu-map-land is-mactan' }),
    svgEl('path', { d: 'M576,118 C628,100 712,110 726,152 C738,188 688,218 624,212 C572,206 544,154 576,118 Z', class: 'cebu-map-land is-bohol' }),
    svgEl('line', { x1: 398, y1: 100, x2: 472, y2: 70, class: 'cebu-map-route' }),
    svgEl('line', { x1: 398, y1: 100, x2: 454, y2: 130, class: 'cebu-map-route' }),
    svgEl('line', { x1: 398, y1: 100, x2: 222, y2: 88, class: 'cebu-map-route is-bridge' }),
    svgEl('path', { d: 'M234,106 Q415,164 594,162', fill: 'none', class: 'cebu-map-route is-ferry' }),
    svgEl('path', { d: 'M398,100 Q282,178 154,190', fill: 'none', class: 'cebu-map-route is-long' })
  );

  const routeBadges = [
    [306, 86, 'CCLEX 30~45분'],
    [438, 162, '오션젯 페리 2시간'],
    [258, 176, '보홀 직항·연계']
  ];
  for (const [bx, by, label] of routeBadges) {
    svg.append(
      svgEl('rect', { x: bx - 52, y: by - 10, width: 104, height: 19, rx: 9.5, class: 'cebu-map-pill-bg' }),
      svgEl('text', { x: bx, y: by + 3, 'text-anchor': 'middle', class: 'cebu-map-pill-txt' }, label)
    );
  }

  svg.append(
    svgEl('circle', { cx: 398, cy: 100, r: 10, class: 'cebu-map-pin is-airport' }),
    svgEl('text', { x: 398, y: 104, 'text-anchor': 'middle', class: 'cebu-map-pin-icon' }, '✈'),
    svgEl('text', { x: 398, y: 80, 'text-anchor': 'middle', class: 'cebu-map-hub-title' }, 'MCIA 공항(CEB)')
  );

  const pins = [
    { id: 'punta', x: 474, y: 70, lx: 570, ly: 58, title: '푼타엔가뇨', sub: '20~25분 · 샹그릴라/쉐라톤' },
    { id: 'maribago', x: 456, y: 130, lx: 536, ly: 120, title: '마리바고', sub: '20~30분 · 크림슨/플랜테이션' },
    { id: 'city', x: 214, y: 88, lx: 118, ly: 68, title: '세부시티·TOPS', sub: '누스타·미쉐린·아얄라' },
    { id: 'bohol', x: 610, y: 162, lx: 676, ly: 174, title: '보홀 팡라오 (TAG)', sub: '사우스팜·아모리타·헤난·비그랜드' },
    { id: 'south', x: 152, y: 190, lx: 152, ly: 212, title: '오슬롭·보홀 연계', sub: '고래상어·발리카삭' }
  ];
  for (const p of pins) {
    const hub = CEBU_ROUTE_MAP_HUBS.find(h => h.id === p.id);
    const isActive = (activeTab === 'resorts' && resortZoneFilter === p.id) || (activeTab === 'itineraries' && p.id === 'south' && selectedItineraryKey === 'bohol-direct');
    const g = svgEl('g', {
      class: 'cebu-map-node' + (isActive ? ' is-active' : ''),
      role: 'button',
      tabindex: '0',
      'data-cebu-svg-hub': p.id,
      'aria-label': `${p.title} (${p.sub}) 필터 적용`
    });
    g.append(
      svgEl('circle', { cx: p.x, cy: p.y, r: 15, class: 'cebu-map-hit' }),
      svgEl('circle', { cx: p.x, cy: p.y, r: isActive ? 8 : 6.5, class: 'cebu-map-pin' + (isActive ? ' is-active' : '') }),
      svgEl('text', { x: p.lx, y: p.ly, 'text-anchor': 'middle', class: 'cebu-map-node-title' }, p.title),
      svgEl('text', { x: p.lx, y: p.ly + 13, 'text-anchor': 'middle', class: 'cebu-map-node-sub' }, p.sub)
    );
    g.addEventListener('click', () => activateHub(hub));
    g.addEventListener('keydown', ev => {
      if (ev.key === 'Enter' || ev.key === ' ') {
        ev.preventDefault();
        activateHub(hub);
      }
    });
    svg.append(g);
  }

  const dday = buildCebuDDayProgress();
  const dTag = dday.daysLeft > 0 ? `D-${dday.daysLeft}` : 'D-DAY';

  return E('section', { class: 'cebu-route-map-card' + (routeMapExpanded ? '' : ' is-collapsed'), 'aria-label': '세부·보홀 5대 권역 동선 한눈에 지도' },
    E('div', { class: 'cebu-route-map-head' },
      E('div', { class: 'cebu-route-map-head-left' },
        E('strong', { class: 'cebu-route-map-title' }, '🗺️ 세부 · 보홀 5대 권역 한눈에 동선 지도'),
        E('span', { class: 'small muted' }, '핀·권역 클릭 시 해당 리조트·4박 6일 일정으로 즉시 필터')),
      E('div', { class: 'cebu-route-map-head-right' },
        E('span', { class: 'spec-chip highlight' }, `${dTag} · ${dday.current.stage} ${dday.current.label}`),
        button(routeMapExpanded ? '지도 접기 ▲' : '동선 지도 펼치기 ▼', () => {
          routeMapExpanded = !routeMapExpanded;
          ctx.render();
        }, 'text-button small cebu-map-toggle-btn'))),
    routeMapExpanded
      ? E('div', { class: 'cebu-route-map-layout' },
        E('div', { class: 'cebu-route-svg-wrap' }, svg),
        E('div', { class: 'cebu-route-hub-chips', role: 'group', 'aria-label': '세부·보홀 권역 바로 이동' },
          CEBU_ROUTE_MAP_HUBS.map(h => {
            const pressed = (h.zone && activeTab === 'resorts' && resortZoneFilter === h.zone)
              || (h.course && activeTab === 'itineraries' && selectedItineraryKey === h.course);
            return E('button', {
              type: 'button',
              class: 'cebu-route-hub-btn' + (pressed ? ' is-active' : ''),
              'data-cebu-map-hub': h.id,
              'aria-pressed': String(Boolean(pressed)),
              onclick: () => activateHub(h)
            },
              E('div', { class: 'cebu-route-hub-top' },
                E('strong', {}, h.label),
                E('span', { class: 'cebu-route-hub-time' }, h.time)),
              E('span', { class: 'small' }, h.spots));
          })))
      : null,
    E('div', { class: 'cebu-mini-rhythm-strip' },
      E('span', { class: 'small' }, '☀️ ', E('strong', {}, '6월 세부·보홀 하루 리듬'), ' · 05:22 일출 → 08~13시 해양(맑음) → 14~16시 스콜(스파·몰) → 18:05 선셋 → 19~21시 야경'),
      E('div', { class: 'bohol-rhythm-links' },
        button('✈️ 보홀 직항(TAG) 가이드 →', () => {
          if (onOpenBohol) { onOpenBohol('courses'); return; }
          openBoholDirectGuide('courses');
          ctx.render();
          scrollToBoholDirectHub('smooth');
        }, 'text-button small'),
        button('🗓️ 4박6일 패키지 동선 →', () => {
          activeTab = 'itineraries';
          ctx.render();
          document.querySelector('.cebu-sticky-nav')?.scrollIntoView({ behavior: 'smooth', block: 'nearest' });
        }, 'text-button small'))));
}

export function renderCebuDeepGuideBody(ctx, { onFocusTrip, onOpenPacking, onToggleCompareTrip, onOpenBohol } = {}) {
  const jumpToBohol = (subTab = 'courses', variant = '') => {
    if (onOpenBohol) {
      onOpenBohol(subTab, variant);
      return;
    }
    openBoholDirectGuide(subTab, variant);
    ctx.render();
    scrollToBoholDirectHub('smooth');
  };
  const tabs = [
    ['resorts', `🏨 리조트 (${CEBU_RESORT_CATALOG.length})`],
    ['itineraries', `🗓️ 4박6일 (${CEBU_SAMPLE_ITINERARIES.length})`],
    ['tours', `🤿 투어·섬·입장료`],
    ['dining', `🍽️ 미쉐린·음식·쇼핑`],
    ['transport', `✈️ 공항·오션젯·물가`],
    ['safety', `🛂 입국·면세·긴급`],
    ['checklist', `📅 패키지체크·질문 (${CEBU_AGENCY_QUESTIONS.length})`]
  ];

  const zoneButtons = [
    ['all', `전체 (${CEBU_RESORT_CATALOG.length})`],
    ['punta', `세부 푼타엔가뇨 (${CEBU_RESORT_CATALOG.filter(r => r.zone === 'punta').length})`],
    ['maribago', `세부 마리바고 (${CEBU_RESORT_CATALOG.filter(r => r.zone === 'maribago').length})`],
    ['city', `세부시티·SRP (${CEBU_RESORT_CATALOG.filter(r => r.zone === 'city').length})`],
    ['bohol', `🐢 보홀 팡라오 (${CEBU_RESORT_CATALOG.filter(r => r.zone === 'bohol').length})`]
  ];

  const attrButtons = [
    ['all', '속성 전체'],
    ['villa', `🏡 풀빌라 (${filterAndSortCebuResorts({ zone: resortZoneFilter, attr: 'villa' }).length})`],
    ['beach', `🏖️ 전용 비치 (${filterAndSortCebuResorts({ zone: resortZoneFilter, attr: 'beach' }).length})`],
    ['near30', `🚐 세부공항 30분 내 (${filterAndSortCebuResorts({ zone: resortZoneFilter, attr: 'near30' }).length})`]
  ];

  const subDrawer = (key, title, badgeText, ...children) => E('details', {
    class: 'cebu-sub-drawer',
    'data-cebu-drawer': key,
    'data-managed-open': 'true',
    open: Boolean(subDrawerOpenState[key]),
    ontoggle: ev => {
      if (ev.currentTarget.isConnected) subDrawerOpenState[key] = ev.currentTarget.open;
    }
  },
    E('summary', { class: 'cebu-sub-drawer-summary' },
      E('span', {}, title),
      badgeText ? E('span', { class: 'spec-chip' }, badgeText) : null),
    E('div', { class: 'cebu-sub-drawer-body' }, ...children));

  const renderResortsTab = () => {
    const filtered = filterAndSortCebuResorts({ zone: resortZoneFilter, attr: resortAttrFilter, sort: resortSortBy });
    const comparedIds = new Set(ctx.getPrefs?.()?.tripCompare || []);
    const sortSelect = E('select', {
      id: 'cebu-resort-sort',
      class: 'cebu-inline-select',
      'aria-label': '세부·보홀 리조트 정렬'
    }, [
      ['recommended', '추천순'],
      ['budget', '예산 낮은순'],
      ['airport', '공항 가까운순']
    ].map(([val, label]) => E('option', { value: val }, label)));
    sortSelect.value = resortSortBy;
    sortSelect.addEventListener('change', () => {
      resortSortBy = sortSelect.value;
      ctx.render();
    });

    const compareBtn = r => {
      if (!onToggleCompareTrip || !r.linkedTripId) return null;
      const inCmp = comparedIds.has(r.linkedTripId);
      return E('button', {
        type: 'button',
        class: 'text-button cebu-table-cmp-btn' + (inCmp ? ' is-compared' : ''),
        'data-cebu-resort-compare': r.linkedTripId,
        'aria-pressed': String(inCmp),
        onclick: () => onToggleCompareTrip(r.linkedTripId, r.name)
      }, inCmp ? '✓ 비교중' : '⚖️ 비교담기');
    };

    return E('div', { class: 'cebu-deep-pane' },
      E('div', { class: 'cebu-itinerary-head cebu-section-bar' },
        E('h2', { class: 'cebu-subhead' }, `🏨 세부 · 보홀 패키지 검증 리조트 (${filtered.length}/${CEBU_RESORT_CATALOG.length}곳)`),
        E('div', { class: 'cebu-resort-toolbar-right' },
          sortSelect,
          E('div', { class: 'density-toggle', role: 'group', 'aria-label': '세부·보홀 리조트 보기 방식' },
            E('button', {
              type: 'button',
              class: 'density-btn' + (resortViewMode === 'table' ? ' is-active' : ''),
              'data-cebu-resort-view': 'table',
              'aria-pressed': String(resortViewMode === 'table'),
              onclick: () => { resortViewMode = 'table'; ctx.render(); }
            }, '📊 비교표'),
            E('button', {
              type: 'button',
              class: 'density-btn' + (resortViewMode === 'cards' ? ' is-active' : ''),
              'data-cebu-resort-view': 'cards',
              'aria-pressed': String(resortViewMode === 'cards'),
              onclick: () => { resortViewMode = 'cards'; ctx.render(); }
            }, '🃏 카드')))),
      E('div', { class: 'cebu-resort-filter-stack' },
        E('div', { class: 'trip-quick-filters cebu-zone-filters', role: 'group', 'aria-label': '세부·보홀 리조트 권역 필터' },
          zoneButtons.map(([key, label]) => E('button', {
            type: 'button',
            class: 'button quiet trip-filter-chip',
            'data-cebu-zone': key,
            'aria-pressed': String(resortZoneFilter === key),
            onclick: () => { resortZoneFilter = key; deepOpen = true; ctx.render(); }
          }, label))),
        E('div', { class: 'trip-quick-filters cebu-attr-filters', role: 'group', 'aria-label': '세부·보홀 리조트 조건 필터' },
          attrButtons.map(([key, label]) => E('button', {
            type: 'button',
            class: 'button quiet trip-filter-chip',
            'data-cebu-attr': key,
            'aria-pressed': String(resortAttrFilter === key),
            onclick: () => { resortAttrFilter = resortAttrFilter === key && key !== 'all' ? 'all' : key; deepOpen = true; ctx.render(); }
          }, label)),
          (resortZoneFilter !== 'all' || resortAttrFilter !== 'all' || resortSortBy !== 'recommended')
            ? button('✕ 초기화', () => { resortZoneFilter = 'all'; resortAttrFilter = 'all'; resortSortBy = 'recommended'; ctx.render(); }, 'filter-reset-chip')
            : null)),
      filtered.length
        ? (resortViewMode === 'table'
          ? E('div', { class: 'cebu-table-wrap is-sticky-first-col', role: 'region', 'aria-label': '세부·보홀 검증 리조트 14선 비교표' },
            E('table', { class: 'cebu-data-table cebu-resort-table' },
              E('thead', {}, E('tr', {},
                E('th', { scope: 'col' }, '리조트명'),
                E('th', { scope: 'col' }, '권역 · 이동'),
                E('th', { scope: 'col' }, '비치 · 수영장'),
                E('th', { scope: 'col' }, '객실 · 풀빌라'),
                E('th', { scope: 'col' }, '체크인/아웃'),
                E('th', { scope: 'col' }, '참고 예산 (2인 4박6일)'))),
              E('tbody', {}, filtered.map(r => E('tr', { 'data-cebu-resort': r.id },
                E('th', { scope: 'row' },
                  E('div', { class: 'cebu-resort-row-name' }, r.name),
                  E('div', { class: 'cebu-table-links' },
                    externalLink('공식 ↗', r.url, 'text-button'),
                    onFocusTrip && r.linkedTripId ? button('패키지 →', () => onFocusTrip(r.linkedTripId), 'text-button') : null,
                    compareBtn(r))),
                E('td', {}, `${r.zoneLabel} (${r.airportTime})`),
                E('td', {}, r.beachPool),
                E('td', {}, r.hasVilla),
                E('td', {}, r.checkInOut),
                E('td', {}, r.budgetBand.replace(' (확정가 아님)', '')))))))
          : E('div', { class: 'cebu-resort-grid' }, filtered.map(r => E('article', { class: 'cebu-resort-card', 'data-cebu-resort': r.id },
            E('div', { class: 'cebu-resort-head' },
              E('div', {},
                E('strong', { class: 'cebu-resort-name' }, r.name),
                E('span', { class: 'small muted cebu-resort-sub' }, `${r.zoneLabel} · ${r.airportTime} · 체크인/아웃 ${r.checkInOut}`)),
              E('div', { class: 'region-matrix-tags' }, r.tags.map(t => E('span', { class: 'spec-chip' }, t)))),
            E('p', { class: 'small cebu-resort-budget' }, r.budgetBand),
            E('p', { class: 'small cebu-resort-line' }, E('strong', {}, '규모·시설: '), `${r.beachPool} · ${r.hasVilla}`),
            E('p', { class: 'small cebu-resort-line' }, E('strong', {}, '추천 객실: '), r.roomPick),
            E('p', { class: 'small cebu-resort-line' }, E('strong', {}, '식음·스파: '), r.diningSpa),
            E('p', { class: 'small cebu-resort-line' }, E('strong', {}, '강점: '), r.strength),
            E('p', { class: 'small muted cebu-resort-line' }, E('strong', {}, '체크: '), r.caution),
            E('div', { class: 'cebu-resort-actions' },
              externalLink('공식 홈페이지 ↗', r.url, 'button quiet small-copy-btn'),
              onFocusTrip && r.linkedTripId
                ? button('연결 패키지 보기 →', () => onFocusTrip(r.linkedTripId), 'button quiet small-copy-btn')
                : null,
              onToggleCompareTrip && r.linkedTripId
                ? button(comparedIds.has(r.linkedTripId) ? '✓ 비교함에 담김' : '⚖️ 비교함에 담기', () => onToggleCompareTrip(r.linkedTripId, r.name), 'button quiet small-copy-btn')
                : null)))))
        : E('div', { class: 'no-results-box' },
          E('p', { class: 'no-results' }, '선택한 권역·속성 조건에 맞는 리조트가 없습니다.'),
          button('필터 초기화', () => { resortZoneFilter = 'all'; resortAttrFilter = 'all'; ctx.render(); }, 'button quiet')),
      subDrawer('zones', '🗺️ 세부 · 보홀 4대 권역 특징 & 허니문 특전·데이유즈 팁', '4대 권역',
        E('div', { class: 'cebu-zone-overview-grid' }, CEBU_ZONE_OVERVIEW.map(z => E('article', { class: 'cebu-info-card cebu-zone-card' },
          E('div', { class: 'cebu-info-card-head' },
            E('strong', {}, z.name),
            E('span', { class: 'spec-chip' }, z.airport)),
          E('p', { class: 'small cebu-resort-budget' }, z.vibe),
          E('p', { class: 'small' }, z.summary)))),
        E('p', { class: 'small cebu-tip-callout' }, '💍 허니문 특전 & 패키지 팁: 5성 리조트 허니문 특전(베드 데코·와인·케이크)은 예약 시 사전 요청 + 청첩장/혼인증빙 사본 지참이 필요한 경우가 많습니다. 패키지 계약서에 동급 대체 불가·객실 타입 지정을 명시해 두세요.')));
  };

  const renderItinerariesTab = () => {
    const activePlan = CEBU_SAMPLE_ITINERARIES.find(it => it.key === selectedItineraryKey) || CEBU_SAMPLE_ITINERARIES[0];
    return E('div', { class: 'cebu-deep-pane' },
      E('h2', { class: 'cebu-subhead' }, '📦 세부 · 보홀 4박 6일 (6/6 일 ~ 6/11 금) 패키지 3대 동선 패턴'),
      E('div', { class: 'cebu-budget-tier-grid' }, CEBU_BOHOL_PACKAGE_PATTERNS.map(p => E('article', { class: 'cebu-info-card' },
        E('div', { class: 'cebu-info-card-head' },
          E('strong', {}, p.title),
          E('span', { class: 'spec-chip highlight' }, p.badge)),
        E('p', { class: 'small cebu-resort-budget' }, p.route),
        E('p', { class: 'small' }, E('strong', {}, '장점: '), p.pros),
        E('p', { class: 'small muted' }, E('strong', {}, '유의: '), p.caution),
        p.id === 'bohol-direct'
          ? button('✈️ 상단 [보홀 직항(TAG)] 탭에서 자세히 보기 →', () => jumpToBohol('courses'), 'text-button small bohol-pattern-jump')
          : null))),
      renderCebuGoldenClockBar(),
      renderCebu6n7dStrip(activePlan),
      E('div', { class: 'cebu-table-wrap is-sticky-first-col', role: 'region', 'aria-label': '세부·보홀 4박 6일 5코스 한눈에 비교' },
        E('table', { class: 'cebu-data-table cebu-course-compare-table' },
          E('thead', {}, E('tr', {},
            E('th', { scope: 'col' }, '코스 (행 클릭 시 일정 선택)'),
            E('th', { scope: 'col' }, '숙박 구성'),
            E('th', { scope: 'col' }, '휴양 : 투어'),
            E('th', { scope: 'col' }, '6월 우기 대응'),
            E('th', { scope: 'col' }, '추천 성향'))),
          E('tbody', {}, CEBU_SAMPLE_ITINERARIES.map(it => E('tr', {
            class: it.key === activePlan.key ? 'is-selected-row' : '',
            onclick: () => { selectedItineraryKey = it.key; deepOpen = true; ctx.render(); }
          },
            E('th', { scope: 'row' },
              E('button', {
                type: 'button',
                class: 'text-button cebu-course-row-btn',
                'data-cebu-course': it.key,
                'aria-pressed': String(it.key === activePlan.key),
                onclick: ev => { ev.stopPropagation(); selectedItineraryKey = it.key; deepOpen = true; ctx.render(); }
              }, (it.key === activePlan.key ? '✓ ' : '') + it.tabLabel)),
            E('td', {}, it.staySplit),
            E('td', {}, it.ratio),
            E('td', {}, it.rainSafety),
            E('td', {}, it.bestFor)))))),
      activePlan.key === 'bohol-direct' && !courseCSummaryExpanded
        ? E('div', { class: 'cebu-itinerary-box is-bohol-bridge' },
          E('div', { class: 'cebu-itinerary-head' },
            E('div', {},
              E('strong', { class: 'cebu-itinerary-title' }, activePlan.title),
              E('p', { class: 'small muted' }, '보홀 직항(TAG)은 상단 [✈️ 보홀 직항(TAG)] 전용 탭에서 3테마 시간표·항공·900 PHP 공항세·리조트 10곳·24시 병원을 한눈에 볼 수 있어요.')),
            E('div', { class: 'cebu-itinerary-actions' },
              button('✈️ 보홀 직항 전용 탭 열기 →', () => jumpToBohol('courses'), 'button small-copy-btn'),
              button('요약 6일 펼치기 ▼', () => { courseCSummaryExpanded = true; ctx.render(); }, 'button quiet small-copy-btn'))))
        : E('div', { class: 'cebu-itinerary-box' },
          E('div', { class: 'cebu-itinerary-head' },
            E('div', {},
              E('strong', { class: 'cebu-itinerary-title' }, activePlan.title),
              E('p', { class: 'small muted' }, activePlan.summary)),
            E('div', { class: 'cebu-itinerary-actions' },
              activePlan.key === 'bohol-direct'
                ? button('요약 접기 ▲', () => { courseCSummaryExpanded = false; ctx.render(); }, 'button quiet small-copy-btn')
                : null,
              button('📋 이 4박 6일 일정표 복사', () => ctx.copyTextToClipboard(buildCebuItineraryText(activePlan.key), `${activePlan.tabLabel} 일정표를 복사했습니다.`, '세부·보홀 일정표 복사'), 'button quiet small-copy-btn'),
              button('🖨️ 세부·보홀 가이드 A4 인쇄', () => printDestinationDeepGuide(CEBU_PRINT_CONFIG, activePlan.key), 'button quiet small-copy-btn'))),
          E('ol', { class: 'cebu-itinerary-days' }, activePlan.days.map(d => E('li', { class: 'cebu-day-row' },
            E('div', { class: 'cebu-day-head' },
              E('span', { class: 'spec-chip highlight' }, d.day),
              E('strong', {}, d.title)),
            E('p', { class: 'small' }, d.detail))))),
      activePlan.key !== 'bohol-direct'
        ? E('div', { class: 'bohol-tab-bridge' },
          E('span', { class: 'small' }, '✈️ ', E('strong', {}, '보홀 직항(TAG) 전용 일정·항공·리조트 10곳'), '이 궁금하신가요?'),
          button('보홀 직항(TAG) 탭 바로가기 →', () => jumpToBohol('courses'), 'button quiet small-copy-btn'))
        : null,
      subDrawer('cebuVsBohol', '🏝️ 세부 막탄 vs 보홀 팡라오 한눈에 비교표 (역할 분담)', '5개 항목',
        E('div', { class: 'cebu-table-wrap is-sticky-first-col', role: 'region', 'aria-label': '세부 vs 보홀 비교표' },
          E('table', { class: 'cebu-data-table' },
            E('thead', {}, E('tr', {},
              E('th', { scope: 'col' }, '비교 항목'),
              E('th', { scope: 'col' }, '🏝️ 세부 막탄 · 시티'),
              E('th', { scope: 'col' }, '🐢 보홀 팡라오'))),
            E('tbody', {}, CEBU_VS_BOHOL_COMPARE.map(row => E('tr', {},
              E('th', { scope: 'row' }, row.aspect),
              E('td', {}, row.cebu),
              E('td', {}, row.bohol))))))));
  };

  const renderToursTab = () => E('div', { class: 'cebu-deep-pane' },
    E('h2', { class: 'cebu-subhead' }, `🤿 세부 · 보홀 대표 투어 & 액티비티 ${CEBU_TOURS_AND_DINING.tours.length}선 · 6월 스콜 대비`),
    E('div', { class: 'cebu-tour-grid' }, CEBU_TOURS_AND_DINING.tours.map(t => E('article', { class: 'cebu-info-card' },
      E('div', { class: 'cebu-info-card-head' },
        E('strong', {}, t.name),
        E('span', { class: 'badge' }, t.stamina)),
      E('p', { class: 'small muted' }, `${t.area} · ${t.duration} · ${t.pickup}`),
      t.costHint ? E('p', { class: 'small cebu-resort-budget' }, t.costHint) : null,
      E('p', { class: 'small' }, E('strong', {}, '스콜·기상 대비: '), t.squallBackup),
      E('p', { class: 'small' }, E('strong', {}, '허니문 팁: '), t.tip)))),
    subDrawer('hopping', '🏝️ 세부 · 보홀 6대 호핑 섬 비교표 (거리 · 수중특징 · 추천 대상)', `${CEBU_HOPPING_ISLANDS.length}개 섬`,
      E('div', { class: 'cebu-table-wrap is-sticky-first-col', role: 'region', 'aria-label': '세부 호핑 섬 6곳 비교표' },
        E('table', { class: 'cebu-data-table cebu-hopping-table' },
          E('thead', {}, E('tr', {},
            E('th', { scope: 'col' }, '섬 이름'),
            E('th', { scope: 'col' }, '배 소요'),
            E('th', { scope: 'col' }, '핵심 특징'),
            E('th', { scope: 'col' }, '추천 대상'),
            E('th', { scope: 'col' }, '실전 팁'))),
          E('tbody', {}, CEBU_HOPPING_ISLANDS.map(isl => E('tr', {},
            E('th', { scope: 'row' }, isl.island),
            E('td', {}, isl.boatTime),
            E('td', {}, isl.highlight),
            E('td', {}, isl.bestFor),
            E('td', {}, isl.note))))))),
    subDrawer('attractions', '🎟️ 세부 · 보홀 주요 관광지 10곳 입장료 & 운영시간표 (2026 검증 · 참고가)', `${CEBU_ATTRACTIONS_INFO.length}곳`,
      E('div', { class: 'cebu-table-wrap is-sticky-first-col', role: 'region', 'aria-label': '세부 보홀 주요 관광지 입장료 및 운영시간표' },
        E('table', { class: 'cebu-data-table cebu-attractions-table' },
          E('thead', {}, E('tr', {},
            E('th', { scope: 'col' }, '관광지 · 명소'),
            E('th', { scope: 'col' }, '운영 시간'),
            E('th', { scope: 'col' }, '참고 입장료 (현금)'),
            E('th', { scope: 'col' }, '방문 팁'))),
          E('tbody', {}, CEBU_ATTRACTIONS_INFO.map(a => E('tr', {},
            E('th', { scope: 'row' }, `${a.name} `, E('span', { class: 'small muted' }, `(${a.area})`)),
            E('td', {}, a.hours),
            E('td', {}, E('strong', {}, a.fee)),
            E('td', {}, a.tip))))))));

  const renderDiningTab = () => {
    const diningCats = [
      ['all', `전체 (${CEBU_TOURS_AND_DINING.dining.length})`],
      ['michelin', `⭐ 미쉐린 가이드 (${CEBU_TOURS_AND_DINING.dining.filter(d => d.category === 'michelin').length})`],
      ['local', `🍖 막탄·로컬 맛집 (${CEBU_TOURS_AND_DINING.dining.filter(d => d.category === 'local').length})`],
      ['sunset', `🍹 선셋바·야시장·카페 (${CEBU_TOURS_AND_DINING.dining.filter(d => d.category === 'sunset').length})`]
    ];
    const filteredDining = diningCategoryFilter === 'all'
      ? CEBU_TOURS_AND_DINING.dining
      : CEBU_TOURS_AND_DINING.dining.filter(d => d.category === diningCategoryFilter);
    return E('div', { class: 'cebu-deep-pane' },
      E('h2', { class: 'cebu-subhead' }, `🍽️ 미쉐린 가이드 필리핀 · 막탄 · 세부시티 맛집 & 선셋바 ${CEBU_TOURS_AND_DINING.dining.length}선`),
      E('div', { class: 'trip-quick-filters', role: 'group', 'aria-label': '세부 맛집 분류 필터' },
        diningCats.map(([key, label]) => E('button', {
          type: 'button',
          class: 'button quiet trip-filter-chip',
          'data-cebu-dining': key,
          'aria-pressed': String(diningCategoryFilter === key),
          onclick: () => { diningCategoryFilter = key; deepOpen = true; ctx.render(); }
        }, label))),
      E('div', { class: 'cebu-dining-grid' }, filteredDining.map(d => E('article', { class: 'cebu-info-card' },
        E('div', { class: 'cebu-info-card-head' },
          E('strong', {}, d.name),
          E('span', { class: 'spec-chip' + (d.category === 'michelin' ? ' highlight' : '') }, d.badge || d.hours)),
        E('p', { class: 'small muted' }, `${d.area}${d.badge ? ` · ${d.hours}` : ''}`),
        E('p', { class: 'small' }, d.note)))),
      subDrawer('food', '🥘 필리핀 · 세부 꼭 먹어야 할 대표 음식 & 주문 가이드', `${CEBU_FOOD_DICTIONARY.length}가지 메뉴`,
        E('div', { class: 'cebu-souvenir-grid cebu-food-grid' }, CEBU_FOOD_DICTIONARY.map(f => E('article', { class: 'cebu-info-card cebu-food-card' },
          E('strong', { class: 'small' }, f.name),
          E('p', { class: 'small cebu-resort-budget' }, f.taste),
          E('p', { class: 'small muted' }, f.tip))))),
      subDrawer('spa', '💆 5성 리조트 스파 vs 막탄 로컬 스파 · 0.5박 귀국팩', '2가지 비교',
        E('p', { class: 'small cebu-tip-callout' }, CEBU_TOURS_AND_DINING.spaNote),
        E('div', { class: 'cebu-practical-grid' }, CEBU_SHOPPING_AND_SPA.spaCompare.map(s => E('article', { class: 'cebu-info-card' },
          E('strong', {}, s.title),
          E('p', { class: 'small muted' }, s.places),
          E('p', { class: 'small cebu-resort-budget' }, s.priceHint),
          E('p', { class: 'small' }, s.features))))),
      subDrawer('shopping', `🛍️ 세부 쇼핑몰 ${CEBU_SHOPPING_AND_SPA.malls.length}곳 & 필수 기념품 ${CEBU_SHOPPING_AND_SPA.souvenirs.length}선`, '쇼핑 총정리',
        E('div', { class: 'cebu-practical-grid' }, CEBU_SHOPPING_AND_SPA.malls.map(m => E('article', { class: 'cebu-info-card' },
          E('div', { class: 'cebu-info-card-head' },
            E('strong', {}, m.name),
            E('span', { class: 'spec-chip' }, m.area)),
          E('p', { class: 'small' }, m.note)))),
        E('div', { class: 'cebu-souvenir-grid' }, CEBU_SHOPPING_AND_SPA.souvenirs.map(item => E('article', { class: 'cebu-info-card cebu-souvenir-card' },
          E('strong', { class: 'small' }, `🎁 ${item.name}`),
          E('p', { class: 'small muted' }, item.tip))))));
  };

  const renderTransportTab = () => E('div', { class: 'cebu-deep-pane' },
    E('div', { class: 'cebu-flight-callout' },
      E('strong', {}, '✈️ 인천↔세부(ICN↔CEB) · 보홀(TAG) 직항 핵심 요약'),
      E('p', { class: 'small' }, CEBU_PRACTICAL_GUIDE.flights),
      button('✈️ 보홀 직항(TAG) 항공·900 PHP 공항세·출입국 가이드 →', () => jumpToBohol('flights'), 'text-button small bohol-pattern-jump')),
    E('div', { class: 'cebu-practical-grid' }, CEBU_TRANSPORT_AND_COSTS.airlines.map(a => E('article', { class: 'cebu-info-card' },
      E('strong', {}, a.group),
      E('p', { class: 'small cebu-resort-budget' }, a.pattern),
      E('p', { class: 'small' }, a.note)))),
    subDrawer('routes', '🚕 주요 구간 이동수단 · 오션젯 보홀 시간표 · eSIM 통신 가이드', '교통·통신',
      E('div', { class: 'cebu-table-wrap is-sticky-first-col', role: 'region', 'aria-label': '세부 주요 이동 구간 표' },
        E('table', { class: 'cebu-data-table' },
          E('thead', {}, E('tr', {},
            E('th', { scope: 'col' }, '이동 구간'),
            E('th', { scope: 'col' }, '소요 시간'),
            E('th', { scope: 'col' }, '추천 이동수단'),
            E('th', { scope: 'col' }, '참고 요금 · 팁'))),
          E('tbody', {}, CEBU_TRANSPORT_AND_COSTS.routes.map(r => E('tr', {},
            E('th', { scope: 'row' }, r.route),
            E('td', {}, r.time),
            E('td', {}, r.mode),
            E('td', {}, r.cost)))))),
      E('article', { class: 'cebu-info-card cebu-oceanjet-card' },
        E('strong', {}, '⛴️ 보홀 오션젯(OceanJet) 운항 시각 · 좌석 등급 · 현장 수수료'),
        E('p', { class: 'small' }, CEBU_TRANSPORT_AND_COSTS.oceanJet.schedule),
        E('p', { class: 'small cebu-resort-budget' }, CEBU_TRANSPORT_AND_COSTS.oceanJet.classes),
        E('p', { class: 'small muted' }, CEBU_TRANSPORT_AND_COSTS.oceanJet.fees)),
      E('div', { class: 'cebu-practical-grid' }, CEBU_TRANSPORT_AND_COSTS.telecom.map(t => E('article', { class: 'cebu-info-card' },
        E('strong', {}, t.title),
        E('p', { class: 'small' }, t.body))))),
    subDrawer('airport', '🛬 MCIA 터미널 2 도착 6단계 절차 & 6/10(목) 심야 귀국 타임라인', '공항 동선',
      E('div', { class: 'cebu-timeline-box' },
        E('strong', {}, '🛬 막탄-세부 국제공항(T2) 도착 후 리조트까지 6단계'),
        E('ol', { class: 'cebu-timeline-strip cebu-airport-flow' }, CEBU_TRANSPORT_AND_COSTS.airportFlow.map(step => E('li', { class: 'small' }, step)))),
      E('div', { class: 'cebu-timeline-box' },
        E('strong', {}, '🌙 6/10(목) 심야 귀국 마지막 날 타임라인 (오션젯 복귀/TAG 출국 · 마사지 0.5박)'),
        E('ol', { class: 'cebu-timeline-strip' }, CEBU_PRACTICAL_GUIDE.lastDayTimeline.map(step => E('li', { class: 'small' }, step))))),
    subDrawer('prices', '💱 환전 · 현지 체감 물가표(8종) · 적정 팁(6종) & 4박 6일 추가 경비 가이드', '물가·팁',
      E('div', { class: 'cebu-practical-grid' }, CEBU_TRANSPORT_AND_COSTS.currencyGuide.map(c => E('article', { class: 'cebu-info-card' },
        E('strong', {}, c.title),
        E('p', { class: 'small' }, c.body)))),
      E('div', { class: 'cebu-table-wrap is-sticky-first-col', role: 'region', 'aria-label': '세부 현지 체감 물가표' },
        E('table', { class: 'cebu-data-table cebu-prices-table' },
          E('thead', {}, E('tr', {},
            E('th', { scope: 'col' }, '현지 품목 · 서비스'),
            E('th', { scope: 'col' }, '참고 가격 (2026 기준)'),
            E('th', { scope: 'col' }, '절약 · 이용 팁'))),
          E('tbody', {}, CEBU_TRANSPORT_AND_COSTS.localPrices.map(p => E('tr', {},
            E('th', { scope: 'row' }, p.item),
            E('td', {}, E('strong', {}, p.price)),
            E('td', {}, p.note)))))),
      E('div', { class: 'cebu-table-wrap is-sticky-first-col', role: 'region', 'aria-label': '세부 항목별 적정 팁 표' },
        E('table', { class: 'cebu-data-table' },
          E('thead', {}, E('tr', {},
            E('th', { scope: 'col' }, '상황 · 항목'),
            E('th', { scope: 'col' }, '적정 팁 (PHP)'),
            E('th', { scope: 'col' }, '실전 체크'))),
          E('tbody', {}, CEBU_TRANSPORT_AND_COSTS.tippingTable.map(t => E('tr', {},
            E('th', { scope: 'row' }, t.item),
            E('td', {}, E('strong', {}, t.amount)),
            E('td', {}, t.note)))))),
      E('div', { class: 'cebu-budget-tier-grid' }, CEBU_TRANSPORT_AND_COSTS.dailyBudgetGuide.map(b => E('article', { class: 'cebu-info-card' },
        E('strong', {}, b.tier),
        E('p', { class: 'small cebu-resort-budget' }, b.estimate),
        E('p', { class: 'small muted' }, b.detail))))));

  const renderSafetyTab = () => E('div', { class: 'cebu-deep-pane' },
    E('div', { class: 'cebu-emergency-box' },
      E('div', { class: 'cebu-itinerary-head' },
        E('strong', { class: 'cebu-itinerary-title' }, '🚨 세부·보홀 긴급 연락처 · 주세부 대한민국 분관 · 24시간 대형병원'),
        button('📋 긴급 연락처 복사 (세부 6+보홀 3)', () => ctx.copyTextToClipboard(buildCebuEmergencyCardText(), '세부·보홀 긴급 연락처·병원 정보를 복사했습니다.', '세부·보홀 긴급 연락처 복사'), 'button quiet small-copy-btn')),
      E('div', { class: 'cebu-emergency-grid' }, CEBU_SAFETY_AND_EMERGENCY.emergencyContacts.map(c => renderCebuEmergencyCard(c))),
      E('strong', { class: 'bohol-emergency-label' }, '🐢 보홀 팡라오 체류 시 · 탁빌라란 24시간 병원 3곳 (차량 30~40분)'),
      E('div', { class: 'cebu-emergency-grid bohol-emergency-grid' }, BOHOL_DIRECT_HOSPITALS.map(c => renderCebuEmergencyCard(c, 'bohol-hospital-card')))),
    E('h2', { class: 'cebu-subhead' }, '🛂 필리핀 입국 · eTravel · 세관 필수 수칙'),
    E('div', { class: 'cebu-practical-grid' }, CEBU_PRACTICAL_GUIDE.essentials.map(item => E('article', { class: 'cebu-info-card' },
      E('strong', {}, item.title),
      E('p', { class: 'small' }, item.body)))),
    subDrawer('customs', '🛃 한국 귀국 시 관세청 면세 한도 & 검역 주의표 (2026 최신)', '주류 2병 제한 폐지',
      E('div', { class: 'cebu-table-wrap is-sticky-first-col', role: 'region', 'aria-label': '한국 귀국 면세 한도 및 검역 표' },
        E('table', { class: 'cebu-data-table cebu-customs-table' },
          E('thead', {}, E('tr', {},
            E('th', { scope: 'col' }, '구분'),
            E('th', { scope: 'col' }, '면세 한도 · 규정'),
            E('th', { scope: 'col' }, '세부·보홀 실전 유의'))),
          E('tbody', {}, CEBU_SAFETY_AND_EMERGENCY.koreaCustoms.map(k => E('tr', {},
            E('th', { scope: 'row' }, k.item),
            E('td', {}, E('strong', {}, k.rule)),
            E('td', {}, k.note))))))),
    subDrawer('weather', '🌦️ 6월 날씨 · 옷차림 & 수질·뎅기열·이동 안전 수칙', '5개 수칙',
      E('div', { class: 'cebu-practical-grid' }, [...CEBU_SAFETY_AND_EMERGENCY.weatherCloth, ...CEBU_SAFETY_AND_EMERGENCY.safetyRules].map(item => E('article', { class: 'cebu-info-card' },
        E('strong', {}, item.title),
        E('p', { class: 'small' }, item.body))))),
    subDrawer('phrases', `🗣️ 세부·보홀 실전 세부아노(비사야) & 영어 필수 회화 ${CEBU_SAFETY_AND_EMERGENCY.phrases.length}선`, '12문장',
      E('div', { class: 'cebu-phrase-grid' }, CEBU_SAFETY_AND_EMERGENCY.phrases.map(p => E('article', { class: 'cebu-info-card cebu-phrase-card' },
        E('strong', {}, p.phrase),
        E('p', { class: 'small cebu-resort-budget' }, p.pron),
        E('p', { class: 'small muted' }, p.meaning))))),
    E('div', { class: 'cebu-official-links' },
      E('span', { class: 'small muted' }, '공식 확인 링크: '),
      ...CEBU_PRACTICAL_GUIDE.officialLinks.map(([label, href]) => externalLink(`${label} ↗`, href, 'button quiet small-copy-btn'))),
    E('div', { class: 'cebu-deep-toolbar' },
      button('🖨️ 세부·보홀 가이드 A4 인쇄 / PDF', () => printDestinationDeepGuide(CEBU_PRINT_CONFIG, selectedItineraryKey), 'button quiet small-copy-btn'),
      onOpenPacking ? button('🧳 세부·보홀 맞춤 준비물 12건 추가·확인 ↓', onOpenPacking, 'button quiet small-copy-btn') : null));

  const renderChecklistTab = () => E('div', { class: 'cebu-deep-pane' },
    renderCebuDDayBar(ctx),
    E('h2', { class: 'cebu-subhead' }, '✅ 세부 · 보홀 4박 6일 패키지 계약 전 핵심 체크 6가지'),
    E('div', { class: 'cebu-practical-grid' }, CEBU_PACKAGE_CHECKPOINTS.map(cp => E('article', { class: 'cebu-info-card' },
      E('strong', {}, cp.label),
      E('p', { class: 'small' }, cp.detail)))),
    E('h2', { class: 'cebu-subhead' }, '📅 출발 D-180 → 6/6 당일 세부·보홀 패키지 예약 로드맵'),
    E('p', { class: 'small muted' }, '단계를 마치면 체크하세요. 이 브라우저의 개인 설정(wedding:v1:preferences)에만 저장되고 공개 사이트에는 올라가지 않습니다.'),
    (() => {
      const prog = buildCebuDDayProgress('', getCebuRoadmapChecks(ctx));
      const statusById = Object.fromEntries(prog.steps.map(s => [s.id, s]));
      return E('ol', { class: 'cebu-itinerary-days cebu-roadmap-list' }, CEBU_BOOKING_TIMELINE.map(step => {
        const st = statusById[step.id] || {};
        const isChecked = st.status === 'checked';
        const isOverdue = st.status === 'overdue';
        const inputId = `cebu-roadmap-${step.id}`;
        return E('li', { class: 'cebu-day-row cebu-roadmap-row' + (isChecked ? ' is-checked' : '') + (isOverdue ? ' is-overdue' : '') + (st.dateStatus === 'current' ? ' is-now' : '') },
          E('div', { class: 'cebu-day-head' },
            E('input', {
              type: 'checkbox',
              id: inputId,
              class: 'cebu-roadmap-checkbox',
              checked: isChecked,
              'data-cebu-roadmap': step.id,
              onchange: () => toggleCebuRoadmapCheck(ctx, step.id)
            }),
            E('label', { for: inputId, class: 'cebu-roadmap-label' },
              E('span', { class: 'spec-chip highlight' }, step.stage),
              E('strong', {}, step.title)),
            isOverdue ? E('span', { class: 'spec-chip cebu-dday-overdue-chip' }, '⚠️ 시기 지남') : null,
            st.dateStatus === 'current' && !isChecked ? E('span', { class: 'spec-chip cebu-dday-count' }, '지금 할 단계') : null),
          E('p', { class: 'small' }, step.detail));
      }));
    })(),
    E('h2', { class: 'cebu-subhead' }, `💬 세부·보홀 패키지 예약 전 필수 상담 질문 ${CEBU_AGENCY_QUESTIONS.length}가지`),
    E('p', { class: 'small muted' }, '6/10 0.5박 동선·세부IN/보홀OUT 다구간·가이드 경비(USD 60)·NO쇼핑·오션젯 좌석·우기 페리 결항 대처까지 빠짐없이 확인하세요.'),
    E('ol', { class: 'cebu-questions-list' }, CEBU_AGENCY_QUESTIONS.map(q => E('li', { class: 'small' }, q))),
    E('div', { class: 'page-actions' },
      button(`📋 패키지 상담 질문 ${CEBU_AGENCY_QUESTIONS.length}가지 복사`, () => ctx.copyTextToClipboard(buildCebuQuestionsText(), `세부·보홀 패키지 상담 질문 ${CEBU_AGENCY_QUESTIONS.length}가지를 복사했습니다.`, '세부·보홀 상담 질문 복사'), 'button small-copy-btn'),
      button('🖨️ 세부·보홀 가이드 A4 인쇄 / PDF', () => printDestinationDeepGuide(CEBU_PRINT_CONFIG, selectedItineraryKey), 'button quiet small-copy-btn'),
      onOpenPacking ? button('🧳 세부·보홀 맞춤 준비물 12건 추가·확인 ↓', onOpenPacking, 'button quiet small-copy-btn') : null));

  const tabContent = activeTab === 'resorts'
    ? renderResortsTab()
    : activeTab === 'itineraries'
      ? renderItinerariesTab()
      : activeTab === 'tours'
        ? renderToursTab()
        : activeTab === 'dining'
          ? renderDiningTab()
          : activeTab === 'transport'
            ? renderTransportTab()
            : activeTab === 'safety'
              ? renderSafetyTab()
              : renderChecklistTab();

  const tabBar = enhanceTablistKeyboard(E('div', { class: 'cebu-deep-tabs', role: 'tablist', 'aria-label': '세부·보홀 신혼여행 완전정복 백과사전 탭' },
    tabs.map(([key, label]) => {
      const selected = activeTab === key;
      return E('button', {
        type: 'button',
        role: 'tab',
        class: 'cebu-deep-tab' + (selected ? ' is-active' : ''),
        'data-cebu-tab': key,
        'aria-selected': String(selected),
        tabindex: selected ? '0' : '-1',
        onclick: () => { activeTab = key; deepOpen = true; ctx.render(); }
      }, label);
    })));

  const quickSearchChips = ['보홀직항', '보홀', '다구간', '오션젯', '노쇼핑', '입장료', '미쉐린', '긴급병원'];
  const searchInput = E('input', {
    type: 'search',
    id: 'cebu-guide-search',
    class: 'cebu-guide-search-input',
    value: guideSearchQuery,
    placeholder: '세부·보홀 백과 빠른 검색 (보홀직항, 오션니카, 버진아일랜드, 나팔링, 다구간, 오션젯, 미쉐린)',
    'aria-label': '세부·보홀 백과 내 빠른 검색'
  });
  searchInput.addEventListener('input', () => {
    const start = searchInput.selectionStart, end = searchInput.selectionEnd;
    guideSearchQuery = searchInput.value;
    ctx.render();
    const target = document.getElementById('cebu-guide-search');
    if (target) {
      target.focus({ preventScroll: true });
      try { target.setSelectionRange(start, end); } catch {}
    }
  });

  const hits = searchCebuEncyclopedia(guideSearchQuery);
  const searchBoxWrap = E('div', { class: 'cebu-guide-search-bar is-compact' },
    E('div', { class: 'cebu-guide-search-inline' },
      E('div', { class: 'cebu-guide-search-row' },
        searchInput,
        guideSearchQuery.trim()
          ? button('✕ 지우기', () => { guideSearchQuery = ''; ctx.render(); document.getElementById('cebu-guide-search')?.focus({ preventScroll: true }); }, 'button quiet small-copy-btn')
          : null),
      E('div', { class: 'cebu-guide-search-chips', role: 'group', 'aria-label': '세부·보홀 백과 추천 키워드' },
        quickSearchChips.map(word => E('button', {
          type: 'button',
          class: 'cebu-quick-chip' + (guideSearchQuery.trim() === word ? ' is-active' : ''),
          onclick: () => { guideSearchQuery = guideSearchQuery.trim() === word ? '' : word; ctx.render(); }
        }, `#${word}`)))),
    guideSearchQuery.trim()
      ? E('div', { class: 'cebu-guide-search-results', role: 'region', 'aria-label': '세부·보홀 백과 검색 결과' },
        hits.length
          ? [
            E('p', { class: 'small muted' }, `세부·보홀 백과 검색 결과 ${hits.length}건 — 항목을 누르면 해당 탭·세부 표로 바로 열려요.`),
            E('div', { class: 'cebu-search-hit-list' }, hits.map(h => E('button', {
              type: 'button',
              class: 'cebu-search-hit-item',
              onclick: () => {
                guideSearchQuery = '';
                stickySearchOpen = false;
                if (h.boholSubTab) {
                  jumpToBohol(h.boholSubTab, h.boholVariant || '');
                  return;
                }
                activeTab = h.tab;
                if (h.drawerKey) subDrawerOpenState[h.drawerKey] = true;
                deepOpen = true;
                ctx.render();
                const targetSel = h.drawerKey ? `[data-cebu-drawer="${h.drawerKey}"]` : `.cebu-deep-tab[data-cebu-tab="${h.tab}"]`;
                document.querySelector(targetSel)?.scrollIntoView({ behavior: 'smooth', block: 'nearest' });
              }
            },
              E('span', { class: 'spec-chip' }, h.badge),
              E('strong', {}, h.title),
              E('span', { class: 'small muted' }, h.detail))))
          ]
          : E('p', { class: 'small muted' }, `‘${guideSearchQuery.trim()}’에 해당하는 항목이 없습니다. 다른 키워드(예: 보홀, 다구간, 리조트명, 오션젯, 면세)로 검색해 보세요.`))
      : null);

  const searchExpanded = Boolean(stickySearchOpen || guideSearchQuery.trim());
  const stickySearchToggle = E('button', {
    type: 'button',
    class: 'cebu-sticky-search-toggle' + (searchExpanded ? ' is-active' : ''),
    'aria-label': searchExpanded ? '백과 검색창 닫기' : '백과 검색창 열기',
    'aria-expanded': String(searchExpanded),
    title: searchExpanded ? '검색창 닫기' : '백과 검색',
    onclick: () => {
      stickySearchOpen = !searchExpanded;
      const nav = document.querySelector('.cebu-sticky-nav');
      if (nav) nav.classList.toggle('is-search-open', stickySearchOpen);
      ctx.render();
      if (stickySearchOpen) requestAnimationFrame(() => document.getElementById('cebu-guide-search')?.focus({ preventScroll: true }));
    }
  }, searchExpanded ? '✕' : '🔍');

  installCebuStickyNavWatch();
  scheduleCebuStickyNavSync();
  return E('div', { class: 'cebu-deep-body' },
    renderCebuRouteMap(ctx, { onOpenBohol }),
    E('div', { class: 'cebu-sticky-nav' + (searchExpanded ? ' is-search-open' : '') },
      searchBoxWrap,
      E('div', { class: 'cebu-sticky-tab-row' }, stickySearchToggle, tabBar)),
    tabContent);
}

export function renderCebuDeepGuide(ctx, { autoOpen = true, onFocusTrip, onOpenPacking, onToggleCompareTrip, onOpenBohol } = {}) {
  if (ctx.isGuestMode()) return null;
  if (autoOpen && !lastAutoOpenState) deepOpen = true;
  lastAutoOpenState = Boolean(autoOpen);

  return E('details', {
    class: 'disclosure dest-deep-guide cebu-deep-guide',
    'data-deep-guide': 'cebu',
    'data-view-key': 'cebu-deep-guide',
    'data-managed-open': 'true',
    open: deepOpen,
    ontoggle: ev => { if (ev.currentTarget.isConnected) deepOpen = ev.currentTarget.open; }
  },
    E('summary', {}, '📖 세부 · 보홀 4박 6일 패키지 완전정복 백과 (동선 지도 · 리조트 14 · 3대 패턴 · 5코스 · 오션젯 · 패키지 체크 · 입국·긴급)'),
    renderCebuDeepGuideBody(ctx, { onFocusTrip, onOpenPacking, onToggleCompareTrip, onOpenBohol }));
}
