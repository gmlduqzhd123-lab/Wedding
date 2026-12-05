import { E, button, externalLink, enhanceTablistKeyboard } from './dom.js?v=wedding-features-84';
import { buildDestinationPrintSheetData, printDestinationDeepGuide } from './guide-print.js?v=wedding-features-84';
export { buildDestinationPrintSheetData, printDestinationDeepGuide };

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
    summary: '크림슨·플랜테이션 베이·더 리프·제이파크·솔레아·블루워터가 모여 있는 핵심 상권입니다. 마리바고 그릴·골드망고·인기 스파·호핑 선착장·세이브모어 접근성이 가장 좋습니다.'
  },
  {
    zone: 'city',
    name: '🌆 세부시티 · SRP (CCLEX)',
    airport: '공항 30~45분',
    vibe: '누스타 럭셔리 · 미쉐린 다이닝 · 쇼핑 · 우천 최강 대안',
    summary: 'CCLEX 대교로 막탄에서 30분대 연결되는 도심 권역입니다. 누스타(NUSTAR)·아얄라몰·SM 씨사이드·하우스 오브 레촌·TOPS 전망대 야경이 있어 6월 스콜 대비 1~2박 연계가 훌륭합니다.'
  },
  {
    zone: 'bohol',
    name: '🐢 보홀 팡라오 섬 연계',
    airport: '오션젯 페리 2시간 + 육로 30분',
    vibe: '알로나 비치 · 발리카삭 거북이 · 초콜릿힐 자연투어',
    summary: '세부 Pier 1에서 고속 페리로 2시간이면 닿는 청정 휴양 섬입니다. 막탄 4박 + 보홀 2박 조합 시 바다거북·돌고래·안경원숭이·절벽 풀 리조트까지 두 섬의 매력을 모두 담을 수 있습니다.'
  }
];

export const CEBU_RESORT_CATALOG = [
  {
    id: 'shangrila-mactan',
    name: '샹그릴라 막탄 리조트 앤 스파',
    zone: 'punta',
    zoneLabel: '푼타엔가뇨',
    airportTime: '공항 20~25분',
    tags: ['전용 산호비치', '오션윙', '5성 럭셔리'],
    roomPick: '오션윙 파노라마 · 오션윙 프리미어 (오션윙 전용 라운지·조식 여유)',
    diningSpa: 'Cowrie Cove(해변 씨푸드), Acqua, Tides 뷔페 · CHI, The Spa',
    budgetBand: '참고 500만~620만 원대 (2인 6박 패키지/자유 계획 · 확정가 아님)',
    strength: '리조트 앞바다가 해양보호구역이라 스노클링만으로 열대어·산호를 감상하기 가장 좋고, 수목원과 프라이빗 해변 규모가 막탄 최상급입니다.',
    caution: '메인윙 기본 객실보다 오션윙 객실이 조용해 허니문에 적합하며 인기 날짜 조기 마감을 확인해야 합니다.',
    url: 'https://www.shangri-la.com/cebu/mactanresort/',
    linkedTripId: 'pkg-cebu-hanatour'
  },
  {
    id: 'crimson-mactan',
    name: '크림슨 리조트 앤 스파 막탄',
    zone: 'maribago',
    zoneLabel: '마리바고·시즈케이프',
    airportTime: '공항 20~25분',
    tags: ['단독 풀빌라', '3단 인피니티풀', '미쉐린 Enye'],
    roomPick: '디럭스 가든 2박 + 프라이빗 풀빌라 4박 분할 (예산·프라이버시 균형)',
    diningSpa: 'Azure Beach Club(선셋 바), Enye(미쉐린 선정), Saffron · AUM 스파',
    budgetBand: '참고 610만~640만 원대 (풀빌라 포함 2인 6박 · 확정가 아님)',
    strength: '6헥타르 부지 안에 단독 플런지 풀빌라·3단 인피니티풀·미쉐린 레스토랑·비치클럽이 모여 있어 합리적 예산으로 프라이빗 휴양이 가능합니다.',
    caution: '풀빌라 객실 수가 제한적이므로 출발 4~6개월 전 조기 예약과 레이트 체크아웃 조건을 확인하세요.',
    url: 'https://www.crimsonhotel.com/mactan',
    linkedTripId: 'cebu-crimson-villa'
  },
  {
    id: 'sheraton-mactan',
    name: '쉐라톤 세부 막탄 리조트',
    zone: 'punta',
    zoneLabel: '푼타엔가뇨',
    airportTime: '공항 20~25분',
    tags: ['신축 5성', '동굴 바(Buhi)', '미쉐린 DIP'],
    roomPick: '오션뷰 킹 · 허니문 스위트 (고층 파노라마 바다 전망)',
    diningSpa: 'Buhi Cave Bar(천연 동굴 바), DIP Nikkei(미쉐린 선정), 5 Cien · Shine 스파',
    budgetBand: '참고 490만~550만 원대 (2인 6박 · 확정가 아님)',
    strength: '막탄의 신축급 메리어트 계열 5성 리조트라 객실 컨디션·인테리어가 깔끔하고 해안 동굴 바 Buhi와 미쉐린 선정 DIP 다이닝이 돋보입니다.',
    caution: '전용 해변 폭은 샹그릴라보다 아담하므로 산호 스노클링은 호핑투어 1회를 곁들이는 구성이 좋습니다.',
    url: 'https://www.marriott.com/en-us/hotels/cebsi-sheraton-cebu-mactan-resort/dining/',
    linkedTripId: 'pkg-cebu-interpark'
  },
  {
    id: 'dusit-mactan',
    name: '두짓타니 막탄 세부 리조트',
    zone: 'punta',
    zoneLabel: '푼타엔가뇨',
    airportTime: '공항 20~25분',
    tags: ['100m 인피니티풀', '가성비 5성', '노을 맛집'],
    roomPick: '디럭스 씨뷰 · 두짓 클럽 씨뷰 (라운지 애프터눈티·이브닝 칵테일)',
    diningSpa: 'Benjarong(태국 파인다이닝), Tradewinds Café, The View 바 · Namm 스파',
    budgetBand: '참고 460만~510만 원대 (가성비 2인 6박 · 확정가 아님)',
    strength: '400만 원대 중후반 예산으로도 바다와 맞닿은 100m 대형 인피니티풀의 탁 트인 선셋과 태국 브랜드 스파·미식을 누릴 수 있습니다.',
    caution: '자연 산호 해변보다 인피니티풀 비중이 높고 푼타엔가뇨 끝단이라 외부 이동 시 그랩 호출 시간을 여유 있게 잡으세요.',
    url: 'https://www.dusit.com/dusitthani-mactancebu/',
    linkedTripId: 'pkg-cebu-ybtour'
  },
  {
    id: 'plantation-bay',
    name: '플랜테이션 베이 리조트 앤 스파',
    zone: 'maribago',
    zoneLabel: '마리곤돈·라푸라푸',
    airportTime: '공항 25~30분',
    tags: ['초대형 해수 라군', '워터스엣지', '고급 스파'],
    roomPick: '라군사이드 또는 워터스엣지 (발코니에서 바로 해수 라군 연결)',
    diningSpa: 'Kilimanjaro Kafé(24시간), Fiji 해산물, Palermo · Mogambo Springs 스파',
    budgetBand: '참고 490만 원대 (우리끼리 반자유 2인 6박 · 확정가 아님)',
    strength: '리조트 중앙을 가득 채운 거대한 해수 라군과 저층 빌리지 감성이 독보적이며, 카약·패들보드·스파까지 리조트 안에서 하루 종일 즐길 수 있습니다.',
    caution: '부지가 넓고 클래식한 콜로니얼 스타일이므로 최신 모던 인테리어 선호 시 쉐라톤·더 리프·누스타와 비교해 고르세요.',
    url: 'https://plantationbay.com/',
    linkedTripId: 'pkg-cebu-kyowon'
  },
  {
    id: 'the-reef-mactan',
    name: '더 리프 아일랜드 리조트 막탄',
    zone: 'maribago',
    zoneLabel: '부용·마리바고',
    airportTime: '공항 20~25분',
    tags: ['감성 신축 부티크', '오션뷰 풀', '인생샷'],
    roomPick: '디럭스 씨뷰 · 코너 오션 스위트 (통창 바다 뷰)',
    diningSpa: '오션뷰 인피니티풀 데크 · 더 웨이브 레스토랑 · 베이커리 카페',
    budgetBand: '참고 480만~560만 원대 (자유여행 2인 6박 · 확정가 아님)',
    strength: '모던하고 세련된 리조트 디자인과 오션프론트 인피니티풀이 돋보여 커플·자유여행객 만족도가 높고 마리바고 맛집 거리 접근성이 좋습니다.',
    caution: '대형 리조트 대비 비치·부대시설 규모는 콤팩트해 조용한 커플 휴식·자유 일정에 맞습니다.',
    url: 'https://www.thereef.ph/',
    linkedTripId: 'cebu'
  },
  {
    id: 'jpark-mactan',
    name: '제이파크 아일랜드 리조트 앤 워터파크',
    zone: 'maribago',
    zoneLabel: '마리바고·라푸라푸',
    airportTime: '공항 20~25분',
    tags: ['마리바고 중심', '자쿠지/풀빌라', '한국인 편의'],
    roomPick: '막탄 스위트 오션뷰 또는 프라이빗 풀빌라/자쿠지 빌라 (허니문 전용)',
    diningSpa: '아발론 뷔페, 마루(한식), 코랄 씨사이드 · 카라스파/근처 스파 다수',
    budgetBand: '참고 480만~550만 원대 (2인 6박 · 확정가 아님)',
    strength: '리조트 정문 앞에 마트·환전소·마사지·한식/로컬 맛집이 밀집해 자유 외출이 압도적으로 편하고 빌라동은 워터파크 소음과 분리되어 있습니다.',
    caution: '메인 풀은 가족 여행객이 많아 조용한 커플 휴식을 원하면 빌라동 지정 또는 샹그릴라 오션윙·크림슨과 비교하세요.',
    url: 'https://www.jparkislandresort.com/',
    linkedTripId: 'pkg-cebu-modetour'
  },
  {
    id: 'solea-mactan',
    name: '솔레아 막탄 리조트 앤 워터파크',
    zone: 'maribago',
    zoneLabel: '코르도바·막탄 남부',
    airportTime: '공항 25~35분',
    tags: ['가성비 인피니티풀', 'CCLEX 인접', '루프탑 바'],
    roomPick: '씨뷰 디럭스 · 프리미어 오션뷰 (솔레아 팜/메인동 선셋 전망)',
    diningSpa: 'Earth 레스토랑, Salt & Sky 루프탑 바(선셋 명소) · 라군 인피니티풀',
    budgetBand: '참고 430만~490만 원대 (가성비 자유 2인 6박 · 확정가 아님)',
    strength: 'CCLEX 대교 진입로와 가까워 세부시티·누스타·란타우 코르도바 이동이 빠르고, 합리적 숙박비로 여러 개의 라군 풀과 루프탑 노을을 즐길 수 있습니다.',
    caution: '막탄 남부 끝 코르도바 지역이라 마리바고 중심가까지는 차량 15~20분 소요되며, 5성 럭셔리 서비스 대비 캐주얼한 리조트입니다.',
    url: 'https://www.soleahotels.com/mactan-cebu/',
    linkedTripId: 'cebu'
  },
  {
    id: 'nustar-fili',
    name: '누스타 리조트 세부 · 필리 호텔 (NUSTAR)',
    zone: 'city',
    zoneLabel: '세부시티 SRP',
    airportTime: '공항 30~40분 (CCLEX 경유)',
    tags: ['최신 5성 복합리조트', '명품몰·미식', '우천 대안'],
    roomPick: '씨뷰 킹 · 프리미어 씨뷰 (막탄 해협·CCLEX 야경 전망)',
    diningSpa: 'Fili Café 뷔페, Il Primo(스테이크), Xin Tian Di, Axis 라운지 · 럭셔리 몰 직결',
    budgetBand: '참고 560만~610만 원대 (막탄 4박+시티 2박 조합 · 확정가 아님)',
    strength: '비사야 최초 5성급 복합리조트로 객실·수영장·명품 쇼핑몰·파인다이닝이 실내로 연결돼 6월 오후 스콜 시 가장 쾌적한 시티 스테이입니다.',
    caution: '비치 휴양은 막탄에서 즐기고 마지막 1~2박을 시티 미식·쇼핑·TOPS 야경 일정과 묶는 조합이 효율적입니다.',
    url: 'https://www.nustar.ph/hotels/fili/',
    linkedTripId: 'cebu-city-nustar'
  },
  {
    id: 'radisson-blu-cebu',
    name: '래디슨 블루 호텔 세부',
    zone: 'city',
    zoneLabel: '세부시티 · SM시티 직결',
    airportTime: '공항 25~35분',
    tags: ['SM몰 도보 연결', 'Pier 1 10분', '20층 클럽라운지'],
    roomPick: '비즈니스 클래스 룸 (20층 이그제큐티브 라운지 조식·이브닝 칵테일 포함)',
    diningSpa: 'Feria 뷔페(세부 대표 호텔 뷔페), 로비 라운지, 풀 바 · 스파',
    budgetBand: '참고 500만~560만 원대 (막탄 4박+시티 2박 조합 · 확정가 아님)',
    strength: 'SM 시티 세부 쇼핑몰과 지붕 있는 보행로로 바로 연결되고 보홀 오션젯 선착장(Pier 1)까지 차량 10분이라 보홀·쇼핑·우천 대비 거점으로 실용적입니다.',
    caution: '도심 호텔 특성상 전용 해변은 없으므로 막탄 비치 리조트 4박과 조합하거나 보홀 전날 1박 거점으로 활용하세요.',
    url: 'https://www.radissonhotels.com/en-us/hotels/radisson-blu-cebu/rooms',
    linkedTripId: 'cebu-city-nustar'
  },
  {
    id: 'amorita-bohol',
    name: '아모리타 리조트 보홀 (Amorita)',
    zone: 'bohol',
    zoneLabel: '보홀 팡라오 절벽',
    airportTime: '오션젯 2시간 + 항구 30분',
    tags: ['절벽 인피니티풀', '허니문 프라이빗', '풀빌라 보유'],
    roomPick: '원베드룸 씨뷰 풀빌라 또는 오션뷰 스위트 (알로나 절벽 파노라마)',
    diningSpa: 'Saffron 레스토랑, Tomar 타파스 바 · Sea Tree 스파',
    budgetBand: '참고 560만~620만 원대 (막탄 4박+보홀 2박 조합 · 확정가 아님)',
    strength: '알로나 비치 남쪽 석회암 절벽 위에 자리해 북적이는 해변과 분리된 조용한 프라이버시, 2개의 절벽 인피니티풀, 품격 있는 허니문 서비스로 손꼽힙니다.',
    caution: '알로나 비치 진입 계단 경사가 있으며 인기 풀빌라는 조기 마감되므로 최소 3~5개월 전 예약이 안전합니다.',
    url: 'https://www.amoritaresort.com/amoritabohol',
    linkedTripId: 'cebu-bohol'
  },
  {
    id: 'henann-alona-bohol',
    name: '헤난 리조트 알로나 비치 보홀',
    zone: 'bohol',
    zoneLabel: '보홀 알로나 비치프론트',
    airportTime: '오션젯 2시간 + 항구 30분',
    tags: ['알로나 최대 규모', '풀억세스 룸', '비치 직결'],
    roomPick: '프리미어 풀억세스 룸 또는 풀빌라 (테라스에서 바로 대형 수영장 연결)',
    diningSpa: 'Sea Breeze 뷔페, Christina’s, 풀 바 3곳 · Kai 스파',
    budgetBand: '참고 530만~580만 원대 (막탄 4박+보홀 2박 조합 · 확정가 아님)',
    strength: '보홀 팡라오 최대 6.5헥타르 규모로 알로나 비치 정중앙에 맞닿아 있어 발리카삭 호핑 집결·맛집·야간 산책 동선이 압도적으로 편리합니다.',
    caution: '대형 인기 리조트라 체크인 대기·조식 혼잡 시간대가 있으므로 오전 이른 조식이나 풀빌라 전용 조식 구역을 활용하면 쾌적합니다.',
    url: 'https://www.henann.com/bohol/henannalonabeach/',
    linkedTripId: 'cebu-bohol'
  }
];

