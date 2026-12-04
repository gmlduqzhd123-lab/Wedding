import { E, button, externalLink, enhanceTablistKeyboard } from './dom.js?v=wedding-features-81';

export const CEBU_RESORT_CATALOG = [
  {
    id: 'shangrila-mactan',
    name: '샹그릴라 막탄 리조트 앤 스파',
    zone: 'punta',
    zoneLabel: '푼타엔가뇨',
    airportTime: '공항 20~25분',
    tags: ['전용 산호비치', '오션윙', '5성 럭셔리'],
    roomPick: '오션윙 파노라마 · 오션윙 프리미어(오션윙 전용 라운지·조식 여유)',
    diningSpa: 'Cowrie Cove(해변 씨푸드), Acqua, Tides 뷔페 · CHI, The Spa',
    budgetBand: '참고 500만~620만 원대(2인 6박 패키지/자유 계획 · 확정가 아님)',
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
    tags: ['단독 풀빌라', '3단 인피니티풀', '프라이빗 비치'],
    roomPick: '디럭스 가든 2박 + 프라이빗 풀빌라 4박 분할 (예산·프라이버시 균형)',
    diningSpa: 'Azure Beach Club(선셋·시그니처 바), Saffron, Enye · AUM 스파',
    budgetBand: '참고 610만~640만 원대(풀빌라 포함 2인 6박 · 확정가 아님)',
    strength: '6헥타르 부지 안에 단독 플런지 풀빌라·3단 인피니티풀·비치클럽이 모여 있어 발리 풀빌라 대비 합리적인 예산으로 프라이빗 휴양이 가능합니다.',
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
    tags: ['신축 5성', '메리어트 계열', '동굴 바(Buhi)'],
    roomPick: '오션뷰 킹 · 허니문 스위트 (고층 파노라마 바다 전망)',
    diningSpa: 'Buhi Cave Bar(천연 동굴 바), 5 Cien 올데이 다이닝 · Shine 스파',
    budgetBand: '참고 490만~550만 원대(2인 6박 · 확정가 아님)',
    strength: '막탄의 신축급 메리어트 계열 5성 리조트라 객실 컨디션·인테리어가 깔끔하고 해안 동굴 바 Buhi 분위기가 허니문에 잘 어울립니다.',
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
    roomPick: '디럭스 씨뷰 · 두짓 클럽 씨뷰(라운지 애프터눈티/이브닝 칵테일)',
    diningSpa: 'Benjarong(태국 파인다이닝), Tradewinds Café, The View 바 · Namm 스파',
    budgetBand: '참고 460만~510만 원대(가성비 2인 6박 · 확정가 아님)',
    strength: '400만 원대 중후반 예산으로도 바다와 맞닿은 100m 대형 인피니티풀의 탁 트인 선셋과 태국 브랜드 스파·미식을 누릴 수 있습니다.',
    caution: '자연 산호 해변보다 인피니티풀 비중이 높고 푼타엔가뇨 끝단에 위치해 외부 이동 시 그랩 호출 시간을 여유 있게 잡으세요.',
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
    roomPick: '라군사이드 또는 워터스엣지(발코니에서 바로 해수 라군 연결)',
    diningSpa: 'Kilimanjaro Kafé(24시간), Fiji 해산물, Palermo · Mogambo Springs 스파',
    budgetBand: '참고 490만 원대(우리끼리 반자유 2인 6박 · 확정가 아님)',
    strength: '리조트 중앙을 가득 채운 거대한 해수 라군과 저층 빌리지 감성이 독보적이며, 카약·패들보드·스파까지 리조트 안에서 하루 종일 즐길 수 있습니다.',
    caution: '부지가 넓고 클래식한 콜로니얼 스타일이므로 최신 모던 인테리어 선호 시 쉐라톤·더리프·누스타와 비교해 고르세요.',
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
    diningSpa: '오션뷰 인피니티풀 데크·더 웨이브 레스토랑·베이커리 카페',
    budgetBand: '참고 480만~560만 원대(자유여행 2인 6박 · 확정가 아님)',
    strength: '모던하고 세련된 리조트 디자인과 오션프론트 인피니티풀이 돋보여 젊은 커플·자유여행객 만족도가 높고 마리바고 맛집 거리 접근성이 좋습니다.',
    caution: '대형 리조트 대비 비치·키즈·부대시설 규모는 콤팩트해 조용한 커플 휴식·자유 일정에 맞습니다.',
    url: 'https://www.thereef.ph/',
    linkedTripId: 'cebu'
  },
  {
    id: 'jpark-mactan',
    name: '제이파크 아일랜드 리조트 앤 워터파크',
    zone: 'maribago',
    zoneLabel: '마리바고·라푸라푸',
    airportTime: '공항 20분',
    tags: ['마리바고 최중심', '단독 풀빌라', '한식·맛집 천국'],
    roomPick: '막탄 스위트 오션뷰 · 자쿠지/풀빌라 (커플 조용한 동선)',
    diningSpa: 'The Abalone 뷔페, 마루(Maru) 한식당, Coral 해산물 · 카라 스파',
    budgetBand: '참고 480만~580만 원대(자유여행 2인 6박 · 확정가 아님)',
    strength: '도보권에 마리바고 그릴·골드망고·슈퍼마켓·마사지샵이 밀집해 있어 첫 세부 자유여행도 동선 부담이 가장 적고 한식·조식 대응이 탄탄합니다.',
    caution: '워터파크 특성상 가족 단위 투숙객이 많아 조용한 허니문을 원하면 풀빌라 존이나 오션윙 리조트와 섞어 묵는 것도 방법입니다.',
    url: 'https://www.jparkislandresort.com/',
    linkedTripId: 'cebu'
  },
  {
    id: 'nustar-cebu',
    name: '누스타(NUSTAR) 리조트 · 필리 & 누스타 호텔',
    zone: 'city',
    zoneLabel: '세부시티 SRP (카위트섬)',
    airportTime: '공항 CCLEX 30분',
    tags: ['최신 5성 럭셔리', '쇼핑·파인다이닝', '우천 완벽 대비'],
    roomPick: '필리(Fili) 시뷰 킹 또는 누스타 호텔 프리미어 시뷰 (막탄 4박 후 2박 콤보)',
    diningSpa: 'Fili Café, Xin Tian Di(중식·베이징덕), Il Primo 스테이크 · 하구나 스파',
    budgetBand: '참고 570만 원대(막탄 4박 + 누스타 2박 콤보 · 확정가 아님)',
    strength: 'CCLEX 해상대교를 건너 공항 30분·세부 시내 15~20분 거리의 최신 워터프론트 복합 리조트입니다. 6월 스콜이 와도 명품몰·다이닝·카지노 등 실내 호캉스가 완벽합니다.',
    caution: '전용 해수욕장은 없으므로 앞 4박은 막탄 비치 리조트에서 보내고 마지막 2박에 조합할 때 가장 만족도가 높습니다.',
    url: 'https://nustar.ph/',
    linkedTripId: 'cebu-city-nustar'
  }
];

export const CEBU_SAMPLE_ITINERARIES = [
  {
    key: 'relax',
    tabLabel: '코스 A · 막탄 호캉스 (6박)',
    title: '코스 A · 막탄 5성 리조트 초여유 호캉스 + 시티 야경 1일 (6박 7일)',
    summary: '예식 직후 체력 회복을 최우선으로 둔 가장 인기 있는 기본 루트입니다. 숙소 이동 없이 막탄 5성 리조트에서 수영·스파·호핑·맛집을 여유롭게 누립니다.',
    days: [
      { day: '1일차 (6/6 일)', title: '인천 저녁 출발 → 막탄 도착 체크인', detail: '인천(ICN) 18:45~21:35 직항 탑승 → 막탄-세부 공항(T2) 밤 도착 · 유심/그랩 확인 → 차량 20~30분 이동 · 리조트 체크인 후 휴식' },
      { day: '2일차 (6/7 월)', title: '리조트 프라이빗 비치 스노클링 & 마사지', detail: '느긋한 조식 → 오전 햇살 좋을 때 리조트 전용 산호 비치·인피니티풀 → 낮 리조트/마리바고 오일 마사지 → 선셋 칵테일 & 비치 디너' },
      { day: '3일차 (6/8 화)', title: '막탄 프라이빗 아일랜드 호핑투어', detail: '오전 출항(6월 스콜 회피) 올랑고·힐루뚱안·날루수안 호핑 & 열대어 스노클링·선상 씨푸드 → 오후 리조트 샤워 후 휴식' },
      { day: '4일차 (6/9 수)', title: '커플 럭셔리 스파 & 카바나 미식', detail: 'CHI/AUM/모감보 커플 스파 트리트먼트 → 수영장 데이베드 휴양 → 저녁 마리바고 그릴 또는 골드망고 그릴 식사(그랩/셔틀)' },
      { day: '5일차 (6/10 목)', title: '세부 시티 · TOPS 24시 전망대 야경 투어', detail: '오전 리조트 풀 휴식 → 오후 CCLEX 대교 드라이브 · NUSTAR/아얄라몰 쇼핑 & 하우스 오브 레촌 → 저녁 TOPS 610m 전망대 노을·야경 & Top of Cebu' },
      { day: '6일차 (6/11 금)', title: '액티비티 선택 or 리조트 2차 휴양', detail: '체력에 따라 란타우 선셋 씨푸드·패러세일링/제트스키 또는 종일 리조트 풀사이드 독서·스냅 사진 촬영' },
      { day: '7일차 (6/12 토 ~ 6/13 일 새벽)', title: '체크아웃 → 마사지·석식 → 새벽 직항 귀국', detail: '11:30 짐 정리·체크아웃(짐 보관 또는 레이트 체크아웃) → 오후 카페·기념품(건망고·조비스 바나나칩) → 19:30 전신마사지·샤워팩 → 21:30 공항 T2 드랍 → 00:15~02:00 출발 · 6/13 아침 인천 도착' }
    ]
  },
  {
    key: 'bohol',
    tabLabel: '코스 B · 막탄 4박 + 보홀 2박',
    title: '코스 B · 막탄 4박 휴양 + 보홀 팡라오 2박 바다거북 콤보 (6박 7일)',
    summary: '리조트 휴양에 더해 에메랄드빛 알로나 비치와 발리카삭 바다거북 스노클링까지 한 번에 보고 싶은 커플 추천 코스입니다.',
    days: [
      { day: '1일차 (6/6 일)', title: '인천 출발 → 막탄 도착 체크인 (4박)', detail: '인천 저녁 직항 → 막탄 공항 밤 도착 → 막탄 5성 리조트 체크인' },
      { day: '2일차 (6/7 월)', title: '막탄 비치 스노클링 & 커플 스파', detail: '리조트 조식 → 전용 비치·수영장 여유 휴식 → 오후 커플 아로마 스파 → 선셋 칵테일' },
      { day: '3일차 (6/8 화)', title: '막탄 호핑투어 or 마리바고 맛집 투어', detail: '오전 막탄 근해 호핑 또는 리조트 액티비티(카약·패들보드) → 저녁 마리바고/란타우 씨푸드' },
      { day: '4일차 (6/9 수)', title: '리조트 풀빌라/오션윙 완전 휴식', detail: '내일 보홀 이동 전 리조트에서 넉넉히 쉬며 짐 소분 정리(큰 캐리어 보관 서비스 활용 검토)' },
      { day: '5일차 (6/10 목)', title: '오션젯 페리 세부→보홀 이동 & 알로나 비치', detail: '오전 체크아웃 후 세부 Pier 1 이동 → 오션젯 고속페리(약 2시간, 비즈니스석 추천) → 보홀 탁빌라란 도착·팡라오 리조트 체크인 → 알로나 비치 산책·선셋 디너' },
      { day: '6일차 (6/11 금)', title: '발리카삭 거북이·돌핀 호핑 + 보홀 육상 선택', detail: '이른 아침 돌고래 와칭 → 발리카삭 바다거북·산호 스노클링 → 오후 보홀 핵심 육상(초콜릿 힐·안경원숭이·로복강 크루즈) 또는 알로나 스파' },
      { day: '7일차 (6/12 토 ~ 6/13 일 새벽)', title: '오전 여운 → 오후 페리로 세부 복귀 → 귀국', detail: '기상 변수 대비 낮~오후 페리로 세부 Pier 1 안전 복귀 → 마사지·샤워·저녁 식사 후 막탄 공항 T2 이동 → 6/13 새벽 귀국편 탑승' }
    ]
  },
  {
    key: 'adventure',
    tabLabel: '코스 C · 막탄 4박 + 남부 오슬롭·모알보알 2박',
    title: '코스 C · 막탄 4박 휴양 + 남부 오슬롭·모알보알 2박 버킷리스트 (6박 7일)',
    summary: '막탄에서 새벽 2시 출발하는 16시간 강행군 대신 모알보알에서 2박을 묵어 체력을 아끼면서 고래상어·정어리떼·가와산 폭포를 여유 있게 즐깁니다.',
    days: [
      { day: '1일차 (6/6 일)', title: '인천 출발 → 막탄 도착 체크인 (4박)', detail: '인천 저녁 직항 → 막탄 공항 밤 도착 → 리조트 체크인' },
      { day: '2일차 (6/7 월)', title: '예식 피로 회복 & 프라이빗 비치', detail: '늦잠·조식 후 리조트 비치와 인피니티풀 중심의 무리 없는 휴식 · 커플 마사지' },
      { day: '3일차 (6/8 화)', title: '막탄 리조트 스파 & 미식 데이', detail: '오전 카약/스노클링 → 오후 리조트 스파 & 애프터눈 티 → 저녁 마리바고 맛집 디너' },
      { day: '4일차 (6/9 수)', title: '세부 시티 또는 TOPS 야경 데이', detail: '여유롭게 오전 휴식 후 세부 시티 역사 명소·레촌 맛집·TOPS 야경 탐방 후 막탄 귀환' },
      { day: '5일차 (6/10 목)', title: '모알보알 이동 · 정어리떼 & 거북이 스노클링', detail: '전용 차량으로 막탄 출발(약 3시간) → 모알보알 파낙사마 해변 체크인 → 해변 바로 앞 수백만 정어리떼·바다거북 스노클링 · 칠리바 선셋' },
      { day: '6일차 (6/11 금)', title: '오슬롭 고래상어 · 투말록 폭포 · 가와산', detail: '모알보알 이른 아침 출발(편도 약 1.5시간으로 새벽 기상 대폭 단축) → 오슬롭 고래상어(06:00~12:00) & 투말록 폭포 → 바디안 가와산 폭포 관람/캐녀닝(수위 확인)' },
      { day: '7일차 (6/12 토 ~ 6/13 일 새벽)', title: '오전 막탄 복귀 · 귀국 마사지 · 출국', detail: '오전 모알보알→막탄 이동(약 3시간) → 전신마사지·샤워·석식 후 막탄 공항 T2 이동 → 6/13 새벽 귀국' }
    ]
  }
];