export const CEBU_SAMPLE_ITINERARIES = [
  {
    key: 'relax',
    tabLabel: '코스 A · 막탄 6박 호캉스',
    title: '막탄 5성 리조트 6박 7일 초여유 호캉스 & 스파 코스',
    summary: '예식 직후 피로를 완전히 녹이는 무리 없는 휴양 중심 동선 (오전 해양 액티비티 · 오후 스파/수영 · 심야 귀국 0.5박 포함)',
    days: [
      { day: '1일차 · 6/6(일)', title: '인천 저녁 직항 출발 → 막탄 도착', detail: '19~21시 인천 출발(4.5h) → 현지 자정 전후 막탄 공항(T2) 도착 · 사전 픽업 차량으로 20~25분 이동 후 리조트 체크인.' },
      { day: '2일차 · 6/7(월)', title: '늦잠 조식 · 전용 비치 스노클링 · 선셋 디너', detail: '여유로운 조식 후 리조트 전용 산호 해변·인피니티풀 휴식. 17:30 해변 선셋 칵테일 후 리조트 시그니처 디너(Cowrie Cove·Azure·Enye 등).' },
      { day: '3일차 · 6/8(화)', title: '오전 프라이빗 방카 호핑투어 · 오후 커플 스파', detail: '08:30 출발(스콜 전 맑은 시간대) 올랑고·힐루뚱안·날루수안 산호 스노클링 → 14:30 귀환·휴식 → 저녁 마리바고 그릴 또는 골드망고 디너.' },
      { day: '4일차 · 6/9(수)', title: '세부시티 반일 미식·쇼핑 & TOPS 360° 야경', detail: '오전 수영 후 13:30 CCLEX 대교 경유 시티 이동 → House of Lechon(미쉐린) 점심 → 아얄라몰/SM 씨사이드 기념품 쇼핑 → 일몰 무렵 TOPS 전망대 야경.' },
      { day: '5일차 · 6/10(목)', title: '5성 리조트 시그니처 스파 · 커플 스냅 촬영', detail: 'CHI·AUM·Shine·모감보 커플 스파 90~120분 → 16:30 골든아워 리조트 비치·가든 커플 스냅 → Buhi Cave Bar 또는 비치클럽 칵테일.' },
      { day: '6일차 · 6/11(금)', title: '막탄 자유 휴양 · 마지막 해변 만찬', detail: '카약·패들보드·풀사이드 독서 등 완전 자유 휴양 → 마리바고 세이브모어 간식 장보기 → 해변 선셋 디너(란타우 코르도바 또는 리조트 파인다이닝).' },
      { day: '7일차 · 6/12(토)~13(일)', title: '12:00 체크아웃 → 마사지 0.5박 팩 → 새벽 귀국', detail: '체크아웃 후 짐 보관 또는 레이트 체크아웃 → 오후 카페/기념품 정리 → 저녁 막탄 스파 90분+샤워+휴식 → 22:30 공항 드랍 → 6/13 오전 인천 도착.' }
    ]
  },
  {
    key: 'bohol',
    tabLabel: '코스 B · 막탄 4박+보홀 2박',
    title: '막탄 4박 + 보홀 팡라오 2박 6박 7일 (두 섬 완벽 조합)',
    summary: '막탄 5성 리조트 휴양과 보홀 발리카삭 거북이·초콜릿힐·알로나 비치를 한 번에 담는 인기 투어+휴양 밸런스 코스',
    days: [
      { day: '1일차 · 6/6(일)', title: '인천 저녁 직항 출발 → 막탄 리조트 체크인', detail: '막탄 국제공항(T2) 도착 후 20~25분 이동, 막탄 5성 리조트 체크인 및 휴식.' },
      { day: '2일차 · 6/7(월)', title: '막탄 리조트 휴양 · 전용 해변 & 스파', detail: '조식 후 리조트 인피니티풀·비치 스노클링으로 여독 해소, 오후 커플 마사지 및 선셋 디너.' },
      { day: '3일차 · 6/8(화)', title: '세부 Pier 1 오션젯 페리(2h) → 보홀 팡라오 입도', detail: '오전 09:20 오션젯(비즈니스석 추천, 겉옷 필수) 탑승 → 11:20 보홀 탁빌라란 도착 → 알로나 비치 리조트(아모리타/헤난) 체크인 & 선셋 비치 산책.' },
      { day: '4일차 · 6/9(수)', title: '보홀 발리카삭 바다거북 호핑 + 육상/반딧불이', detail: '이른 아침 돌고래 워칭·발리카삭 거북이 산호 스노클링 → 오후 초콜릿힐·안경원숭이·로복강 크루즈(또는 여유 휴식 후 저녁 반딧불이 투어).' },
      { day: '5일차 · 6/10(목)', title: '보홀 오전 수영 → 오후 페리 막탄 복귀', detail: '오전 팡라오 인피니티풀 여유 휴식 → 오후 오션젯 페리로 세부 복귀 → 막탄 5성 리조트 재체크인 & 저녁 마리바고 맛집.' },
      { day: '6일차 · 6/11(금)', title: '막탄 완전 휴양 · 리조트 파인다이닝', detail: '이동 없는 종일 호캉스, 5성 커플 스파 및 마지막 밤 허니문 스페셜 디너.' },
      { day: '7일차 · 6/12(토)~13(일)', title: '체크아웃 → 아얄라/마리바고 쇼핑 → 0.5박 마사지 → 새벽 귀국', detail: '짐 보관 후 기념품 쇼핑 → 저녁 막탄 스파+샤워·공항 무료 드랍 → 6/13 오전 인천 도착.' }
    ]
  },
  {
    key: 'adventure',
    tabLabel: '코스 C · 남부 오슬롭·모알보알',
    title: '막탄 4박 + 남부 오슬롭·모알보알 2박 (체력 절감형 어드벤처)',
    summary: '막탄 당일치기 왕복 7~8시간 강행군 대신 남부 2박을 넣어 고래상어·수밀론·정어리떼·가와산을 쾌적하게 즐기는 코스',
    days: [
      { day: '1일차 · 6/6(일)', title: '인천 저녁 직항 출발 → 막탄 체크인', detail: '막탄 도착 후 리조트 숙박.' },
      { day: '2일차 · 6/7(월)', title: '막탄 리조트 휴양 · 컨디션 회복', detail: '여유 조식·풀사이드 휴식 후 남부 이동용 방수팩·아쿠아슈즈·멀미약 점검.' },
      { day: '3일차 · 6/8(화)', title: '전용차로 남부 이동 → 모알보알 정어리떼 & 거북이', detail: '오전 09:00 전용밴 출발(약 3시간) → 모알보알 파낙사마 비치 앞 100만 정어리떼·바다거북 스노클링 → 남부 오션뷰 부티크 숙소 체크인.' },
      { day: '4일차 · 6/9(수)', title: '오슬롭 고래상어 · 투말록 폭포 · 수밀론 샌드바 (또는 가와산)', detail: '남부 숙박 덕분에 새벽 3시 기상 없이 여유롭게 고래상어 체험(선크림 금지) → 투말록 폭포·수밀론 샌드바(체력 상급 시 가와산 캐녀닝 선택).' },
      { day: '5일차 · 6/10(목)', title: '막탄 복귀 → 5성 리조트 스파로 근육 이완', detail: '오전 전용밴으로 막탄 5성 리조트 복귀 체크인 → 오후 전신 오일 스파 90~120분으로 완벽한 회복.' },
      { day: '6일차 · 6/11(금)', title: '막탄 전용 비치 호캉스 · 선셋 칵테일', detail: '투어 없이 리조트 안 수영장·해변·레스토랑·바에서만 보내는 럭셔리 마무리.' },
      { day: '7일차 · 6/12(토)~13(일)', title: '체크아웃 → 막탄/시티 쇼핑 → 마사지 0.5박 → 새벽 귀국', detail: '기념품 정리 후 마사지+샤워+공항 드랍 → 새벽 직항 탑승 → 6/13 오전 인천 도착.' }
    ]
  },
  {
    key: 'city-luxury',
    tabLabel: '코스 D · 막탄 4박+시티 누스타 2박',
    title: '막탄 비치 4박 + 세부시티 누스타(NUSTAR)·TOPS 2박 (우천 완벽 대비)',
    summary: '6월 오후 스콜 변수를 완벽히 차단! 막탄 바다 휴양 4박 후 최신 5성 복합리조트 누스타·미쉐린 미식·쇼핑·야경을 즐기는 도시+휴양 코스',
    days: [
      { day: '1일차 · 6/6(일)', title: '인천 저녁 직항 출발 → 막탄 리조트 체크인', detail: '막탄 공항 도착 후 20~25분 이동, 막탄 5성 리조트 체크인.' },
      { day: '2일차 · 6/7(월)', title: '막탄 리조트 전용 비치 · 인피니티풀 종일 휴양', detail: '조식 후 전용 산호 비치 스노클링, 오후 5성 커플 스파, 선셋 비치 디너.' },
      { day: '3일차 · 6/8(화)', title: '오전 단독 방카 호핑 · 저녁 마리바고 맛집', detail: '08:30 올랑고·날루수안 호핑 → 14:30 귀환·낮잠 → 골드망고 그릴 또는 란타우 선셋 디너.' },
      { day: '4일차 · 6/9(수)', title: '막탄 스냅 촬영 · 동굴 바 / 비치클럽 휴양', detail: '리조트 카약·조용한 풀 휴식 → 골든아워 커플 스냅 → Buhi Cave Bar 또는 Azure 선셋 칵테일.' },
      { day: '5일차 · 6/10(목)', title: 'CCLEX 대교 이동 → 세부시티 누스타(필리) 2박 시작', detail: '12:00 막탄 체크아웃 → CCLEX(30분) 경유 누스타 체크인 → 실내 명품몰·SM 씨사이드 구경 → 저녁 The Pig & Palm(미쉐린) 파인다이닝.' },
      { day: '6일차 · 6/11(금)', title: '세부 역사 유적 · 미쉐린 레촌 · TOPS 360° 야경', detail: '오전 산페드로 요새·마젤란 십자가·산토니뇨 성당 → House of Lechon(미쉐린) 점심 → 아얄라몰 기념품 쇼핑 → 17:30 TOPS 전망대 노을·야경 디너.' },
      { day: '7일차 · 6/12(토)~13(일)', title: '누스타 여유 체크아웃 → 막탄 0.5박 스파 → 새벽 귀국', detail: '누스타 조식·라운지 휴식 → 오후 CCLEX로 막탄 이동 → 막탄 스파 90분+샤워+짐 보관 → 22:30 공항 드랍 → 6/13 오전 인천 도착.' }
    ]
  },
  {
    key: 'private-villa',
    tabLabel: '코스 E · 크림슨 풀빌라 프라이빗',
    title: '크림슨 단독 풀빌라 + 프라이빗 요트·스냅 6박 7일 럭셔리 허니문',
    summary: '외부 투어 강행군 없이 단독 풀빌라·전용 요트 호핑·미쉐린 다이닝·커플 스냅·스파 2회로 채우는 오붓한 프라이빗 허니문',
    days: [
      { day: '1일차 · 6/6(일)', title: '인천 저녁 직항 출발 → 막탄 체크인', detail: '공항 단독 픽업으로 크림슨(디럭스 가든 2박 시작) 또는 더 리프 체크인.' },
      { day: '2일차 · 6/7(월)', title: '3단 인피니티풀 · Azure 비치클럽 선셋', detail: '늦은 조식 후 3단 인피니티풀·비치 카바나 휴식 → Azure Beach Club 선셋 칵테일 & 디너.' },
      { day: '3일차 · 6/8(화)', title: '크림슨 프라이빗 풀빌라 이동(4박 시작) · 미쉐린 Enye', detail: '단독 플런지 풀빌라 체크인(허니문 베드 데코·웰컴 와인 사전 요청) → 저녁 리조트 내 미쉐린 선정 Enye 스페인 파인다이닝.' },
      { day: '4일차 · 6/9(수)', title: '단독 방카/요트 프라이빗 호핑 · 플로팅 애프터눈티', detail: '커플 단독 호핑(09:00~14:00, 힐루뚱안·날루수안) → 풀빌라 복귀 후 프라이빗 풀 휴식 & 인빌라 다이닝.' },
      { day: '5일차 · 6/10(목)', title: 'AUM 스파 커플 트리트먼트 · 골든아워 커플 스냅', detail: '오전 AUM 스파 힐롯 커플 마사지 120분 → 16:30 리조트 해변·풀빌라 커플 스냅 촬영 → 마리바고 그릴 야외 디너.' },
      { day: '6일차 · 6/11(금)', title: '풀빌라 완전 프라이빗 휴양 · 마지막 로맨틱 디너', detail: '외출 없이 풀빌라 수영·독서·룸서비스 → 오후 5성 스파 2회차 또는 선셋 요트 → 리조트 로맨틱 비치 디너.' },
      { day: '7일차 · 6/12(토)~13(일)', title: '레이트 체크아웃(또는 0.5박 스파팩) → 새벽 귀국', detail: '크림슨 레이트 체크아웃(사전 문의) 또는 막탄 0.5박 스파팩 이용 → 기념품 패킹 → 22:30 MCIA T2 이동 → 6/13 오전 인천 도착.' }
    ]
  }
];