export const CEBU_TOURS_AND_DINING = {
  tours: [
    {
      name: '🏝️ 막탄 아일랜드 호핑투어',
      area: '올랑고·힐루뚱안·날루수안·판다논',
      duration: '약 5~6시간 (오전 09:00~15:00)',
      pickup: '막탄 리조트 차량/선착장 픽업',
      stamina: '하~중 (휴양 커플 1순위)',
      squallBackup: '6월 오후 스콜 전 귀항하도록 오전 8:30~9:00 출발 추천',
      tip: '허니문은 조인 배보다 2인 단독(프라이빗) 방카 + 선상 씨푸드·열대과일·수중 고프로 촬영 포함 옵션을 비교해 보세요.'
    },
    {
      name: '🦈 오슬롭 고래상어 + 투말록/수밀론',
      area: '세부 최남단 탄아완(Tan-awan)',
      duration: '막탄 당일 왕복 14~16시간 / 남부 숙박 시 5~6시간',
      pickup: '막탄 새벽 02:00~03:00 출발 또는 남부 05:30 출발',
      stamina: '상 (새벽 이동·수영)',
      squallBackup: '선크림 사용 제한(고래상어 보호) · 파도 높은 날 입수 통제 가능',
      tip: '06:00~12:00까지만 운영해 오전에 줄이 짧습니다. 체력 부담을 줄이려면 모알보알 1~2박 코스로 묶는 것이 좋습니다.'
    },
    {
      name: '🐟 모알보알 정어리떼 · 거북이 + 가와산 캐녀닝',
      area: '세부 서남부 파낙사마·바디안',
      duration: '남부 이동 포함 1일 (스노클링만 반나절 가능)',
      pickup: '전용 차량 대절 추천',
      stamina: '정어리 스노클링(중) / 가와산 풀캐녀닝(상)',
      squallBackup: '폭우 직후 가와산 폭포 입수 통제 시 모알보알 스노클링/카페 전환',
      tip: '파낙사마 해변은 배 타지 않고 비치 바로 앞에서 수백만 마리 정어리떼와 바다거북을 볼 수 있어 만족도가 높습니다.'
    },
    {
      name: '🐢 보홀 발리카삭 · 초콜릿 힐 (당일 or 2박)',
      area: '보홀 팡라오·탁빌라란',
      duration: 'OceanJet 고속페리 편도 약 2시간 (하루 10+회 운항)',
      pickup: '세부 1번 부두(Pier 1) ↔ 보홀 탁빌라란 항구',
      stamina: '중 (당일보다 1~2박 권장)',
      squallBackup: '해상 기상 특보 시 페리 결항 대비, 귀국일(6/12) 당일 오전에 뱃시간 금지 — 전날/오후 복귀',
      tip: 'OceanJet 비즈니스석(약 ₱1,200+터미널피 별도 확인)은 에어컨·좌석 공간이 넉넉해 이동 피로를 크게 줄여 줍니다.'
    },
    {
      name: '🌃 세부 시티 TOPS 전망대 · 역사 · NUSTAR 투어',
      area: '부사이 TOPS · 카위트 NUSTAR · 다운타운',
      duration: '오후~야경 반나절 (14:00~21:30)',
      pickup: '그랩(CCLEX 30분) 또는 IT파크 TOPS 공식 셔틀(왕복+입장 ₱200)',
      stamina: '하 (비 오는 날 최고 대안)',
      squallBackup: '비 오면 아얄라몰·NUSTAR 명품관·실내 파인다이닝으로 일정 즉시 전환',
      tip: '2024년 재개장한 TOPS 전망대는 24시간 운영(입장료 ₱100)이며, 산 위라 바람이 선선해 얇은 겉옷을 챙기면 좋습니다.'
    }
  ],
  dining: [
    { name: '마리바고 그릴 (Maribago Grill)', area: '막탄 마리바고', hours: '10:00~22:00', note: '열대 정원 목조 카바나 야외석 · 갈릭쉬림프·치킨·칼라마리(오징어튀김) · Klook/카톡 픽업 세트 또는 그랩 이동' },
    { name: '골드망고 그릴 (Gold Mango Grill)', area: '막탄 마리바고', hours: '11:00~22:00', note: '한국인 후기 최상위권 · 파인애플 볶음밥, 버터갈릭/치즈 오징어 구이, 코코넛 쉬림프, 로제 파스타 추천' },
    { name: '코우리 코브 (Cowrie Cove) & 아쥬르 (Azure)', area: '막탄 푼타엔가뇨/마리바고', hours: '저녁·선셋 타임', note: '비투숙객도 사전 예약으로 방문 가능한 샹그릴라 바다 앞 씨푸드 다이닝 / 크림슨 비치클럽 칵테일' },
    { name: '부히 동굴 바 (Buhi Cave Bar)', area: '막탄 쉐라톤', hours: '주간~심야', note: '천연 해안 동굴 지형을 살린 쉐라톤 시그니처 칵테일·지중해 타파스 바 — 허니문 선셋 무드 최고' },
    { name: '란타우 (Lantaw Cordova / Il Corso)', area: '코르도바 · SRP 해변', hours: '11:00~21:00', note: '바다 위 수상 데크에서 참치뱃살 구이·갈릭크랩·망고쉐이크 + 일몰 감상(저녁 창가석은 하루 전 예약 필수)' },
    { name: '하우스 오브 레촌 (House of Lechon)', area: '세부시티 아카시아 스트리트', hours: '10:00~21:00', note: '미쉐린 가이드 선정 카르카르 스타일 통돼지 바비큐 레촌 · 쾌적한 실내·신용카드 결제 가능' },
    { name: '탑 오브 세부 (Top of Cebu)', area: '부사이 TOPS 전망대 내', hours: '11:00~23:00', note: '세부 시티 야경 파노라마를 내려다보며 즐기는 퓨전 필리핀 다이닝(TOPS 게이트 입장료 ₱100 별도)' },
    { name: '세부 시티 야시장 · 쇼핑 참고 (수그보/아얄라)', area: '세부 IT파크 · 아얄라/누스타', hours: '주말 저녁 중심·유동적', note: 'IT파크 야시장(수그보 메르카도)은 부지 이전·운영 요일 변동이 있어 방문 전 최신 영업 여부를 확인하고, 우천 시 아얄라·NUSTAR·SM씨사이드를 활용하세요.' }
  ],
  spaNote: '✨ 스파 & 심야 귀국 팁: 5성 리조트 시그니처 스파(샹그릴라 CHI·크림슨 AUM·플랜테이션 베이 모감보)에서 1회 커플 트리트먼트를 경험하고, 마지막 날 밤 비행기 전에는 막탄 ‘귀국 마사지+샤워+공항 드랍’ 0.5박 팩이나 리조트 레이트 체크아웃을 활용하면 땀과 피로 없이 쾌적하게 비행기에 탈 수 있습니다.'
};