export const CEBU_TOURS_AND_DINING = {
  tours: [
    {
      name: '막탄 아일랜드 호핑투어 (올랑고·힐루뚱안·날루수안·판다논)',
      area: '막탄 출발 (전용 방카 15~50분)',
      duration: '약 5~6시간 (08:30~14:30)',
      pickup: '막탄 리조트 왕복 픽업 · 단독 보트 강력 추천',
      stamina: '체력 하~중',
      costHint: '참고 2인 단독 약 12만~22만 원대 (섬 수·식사 포함 여부 상이 · 확정가 아님)',
      squallBackup: '6월 오후 스콜을 피해 08:30~09:00 이전 출항 필수. 파도 주의보로 출항 취소 시 전액 환불·일정 변경 조건을 사전 확인하세요.',
      tip: '열대어 먹이주기는 힐루뚱안·올랑고, 인생샷 모래톱은 날루수안·판다논이 유명합니다. 선상 망고·구이 포함 여부와 해양보호구역 입장료 포함 여부를 체크하세요.'
    },
    {
      name: '오슬롭 고래상어 + 투말록 폭포 + 수밀론 샌드바',
      area: '세부 최남단 오슬롭',
      duration: '막탄 당일 12~14시간 / 남부 숙박 시 반일',
      pickup: '막탄 출발 시 새벽 03:00~04:00 픽업',
      stamina: '체력 상 (장거리)',
      costHint: '참고 2인 단독 투어 약 20만~32만 원대 (차량·입장료 포함 기준 · 확정가 아님)',
      squallBackup: '고래상어 체험은 오전(06~11시) 한정 운영. 당일치기 피로가 크므로 남부 1~2박 코스에 묶으면 만족도가 훨씬 높습니다.',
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
      tip: '발리카삭 거북이 포인트는 일일 인원 제한이 있어 사전 예약 필수! 오션젯 실내는 에어컨이 매우 강하니 긴팔 겉옷을 꼭 챙기세요.'
    },
    {
      name: '세부시티 역사 유적 + 시라오 가든 + 레아 신전 + TOPS 360° 야경',
      area: '세부 구시가지 · 부사이 고지대',
      duration: '반일~6시간 (13:00~20:30 추천)',
      pickup: '전용차량 4~8시간 대절 또는 Grab 이동',
      stamina: '체력 하',
      costHint: '참고 전용차량 6~8시간 약 3,500~5,500 PHP + TOPS 입장료 별도 (확정가 아님)',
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
      duration: '1~2시간 (골든아워 16:30~17:45 추천)',
      pickup: '작가 리조트 방문 (외부 작가 규정 확인 필수)',
      stamina: '체력 하',
      costHint: '참고 커플 스냅 약 15만~35만 원대 (보정본·외부 반입비 별도 · 확정가 아님)',
      squallBackup: '오후 스콜이 지나간 직후 노을 빛이 가장 드라마틱합니다. 우천 시 리조트 로비·아치 회랑·객실 발코니 촬영으로 전환하세요.',
      tip: '일부 5성 리조트(샹그릴라·크림슨 등)는 외부 상업 사진작가 출입 시 사전 허가나 반입 비용(Day Pass/Photo Fee)을 요구하므로 반드시 사전 확인하세요.'
    }
  ],
  dining: [
    {
      name: '하우스 오브 레촌 (House of Lechon)',
      category: 'michelin',
      area: '세부시티 아카시아 본점 (아얄라몰 인근)',
      hours: '매일 10:00~21:00',
      note: '미쉐린 가이드 필리핀 2026 선정! 세부 대표 요리 카르카르식 통돼지 바비큐(레촌)를 쾌적한 실내에서 맛볼 수 있습니다. 스페셜 레촌 + 시시그 + 갈릭라이스 + 망고 쉐이크 조합 강력 추천.'
    },
    {
      name: '더 피그 앤 팜 (The Pig & Palm)',
      category: 'michelin',
      area: '세부시티 비즈니스 파크 MSY 타워',
      hours: '화~일 11:00~23:00 (월 휴무)',
      note: '미쉐린 가이드 필리핀 2026 선정! 영국 미쉐린 셰프 제이슨 애서튼이 선보이는 모던 유러피언 타파스·포크 콘피 파인다이닝. 허니문 기념 디너로 사전 예약 권장.'
    },
    {
      name: '에녜 바이 첼레 곤잘레스 (Enye)',
      category: 'michelin',
      area: '막탄 크림슨 리조트 내',
      hours: '화~일 18:00~22:00 (월 휴무)',
      note: '미쉐린 가이드 필리핀 2026 선정! 막탄 리조트 안에서 즐기는 수준 높은 모던 스페인 파인다이닝(이베리코·빠에야·타파스). 크림슨 투숙객뿐 아니라 외부 예약 방문도 인기입니다.'
    },
    {
      name: '딥 니케이 (DIP Nikkei)',
      category: 'michelin',
      area: '막탄 쉐라톤 리조트 내',
      hours: '디너 운영 (사전 예약 권장)',
      note: '미쉐린 가이드 필리핀 2026 선정! 페루-일식 니케이 퓨전 다이닝으로 세비체·스시롤·그릴 요리와 세련된 분위기가 신혼부부 디너에 딱 맞습니다.'
    },
    {
      name: '코코 세부 (Coco Cebu)',
      category: 'michelin',
      area: '막탄 푼타엔가뇨 시포트 빌리지',
      hours: '매일 11:00~22:00',
      note: '미쉐린 가이드 필리핀 2026 선정! 샹그릴라·쉐라톤·두짓타니에서 차로 5~10분 거리라 푼타엔가뇨 투숙 시 가볍게 나가 즐기기 좋은 로컬 검증 맛집입니다.'
    },
    {
      name: '아바세리아 델리 & 카페 (Abaseria)',
      category: 'michelin',
      area: '세부시티 카삼바간',
      hours: '월~토 10:00~20:00 · 일 ~19:00',
      note: '미쉐린 가이드 필리핀 2026 선정! 따뜻한 필리핀 가정식과 앤티크 소품이 어우러진 감성 레스토랑·기념품 숍으로 세부시티 데이투어 중 브런치/점심으로 좋습니다.'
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
      note: '바다 위 데크에서 세부시티 야경과 선셋을 보며 코르도바 바크(Baked Scallops)·크리스피 파타·깔라만시 주스를 즐길 수 있는 노을 맛집입니다.'
    },
    {
      name: '막탄 3대 리조트 선셋·동굴 바',
      category: 'sunset',
      area: '샹그릴라 · 크림슨 · 쉐라톤',
      hours: '17:00~23:00 (일몰 17:30~18:10)',
      note: 'Cowrie Cove(샹그릴라 해변 씨푸드), Azure Beach Club(크림슨 선셋 풀·바), Buhi Cave Bar(쉐라톤 천연 동굴 바)는 비투숙객도 사전 예약으로 방문할 수 있는 허니문 낭만 스폿입니다.'
    },
    {
      name: 'TOPS 전망대 다이닝 & 수그보 메르카도 야시장',
      category: 'sunset',
      area: '세부시티 부사이 / IT Park',
      hours: 'TOPS 24시간 / 야시장 목~일 17:00~24:00',
      note: '새 단장한 TOPS 360° 전망대 식당가에서 야경을 보며 식사하거나, IT Park 수그보 메르카도(Sugbo Mercado) 야시장에서 레촌·망고 빙수·꼬치 등 필리핀 길거리 미식을 한 번에 즐겨보세요.'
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
    { name: '돈파파(Don Papa) 럼 · 산미구엘 맥주', tip: '필리핀 프리미엄 다크럼 돈파파는 애주가 선물로 인기! 한국 입국 주류 면세(2병·총 2L 이하·$400 이하) 한도를 확인하세요.' },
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
      note: '한국행 출국 시 탑승 2.5~3시간 전 도착 권장(심야 편 집중 시간대 수속 대기). 국제선 공항세는 발권 항공권에 포함되며, 출국장 Plaza Premium Lounge는 PP/제휴카드 이용 전 최신 운영 시간을 확인하세요.'
    }
  ],
  routes: [
    { route: 'MCIA 공항(T2) ↔ 막탄 리조트 (푼타엔가뇨·마리바고)', time: '15~30분', mode: '리조트/여행사 픽업 또는 Grab Car', cost: '참고 Grab 약 250~450 PHP' },
    { route: '막탄 리조트 ↔ 세부시티 SRP (누스타 · SM 씨사이드)', time: '30~40분', mode: 'Grab Car (CCLEX 대교 경유)', cost: '참고 약 450~700 PHP + CCLEX 통행료 107 PHP' },
    { route: '막탄 리조트 ↔ 세부시티 아얄라몰 · IT Park', time: '40~65분 (퇴근시간 정체)', mode: 'Grab Car 또는 반일 차량 대절', cost: '참고 약 450~750 PHP' },
    { route: '세부 Pier 1 ↔ 보홀 Tagbilaran (오션젯 페리)', time: '약 2시간 (1일 8~10회)', mode: 'OceanJet (Tourist / Business Class)', cost: '터미널피 세부 25 PHP · 보홀 30 PHP · 대형캐리어 약 100 PHP/개 (현금)' },
    { route: '막탄 ↔ 남부 오슬롭 · 모알보알', time: '편도 3~4시간', mode: '한국어/현지 단독 전용밴 투어', cost: '참고 2인 단독 투어·차량 포함 약 20만~32만 원대' },
    { route: '세부시티 ↔ TOPS 전망대 (부사이 고지대)', time: '30~45분', mode: '전용차량 대절 또는 IT Park 공식 셔틀', cost: '하산 시 Grab 잡기 어려워 왕복 차량 확보 필수' }
  ],
  currencyGuide: [
    {
      title: '💳 최적 환전 조합 (USD 신권 + 트래블카드)',
      body: '한국에서 페소(PHP)를 전액 환전하면 환율 스프레드가 큽니다. 한국에서 USD 100달러 신권(구겨짐·낙서 없는 2013년 이후 블루밴드)을 준비해 세부 아얄라몰·SM·막탄 공인 환전소에서 바꾸거나, 트래블월렛/트래블로그 카드로 현지 ATM(BPI·BDO·Metrobank 등)에서 PHP를 출금하는 방식이 가장 유리합니다.'
    },
    {
      title: '🏧 ATM 출금 · 카드 결제 실전 팁',
      body: '필리핀 ATM은 1회 출금 시 현지 기기 수수료(보통 250 PHP)가 붙고 1회 한도(10,000 PHP 전후)가 있으므로 한 번에 필요액을 모아서 뽑으세요. 5성 리조트·대형 쇼핑몰·Grab은 카드 결제가 편하지만, 로컬 맛집·마사지·호핑·팁·항구 터미널피는 현금(소액 20·50·100·500 PHP)이 필수입니다.'
    }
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
    { tier: '라이트 (호캉스·조식 중심)', estimate: '2인 6박 약 70만~100만 원 (확정가 아님)', detail: '로컬 맛집 + 호핑 1회 + 로컬 스파 2회 + Grab 이동 + 기념품 소량' },
    { tier: '밸런스 (추천 허니문 기준)', estimate: '2인 6박 약 110만~160만 원 (확정가 아님)', detail: '호핑·보홀/시티 투어 2회 + 5성 스파 1회 + 0.5박 마사지 + 미쉐린/리조트 디너 2~3회 + 기념품' },
    { tier: '럭셔리 (파인다이닝·단독 요트)', estimate: '2인 6박 약 180만~250만 원+ (확정가 아님)', detail: '프라이빗 요트/스냅 + 5성 스파 2회 + 미쉐린·선셋바 칵테일 매일 + 전용차량 대절' }
  ]
};