export const CEBU_PRACTICAL_GUIDE = {
  flights: '인천(ICN)↔세부 막탄(CEB) 직항은 대한항공(KE)·아시아나·진에어·제주항공·세부퍼시픽 등이 운항하며 평균 4시간 30~45분 소요(시차 한국보다 -1시간). 한국 출발은 대체로 18:45~21:40 저녁 출발→밤 도착, 귀국은 00:15~02:10 새벽 출발→아침 인천 도착 일정이 주력입니다.',
  lastDayTimeline: [
    '11:30 짐 패킹 완료 · 체크아웃 (리조트 벨데스크 보관 또는 레이트 체크아웃)',
    '12:30 리조트 수영장/라운지 마지막 휴식 또는 세부시티 카페·쇼핑',
    '17:30 선셋 씨푸드 석식 & 기념품 구매(건망고·조비스 바나나칩·7D 등)',
    '19:30 전신 아로마 마사지 90~120분 + 개별 샤워 & 기내 편한 복장 환복',
    '21:30 막탄-세부 국제공항(터미널 2) 드랍 · 출국 수속 (국제선 공항세 항공권 포함 확인)',
    '00:15~02:00 CEB 출발 → 6/13 이른 아침 인천 도착'
  ],
  essentials: [
    {
      title: '🛂 입국 · eTravel (무료 공식만!)',
      body: '한국 국적 30일 무비자 입국. 여권 잔여 유효기간 6개월 이상·왕복 항공권·입국 72시간 내 공식 eTravel(etravel.gov.ph 또는 eGovPH 앱) QR 등록이 필수입니다. 수수료를 요구하는 사칭 유료 대행 사이트를 절대 이용하지 마세요.'
    },
    {
      title: '✈️ 막탄 공항 T2 · 공항세/여행세',
      body: '국제선은 새로 단장한 막탄-세부 공항 터미널 2(T2)를 이용합니다. 국제선 공항세는 대부분 항공권 발권 운임에 통합 포함되어 있으며, 필리핀 여행세(₱1,620)는 자국민 및 1년 초과 체류 외국인 대상이라 단기 관광객은 비대상입니다(예외 시에만 확인).'
    },
    {
      title: '🚕 이동 · 그랩(Grab) & CCLEX 대교',
      body: '현지 택시 흥정 스트레스 없이 이동하려면 한국에서 그랩(Grab) 앱 설치+카드 등록·SMS 인증을 마치고 가세요. 막탄↔세부시티 남부(SRP/누스타/일코르소) 이동 시 CCLEX 해상대교를 타면 약 25~30분으로 크게 단축됩니다.'
    },
    {
      title: '💳 환전 · 결제 · 적정 팁 매너',
      body: '리조트·백화점·그랩은 트래블카드(트래블월렛/트래블로그) 결제가 편하고, 호핑·로컬시장·팁은 현금(PHP)이 필수입니다. 팁은 의무는 아니나 호핑 선원/마사지(₱100~200), 객실 하우스키핑/벨보이(₱50~100)에 맞춰 소액권(₱50·₱100)을 넉넉히 준비하세요.'
    },
    {
      title: '🔌 220V 콘센트 · eSIM · 물갈이 대비',
      body: '필리핀은 220V/60Hz이지만 11자형(A/B타입)과 한국형(C/F)이 섞여 있어 멀티어댑터가 꼭 필요합니다. 양치·음용은 생수만 사용하고, 민감한 커플은 여행용 샤워기 필터와 정장제·모기기피제를 챙기면 안전합니다.'
    },
    {
      title: '🌦️ 6월 날씨 (PAGASA 제3기후형)',
      body: '6월 막탄 평년 기온은 26~31℃·강수량은 약 180.7mm로 건기→우기 전환기입니다. 한국 장마처럼 종일 비가 오기보다 오후·저녁 1~2시간 스콜이 지나가는 날이 많아 호핑투어는 오전, 스파·쇼핑은 오후에 두면 쾌적합니다.'
    }
  ],
  officialLinks: [
    ['필리핀 공식 eTravel (무료)', 'https://etravel.gov.ph/'],
    ['PAGASA 필리핀 기상청', 'https://www.pagasa.dost.gov.ph/information/climate-philippines'],
    ['오션젯(OceanJet) 세부↔보홀', 'https://www.oceanjet.net/'],
    ['TOPS 세부 전망대 공식', 'https://www.topscebu.ph/tickets-and-park-information'],
    ['누스타(NUSTAR) 리조트', 'https://nustar.ph/']
  ]
};