export const CEBU_SAFETY_AND_EMERGENCY = {
  weatherCloth: [
    {
      title: '🌦️ PAGASA 공식 6월 세부 기후 (제3기후형)',
      body: '세부는 필리핀 기상청(PAGASA) 제3기후형에 속해 극심한 건·우기 구분이 덜합니다. 6월은 건기에서 우기로 넘어가는 전환기로, 평균 26~31℃(체감 34~38℃), 월평균 강수량 약 180.7mm입니다. 하루 종일 비가 오기보다 오후 늦게 30~60분 강한 스콜이 지나간 뒤 다시 맑아지는 패턴이 잦습니다.'
    },
    {
      title: '👗 6월 세부 옷차림 · 스콜/냉방 대처',
      body: '한낮은 통풍 좋은 린넨·반팔·원피스와 자외선 차단 모자·선글라스가 필수지만, 오션젯 페리·MCIA 공항·대형 쇼핑몰은 냉방이 매우 강하고 TOPS 고지대는 저녁 바람이 서늘하므로 얇은 긴팔 가디건이나 바람막이를 항상 가방에 챙기세요.'
    }
  ],
  safetyRules: [
    {
      title: '💧 수질 · 물갈이 예방',
      body: '필리핀 수돗물은 석회질과 불순물이 있어 음용 금지! 양치도 민감하면 생수로 하고, 샤워기 필터를 챙기면 피부·모발 트러블을 크게 줄일 수 있습니다. 로컬 노점 얼음은 피하고, 리조트·대형 식당 정수 얼음 위주로 드세요.'
    },
    {
      title: '🦟 뎅기열 모기 · 해양 안전',
      body: '6월 우기 초입에는 뎅기열 매개 모기 활동이 늘어나므로 야외 식당·가든 산책 시 DEET/이카리딘 모기기피제를 꼭 뿌리세요. 스노클링 시 성게·산호 찰과상 예방을 위해 아쿠아슈즈·래시가드를 착용하고, 귀국 비행 18~24시간 전에는 스쿠버다이빙을 피하세요.'
    },
    {
      title: '🚕 이동 안전 · 사기 예방 · 법규',
      body: '이동은 차량 번호와 요금이 기록되는 Grab 앱을 기본으로 이용하세요(길거리 백색 택시는 미터기 미작동·바가지 주의). 야간 세부 구시가지(카본마켓·콜론가) 단독 도보는 피하고, 가짜 유료 eTravel 사이트·길거리 사설 환전·해외 카지노 도박(우리 형법 처벌 대상)을 주의하세요.'
    }
  ],
  emergencyContacts: [
    {
      name: '🇰🇷 주세부 대한민국 분관 (평일 08:30~17:00)',
      phone: '+63-32-231-1516',
      detail: '12F Chinabank Corporate Center, Samar Loop, Cebu Business Park, Cebu City (아얄라몰 인근) · 여권 분실·영사 조력'
    },
    {
      name: '🚨 주세부 분관 24시간 긴급전화 (근무시간 외)',
      phone: '+63-917-808-3907',
      detail: '강력 사건·사고·여권 긴급 분실 등 야간/주말 위급 상황 전용 · 외교부 24시 영사콜센터 +82-2-3210-0404'
    },
    {
      name: '🚓 필리핀 통합 긴급신고 (경찰·소방·구급)',
      phone: '911 (적십자 143)',
      detail: '현지 휴대폰·호텔 내선에서 즉시 연결 · 영어 통화 (리조트 프런트 데스크에 동시 도움 요청 권장)'
    },
    {
      name: '🏥 막탄 최인접 24시간 응급실 · ARC Hospitals',
      phone: '+63-32-260-9189',
      detail: 'Agus / Sitio Malinao Rd, Lapu-Lapu City, Mactan (마리바고·크림슨 인근 24시간 ER)'
    },
    {
      name: '🏥 세부 최대급 종합병원 · Chong Hua Hospital Mandaue',
      phone: '+63-32-233-8000',
      detail: 'Mantawi Int’l Drive, Mandaue City (24시간 ER · Fuente 본원 +63-32-255-8000 · 영문 보험청구용 진단서/영수증 발급)'
    },
    {
      name: '🏥 세부시티 대학병원 · Cebu Doctors’ University Hospital',
      phone: '+63-32-255-5555',
      detail: 'Osmeña Blvd, Cebu City (24시간 ER · 대표 +63-32-253-7511 · 막탄 Mactan Doctors’ +63-32-236-0000)'
    }
  ],
  phrases: [
    { phrase: 'Maayong buntag / hapon / gabii', pron: '마아용 분탁 / 하폰 / 가비이', meaning: '안녕하세요 (아침 / 오후 / 저녁 · 세부아노 인사)' },
    { phrase: 'Salamat kaayo!', pron: '살라맛 카아요!', meaning: '정말 감사합니다! (세부 현지인이 가장 좋아하는 표현)' },
    { phrase: 'Palihug', pron: '팔리훅', meaning: '부탁합니다 / 제발요 (Please)' },
    { phrase: 'Lami kaayo!', pron: '라미 카아요!', meaning: '정말 맛있어요! (식당에서 칭찬할 때)' },
    { phrase: 'Tagpila ni?', pron: '탁필라 니?', meaning: '이거 얼마예요? (기념품·시장)' },
    { phrase: 'We are on our honeymoon!', pron: '위 아 온 아워 허니문', meaning: '저희 신혼여행 왔어요! (체크인·식당 환대 포인트)' },
    { phrase: 'Could we request a late check-out or luggage storage?', pron: '레이트 체크아웃 / 러기지 스토리지', meaning: '레이트 체크아웃이나 짐 보관 가능할까요?' },
    { phrase: 'Please turn on the meter / We will use Grab.', pron: '턴 온 더 미터', meaning: '미터기 켜 주세요 / 그랩을 이용할게요.' },
    { phrase: 'No ice, please. Bottled water only.', pron: '노 아이스, 보틀드 워터 온리', meaning: '얼음 빼 주시고 생수로 주세요.' },
    { phrase: 'Lighter / Stronger pressure, please.', pron: '라이터 / 스트롱거 프레셔 플리즈', meaning: '(마사지 시) 조금 약하게 / 조금 세게 해 주세요.' }
  ]
};

export const CEBU_BOOKING_TIMELINE = [
  {
    stage: 'D-180 ~ D-120',
    title: '항공편 & 핵심 리조트(오션윙·풀빌라) 선점',
    detail: '2027년 6/6~6/13 인천↔세부 직항 스케줄 오픈 확인. 샹그릴라 오션윙·크림슨 풀빌라·아모리타 풀빌라는 객실 수가 적어 조기 예약이 가장 중요합니다.'
  },
  {
    stage: 'D-90 ~ D-60',
    title: '프라이빗 호핑 · 보홀/남부 투어 · 커플 스냅 예약',
    detail: '단독 방카 호핑, 보홀 발리카삭(인원 제한), 오슬롭/모알보알 전용차량, 커플 스냅 작가(리조트 외부 반입 규정 확인)를 확정하세요.'
  },
  {
    stage: 'D-30',
    title: '여권 유효기간 · 여행자보험 · 통신(eSIM) · Grab 준비',
    detail: '여권 잔여 유효기간 6개월+ 재확인, 영문 여행자보험 가입, Globe/Smart eSIM 구매, 한국에서 Grab 앱 본인인증+트래블카드 사전 등록 완료.'
  },
  {
    stage: 'D-14 ~ D-7',
    title: '5성 스파 · 미쉐린 디너 · 0.5박 심야 귀국팩 예약',
    detail: 'CHI/AUM 스파, Enye·The Pig & Palm·Cowrie Cove 디너, 6/12 마지막 날 마사지 0.5박+공항 무료 드롭 팩을 확정하고 바우처를 오프라인 저장하세요.'
  },
  {
    stage: 'D-3 (출발 72시간 이내)',
    title: '무료 공식 eTravel 등록 · 환전 · 짐 싸기 최종 점검',
    detail: '반드시 무료 공식 사이트(etravel.gov.ph)에서 입국·세관 통합 QR 발급 후 스크린샷 저장! USD 100달러 신권·소액 페소·샤워기 필터·멀티어댑터 점검.'
  },
  {
    stage: '출발 당일 · 6/6(일)',
    title: '인천공항 저녁 출국 → 막탄 T2 도착 픽업',
    detail: '보조배터리·여권·eTravel QR·바우처·가벼운 겉옷은 기내 반입. MCIA T2 도착 후 출구 앞 예약 피켓(픽업 기사님) 확인 후 리조트 직행.'
  }
];