export const CEBU_AGENCY_QUESTIONS = [
  '심야 귀국편(00:15~02:00) 기준 마지막 날(6/12) 레이트 체크아웃, 0.5박 또는 마사지·샤워·공항 드랍팩이 포함되어 있나요?',
  '막탄 아일랜드 호핑투어가 2인 단독(프라이빗) 방카인지 조인 행사인지, 환경세·스노클링 장비·수중촬영 포함 여부를 확인하고 싶습니다.',
  '리조트 체크인 시 보증금(디파짓, 카드/현금 기준) 금액과 리조트 세금·봉사료(10% 봉사료+지방세)가 견적에 모두 포함인가요?',
  '6월 스콜이나 해상 기상 악화로 호핑·보홀·오슬롭 투어가 취소될 경우 대체 실내 일정 또는 부분 환불 기준이 어떻게 되나요?',
  '객실 동·층수(예: 샹그릴라 메인윙 vs 오션윙, 크림슨 디럭스 2박+풀빌라 4박 분할) 확정 여부와 베드 타입(킹 베드) 지정이 가능한가요?',
  '막탄 공항↔리조트 왕복 차량이 우리끼리 단독 차량인지, 한국어 가이드·현지 기사 팁/경비가 완전히 포함인가요?',
  '허니문 특전(스파·와인·허니문 케이크·베드 데코레이션 등) 적용 조건과 청첩장 제출 기한이 어떻게 되나요?',
  '인천↔세부 항공권 발권 전·후 취소 및 날짜 변경 위약금 기준일(D-며칠)과 여행자보험 보장 한도를 안내해 주세요.'
];

export function buildCebuItineraryText(itineraryKey = 'relax') {
  const plan = CEBU_SAMPLE_ITINERARIES.find(it => it.key === itineraryKey) || CEBU_SAMPLE_ITINERARIES[0];
  if (!plan) return '';
  return [
    `[🇵🇭 ${plan.title}]`,
    plan.summary,
    '',
    ...plan.days.map(d => `• ${d.day} — ${d.title}\n  ${d.detail}`)
  ].join('\n');
}

export function buildCebuQuestionsText() {
  return [
    '[🇵🇭 세부 신혼여행 여행사·리조트 상담 필수 질문 8가지 (2027-06-06~13)]',
    '',
    ...CEBU_AGENCY_QUESTIONS.map((q, idx) => `${idx + 1}. ${q}`)
  ].join('\n');
}

const CEBU_PRINT_CONFIG = {
  title: '🇵🇭 세부 허니문 완전정복 딥가이드',
  subtitle: '2027-06-06(일) 출발 ~ 2027-06-13(일) 도착 목표 · 성인 2인 · 막탄 6박(보홀·시티·남부 콤보 포함)',
  itineraries: CEBU_SAMPLE_ITINERARIES,
  lastDayTitle: '마지막 날(6/12) 심야 귀국 타임라인 (짐 보관 · 마사지 0.5박)',
  lastDayTimeline: CEBU_PRACTICAL_GUIDE.lastDayTimeline,
  essentials: CEBU_PRACTICAL_GUIDE.essentials,
  questions: CEBU_AGENCY_QUESTIONS,
  footerNote: '※ 2026-12-04 기준 조사 자료이며 항공·리조트 요금 및 입국 규정은 예약 전 공식 사이트에서 최종 재확인하세요.'
};