export const CEBU_PRACTICAL_GUIDE = {
  flights: '인천↔막탄(ICN↔CEB) 직항은 대한항공·아시아나(FSC)와 진에어·제주항공·티웨이·세부퍼시픽(LCC)이 운항하며 비행시간은 약 4시간 30~45분(시차 -1시간)입니다. 대부분 저녁 출발→자정 전후 도착, 귀국은 새벽 01~03시 출발→오전 인천 도착 패턴이라 6/12 마지막 날 낮~밤 0.5박 동선 설계가 핵심입니다.',
  lastDayTimeline: [
    '12:00 리조트 체크아웃 (짐 프런트 무료 보관 또는 15~18시 레이트 체크아웃 추가)',
    '12:30~16:00 리조트 풀사이드 휴식 또는 막탄 마리바고/아얄라몰 마지막 식사·기념품 쇼핑',
    '16:30~18:00 리조트에서 짐 픽업 후 막탄 웰니스 스파/라운지 이동 (또는 0.5박 팩 픽업)',
    '18:30~21:30 마사지 90~120분 + 개별 샤워 + 귀국용 편한 옷 갈아입기·짐 최종 패킹',
    '22:00~22:30 막탄-세부 국제공항 터미널 2(MCIA T2) 무료 드롭 (출발 2.5~3시간 전)',
    '00:30~02:00 새벽 직항편 탑승 → 6/13(일) 오전 06:30~08:00 인천공항 도착'
  ],
  essentials: [
    {
      title: '🛂 30일 무비자 & 무료 공식 eTravel (72시간 전)',
      body: '한국 여권은 30일 무비자(여권 잔여 6개월+ · 왕복항공권 필수). 도착 72시간 이내 무료 공식 사이트(etravel.gov.ph)에서 입국·세관 통합 QR을 발급해 오프라인 캡처하세요. 결제 요구 사기 대행 사이트 주의!'
    },
    {
      title: '📦 필리핀 세관 · 면세 · 반입 제한 규정',
      body: '필리핀 페소 50,000 PHP 초과 또는 외화 USD 10,000 초과 소지 시 세관 신고 필수. 성인 면세 기준(주류 약 1.5L/담배 400개비/일반 면세품 PHP 10,000 기준, 변동 확인)과 육가공품(소시지·육포)·신선 과일·전자담배 반입 제한을 확인하세요.'
    },
    {
      title: '✈️ MCIA 터미널 2 공항세 & 라운지',
      body: '막탄-세부 국제공항(MCIA) 국제선 공항세는 항공권 발권 시 기본 포함되므로 현장 별도 납부가 필요 없습니다(영수증 재확인 권장). T2 출국장 Plaza Premium Lounge는 PP/제휴카드 이용 전 운영 상태를 확인하세요.'
    },
    {
      title: '🔌 전압 · 콘센트 · 통신(eSIM) · Grab',
      body: '전압은 한국과 같은 220V·60Hz이나 구형 11자(A형) 콘센트가 많아 멀티어댑터 2개 지참을 권장합니다. eSIM(Globe/Smart)과 한국에서 카드 등록을 마친 Grab 앱이 현지 이동의 핵심입니다.'
    },
    {
      title: '⛴️ CCLEX 대교 & 보홀 오션젯 터미널피',
      body: '막탄↔세부시티 SRP는 CCLEX 대교(Class 1 통행료 107 PHP)로 30분대 연결됩니다. 보홀 오션젯 이용 시 항구 터미널피(세부 Pier 1 25 PHP / 보홀 30 PHP)와 대형 캐리어 위탁비(개당 약 100 PHP)를 현금으로 준비하세요.'
    },
    {
      title: '🌦️ 6월 PAGASA 기후 · 스콜 & 건강',
      body: '6월 세부(평균 26~31℃ · 180.7mm)는 오후 짧은 스콜이 잦아 해양 투어는 오전 출발이 유리합니다. 생수 음용·샤워기 필터·모기기피제(뎅기열 예방)·멀미약을 꼭 챙기세요.'
    }
  ],
  officialLinks: [
    ['필리핀 공식 eTravel (무료)', 'https://etravel.gov.ph/'],
    ['주세부 대한민국 분관 (영사/안전)', 'https://overseas.mofa.go.kr/ph-cebu-ko/index.do'],
    ['필리핀 기상청 PAGASA', 'https://www.pagasa.dost.gov.ph/'],
    ['막탄-세부 국제공항 (MCIA)', 'https://mactancebuairport.com/'],
    ['보홀 오션젯 고속페리 (OceanJet)', 'https://www.oceanjet.net/'],
    ['총화 종합병원 (Chong Hua)', 'https://chonghua.com.ph/'],
    ['필리핀 관광부 한국사무소', 'https://philippinetourism.co.kr/']
  ]
};

export const CEBU_AGENCY_QUESTIONS = [
  '6/12(토) 심야 귀국편 탑승 전까지 리조트 레이트 체크아웃 또는 마사지 0.5박(짐 보관+샤워+공항 드롭)이 포함되나요?',
  '막탄-세부 국제공항(T2) 도착·출발 왕복 차량이 단독 프라이빗 차량인지, 다른 팀 조인 셔틀인지 확인하고 싶습니다.',
  '샹그릴라 오션윙·크림슨 풀빌라·아모리타 풀빌라 등 희망 객실 타입과 허니문 특전(청첩장 제출 기한·와인·케이크·베드 데코)이 확정 기재되나요?',
  '호핑투어(올랑고·힐루뚱안·날루수안)가 커플 단독 방카인지 조인인지, 해양보호구역 입장료·선상식사·장비가 포함인가요?',
  '6월 오후 스콜·강풍으로 호핑투어나 보홀 오션젯 페리가 결항될 경우 전액 환불 또는 실내 스파·시티투어 대체 규정이 어떻게 되나요?',
  '항공권에 위탁수하물(20~23kg), 유류할증료, MCIA 국제선 공항세가 모두 포함되어 있나요?',
  '리조트 내 5성 스파(CHI·AUM·Shine·Mogambo)나 레스토랑 크레딧이 포함된다면 현지 세금·봉사료 추가 여부와 사전 예약 가능 시점이 언제인가요?',
  '막탄 4박 + 보홀 2박(또는 시티 누스타/남부 2박) 분할 숙박 시 오션젯 비즈니스석·항구 픽업·대형 캐리어 위탁비가 포함인가요?',
  '리조트 내 커플 스냅 촬영 진행 시 외부 사진작가 출입 허가 및 리조트 반입 비용(Photo Fee)이 발생하는지 확인해 주세요.',
  '항공 발권 전·후 취소 및 날짜 변경 시 무료 취소 마감일(D-며칠)과 위약금 산정 기준을 서면으로 안내받을 수 있나요?'
];

export const CEBU_PRINT_CONFIG = {
  title: '🇵🇭 세부 신혼여행 완전정복 가이드 (확정 여행지)',
  subtitle: '2027-06-06(일) ~ 2027-06-13(일) · 6박 7일 · 인천↔막탄 직항 · 성인 2인 기준',
  itineraries: CEBU_SAMPLE_ITINERARIES,
  lastDayTitle: '6/12(토) 심야 귀국 마지막 날 타임라인 (0.5박 마사지·짐 보관 동선)',
  lastDayTimeline: CEBU_PRACTICAL_GUIDE.lastDayTimeline,
  essentials: CEBU_PRACTICAL_GUIDE.essentials,
  emergencyContacts: CEBU_SAFETY_AND_EMERGENCY.emergencyContacts,
  bookingTimeline: CEBU_BOOKING_TIMELINE,
  questions: CEBU_AGENCY_QUESTIONS,
  footerNote: '※ 모든 참고 예산·요금은 2026년 기준 안내(확정가 아님)이며 항공·리조트·입국(eTravel) 규정은 출발 전 공식 사이트에서 최종 재확인하세요.'
};

export function buildCebuPrintSheetData(itineraryKey = 'relax') {
  return buildDestinationPrintSheetData(CEBU_PRINT_CONFIG, itineraryKey);
}

const VALID_TABS = ['resorts', 'itineraries', 'tours', 'dining', 'transport', 'safety', 'checklist'];

let activeTab = 'resorts';
let resortZoneFilter = 'all';
let diningCategoryFilter = 'all';
let selectedItineraryKey = 'relax';
let deepOpen = true;
let lastAutoOpenState = false;

export function setCebuActiveTab(tabKey = 'resorts') {
  if (VALID_TABS.includes(tabKey)) activeTab = tabKey;
}

export function getCebuActiveTab() {
  return activeTab;
}