export function buildDestinationPrintSheetData(guide, itineraryKey = '') {
  const itineraries = Array.isArray(guide?.itineraries) ? guide.itineraries : [];
  const itinerary = itineraries.find(it => it.key === itineraryKey) || itineraries[0] || { key: 'default', title: '추천 일정', summary: '', days: [] };
  return {
    title: guide?.title || '허니문 딥가이드',
    subtitle: guide?.subtitle || '',
    itinerary,
    lastDayTitle: guide?.lastDayTitle || '마지막 날 귀국 동선',
    lastDayTimeline: Array.isArray(guide?.lastDayTimeline) ? guide.lastDayTimeline : [],
    essentials: Array.isArray(guide?.essentials) ? guide.essentials : [],
    questions: Array.isArray(guide?.questions) ? guide.questions : [],
    footerNote: guide?.footerNote || '※ 항공·리조트 요금 및 입국 규정은 예약 전 공식 사이트에서 최종 재확인하세요.'
  };
}

export function buildCebuPrintSheetData(itineraryKey = 'relax') {
  return buildDestinationPrintSheetData(CEBU_PRINT_CONFIG, itineraryKey);
}

export function printDestinationDeepGuide(guide, itineraryKey = '') {
  if (typeof document === 'undefined' || typeof window === 'undefined') return;
  const data = buildDestinationPrintSheetData(guide, itineraryKey);
  document.querySelectorAll('.print-only-sheet').forEach(el => el.remove());
  document.body.classList.remove('print-guest-sheet', 'print-gift-sheet', 'print-dayops-sheet', 'print-shoot-sheet', 'print-dest-guide-sheet');

  const sheet = E('section', { class: 'print-only-sheet print-dayops-root', 'aria-label': `${data.title} A4 인쇄본` },
    E('h1', {}, data.title),
    data.subtitle ? E('p', { class: 'small' }, data.subtitle) : null,
    E('h2', {}, `1. 선택한 일정표 — ${data.itinerary.title}`),
    data.itinerary.summary ? E('p', { class: 'small' }, data.itinerary.summary) : null,
    E('ol', {}, (data.itinerary.days || []).map(d => E('li', {},
      E('strong', {}, `${d.day} — ${d.title}`),
      E('div', { class: 'small' }, d.detail)))),
    E('h2', {}, `2. ${data.lastDayTitle}`),
    E('ol', {}, data.lastDayTimeline.map(step => E('li', {}, step))),
    E('h2', {}, '3. 입국 · 현지 핵심 체크'),
    E('ul', {}, data.essentials.map(item => E('li', {}, E('strong', {}, `${item.title}: `), item.body))),
    E('h2', {}, `4. 전용 상담 필수 질문 (${data.questions.length}가지)`),
    E('ol', {}, data.questions.map(q => E('li', {}, q))),
    E('p', { class: 'print-sheet-foot' }, data.footerNote));

  document.body.append(sheet);
  document.body.classList.add('print-dest-guide-sheet');
  let cleaned = false;
  const cleanup = () => {
    if (cleaned) return;
    cleaned = true;
    document.body.classList.remove('print-dest-guide-sheet');
    sheet.remove();
    window.removeEventListener('afterprint', cleanup);
  };
  window.addEventListener('afterprint', cleanup, { once: true });
  window.print();
  setTimeout(cleanup, 1500);
}

let deepOpen = false;
let lastAutoOpenState = false;
let activeTab = 'resorts';
let resortZoneFilter = 'all';
let selectedItineraryKey = 'relax';