export function buildCebuItineraryText(key = selectedItineraryKey) {
  const plan = CEBU_SAMPLE_ITINERARIES.find(it => it.key === key) || CEBU_SAMPLE_ITINERARIES[0];
  return [
    `[🇵🇭 세부 신혼여행 추천 일정 · ${plan.title}]`,
    plan.summary,
    '',
    ...plan.days.map(d => `• ${d.day} | ${d.title}\n  - ${d.detail}`),
    '',
    '※ 항공편 시각·6월 현지 날씨(오후 스콜)에 맞춰 세부 순서를 탄력적으로 조정하세요.'
  ].join('\n');
}

export function buildCebuQuestionsText() {
  return [
    `[🇵🇭 세부 신혼여행 예약 전 필수 상담 질문 ${CEBU_AGENCY_QUESTIONS.length}가지]`,
    ...CEBU_AGENCY_QUESTIONS.map((q, i) => `${i + 1}. ${q}`)
  ].join('\n');
}

export function buildCebuEmergencyCardText() {
  return [
    '[🚨 필리핀 세부 신혼여행 긴급 연락처 · 24시간 병원]',
    ...CEBU_SAFETY_AND_EMERGENCY.emergencyContacts.map(c => `• ${c.name}: ${c.phone} (${c.detail})`),
    '',
    '• 필리핀 무료 공식 eTravel: https://etravel.gov.ph/ (도착 72시간 내)'
  ].join('\n');
}

export function renderCebuDeepGuideBody(ctx, { onFocusTrip, onOpenPacking } = {}) {
  const tabs = [
    ['resorts', `🏨 권역·리조트 (${CEBU_RESORT_CATALOG.length})`],
    ['itineraries', `🗓️ 6박7일 일정 (${CEBU_SAMPLE_ITINERARIES.length})`],
    ['tours', `🤿 투어·액티비티 (${CEBU_TOURS_AND_DINING.tours.length})`],
    ['dining', `🍽️ 맛집·스파·쇼핑`],
    ['transport', `✈️ 항공·교통·환전·팁`],
    ['safety', `🛂 입국·안전·긴급·회화`],
    ['checklist', `📅 예약 로드맵·질문 (${CEBU_AGENCY_QUESTIONS.length})`]
  ];

  const zoneButtons = [
    ['all', `전체 (${CEBU_RESORT_CATALOG.length})`],
    ['punta', `푼타엔가뇨 (${CEBU_RESORT_CATALOG.filter(r => r.zone === 'punta').length})`],
    ['maribago', `마리바고·코르도바 (${CEBU_RESORT_CATALOG.filter(r => r.zone === 'maribago').length})`],
    ['city', `세부시티·SRP (${CEBU_RESORT_CATALOG.filter(r => r.zone === 'city').length})`],
    ['bohol', `보홀 팡라오 (${CEBU_RESORT_CATALOG.filter(r => r.zone === 'bohol').length})`]
  ];

  const renderResortsTab = () => {
    const filtered = resortZoneFilter === 'all'
      ? CEBU_RESORT_CATALOG
      : CEBU_RESORT_CATALOG.filter(r => r.zone === resortZoneFilter);
    return E('div', { class: 'cebu-deep-pane' },
      E('h4', { class: 'cebu-subhead' }, '🗺️ 세부 · 보홀 4대 핵심 숙소 권역 한눈에 보기'),
      E('div', { class: 'cebu-zone-overview-grid' }, CEBU_ZONE_OVERVIEW.map(z => E('article', { class: 'cebu-info-card cebu-zone-card' },
        E('div', { class: 'cebu-info-card-head' },
          E('strong', {}, z.name),
          E('span', { class: 'spec-chip' }, z.airport)),
        E('p', { class: 'small cebu-resort-budget' }, z.vibe),
        E('p', { class: 'small' }, z.summary)))),
      E('h4', { class: 'cebu-subhead' }, `🏨 세부 · 보홀 검증 리조트 ${CEBU_RESORT_CATALOG.length}선 비교`),
      E('div', { class: 'trip-quick-filters cebu-zone-filters', role: 'group', 'aria-label': '세부 리조트 권역 필터' },
        zoneButtons.map(([key, label]) => E('button', {
          type: 'button',
          class: 'button quiet trip-filter-chip',
          'data-cebu-zone': key,
          'aria-pressed': String(resortZoneFilter === key),
          onclick: () => { resortZoneFilter = key; deepOpen = true; ctx.render(); }
        }, label))),
      E('div', { class: 'cebu-resort-grid' }, filtered.map(r => E('article', { class: 'cebu-resort-card', 'data-cebu-resort': r.id },
        E('div', { class: 'cebu-resort-head' },
          E('div', {},
            E('strong', { class: 'cebu-resort-name' }, r.name),
            E('span', { class: 'small muted cebu-resort-sub' }, `${r.zoneLabel} · ${r.airportTime}`)),
          E('div', { class: 'region-matrix-tags' }, r.tags.map(t => E('span', { class: 'spec-chip' }, t)))),
        E('p', { class: 'small cebu-resort-budget' }, r.budgetBand),
        E('p', { class: 'small cebu-resort-line' }, E('strong', {}, '추천 객실: '), r.roomPick),
        E('p', { class: 'small cebu-resort-line' }, E('strong', {}, '식음·스파: '), r.diningSpa),
        E('p', { class: 'small cebu-resort-line' }, E('strong', {}, '강점: '), r.strength),
        E('p', { class: 'small muted cebu-resort-line' }, E('strong', {}, '체크: '), r.caution),
        E('div', { class: 'cebu-resort-actions' },
          externalLink('공식 홈페이지 ↗', r.url, 'button quiet small-copy-btn'),
          onFocusTrip && r.linkedTripId
            ? button('연결 세부 플랜 보기 →', () => onFocusTrip(r.linkedTripId), 'button quiet small-copy-btn')
            : null)))));
  };

  const renderItinerariesTab = () => {
    const activePlan = CEBU_SAMPLE_ITINERARIES.find(it => it.key === selectedItineraryKey) || CEBU_SAMPLE_ITINERARIES[0];
    return E('div', { class: 'cebu-deep-pane' },
      E('div', { class: 'cebu-itinerary-head' },
        E('div', { class: 'trip-quick-filters', role: 'group', 'aria-label': '세부 추천 코스 선택' },
          CEBU_SAMPLE_ITINERARIES.map(it => E('button', {
            type: 'button',
            class: 'button quiet trip-filter-chip',
            'data-cebu-course': it.key,
            'aria-pressed': String(it.key === activePlan.key),
            onclick: () => { selectedItineraryKey = it.key; deepOpen = true; ctx.render(); }
          }, it.tabLabel))),
        E('div', { class: 'cebu-itinerary-actions' },
          button('📋 이 세부 일정표 복사', () => ctx.copyTextToClipboard(buildCebuItineraryText(activePlan.key), `${activePlan.tabLabel} 일정표를 복사했습니다.`, '세부 일정표 복사'), 'button quiet small-copy-btn'),
          button('🖨️ 세부 가이드 A4 인쇄 / PDF', () => printDestinationDeepGuide(CEBU_PRINT_CONFIG, activePlan.key), 'button quiet small-copy-btn'))),
      E('div', { class: 'cebu-itinerary-box' },
        E('strong', { class: 'cebu-itinerary-title' }, activePlan.title),
        E('p', { class: 'small muted' }, activePlan.summary),
        E('ol', { class: 'cebu-itinerary-days' }, activePlan.days.map(d => E('li', { class: 'cebu-day-row' },
          E('div', { class: 'cebu-day-head' },
            E('span', { class: 'spec-chip highlight' }, d.day),
            E('strong', {}, d.title)),
          E('p', { class: 'small' }, d.detail))))));
  };

  const renderToursTab = () => E('div', { class: 'cebu-deep-pane' },
    E('h4', { class: 'cebu-subhead' }, `🤿 세부 · 보홀 대표 투어 & 액티비티 ${CEBU_TOURS_AND_DINING.tours.length}선 · 6월 스콜 대비`),
    E('div', { class: 'cebu-tour-grid' }, CEBU_TOURS_AND_DINING.tours.map(t => E('article', { class: 'cebu-info-card' },
      E('div', { class: 'cebu-info-card-head' },
        E('strong', {}, t.name),
        E('span', { class: 'badge' }, t.stamina)),
      E('p', { class: 'small muted' }, `${t.area} · ${t.duration} · ${t.pickup}`),
      t.costHint ? E('p', { class: 'small cebu-resort-budget' }, t.costHint) : null,
      E('p', { class: 'small' }, E('strong', {}, '스콜·기상 대비: '), t.squallBackup),
      E('p', { class: 'small' }, E('strong', {}, '허니문 팁: '), t.tip)))));

  const renderDiningTab = () => {
    const diningCats = [
      ['all', `전체 (${CEBU_TOURS_AND_DINING.dining.length})`],
      ['michelin', `⭐ 미쉐린 2026 선정 (${CEBU_TOURS_AND_DINING.dining.filter(d => d.category === 'michelin').length})`],
      ['local', `🍖 막탄·로컬 맛집 (${CEBU_TOURS_AND_DINING.dining.filter(d => d.category === 'local').length})`],
      ['sunset', `🍹 선셋바·야시장·카페 (${CEBU_TOURS_AND_DINING.dining.filter(d => d.category === 'sunset').length})`]
    ];
    const filteredDining = diningCategoryFilter === 'all'
      ? CEBU_TOURS_AND_DINING.dining
      : CEBU_TOURS_AND_DINING.dining.filter(d => d.category === diningCategoryFilter);
    return E('div', { class: 'cebu-deep-pane' },
      E('h4', { class: 'cebu-subhead' }, `🍽️ 미쉐린 2026 · 막탄 · 세부시티 맛집 & 선셋바 ${CEBU_TOURS_AND_DINING.dining.length}선`),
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
          E('span', { class: 'spec-chip' + (d.category === 'michelin' ? ' highlight' : '') }, d.category === 'michelin' ? '⭐ 미쉐린' : d.hours)),
        E('p', { class: 'small muted' }, `${d.area}${d.category === 'michelin' ? ` · ${d.hours}` : ''}`),
        E('p', { class: 'small' }, d.note)))),
      E('p', { class: 'small cebu-tip-callout' }, CEBU_TOURS_AND_DINING.spaNote),
      E('h4', { class: 'cebu-subhead' }, '💆 5성 리조트 스파 vs 막탄 로컬 스파 · 0.5박 귀국팩'),
      E('div', { class: 'cebu-practical-grid' }, CEBU_SHOPPING_AND_SPA.spaCompare.map(s => E('article', { class: 'cebu-info-card' },
        E('strong', {}, s.title),
        E('p', { class: 'small muted' }, s.places),
        E('p', { class: 'small cebu-resort-budget' }, s.priceHint),
        E('p', { class: 'small' }, s.features)))),
      E('h4', { class: 'cebu-subhead' }, '🛍️ 세부 쇼핑몰 5곳 & 필수 기념품 8선'),
      E('div', { class: 'cebu-practical-grid' }, CEBU_SHOPPING_AND_SPA.malls.map(m => E('article', { class: 'cebu-info-card' },
        E('div', { class: 'cebu-info-card-head' },
          E('strong', {}, m.name),
          E('span', { class: 'spec-chip' }, m.area)),
        E('p', { class: 'small' }, m.note)))),
      E('div', { class: 'cebu-souvenir-grid' }, CEBU_SHOPPING_AND_SPA.souvenirs.map(item => E('article', { class: 'cebu-info-card cebu-souvenir-card' },
        E('strong', { class: 'small' }, `🎁 ${item.name}`),
        E('p', { class: 'small muted' }, item.tip)))));
  };

  const renderTransportTab = () => E('div', { class: 'cebu-deep-pane' },
    E('div', { class: 'cebu-flight-callout' },
      E('strong', {}, '✈️ 인천↔세부(ICN↔CEB) 직항 핵심 요약'),
      E('p', { class: 'small' }, CEBU_PRACTICAL_GUIDE.flights)),
    E('div', { class: 'cebu-practical-grid' }, CEBU_TRANSPORT_AND_COSTS.airlines.map(a => E('article', { class: 'cebu-info-card' },
      E('strong', {}, a.group),
      E('p', { class: 'small cebu-resort-budget' }, a.pattern),
      E('p', { class: 'small' }, a.note)))),
    E('div', { class: 'cebu-timeline-box' },
      E('strong', {}, '🌙 6/12(토) 심야 귀국 마지막 날 완벽 타임라인 (짐 보관 · 마사지 0.5박 동선)'),
      E('ol', { class: 'cebu-timeline-strip' }, CEBU_PRACTICAL_GUIDE.lastDayTimeline.map(step => E('li', { class: 'small' }, step)))),
    E('h4', { class: 'cebu-subhead' }, '🚕 주요 구간 이동수단 · 소요시간 · CCLEX/오션젯 요금'),
    E('div', { class: 'cebu-table-wrap', role: 'region', 'aria-label': '세부 주요 이동 구간 표' },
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
    E('h4', { class: 'cebu-subhead' }, '💱 환전 · ATM · 필리핀 적정 팁 & 2인 현지 경비 가이드'),
    E('div', { class: 'cebu-practical-grid' }, CEBU_TRANSPORT_AND_COSTS.currencyGuide.map(c => E('article', { class: 'cebu-info-card' },
      E('strong', {}, c.title),
      E('p', { class: 'small' }, c.body)))),
    E('div', { class: 'cebu-table-wrap', role: 'region', 'aria-label': '세부 항목별 적정 팁 표' },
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
      E('p', { class: 'small muted' }, b.detail)))));

  const renderSafetyTab = () => E('div', { class: 'cebu-deep-pane' },
    E('h4', { class: 'cebu-subhead' }, '🛂 입국 · eTravel · 세관 · 현지 필수 수칙'),
    E('div', { class: 'cebu-practical-grid' }, CEBU_PRACTICAL_GUIDE.essentials.map(item => E('article', { class: 'cebu-info-card' },
      E('strong', {}, item.title),
      E('p', { class: 'small' }, item.body)))),
    E('h4', { class: 'cebu-subhead' }, '🌦️ 6월 날씨 · 옷차림 & 건강·안전 주의사항'),
    E('div', { class: 'cebu-practical-grid' }, [...CEBU_SAFETY_AND_EMERGENCY.weatherCloth, ...CEBU_SAFETY_AND_EMERGENCY.safetyRules].map(item => E('article', { class: 'cebu-info-card' },
      E('strong', {}, item.title),
      E('p', { class: 'small' }, item.body)))),
    E('div', { class: 'cebu-emergency-box' },
      E('div', { class: 'cebu-itinerary-head' },
        E('strong', { class: 'cebu-itinerary-title' }, '🚨 세부 긴급 연락처 · 주세부 대한민국 분관 · 24시간 대형병원'),
        button('📋 긴급 연락처 6곳 복사', () => ctx.copyTextToClipboard(buildCebuEmergencyCardText(), '세부 긴급 연락처·병원 정보를 복사했습니다.', '세부 긴급 연락처 복사'), 'button quiet small-copy-btn')),
      E('div', { class: 'cebu-emergency-grid' }, CEBU_SAFETY_AND_EMERGENCY.emergencyContacts.map(c => E('article', { class: 'cebu-info-card cebu-emergency-card' },
        E('strong', {}, c.name),
        E('p', { class: 'cebu-emergency-phone' }, c.phone),
        E('p', { class: 'small muted' }, c.detail))))),
    E('h4', { class: 'cebu-subhead' }, '🗣️ 세부 실전 세부아노(비사야) & 영어 필수 회화 10선'),
    E('div', { class: 'cebu-phrase-grid' }, CEBU_SAFETY_AND_EMERGENCY.phrases.map(p => E('article', { class: 'cebu-info-card cebu-phrase-card' },
      E('strong', {}, p.phrase),
      E('p', { class: 'small cebu-resort-budget' }, p.pron),
      E('p', { class: 'small muted' }, p.meaning)))),
    E('div', { class: 'cebu-official-links' },
      E('span', { class: 'small muted' }, '공식 확인 링크: '),
      ...CEBU_PRACTICAL_GUIDE.officialLinks.map(([label, href]) => externalLink(`${label} ↗`, href, 'button quiet small-copy-btn'))),
    E('div', { class: 'cebu-deep-toolbar' },
      button('🖨️ 세부 가이드 A4 인쇄 / PDF', () => printDestinationDeepGuide(CEBU_PRINT_CONFIG, selectedItineraryKey), 'button quiet small-copy-btn'),
      onOpenPacking ? button('🧳 세부 맞춤 준비물 12건 추가·확인 ↓', onOpenPacking, 'button quiet small-copy-btn') : null));

  const renderChecklistTab = () => E('div', { class: 'cebu-deep-pane' },
    E('h4', { class: 'cebu-subhead' }, '📅 출발 D-180 → 당일 세부 예약 로드맵'),
    E('ol', { class: 'cebu-itinerary-days cebu-roadmap-list' }, CEBU_BOOKING_TIMELINE.map(step => E('li', { class: 'cebu-day-row' },
      E('div', { class: 'cebu-day-head' },
        E('span', { class: 'spec-chip highlight' }, step.stage),
        E('strong', {}, step.title)),
      E('p', { class: 'small' }, step.detail)))),
    E('h4', { class: 'cebu-subhead' }, `💬 세부 예약 전 필수 상담 질문 ${CEBU_AGENCY_QUESTIONS.length}가지`),
    E('p', { class: 'small muted' }, '심야 귀국 0.5박 동선·단독 픽업·호핑/보홀 기상 환불·허니문 특전·스냅 반입비까지 빠짐없이 확인하세요.'),
    E('ol', { class: 'cebu-questions-list' }, CEBU_AGENCY_QUESTIONS.map(q => E('li', { class: 'small' }, q))),
    E('div', { class: 'page-actions' },
      button(`📋 세부 상담 질문 ${CEBU_AGENCY_QUESTIONS.length}가지 복사`, () => ctx.copyTextToClipboard(buildCebuQuestionsText(), `세부 상담 질문 ${CEBU_AGENCY_QUESTIONS.length}가지를 복사했습니다.`, '세부 상담 질문 복사'), 'button small-copy-btn'),
      button('🖨️ 세부 가이드 A4 인쇄 / PDF', () => printDestinationDeepGuide(CEBU_PRINT_CONFIG, selectedItineraryKey), 'button quiet small-copy-btn'),
      onOpenPacking ? button('🧳 세부 맞춤 준비물 12건 추가·확인 ↓', onOpenPacking, 'button quiet small-copy-btn') : null));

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

  const tabBar = enhanceTablistKeyboard(E('div', { class: 'cebu-deep-tabs', role: 'tablist', 'aria-label': '세부 신혼여행 완전정복 백과사전 탭' },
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

  return E('div', { class: 'cebu-deep-body' }, tabBar, tabContent);
}

export function renderCebuDeepGuide(ctx, { autoOpen = true, onFocusTrip, onOpenPacking } = {}) {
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
    E('summary', {}, '📖 세부 신혼여행 완전정복 올인원 백과 (리조트 12 · 6박7일 5코스 · 투어 8 · 맛집·스파·쇼핑 · 항공·교통·팁 · 입국·안전·긴급·회화 · A4 인쇄)'),
    renderCebuDeepGuideBody(ctx, { onFocusTrip, onOpenPacking }));
}