export function renderCebuDeepGuideBody(ctx, { onFocusTrip, onOpenPacking } = {}) {
  if (ctx.isGuestMode()) return null;

  const tabs = [
    ['resorts', `🏨 막탄·시티 리조트 ${CEBU_RESORT_CATALOG.length}선`],
    ['itineraries', '🗓️ 6박7일 추천 일정 3종'],
    ['tours', '🤿 투어 · 스파 · 맛집'],
    ['practical', '🛂 입국 · 환전 · 심야귀국'],
    ['questions', '💬 세부 상담 질문 8']
  ];

  const zoneButtons = [
    ['all', `전체 (${CEBU_RESORT_CATALOG.length})`],
    ['punta', '푼타엔가뇨 (프라이빗 비치)'],
    ['maribago', '마리바고·라푸라푸 (풀빌라·맛집)'],
    ['city', '세부시티 SRP (신축·쇼핑)']
  ];

  const renderResortsTab = () => {
    const filtered = resortZoneFilter === 'all'
      ? CEBU_RESORT_CATALOG
      : CEBU_RESORT_CATALOG.filter(r => r.zone === resortZoneFilter);
    return E('div', { class: 'cebu-deep-pane' },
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
            ? button('연결 후보 보기 →', () => onFocusTrip(r.linkedTripId), 'button quiet small-copy-btn')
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
    E('h4', { class: 'cebu-subhead' }, '🤿 세부 대표 투어 5가지 · 체력·6월 스콜 대비'),
    E('div', { class: 'cebu-tour-grid' }, CEBU_TOURS_AND_DINING.tours.map(t => E('article', { class: 'cebu-info-card' },
      E('div', { class: 'cebu-info-card-head' },
        E('strong', {}, t.name),
        E('span', { class: 'badge' }, t.stamina)),
      E('p', { class: 'small muted' }, `${t.area} · ${t.duration} · ${t.pickup}`),
      E('p', { class: 'small' }, E('strong', {}, '스콜·기상 대비: '), t.squallBackup),
      E('p', { class: 'small' }, E('strong', {}, '허니문 팁: '), t.tip)))),
    E('h4', { class: 'cebu-subhead' }, '🍽️ 막탄 · 세부시티 검증 맛집 & 다이닝 8선'),
    E('div', { class: 'cebu-dining-grid' }, CEBU_TOURS_AND_DINING.dining.map(d => E('article', { class: 'cebu-info-card' },
      E('div', { class: 'cebu-info-card-head' },
        E('strong', {}, d.name),
        E('span', { class: 'spec-chip' }, d.hours)),
      E('p', { class: 'small muted' }, d.area),
      E('p', { class: 'small' }, d.note)))),
    E('p', { class: 'small cebu-tip-callout' }, CEBU_TOURS_AND_DINING.spaNote));

  const renderPracticalTab = () => E('div', { class: 'cebu-deep-pane' },
    E('div', { class: 'cebu-flight-callout' },
      E('strong', {}, '✈️ 인천↔세부(ICN↔CEB) 직항 패턴'),
      E('p', { class: 'small' }, CEBU_PRACTICAL_GUIDE.flights)),
    E('div', { class: 'cebu-timeline-box' },
      E('strong', {}, '🌙 6/12(토) 심야 귀국 마지막 날 완벽 타임라인 (짐 보관 · 마사지 0.5박 동선)'),
      E('ol', { class: 'cebu-timeline-strip' }, CEBU_PRACTICAL_GUIDE.lastDayTimeline.map(step => E('li', { class: 'small' }, step)))),
    E('div', { class: 'cebu-practical-grid' }, CEBU_PRACTICAL_GUIDE.essentials.map(item => E('article', { class: 'cebu-info-card' },
      E('strong', {}, item.title),
      E('p', { class: 'small' }, item.body)))),
    E('div', { class: 'cebu-official-links' },
      E('span', { class: 'small muted' }, '공식 확인 링크: '),
      ...CEBU_PRACTICAL_GUIDE.officialLinks.map(([label, href]) => externalLink(`${label} ↗`, href, 'button quiet small-copy-btn'))),
    E('div', { class: 'cebu-deep-toolbar' },
      button('🖨️ 세부 가이드 A4 인쇄 / PDF', () => printDestinationDeepGuide(CEBU_PRINT_CONFIG, selectedItineraryKey), 'button quiet small-copy-btn'),
      onOpenPacking ? button('🧳 세부 맞춤 준비물 8건 추가·확인 ↓', onOpenPacking, 'button quiet small-copy-btn') : null));

  const renderQuestionsTab = () => E('div', { class: 'cebu-deep-pane' },
    E('p', { class: 'small muted' }, '막탄 심야 귀국편·호핑투어·리조트 동 배정·6월 기상 환불 규정 등 세부 예약 전 반드시 확인해야 할 8가지 질문입니다.'),
    E('ol', { class: 'cebu-questions-list' }, CEBU_AGENCY_QUESTIONS.map(q => E('li', { class: 'small' }, q))),
    E('div', { class: 'page-actions' },
      button('📋 세부 상담 질문 8가지 복사', () => ctx.copyTextToClipboard(buildCebuQuestionsText(), '세부 상담 질문 8가지를 복사했습니다.', '세부 상담 질문 복사'), 'button small-copy-btn'),
      button('🖨️ 세부 가이드 A4 인쇄 / PDF', () => printDestinationDeepGuide(CEBU_PRINT_CONFIG, selectedItineraryKey), 'button quiet small-copy-btn'),
      onOpenPacking ? button('🧳 세부 맞춤 준비물 8건 추가·확인 ↓', onOpenPacking, 'button quiet small-copy-btn') : null));

  const tabContent = activeTab === 'resorts'
    ? renderResortsTab()
    : activeTab === 'itineraries'
      ? renderItinerariesTab()
      : activeTab === 'tours'
        ? renderToursTab()
        : activeTab === 'practical'
          ? renderPracticalTab()
          : renderQuestionsTab();

  const tabBar = enhanceTablistKeyboard(E('div', { class: 'cebu-deep-tabs', role: 'tablist', 'aria-label': '세부 허니문 상세 가이드 탭' },
    tabs.map(([key, label]) => {
      const selected = activeTab === key;
      return E('button', {
        type: 'button',
        role: 'tab',
        class: 'cebu-deep-tab' + (selected ? ' is-active' : ''),
        'data-cebu-tab': key,
        'aria-selected': String(selected),
        onclick: () => { activeTab = key; deepOpen = true; ctx.render(); }
      }, label);
    })));

  return E('div', { class: 'cebu-deep-body' }, tabBar, tabContent);
}

export function renderCebuDeepGuide(ctx, { autoOpen = false, onFocusTrip, onOpenPacking } = {}) {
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
    E('summary', {}, '📖 세부 허니문 완전정복 딥가이드 (리조트 8선 · 6박7일 일정 3종 · 투어·맛집 · 입국·심야귀국 · A4 인쇄)'),
    renderCebuDeepGuideBody(ctx, { onFocusTrip, onOpenPacking }));
}

