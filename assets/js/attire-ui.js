import { E, button, externalLink, enhanceTablistKeyboard, mobileFold, downloadText, actionOverflowMenu } from './dom.js?v=wedding-features-93';
import { scheduleCalendar, scheduleGoogleCalendarUrl } from './calendar.js?v=wedding-features-93';
import { activeVendorSchedules } from './planning.js?v=wedding-features-93';
import { printAttireCompareSheet } from './guide-print.js?v=wedding-features-93';

export const ATTIRE_VERIFIED_ON = '2026-12-13';

export const ATTIRE_SHOPS = [
  // ===== 순천 한복 (10곳) =====
  {
    id: 'sc-hb-googoo',
    name: '구구한복 순천점',
    category: 'hanbok',
    city: '순천',
    district: '조례·한국병원사거리',
    address: '전라남도 순천시 충효로 109',
    phone: '0507-1372-1688',
    phoneNote: '네이버 안심번호 · 방문 전 예약 확인',
    services: ['대여', '자체제작', '혼주·웨딩'],
    summary: '자체 제작 원단 기반의 웨딩·혼주 한복 대여 전문점. 기본 소품(노리개·헤어장식·가방·신발·속치마) 포함 구성.',
    priceNote: '공식 안내 참고: 리뷰 작성 시 대여 99,000원(정상가 200,000원) · 샷치마 +5만 · 새상품 +10만 · 피팅비 3만(당일 계약 시 무료, 변동 확인)',
    hoursNote: '방문 전 예약제·피팅 시간 확인 권장',
    website: 'https://www.googoohanbok.com/suncheon',
    kakao: '',
    instagram: '',
    source: '구구한복 공식 순천점 안내 (2026-12-13 확인)'
  },
  {
    id: 'sc-hb-taetae',
    name: '태태한복 순천점',
    category: 'hanbok',
    city: '순천',
    district: '조례·봉화로',
    address: '전라남도 순천시 봉화로 207 1층',
    phone: '061-722-5090',
    phoneNote: '',
    services: ['맞춤', '대여', '혼주·웨딩'],
    summary: '조례동 봉화로 인근 웨딩·혼주 한복 맞춤 및 대여 전문 매장. 파스텔·모던 톤 배색 취급.',
    priceNote: '',
    hoursNote: '매일 10:00~19:00 (참고 · 방문 전 휴무·예약 확인)',
    website: '',
    kakao: '',
    instagram: 'taetaehanbok',
    source: '네이버 플레이스 · 인스타그램 @taetaehanbok (2026-12-13 확인)'
  },
  {
    id: 'sc-hb-theonal',
    name: '더날한복 순천점',
    category: 'hanbok',
    city: '순천',
    district: '조례동',
    address: '전라남도 순천시 충효로 127 1층 (조례동 1271)',
    phone: '061-904-3468',
    phoneNote: '',
    services: ['맞춤', '대여', '혼주·웨딩'],
    summary: '조례동 충효로 라인에 위치한 맞춤 제작 및 대여 전문 한복점. 구구한복과 도보권으로 함께 비교하기 좋습니다.',
    priceNote: '',
    hoursNote: '방문 전 예약·영업시간 확인 권장',
    website: 'https://0619043468.tshome.co.kr/',
    kakao: '',
    instagram: '',
    source: '공식 안내 페이지 · 네이버 플레이스 (2026-12-13 확인)'
  },
  {
    id: 'sc-hb-dachae',
    name: '다채 (순천 다채)',
    category: 'hanbok',
    city: '순천',
    district: '해룡·신대지구',
    address: '전라남도 순천시 해룡면 송산6길 22 1층 101호',
    phone: '0507-1411-0446',
    phoneNote: '네이버 안심번호 · 카톡 상담 가능',
    services: ['대여', '촬영한복', '혼주·웨딩'],
    summary: '신대지구 인근 웨딩·혼주·촬영용 한복 대여 매장. 주차가 수월해 양가 어머님 동반 피팅 동선으로 편리합니다.',
    priceNote: '',
    hoursNote: '예약제 상담 · 카카오톡 채널 문의 가능',
    website: '',
    kakao: 'https://pf.kakao.com/_RSxfrn',
    instagram: 'hanbok_dachae_',
    source: '카카오톡 채널 · 인스타그램 @hanbok_dachae_ (2026-12-13 확인)'
  },
  {
    id: 'sc-hb-woohwa',
    name: '우화한복',
    category: 'hanbok',
    city: '순천',
    district: '중앙동',
    address: '전라남도 순천시 중앙로 37 1층',
    phone: '061-721-1182',
    phoneNote: '',
    services: ['맞춤', '대여', '전통·혼주'],
    summary: '순천 중앙로 1층에 자리한 전통·예식 한복 맞춤 및 대여 매장. 단정한 전통 배색과 혼주 한복 상담.',
    priceNote: '',
    hoursNote: '방문 전 영업시간·휴무 확인 권장',
    website: '',
    kakao: '',
    instagram: 'woohwahanbok',
    source: '네이버 플레이스 · 인스타그램 @woohwahanbok (2026-12-13 확인)'
  },
  {
    id: 'sc-hb-judan',
    name: '순천주단',
    category: 'hanbok',
    city: '순천',
    district: '중앙·이수로',
    address: '전라남도 순천시 이수로 35',
    phone: '0507-1413-3680',
    phoneNote: '네이버 안심번호',
    services: ['맞춤', '대여', '혼주·웨딩'],
    summary: '원단·주단 기반의 웨딩·혼주 한복 맞춤 및 대여 매장. 중앙동 인근 다른 한복점과 묶어 둘러보기 좋습니다.',
    priceNote: '',
    hoursNote: '방문 전 예약·영업시간 확인 권장',
    website: '',
    kakao: '',
    instagram: 'suncheonhanbok',
    source: '네이버 플레이스 · 인스타그램 @suncheonhanbok (2026-12-13 확인)'
  },
  {
    id: 'sc-hb-yoonseul',
    name: '윤슬한복',
    category: 'hanbok',
    city: '순천',
    district: '연향·장자보',
    address: '전라남도 순천시 장자보3길 44 1층',
    phone: '0507-1353-3831',
    phoneNote: '네이버 안심번호',
    services: ['맞춤', '대여', '혼주·웨딩'],
    summary: '연향·장자보 인근 웨딩·혼주 한복 맞춤 및 대여 매장. 은은한 색감의 혼주·신부 한복 상담.',
    priceNote: '',
    hoursNote: '방문 전 예약·영업시간 확인 권장',
    website: '',
    kakao: '',
    instagram: 'yoonseul_hb',
    source: '네이버 플레이스 · 인스타그램 @yoonseul_hb (2026-12-13 확인)'
  },
  {
    id: 'sc-hb-kkeullida',
    name: '한복에 끌리다',
    category: 'hanbok',
    city: '순천',
    district: '팔마·연향',
    address: '전라남도 순천시 팔마로 269 2층',
    phone: '061-744-0684',
    phoneNote: '',
    services: ['맞춤', '대여', '혼주·웨딩'],
    summary: '팔마로 2층에 위치한 웨딩·혼주 한복 맞춤 및 대여 전문점.',
    priceNote: '',
    hoursNote: '방문 전 예약·영업시간 확인 권장',
    website: '',
    kakao: '',
    instagram: 'hanbok_sc',
    source: '네이버 플레이스 · 인스타그램 @hanbok_sc (2026-12-13 확인)'
  },
  {
    id: 'sc-hb-yein',
    name: '예인한복 순천',
    category: 'hanbok',
    city: '순천',
    district: '조례·신대',
    address: '전라남도 순천시 조례신대앞길 8',
    phone: '061-725-4247',
    phoneNote: '',
    services: ['맞춤', '대여', '혼주·웨딩'],
    summary: '조례동과 신대지구 사이 생활권에 위치한 웨딩·혼주 한복 맞춤 및 대여 매장.',
    priceNote: '',
    hoursNote: '방문 전 영업시간·예약 확인 권장',
    website: '',
    kakao: '',
    instagram: 'yeinhanbok_suncheon',
    source: '네이버 플레이스 · 인스타그램 @yeinhanbok_suncheon (2026-12-13 확인)'
  },
  {
    id: 'sc-hb-dahong',
    name: '다홍치마 (순천)',
    category: 'hanbok',
    city: '순천',
    district: '중앙동',
    address: '전라남도 순천시 중앙로 20',
    phone: '061-744-3903',
    phoneNote: '',
    services: ['맞춤', '대여', '혼주·웨딩'],
    summary: '순천 중앙로 인근 웨딩·혼주 한복 맞춤 및 대여 매장. 우화한복·순천주단과 가까워 비교 동선으로 묶기 좋습니다.',
    priceNote: '',
    hoursNote: '방문 전 영업시간·휴무 확인 권장',
    website: '',
    kakao: '',
    instagram: 'hanbok_suncheon',
    source: '네이버 플레이스 · 인스타그램 @hanbok_suncheon (2026-12-13 확인)'
  },

  // ===== 목포·남악 한복 (6곳) =====
  {
    id: 'mp-hb-pyomijin',
    name: '표미진우리옷 목포본점',
    category: 'hanbok',
    city: '목포',
    district: '하당·상동',
    address: '전라남도 목포시 백년대로 402',
    phone: '0507-1376-8766',
    phoneNote: '네이버 안심번호',
    services: ['맞춤', '대여', '혼주·웨딩'],
    summary: '목포 하당권 대표 한복 전문점. 신랑·신부·혼주·직계가족 한복 맞춤과 대여를 함께 진행합니다.',
    priceNote: '',
    hoursNote: '방문 전 예약·영업시간 확인 권장',
    website: 'http://xn--hg3bi6woii.com/',
    kakao: '',
    instagram: '',
    source: '공식 홈페이지 · 네이버 플레이스 (2026-12-13 확인)'
  },
  {
    id: 'mp-hb-dan',
    name: '단한복 목포점',
    category: 'hanbok',
    city: '목포',
    district: '남악신도시',
    address: '전라남도 무안군 삼향읍 남악로 267-27 형도프라자 1층',
    phone: '061-281-6550',
    phoneNote: '목포·남악 생활권 (행정구역 무안군 삼향읍)',
    services: ['맞춤', '대여', '혼주·웨딩'],
    summary: '전국 체인 브랜드 단한복의 목포·남악 지점. 혼주·신랑신부 예식 한복 맞춤 및 대여 상담.',
    priceNote: '',
    hoursNote: '10:00~19:30 (참고 · 방문 전 휴무·예약 확인)',
    website: 'https://www.danhanbok.co.kr/',
    kakao: '',
    instagram: '',
    source: '단한복 공식 사이트 · 네이버 플레이스 (2026-12-13 확인)'
  },
  {
    id: 'mp-hb-kimjinhyang',
    name: '김진향한복 목포점',
    category: 'hanbok',
    city: '목포',
    district: '옥암·상동',
    address: '전라남도 목포시 옥암로 43 (상동)',
    phone: '061-287-5888',
    phoneNote: '',
    services: ['맞춤', '대여', '혼주·웨딩'],
    summary: '목포시청 지역상가 등록 예식한복 전문 매장. 고급 실크·본견 원단 기반의 맞춤 및 대여 진행.',
    priceNote: '',
    hoursNote: '방문 전 예약·영업시간 확인 권장',
    website: '',
    kakao: '',
    instagram: '',
    source: '목포시청 지역상가 안내 · 네이버 플레이스 (2026-12-13 확인)'
  },
  {
    id: 'mp-hb-gyeol',
    name: '결한복',
    category: 'hanbok',
    city: '목포',
    district: '하당·상동',
    address: '전라남도 목포시 백년대로 270 1층 (상동)',
    phone: '061-282-8821',
    phoneNote: '',
    services: ['맞춤', '대여', '혼주·웨딩'],
    summary: '하당 백년대로 1층에 위치한 혼주·웨딩 한복 매장. 표미진우리옷과 같은 백년대로 라인으로 이동이 편합니다.',
    priceNote: '',
    hoursNote: '방문 전 예약·영업시간 확인 권장',
    website: '',
    kakao: '',
    instagram: '',
    source: '목포시청 지역상가 · 웨딩노트 (2026-12-13 확인)'
  },
  {
    id: 'mp-hb-yesul',
    name: '예술한복뷰티살롱',
    category: 'hanbok',
    city: '목포',
    district: '옥암·상동',
    address: '전라남도 목포시 옥암로 59',
    phone: '',
    phoneNote: '전화번호 미확인 · 네이버 플레이스 확인',
    services: ['맞춤', '대여', '뷰티연계'],
    summary: '옥암로 인근 한복 및 뷰티(헤어·메이크업) 연계 샵. 김진향한복과 같은 옥암로 라인에 위치합니다.',
    priceNote: '',
    hoursNote: '방문 전 네이버 플레이스에서 연락처·운영시간 확인 권장',
    website: '',
    kakao: '',
    instagram: '',
    source: '웨딩노트 등록 정보 (2026-12-13 확인)'
  },
  {
    id: 'mp-hb-gojeon',
    name: '고전한복집',
    category: 'hanbok',
    city: '목포',
    district: '원도심·항동',
    address: '전라남도 목포시 해안로 215 (항동)',
    phone: '061-243-5592',
    phoneNote: '방문 전 취급 품목·영업 여부 전화 확인 권장',
    services: ['맞춤', '전통한복'],
    summary: '목포시청 지역상가 등록 원도심 전통 한복점. 전통 맞춤 한복 상담 가능.',
    priceNote: '',
    hoursNote: '방문 전 영업시간·휴무 전화 확인 권장',
    website: '',
    kakao: '',
    instagram: '',
    source: '목포시청 지역상가 안내 (2026-12-13 확인)'
  },

  // ===== 순천 양복·맞춤예복 (6곳) =====
  {
    id: 'sc-st-foton',
    name: '포튼가먼트 순천점',
    category: 'suit',
    city: '순천',
    district: '왕지동',
    address: '전라남도 순천시 왕지4길 13-16',
    phone: '061-741-0425',
    phoneNote: '카카오톡 채널 상담 가능',
    services: ['맞춤', '예복', '대여', '리폼'],
    summary: '전국 대표 맞춤예복 브랜드 순천점. 신랑 예복·혼주 정장 맞춤, 촬영용 턱시도 대여 및 본식 후 일반 정장 리폼 지원.',
    priceNote: '',
    hoursNote: '예약제 상담 권장 · 카카오톡 채널 문의 가능',
    website: '',
    kakao: 'https://pf.kakao.com/_xeMxjpC',
    instagram: '',
    source: '포튼가먼트 순천점 카카오톡 채널 · 네이버 플레이스 (2026-12-13 확인)'
  },
  {
    id: 'sc-st-lussoso',
    name: '루쏘소 순천점',
    category: 'suit',
    city: '순천',
    district: '왕지동',
    address: '전라남도 순천시 왕지2길 4-28',
    phone: '070-4799-1007',
    phoneNote: '',
    services: ['맞춤', '예복', '비스포크', '대여'],
    summary: '2003년 론칭 전국 맞춤정장 브랜드. 비스포크·MTM 신랑 예복, 웨딩 풀패키지, 대여 턱시도 운영. 포튼가먼트와 왕지동 인접.',
    priceNote: '',
    hoursNote: '방문 전 공식 지점 안내에서 휴무·예약 확인 권장',
    website: 'https://lussoso.com/store.html',
    kakao: '',
    instagram: '',
    source: '루쏘소 공식 지점 안내 (2026-12-13 확인)'
  },
  {
    id: 'sc-st-mantoman',
    name: '맨투맨양복점',
    category: 'suit',
    city: '순천',
    district: '중앙동',
    address: '전라남도 순천시 시민로 67 (중앙동)',
    phone: '061-752-6581',
    phoneNote: '보조 연락처 010-7355-0753',
    services: ['비스포크', '맞춤', '예복·수선'],
    summary: '서울 소공동 출발 40년 전통의 비스포크 손바느질 맞춤양복점. 체형 보정 정밀 재단과 예복·혼주복·수선 취급.',
    priceNote: '',
    hoursNote: '방문 전 영업시간·상담 예약 확인 권장',
    website: 'https://mantomansuit.com/',
    kakao: '',
    instagram: '',
    source: '맨투맨양복점 공식 홈페이지 (2026-12-13 확인)'
  },
  {
    id: 'sc-st-harrison',
    name: '해리슨테일러 순천',
    category: 'suit',
    city: '순천',
    district: '연향동',
    address: '전라남도 순천시 연향동 419-18 1F',
    phone: '',
    phoneNote: '전화번호 미확인 · 네이버 플레이스 확인',
    services: ['맞춤', '예복', '턱시도'],
    summary: '연향동 1층에 위치한 맞춤예복·턱시도 전문 테일러샵.',
    priceNote: '',
    hoursNote: '방문 전 네이버 플레이스에서 연락처·예약 여부 확인 권장',
    website: '',
    kakao: '',
    instagram: '',
    source: '네이버 플레이스 등록 주소 (2026-12-13 확인)'
  },
  {
    id: 'sc-st-woojung',
    name: '우정양복점',
    category: 'suit',
    city: '순천',
    district: '동외동',
    address: '전라남도 순천시 동외동 152-1',
    phone: '061-752-9329',
    phoneNote: '방문 전 예복 취급·영업시간 전화 확인 권장',
    services: ['맞춤', '정통양복'],
    summary: '순천 동외동 지역 정통 맞춤양복점. 혼주 정장·일반 맞춤양복 상담 가능(예복 취급 범위 사전 문의).',
    priceNote: '',
    hoursNote: '방문 전 전화 확인 권장',
    website: '',
    kakao: '',
    instagram: '',
    source: '지역 업소 공개 정보 (2026-12-13 확인)'
  },
  {
    id: 'sc-st-namsung',
    name: '남성라사',
    category: 'suit',
    city: '순천',
    district: '장천동',
    address: '전라남도 순천시 장천동 85-35',
    phone: '061-744-4572',
    phoneNote: '방문 전 예복 취급·영업시간 전화 확인 권장',
    services: ['맞춤', '정통양복'],
    summary: '순천 장천동 지역 정통 맞춤양복점. 혼주 정장·클래식 맞춤양복 상담 가능(예복 취급 범위 사전 문의).',
    priceNote: '',
    hoursNote: '방문 전 전화 확인 권장',
    website: '',
    kakao: '',
    instagram: '',
    source: '지역 업소 공개 정보 (2026-12-13 확인)'
  },

  // ===== 목포·남악 양복·맞춤예복 (7곳) =====
  {
    id: 'mp-st-lussoso',
    name: '루쏘소 목포남악점',
    category: 'suit',
    city: '목포',
    district: '남악신도시',
    address: '전라남도 무안군 삼향읍 남악리 2317 에드가채움주상복합아파트 101호',
    phone: '02-514-4274',
    phoneNote: '루쏘소 공식 지점 페이지 대표문의 (지점 직통은 예약 시 확인 · 남악신도시)',
    services: ['맞춤', '예복', '비스포크', '대여'],
    summary: '목포·남악 생활권의 전국 맞춤예복 브랜드 지점. 비스포크·MTM 신랑예복, 웨딩 패키지 및 렌탈 수트 제공.',
    priceNote: '',
    hoursNote: '공식 홈페이지 지점 예약·휴무 사전 확인 권장',
    website: 'https://lussoso.com/store.html',
    kakao: '',
    instagram: '',
    source: '루쏘소 공식 지점 안내 (2026-12-13 확인)'
  },
  {
    id: 'mp-st-boutonnier',
    name: '부토니에 목포점',
    category: 'suit',
    city: '목포',
    district: '하당·신흥',
    address: '전라남도 목포시 신흥로 40',
    phone: '061-245-0555',
    phoneNote: '',
    services: ['맞춤', '예복'],
    summary: '목포 하당·신흥권 대표 맞춤정장 및 신랑예복 전문 매장. 웨딩 예복·혼주 정장 맞춤 상담.',
    priceNote: '',
    hoursNote: '방문 전 예약·영업시간 확인 권장',
    website: '',
    kakao: '',
    instagram: '',
    source: '네이버 플레이스 공개 정보 (2026-12-13 확인)'
  },
  {
    id: 'mp-st-bellino',
    name: '벨리노 에스티로 (목포)',
    category: 'suit',
    city: '목포',
    district: '하당·미항로',
    address: '전라남도 목포시 미항로 191 1층',
    phone: '0507-1423-3966',
    phoneNote: '네이버 안심번호',
    services: ['맞춤', '예복', '맞춤셔츠'],
    summary: '하당 미항로 1층에 위치한 웨딩 예복 패키지, 비즈니스 맞춤정장, 맞춤셔츠 전문 테일러샵.',
    priceNote: '',
    hoursNote: '방문 전 예약·영업시간 확인 권장',
    website: '',
    kakao: '',
    instagram: '',
    source: '네이버 플레이스 공개 정보 (2026-12-13 확인)'
  },
  {
    id: 'mp-st-yujin',
    name: '유진테일러',
    category: 'suit',
    city: '목포',
    district: '원도심·영산로',
    address: '전라남도 목포시 영산로 78-1',
    phone: '061-244-3242',
    phoneNote: '',
    services: ['비스포크', '맞춤', '백년가게'],
    summary: '중소벤처기업부 인증 「백년가게」 전통 맞춤양복점. 장인의 정밀 채촌과 수제 재단으로 혼주복·예복 호평.',
    priceNote: '',
    hoursNote: '방문 전 영업시간·상담 예약 확인 권장',
    website: '',
    kakao: '',
    instagram: '',
    source: '중소벤처기업부 백년가게 · 네이버 플레이스 (2026-12-13 확인)'
  },
  {
    id: 'mp-st-mijin',
    name: '하당미진사',
    category: 'suit',
    city: '목포',
    district: '하당·비파로',
    address: '전라남도 목포시 비파로 57',
    phone: '061-283-1778',
    phoneNote: '',
    services: ['맞춤', '셔츠·액세서리'],
    summary: '하당권 남성 맞춤정장·맞춤 와이셔츠·넥타이 등 정장 액세서리 취급 매장.',
    priceNote: '',
    hoursNote: '방문 전 영업시간·휴무 확인 권장',
    website: '',
    kakao: '',
    instagram: '',
    source: '목포시 지역상가 · 네이버 플레이스 (2026-12-13 확인)'
  },
  {
    id: 'mp-st-shinyoung',
    name: '신영라사',
    category: 'suit',
    city: '목포',
    district: '원도심·영산로',
    address: '전라남도 목포시 영산로59번길 8-1',
    phone: '061-244-6253',
    phoneNote: '방문 전 예복 취급·영업시간 전화 확인 권장',
    services: ['맞춤', '정통양복'],
    summary: '목포 원도심 영산로 인근 정통 맞춤양복점. 유진테일러와 가까워 클래식 맞춤·혼주복 비교 가능.',
    priceNote: '',
    hoursNote: '방문 전 전화 확인 권장',
    website: '',
    kakao: '',
    instagram: '',
    source: '지역 업소 공개 정보 (2026-12-13 확인)'
  },
  {
    id: 'mp-st-stoff',
    name: '스토프테일러',
    category: 'suit',
    city: '목포',
    district: '옥암·상동',
    address: '전라남도 목포시 옥암로 43 1층',
    phone: '',
    phoneNote: '100% 예약제 · 전화번호 미확인 (네이버 플레이스 예약 확인)',
    services: ['비스포크', '맞춤', '예복'],
    summary: '옥암로 1층 100% 예약제 테일러샵. 이태리·영국 수입 원단 중심의 수제 맞춤정장·신랑예복 상담.',
    priceNote: '',
    hoursNote: '100% 예약제 · 방문 전 네이버 플레이스 예약 필수',
    website: '',
    kakao: '',
    instagram: '',
    source: '네이버 플레이스 공개 정보 (2026-12-13 확인)'
  }
];

export const ATTIRE_CHECK_ITEMS = [
  ['att-01', 'D-150 · 촬영 2개월 전', '신랑 예복 제작 방식 결정 (비스포크 vs MTM vs 대여)', '2027-02-03 라크마 웨딩촬영에 맞춤 예복을 입으려면 채촌·가봉까지 4~6주가 걸리므로 12월 말~1월 초 상담을 권장합니다.'],
  ['att-02', 'D-140 · 촬영 전', '예복 원단 선택 & 촬영용 대여복·본식 후 리폼 확인', '영국·이태리·국산 원단별 구김과 무게감을 비교하고, 촬영용 턱시도·재킷 대여 수량과 본식 후 일반 정장 라펠 리폼 포함 여부를 확인합니다.'],
  ['att-03', 'D-120 · 본식 4개월 전', '신랑·신부 & 양가 혼주 한복 맞춤/대여 방향 결정', '2부 피로연 한복과 양가 어머님 혼주 한복을 맞춤할지 대여할지, 순천·목포 중 피팅 동선이 편한 지역을 정합니다.'],
  ['att-04', 'D-100 · 본식 3개월 전', '순천·목포 한복·예복 2~3곳 피팅 투어 예약', '주말 피팅은 2~4주 전 마감되는 경우가 많습니다. 피팅비 유무(당일 계약 무료 전환 조건)와 주차 가능 여부를 미리 문의하세요.'],
  ['att-05', 'D-90 · 본식 3개월 전', '양가 혼주 한복 색감·원단 톤 조율', '신랑 측(청록·남색·푸른 계열)과 신부 측(분홍·살구·코랄·보라 계열)의 채도와 원단(본견 실크 vs 화섬)을 맞추면 가족사진이 단정합니다.'],
  ['att-06', 'D-90 · 본식 3개월 전', '혼주 정장(아버님 양복)·셔츠·타이·구두 점검', '양가 아버님 정장 핏을 미리 확인하고, 넥타이 컬러 매칭·와이셔츠·벨트·구두 수선이나 맞춤 필요 여부를 점검합니다.'],
  ['att-07', 'D-60 · 본식 2개월 전', '신랑 예복 중가봉 & 구두 굽·셔츠 소매 확정', '신부 웨딩슈즈 굽 높이를 고려해 신랑 키높이·수제화 굽, 바지 기장, 셔츠 소매 노출(1~1.5cm)과 이니셜 자수를 확정합니다.'],
  ['att-08', 'D-45 · 본식 6주 전', '한복 대여 소품 포함 목록 & 추가금 서면 확인', '속치마(샷치마 추가금), 버선, 꽃신, 노리개, 뒤꽂이·비녀, 가방 포함 범위와 오염·분실 시 배상 기준을 계약서에 명확히 남깁니다.'],
  ['att-09', 'D-14 · 본식 2주 전', '최종 피팅 & 픽업/택배·반납 일정 확정', '2027-06-05(토) 본식 기준 목~금 픽업 시간, 퀵·택배 발송 가능 여부, 월~화 반납 기한과 연체 규정을 확정합니다.'],
  ['att-10', 'D-2 · 본식 직전', '스팀 다림질 & 속옷·양말·집게·여분 구두 패킹', '신랑 검은 장목 양말·커프스·행커치프, 혼주 한복 속바지·화장실 치마 집게·갈아신을 편한 신발을 한 가방에 모아 둡니다.']
];

export const ATTIRE_CONSULT_QUESTIONS = [
  ['👘 한복', '피팅비 & 당일 계약 혜택', '피팅비가 얼마인지, 당일 계약 시 피팅비 차감·면제나 혼주 2벌 동시 계약 할인이 있는지 확인하세요.'],
  ['👘 한복', '소품 기본 포함 vs 추가금', '속치마(일반/샷치마), 속바지, 버선, 꽃신, 노리개, 뒤꽂이·비녀, 클러치 중 유료 추가 항목을 미리 적으세요.'],
  ['👘 한복', '원단(본견 실크 vs 화섬) & 6월 계절감', '2027년 6월 초 예식이므로 무겁지 않은 봄·초여름 안감과 조명 아래 원단 광택을 자연광/실내등에서 비교하세요.'],
  ['👘 한복', '픽업·택배·반납 기한 & 오염 규정', '목포↔순천 이동 시 택배 발송·반납 가능 여부, 반납 마감일, 음식물 오염 시 세탁비 기준을 계약서에 기록하세요.'],
  ['🤵 예복', '비스포크(손바느질) vs MTM(반맞춤) 차이', '제작 기간(보통 4~6주), 가봉 횟수(1~2회), 체형 보정 범위와 원단별(국산·이태리·영국) 최종 패키지 견적을 비교하세요.'],
  ['🤵 예복', '촬영용 대여복 & 소품 패키지 범위', '라크마 웨딩촬영용 턱시도·재킷·보타이·행커치프 무료 대여 벌수와 대여 기간(촬영 전날 픽업~다음날 반납)을 확인하세요.'],
  ['🤵 예복', '본식 후 일반 정장 리폼 & 평생 A/S', '실크 라펠·싸개단추를 일반 정장용으로 리폼하는 비용 포함 여부와 향후 체중 변화 시 무료 수선 범위를 체크하세요.'],
  ['🤵 예복', '셔츠·수제화·혼주 정장 연계 할인', '맞춤 와이셔츠(윙카라/레귤러), 수제화(키높이 굽 포함), 양가 아버님 혼주 정장 동시 맞춤 혜택을 문의하세요.']
];

export const ATTIRE_TOUR_ROUTES = [
  {
    id: 'tour-suncheon',
    city: '순천권 추천 반나절 투어',
    badge: '순천 16곳 (한복 10 · 양복 6)',
    clusters: [
      {
        title: '코스 A · 왕지·조례·신대 신도심 동선 (주차 편리 · 브랜드 집중)',
        detail: '예복: 포튼가먼트 순천점(왕지4길) ↔ 루쏘소 순천점(왕지2길) 도보/차량 3분 거리로 나란히 비교 → 한복: 구구한복(충효로 109)·더날한복(충효로 127)·태태한복(봉화로 207) → 예인한복·다채(신대지구) 순서로 이동하면 3~4시간 내 핵심 4~5곳 상담이 가능합니다.',
        shopIds: ['sc-st-foton', 'sc-st-lussoso', 'sc-hb-googoo', 'sc-hb-theonal', 'sc-hb-taetae', 'sc-hb-yein', 'sc-hb-dachae']
      },
      {
        title: '코스 B · 중앙·연향권 전통·비스포크 동선',
        detail: '중앙동에서 맨투맨양복점(40년 비스포크)과 우화한복·순천주단·다홍치마를 한 번에 둘러본 뒤, 연향·팔마권(해리슨테일러·윤슬한복·한복에 끌리다)을 추가하는 코스입니다.',
        shopIds: ['sc-st-mantoman', 'sc-hb-woohwa', 'sc-hb-judan', 'sc-hb-dahong', 'sc-st-harrison', 'sc-hb-yoonseul', 'sc-hb-kkeullida']
      }
    ]
  },
  {
    id: 'tour-mokpo',
    city: '목포·남악권 추천 반나절 투어',
    badge: '목포·남악 13곳 (한복 6 · 양복 7)',
    clusters: [
      {
        title: '코스 A · 하당·옥암·남악 신도시 핵심 동선 (한복+예복 한 번에)',
        detail: '하당·옥암권에서 표미진우리옷·결한복(백년대로)과 김진향한복·스토프테일러(옥암로 43 같은 건물·라인) → 부토니에(신흥로)·벨리노 에스티로(미항로)·하당미진사 → 차량 10~15분 이동해 남악신도시 단한복·루쏘소 목포남악점까지 묶기 좋습니다.',
        shopIds: ['mp-hb-pyomijin', 'mp-hb-gyeol', 'mp-hb-kimjinhyang', 'mp-st-stoff', 'mp-st-boutonnier', 'mp-st-bellino', 'mp-hb-dan', 'mp-st-lussoso']
      },
      {
        title: '코스 B · 원도심 장인·백년가게 동선',
        detail: '영산로 일대 유진테일러(백년가게)·신영라사와 항동 고전한복집을 중심으로 클래식 비스포크 정장·혼주복을 차분히 비교하는 코스입니다.',
        shopIds: ['mp-st-yujin', 'mp-st-shinyoung', 'mp-hb-gojeon']
      }
    ]
  }
];

export const ATTIRE_PAGE_SIZE = 8;

export const ATTIRE_AREA_CLUSTERS = [
  { id: '순천:조례·왕지', city: '순천', label: '조례·왕지' },
  { id: '순천:신대', city: '순천', label: '신대' },
  { id: '순천:중앙·원도심', city: '순천', label: '중앙·원도심' },
  { id: '순천:연향·팔마', city: '순천', label: '연향·팔마' },
  { id: '목포:하당·옥암', city: '목포', label: '하당·옥암' },
  { id: '목포:남악', city: '목포', label: '남악' },
  { id: '목포:원도심', city: '목포', label: '목포 원도심' }
];

export function getShopAreaCluster(shop) {
  if (!shop) return '';
  const dist = String(shop.district || '');
  if (shop.city === '순천') {
    if (/신대|해룡/.test(dist)) return '순천:신대';
    if (/조례|왕지/.test(dist)) return '순천:조례·왕지';
    if (/연향|팔마/.test(dist)) return '순천:연향·팔마';
    return '순천:중앙·원도심';
  }
  if (/남악/.test(dist)) return '목포:남악';
  if (/하당|옥암/.test(dist)) return '목포:하당·옥암';
  return '목포:원도심';
}

const fmtWon = v => (typeof v === 'number' && Number.isFinite(v) ? `${v.toLocaleString('ko-KR')}원` : '미입력');
const todayIsoKst = () => new Intl.DateTimeFormat('sv-SE', { timeZone: 'Asia/Seoul' }).format(new Date());

export function summarizeAttireQuotes(quoteMap = {}) {
  const entries = Object.entries(quoteMap || {}).filter(([, q]) => q && (q.total != null || q.deposit != null || q.fittingFee != null || q.note));
  const totalVals = entries.map(([, q]) => q.total).filter(v => typeof v === 'number' && Number.isFinite(v) && v >= 0);
  const depositVals = entries.map(([, q]) => q.deposit).filter(v => typeof v === 'number' && Number.isFinite(v) && v >= 0);
  return {
    count: entries.length,
    pricedCount: totalVals.length,
    totalSum: totalVals.length ? totalVals.reduce((a, b) => a + b, 0) : null,
    depositSum: depositVals.reduce((a, b) => a + b, 0)
  };
}

let attireSubTab = 'all';
let attireCityFilter = 'all';
let attireAreaFilter = 'all';
let attireServiceFilter = 'all'; // 'all' | 'custom' | 'rental'
let attireFavOnly = false;
let attireNoteOnly = false;
let attireQuoteOnly = false;
let attireSearchQuery = '';
let attireViewMode = 'cards'; // 'cards' | 'table'
let attireVisibleLimit = ATTIRE_PAGE_SIZE;
let attireMobileFiltersOpen = false;

export function setAttireSubTab(tab) {
  if (['all', 'hanbok', 'suit', 'guide'].includes(tab)) {
    attireSubTab = tab;
    attireVisibleLimit = ATTIRE_PAGE_SIZE;
  }
}

export function getAttireSubTab() {
  return attireSubTab;
}

export function focusAttireSearch(query = '') {
  attireSubTab = 'all';
  attireCityFilter = 'all';
  attireAreaFilter = 'all';
  attireServiceFilter = 'all';
  attireFavOnly = false;
  attireNoteOnly = false;
  attireQuoteOnly = false;
  attireSearchQuery = String(query || '');
  attireVisibleLimit = ATTIRE_PAGE_SIZE;
}

export function resetAttireFilters() {
  attireCityFilter = 'all';
  attireAreaFilter = 'all';
  attireServiceFilter = 'all';
  attireFavOnly = false;
  attireNoteOnly = false;
  attireQuoteOnly = false;
  attireSearchQuery = '';
  attireVisibleLimit = ATTIRE_PAGE_SIZE;
}

export function filterAttireShops({
  category = 'all',
  city = 'all',
  area = 'all',
  service = 'all',
  query = '',
  favoritesOnly = false,
  notesOnly = false,
  quotesOnly = false,
  prefs = {}
} = {}) {
  const favSet = new Set(prefs.attireFavorites || []);
  const noteMap = prefs.attireNotes || {};
  const quoteMap = prefs.attireQuotes || {};
  const tokens = String(query || '').trim().toLocaleLowerCase().split(/\s+/).filter(Boolean);
  const normalizedArea = area && area !== 'all'
    ? (ATTIRE_AREA_CLUSTERS.find(c => c.id === area || c.label === area)?.id || area)
    : 'all';

  return ATTIRE_SHOPS.filter(shop => {
    if (category === 'hanbok' && shop.category !== 'hanbok') return false;
    if (category === 'suit' && shop.category !== 'suit') return false;
    if (city !== 'all' && shop.city !== city) return false;
    if (normalizedArea !== 'all' && getShopAreaCluster(shop) !== normalizedArea) return false;
    if (service === 'custom' && !shop.services.some(s => /맞춤|예복|비스포크/.test(s))) return false;
    if (service === 'rental' && !shop.services.some(s => /대여|촬영한복/.test(s))) return false;
    if (favoritesOnly && !favSet.has(shop.id)) return false;
    if (notesOnly && !(noteMap[shop.id] || '').trim()) return false;
    if (quotesOnly && !quoteMap[shop.id]) return false;
    if (tokens.length) {
      const aq = quoteMap[shop.id];
      const hay = [
        shop.name,
        shop.city,
        shop.category === 'hanbok' ? '한복 혼주' : '양복 예복 정장 테일러 턱시도 수트',
        shop.district,
        shop.address,
        shop.phone,
        shop.phoneNote,
        shop.services.join(' '),
        shop.summary,
        shop.priceNote,
        shop.hoursNote,
        shop.instagram,
        noteMap[shop.id] || '',
        aq?.note || ''
      ].join(' ').toLocaleLowerCase();
      if (!tokens.every(tok => hay.includes(tok))) return false;
    }
    return true;
  });
}

function naverMapUrl(shop) {
  return `https://map.naver.com/p/search/${encodeURIComponent(`${shop.city} ${shop.name}`)}`;
}

function kakaoMapUrl(shop) {
  return `https://map.kakao.com/?q=${encodeURIComponent(`${shop.city} ${shop.name}`)}`;
}

function formatQuoteLine(q) {
  if (!q) return '';
  return [
    q.total != null ? `총 ${fmtWon(q.total)}` : '',
    q.deposit != null ? `계약금 ${fmtWon(q.deposit)}` : '',
    q.fittingFee != null ? `피팅비 ${fmtWon(q.fittingFee)}` : '',
    q.note || ''
  ].filter(Boolean).join(' · ');
}

function buildFavoritesCopyText(prefs) {
  const favSet = new Set(prefs.attireFavorites || []);
  const noteMap = prefs.attireNotes || {};
  const quoteMap = prefs.attireQuotes || {};
  const list = favSet.size
    ? ATTIRE_SHOPS.filter(s => favSet.has(s.id))
    : ATTIRE_SHOPS.filter(s => s.category === (attireSubTab === 'hanbok' || attireSubTab === 'suit' ? attireSubTab : s.category));
  const title = favSet.size
    ? `👘 [목포·순천 한복·예복 관심 후보 ${list.length}곳]`
    : `👘 [목포·순천 한복·예복 업체 목록 ${list.length}곳]`;
  const lines = [title, ''];
  for (const s of list) {
    const cat = s.category === 'hanbok' ? '한복' : '양복·예복';
    const cityTag = s.district === '남악신도시' ? '목포·남악' : s.city;
    lines.push(`• [${cityTag} · ${cat}] ${s.name} (${s.services.join('/')})`);
    lines.push(`  주소: ${s.address}`);
    lines.push(`  전화: ${s.phone || '전화번호 미확인 · 네이버 플레이스 확인'}${s.phoneNote && s.phone ? ` (${s.phoneNote})` : ''}`);
    if (quoteMap[s.id]) lines.push(`  실견적: ${formatQuoteLine(quoteMap[s.id])}`);
    if (noteMap[s.id]?.trim()) lines.push(`  메모: ${noteMap[s.id].trim()}`);
  }
  lines.push('', `※ 웹 공개 정보 확인 기준일: ${ATTIRE_VERIFIED_ON} (방문 전 영업시간·휴무·예약 여부 확인 권장)`);
  return lines.join('\n');
}

function buildCompareCopyText(shops, noteMap = {}, quoteMap = {}) {
  const lines = [`⚖️ [목포·순천 한복·예복 비교표 (${shops.length}곳)]`, ''];
  for (const s of shops) {
    const cat = s.category === 'hanbok' ? '한복' : '양복·예복';
    const cityTag = s.district === '남악신도시' ? '목포·남악' : s.city;
    lines.push(`■ ${s.name} (${cityTag} · ${s.district} · ${cat})`);
    lines.push(`  - 서비스: ${s.services.join(', ')}`);
    lines.push(`  - 특징: ${s.summary}`);
    if (s.priceNote) lines.push(`  - 가격 참고: ${s.priceNote}`);
    if (quoteMap[s.id]) lines.push(`  - 내 실견적: ${formatQuoteLine(quoteMap[s.id])}`);
    lines.push(`  - 주소: ${s.address}`);
    lines.push(`  - 연락처: ${s.phone || '전화번호 미확인 · 네이버 플레이스 확인'}`);
    if (noteMap[s.id]?.trim()) lines.push(`  - 내 메모: ${noteMap[s.id].trim()}`);
    lines.push('');
  }
  lines.push(`※ 기준일: ${ATTIRE_VERIFIED_ON} · 방문 전 예약·피팅비·영업시간 확인 권장`);
  return lines.join('\n');
}

function buildQuestionsCopyText() {
  return [
    '💬 [목포·순천 한복 · 맞춤예복 방문 상담 필수 질문집]',
    '',
    ...ATTIRE_CONSULT_QUESTIONS.map(([cat, title, desc], i) => `${i + 1}. [${cat}] ${title}\n   - ${desc}`),
    '',
    '※ 라크마 촬영(2027-02-03) · 순천아모르 본식(2027-06-05) 일정 기준으로 제작·픽업 기한을 함께 확인하세요.'
  ].join('\n');
}

function openShopMemoModal(ctx, shop) {
  const current = ctx.getPrefs().attireNotes?.[shop.id] || '';
  let saving = false;
  const textarea = E('textarea', {
    id: 'attire-memo-input',
    rows: '5',
    maxlength: '500',
    placeholder: '예: 피팅 예약일, 원단·견적 메모, 피팅비/당일계약 조건, 주차 편함 등 (최대 500자)'
  }, current);
  const count = E('p', { class: 'small muted' }, `${current.length}/500자 · 이 기기 개인 설정(wedding:v1:preferences)에만 저장됩니다.`);
  textarea.addEventListener('input', () => {
    count.textContent = `${textarea.value.length}/500자 · 이 기기 개인 설정(wedding:v1:preferences)에만 저장됩니다.`;
  });
  const submit = E('button', { type: 'submit', class: 'button' }, '메모 저장');
  const form = E('form', { class: 'editor-form' },
    E('div', { class: 'attire-memo-shop-banner' },
      E('strong', {}, shop.name),
      E('span', { class: 'small muted' }, `${shop.address}${shop.phone ? ` · ${shop.phone}` : ''}`)),
    E('label', { class: 'field' }, E('span', {}, '상담·방문 메모'), textarea),
    count,
    E('div', { class: 'form-actions' },
      current ? button('메모 삭제', async () => {
        if (saving) return;
        saving = true; submit.disabled = true;
        try {
          const latest = ctx.getPrefs();
          const prevMemo = latest.attireNotes?.[shop.id] || '';
          const nextNotes = { ...(latest.attireNotes || {}) };
          delete nextNotes[shop.id];
          const ok = await ctx.queuePreference(() => ctx.savePrefs({ ...latest, attireNotes: nextNotes }));
          if (ok) {
            ctx.closeDialog();
            ctx.render();
            ctx.toast(`‘${shop.name}’ 메모를 삭제했습니다.`, prevMemo ? {
              undoLabel: '되돌리기',
              onUndo: () => ctx.queuePreference(async () => {
                const cur = ctx.getPrefs();
                const restored = await ctx.savePrefs({ ...cur, attireNotes: { ...(cur.attireNotes || {}), [shop.id]: prevMemo } });
                if (restored) { ctx.render(); ctx.toast(`‘${shop.name}’ 메모를 복구했습니다.`); }
                return restored;
              })
            } : false);
          }
        } finally { saving = false; submit.disabled = false; }
      }, 'button quiet') : null,
      button('취소', () => ctx.requestClose(), 'button quiet'),
      submit));

  form.addEventListener('submit', async event => {
    event.preventDefault();
    if (saving) return;
    saving = true; submit.disabled = true;
    try {
      const val = textarea.value.trim();
      const latest = ctx.getPrefs();
      const nextNotes = { ...(latest.attireNotes || {}) };
      if (val) nextNotes[shop.id] = val; else delete nextNotes[shop.id];
      const ok = await ctx.queuePreference(() => ctx.savePrefs({ ...latest, attireNotes: nextNotes }));
      if (ok) { ctx.closeDialog(); ctx.render(); ctx.toast(`‘${shop.name}’ 상담 메모를 저장했습니다.`); }
    } finally { saving = false; submit.disabled = false; }
  });

  if (ctx.showDialog(`📝 ${shop.name} · 상담 메모`, form)) {
    ctx.setEditorState({ isDirty: () => saving || textarea.value !== current, isSaving: () => saving });
    textarea.focus();
  }
}

function openAttireQuoteModal(ctx, shop) {
  const cur = ctx.getPrefs().attireQuotes?.[shop.id] || { total: null, deposit: null, fittingFee: null, note: '' };
  let saving = false;
  const totalInput = E('input', { type: 'number', id: 'attire-quote-total', min: '0', max: '1000000000', step: '1000', placeholder: '예: 1200000 (맞춤/대여 총 견적)' });
  totalInput.value = cur.total ?? '';
  const depInput = E('input', { type: 'number', id: 'attire-quote-deposit', min: '0', max: '1000000000', step: '1000', placeholder: '예: 300000 (선택)' });
  depInput.value = cur.deposit ?? '';
  const fitInput = E('input', { type: 'number', id: 'attire-quote-fitting', min: '0', max: '1000000000', step: '1000', placeholder: '예: 30000 (당일계약 면제 시 0)' });
  fitInput.value = cur.fittingFee ?? '';
  const noteInput = E('input', { type: 'text', id: 'attire-quote-note', maxlength: '300', placeholder: '예: 영국 원단 + 셔츠 1 + 촬영복 2벌 + 리폼 포함' });
  noteInput.value = cur.note || '';

  const numOrNull = node => (node.value.trim() === '' ? null : Math.round(Number(node.value)));
  const snap = () => JSON.stringify([totalInput.value, depInput.value, fitInput.value, noteInput.value]);
  const initial = snap();

  const submit = E('button', { type: 'submit', class: 'button' }, '실견적 저장');
  const hasExisting = Boolean(ctx.getPrefs().attireQuotes?.[shop.id]);
  const form = E('form', { class: 'editor-form' },
    E('div', { class: 'attire-memo-shop-banner' },
      E('strong', {}, shop.name),
      E('span', { class: 'small muted' }, `${shop.address}${shop.phone ? ` · ${shop.phone}` : ''}`)),
    E('p', { class: 'form-note' }, '방문 상담이나 전화로 받은 실제 견적을 기록하면 3곳 나란히 비교표와 6대 통합 예산(‘예물·예복·한복·예단’)에 바로 연동됩니다. 이 기기 개인 설정에만 보관됩니다.'),
    E('label', { class: 'field', for: totalInput.id }, '총 견적 금액 (원)', totalInput),
    E('div', { class: 'field-row' },
      E('label', { class: 'field', for: depInput.id }, '계약금 (원 · 선택)', depInput),
      E('label', { class: 'field', for: fitInput.id }, '피팅비 (원 · 무료면 0)', fitInput)),
    E('label', { class: 'field', for: noteInput.id }, '포함 구성 · 조건 메모 (선택)', noteInput),
    E('div', { class: 'form-actions' },
      hasExisting ? button('실견적 삭제', async () => {
        if (saving) return;
        saving = true; submit.disabled = true;
        try {
          const latest = ctx.getPrefs();
          const prev = structuredClone(latest.attireQuotes?.[shop.id] || null);
          const nextQuotes = { ...(latest.attireQuotes || {}) };
          delete nextQuotes[shop.id];
          const ok = await ctx.queuePreference(() => ctx.savePrefs({ ...latest, attireQuotes: nextQuotes }));
          if (ok) {
            ctx.closeDialog();
            ctx.render();
            ctx.toast(`‘${shop.name}’ 실견적을 삭제했습니다.`, prev ? {
              undoLabel: '되돌리기',
              onUndo: () => ctx.queuePreference(async () => {
                const curP = ctx.getPrefs();
                const restored = await ctx.savePrefs({ ...curP, attireQuotes: { ...(curP.attireQuotes || {}), [shop.id]: prev } });
                if (restored) { ctx.render(); ctx.toast(`‘${shop.name}’ 실견적을 복구했습니다.`); }
                return restored;
              })
            } : false);
          }
        } finally { saving = false; submit.disabled = false; }
      }, 'button quiet') : null,
      button('취소', () => ctx.requestClose(), 'button quiet'),
      submit));

  form.addEventListener('submit', async event => {
    event.preventDefault();
    if (saving) return;
    saving = true; submit.disabled = true;
    try {
      const total = numOrNull(totalInput);
      const deposit = numOrNull(depInput);
      const fittingFee = numOrNull(fitInput);
      const note = noteInput.value.trim();
      const latest = ctx.getPrefs();
      const nextQuotes = { ...(latest.attireQuotes || {}) };
      if (total === null && deposit === null && fittingFee === null && !note) {
        delete nextQuotes[shop.id];
      } else {
        nextQuotes[shop.id] = {
          total,
          deposit,
          fittingFee,
          ...(note ? { note } : {}),
          checkedOn: todayIsoKst()
        };
      }
      const ok = await ctx.queuePreference(() => ctx.savePrefs({ ...latest, attireQuotes: nextQuotes }));
      if (ok) {
        ctx.closeDialog();
        ctx.render();
        ctx.toast(`‘${shop.name}’ 실견적을 저장했습니다.`);
      }
    } catch (error) {
      ctx.toast(error.message || '실견적을 저장하지 못했습니다.', true);
    } finally {
      saving = false; submit.disabled = false;
    }
  });

  if (ctx.showDialog(`💰 ${shop.name} · 실견적 기록`, form)) {
    ctx.setEditorState({ isDirty: () => saving || snap() !== initial, isSaving: () => saving });
    totalInput.focus();
  }
}

function openAttireBookingModal(ctx, shop) {
  const scheduleId = `vsched-attire-${shop.id}`;
  const currentList = activeVendorSchedules(ctx.getPrefs());
  const existing = currentList.find(item => item.id === scheduleId) || null;
  let saving = false;

  const dateInput = E('input', { type: 'date', id: 'attire-book-date', required: true });
  dateInput.value = existing?.date || (shop.category === 'suit' ? '2026-12-20' : '2027-03-07');
  const timeInput = E('input', { type: 'time', id: 'attire-book-time' });
  const existingTimeMatch = (existing?.note || '').match(/\b([01]\d|2[0-3]):([0-5]\d)\b/);
  timeInput.value = existingTimeMatch ? existingTimeMatch[0] : '14:00';
  const noteInput = E('input', { type: 'text', id: 'attire-book-note', maxlength: '300', placeholder: '예: 양가 어머님 동반 피팅 · 주차장 이용 · 피팅비 확인' });
  noteInput.value = existing?.note || `${shop.address}${shop.phone ? ` · ${shop.phone}` : ''}`;

  const buildCalSpec = () => ({
    uid: scheduleId,
    summary: `[${shop.category === 'hanbok' ? '한복' : '맞춤예복'}] ${shop.name} 피팅·상담`,
    date: dateInput.value,
    time: timeInput.value || '14:00',
    location: `${shop.name} (${shop.address})`,
    description: noteInput.value.trim() || `${shop.city} ${shop.district} · ${shop.services.join('/')}`
  });

  const snap = () => JSON.stringify([dateInput.value, timeInput.value, noteInput.value]);
  const initial = snap();
  const submit = E('button', { type: 'submit', class: 'button' }, existing ? '예약 일정 수정' : '업체 일정 보드에 저장');

  const form = E('form', { class: 'editor-form' },
    E('div', { class: 'attire-memo-shop-banner' },
      E('strong', {}, shop.name),
      E('span', { class: 'small muted' }, `${shop.address}${shop.phone ? ` · ${shop.phone}` : ''}`)),
    E('p', { class: 'form-note' }, '저장하면 ‘결혼 정보 > 업체 일정’과 홈 통합 마스터 캘린더에 자동 연동됩니다. 바로 .ics 캘린더 파일로 내려받을 수도 있어요.'),
    E('div', { class: 'field-row' },
      E('label', { class: 'field', for: dateInput.id }, '피팅·상담 예약일', dateInput),
      E('label', { class: 'field', for: timeInput.id }, '방문 시각 (캘린더용)', timeInput)),
    E('label', { class: 'field', for: noteInput.id }, '예약 메모', noteInput),
    E('div', { class: 'attire-booking-cal-row' },
      button('📥 캘린더(.ics) 저장', () => {
        try {
          const spec = buildCalSpec();
          downloadText(scheduleCalendar(spec), `attire-${shop.id}-${spec.date}.ics`, 'text/calendar;charset=utf-8');
          ctx.toast(`‘${shop.name}’ 피팅 일정(.ics)을 저장했습니다.`);
        } catch (err) { ctx.toast(err.message || '날짜를 먼저 선택해 주세요.', true); }
      }, 'button quiet small-copy-btn'),
      button('📅 Google 캘린더 열기 ↗', () => {
        try {
          window.open(scheduleGoogleCalendarUrl(buildCalSpec()), '_blank', 'noopener,noreferrer');
        } catch (err) { ctx.toast(err.message || '날짜를 먼저 선택해 주세요.', true); }
      }, 'button quiet small-copy-btn')),
    E('div', { class: 'form-actions' },
      existing ? button('예약 삭제', async () => {
        if (saving) return;
        saving = true; submit.disabled = true;
        try {
          const latest = ctx.getPrefs();
          const curScheds = activeVendorSchedules(latest);
          const nextScheds = curScheds.filter(s => s.id !== scheduleId);
          const ok = await ctx.queuePreference(() => ctx.savePrefs({ ...latest, vendorSchedules: nextScheds }));
          if (ok) { ctx.closeDialog(); ctx.render(); ctx.toast(`‘${shop.name}’ 피팅 예약을 삭제했습니다.`); }
        } finally { saving = false; submit.disabled = false; }
      }, 'button quiet') : null,
      button('취소', () => ctx.requestClose(), 'button quiet'),
      submit));

  form.addEventListener('submit', async event => {
    event.preventDefault();
    if (saving) return;
    saving = true; submit.disabled = true;
    try {
      const dateStr = dateInput.value.trim();
      if (!dateStr) throw new Error('방문 예약일을 선택해 주세요.');
      const timeStr = timeInput.value.trim();
      const memoBody = noteInput.value.trim();
      const fullNote = [timeStr ? `예약 ${timeStr}` : '', memoBody].filter(Boolean).join(' · ').slice(0, 500);
      const entry = {
        id: scheduleId,
        category: '💍 예물·예복·한복',
        name: `${shop.name} (${shop.category === 'hanbok' ? '한복' : '예복'} 피팅)`,
        date: dateStr,
        done: Boolean(existing?.done),
        ...(fullNote ? { note: fullNote } : {})
      };
      const latest = ctx.getPrefs();
      const curScheds = activeVendorSchedules(latest);
      const existsIdx = curScheds.findIndex(s => s.id === scheduleId);
      const nextScheds = existsIdx >= 0
        ? curScheds.map((s, idx) => (idx === existsIdx ? entry : s))
        : [...curScheds, entry];
      const ok = await ctx.queuePreference(() => ctx.savePrefs({ ...latest, vendorSchedules: nextScheds }));
      if (ok) {
        ctx.closeDialog();
        ctx.render();
        ctx.toast(`‘${shop.name}’ 피팅 예약(${dateStr})을 통합 업체 일정에 등록했습니다.`);
      }
    } catch (error) {
      ctx.toast(error.message || '피팅 예약을 저장하지 못했습니다.', true);
    } finally {
      saving = false; submit.disabled = false;
    }
  });

  if (ctx.showDialog(`📅 ${shop.name} · 피팅 예약 일정`, form)) {
    ctx.setEditorState({ isDirty: () => saving || snap() !== initial, isSaving: () => saving });
    dateInput.focus();
  }
}

function openAttireCompareModal(ctx, compareShops, onRemove, onClear) {
  const prefs = ctx.getPrefs();
  const noteMap = prefs.attireNotes || {};
  const quoteMap = prefs.attireQuotes || {};
  const pricedTotals = compareShops.map(s => quoteMap[s.id]?.total).filter(v => typeof v === 'number' && v >= 0);
  const lowestTotal = pricedTotals.length >= 2 ? Math.min(...pricedTotals) : null;

  const rows = [
    ['지역 · 생활권', s => ({ node: `${s.district === '남악신도시' ? '목포·남악' : s.city} · ${s.district}` })],
    ['분류', s => ({ node: s.category === 'hanbok' ? '👘 한복 (웨딩·혼주)' : '🤵 양복·맞춤예복' })],
    ['취급 서비스', s => ({ node: s.services.join(' · ') })],
    ['특징 요약', s => ({ node: s.summary })],
    ['내 실견적', s => {
      const q = quoteMap[s.id];
      const isBest = lowestTotal !== null && q?.total === lowestTotal;
      return {
        cls: isBest ? 'is-best-budget' : '',
        node: q
          ? E('div', { class: 'attire-compare-quote-cell' },
            E('strong', {}, q.total != null ? `${fmtWon(q.total)}${isBest ? ' 🏆 최저' : ''}` : '금액 미입력'),
            q.deposit != null || q.fittingFee != null
              ? E('span', { class: 'small muted' }, [q.deposit != null ? `계약금 ${fmtWon(q.deposit)}` : '', q.fittingFee != null ? `피팅비 ${fmtWon(q.fittingFee)}` : ''].filter(Boolean).join(' · '))
              : null,
            q.note ? E('span', { class: 'small muted' }, q.note) : null)
          : E('span', { class: 'muted' }, '미기록')
      };
    }],
    ['공개 가격 참고', s => ({ node: s.priceNote || '공개 가격표 없음 (방문·전화 문의)' })],
    ['운영·예약 참고', s => ({ node: s.hoursNote || '방문 전 예약·휴무 확인 권장' })],
    ['주소', s => ({
      node: E('div', { class: 'attire-compare-addr' },
        E('span', {}, s.address),
        button('복사', () => ctx.copyVenueAddress(s.address, `${s.name} 주소`), 'text-button attire-inline-copy'))
    })],
    ['연락처', s => ({
      node: s.phone
        ? E('a', { href: `tel:${s.phone.replace(/[^0-9+]/g, '')}`, class: 'attire-phone-link' }, s.phone)
        : E('span', { class: 'muted' }, s.phoneNote || '전화번호 미확인 · 플레이스 확인')
    })],
    ['내 상담 메모', s => ({
      node: noteMap[s.id]?.trim()
        ? E('span', {}, noteMap[s.id].trim())
        : E('span', { class: 'muted' }, '기록 없음')
    })],
    ['바로가기', s => ({
      node: E('div', { class: 'attire-compare-links' },
        externalLink('네이버 지도 ↗', naverMapUrl(s), 'text-button'),
        externalLink('카카오맵 ↗', kakaoMapUrl(s), 'text-button'),
        s.website ? externalLink('홈페이지 ↗', s.website, 'text-button') : null,
        s.kakao ? externalLink('카톡 ↗', s.kakao, 'text-button') : null)
    })]
  ];

  const body = E('div', { class: 'attire-compare-modal' },
    E('p', { class: 'small muted' }, '선택한 매장의 위치·서비스·내 실견적·연락처·상담 메모를 한눈에 비교합니다. 같은 생활권 매장을 묶어 반나절 투어로 예약해 보세요.'),
    E('div', { class: 'attire-table-wrap' },
      E('table', { class: 'attire-compare-table' },
        E('thead', {},
          E('tr', {},
            E('th', { scope: 'col' }, '항목'),
            ...compareShops.map(s => E('th', { scope: 'col', 'data-compare-col': s.id },
              E('div', { class: 'attire-compare-col-head' },
                E('strong', {}, s.name),
                E('button', {
                  type: 'button',
                  class: 'text-button small',
                  'aria-label': `${s.name} 비교함에서 빼기`,
                  onclick: () => {
                    onRemove(s.id);
                    ctx.closeDialog();
                  }
                }, '✕ 빼기')))))),
        E('tbody', {},
          rows.map(([label, getter]) => E('tr', {},
            E('th', { scope: 'row' }, label),
            ...compareShops.map(s => {
              const cell = getter(s);
              return E('td', { class: 'small' + (cell.cls ? ` ${cell.cls}` : '') }, cell.node);
            })))))),
    E('div', { class: 'form-actions' },
      button('🖨️ 비교표 A4 인쇄', () => printAttireCompareSheet(compareShops, { noteMap, quoteMap, verifiedOn: ATTIRE_VERIFIED_ON }), 'button quiet'),
      button('📋 비교표 텍스트 복사', () => ctx.copyTextToClipboard(buildCompareCopyText(compareShops, noteMap, quoteMap), '한복·예복 비교표를 복사했습니다.', '한복·예복 비교표 복사'), 'button quiet'),
      button('비교함 비우기', () => { ctx.closeDialog(); onClear(); }, 'button quiet'),
      button('닫기', () => ctx.closeDialog(), 'button')));

  ctx.showDialog(`⚖️ 한복 · 예복 나란히 비교 (${compareShops.length}/3)`, body);
}

export function renderAttire(ctx) {
  if (ctx.isGuestMode()) {
    return ctx.guestRestrictedView(
      '목포·순천 한복 & 양복·예복',
      '목포·순천 한복·맞춤예복 업체 비교와 준비 체크리스트는 신랑·신부 전용 준비 탭입니다.',
      'HANBOK & SUIT'
    );
  }

  const urlSubTab = ctx.currentSubTab?.();
  if (['all', 'hanbok', 'suit', 'guide'].includes(urlSubTab)) attireSubTab = urlSubTab;

  const prefs = ctx.getPrefs();
  const favSet = new Set(prefs.attireFavorites || []);
  const compareIds = (prefs.attireCompare || []).filter(id => ATTIRE_SHOPS.some(s => s.id === id)).slice(0, 3);
  const compareSet = new Set(compareIds);
  const compareShops = compareIds.map(id => ATTIRE_SHOPS.find(s => s.id === id)).filter(Boolean);
  const noteMap = prefs.attireNotes || {};
  const quoteMap = prefs.attireQuotes || {};
  const quoteSummary = summarizeAttireQuotes(quoteMap);
  const checkSet = new Set(prefs.attireChecks || []);
  const vendorScheds = activeVendorSchedules(prefs);
  const bookingByShopId = new Map();
  for (const vs of vendorScheds) {
    if (vs.id?.startsWith('vsched-attire-')) {
      bookingByShopId.set(vs.id.slice('vsched-attire-'.length), vs);
    }
  }

  const totalCount = ATTIRE_SHOPS.length;
  const hanbokCount = ATTIRE_SHOPS.filter(s => s.category === 'hanbok').length;
  const suitCount = ATTIRE_SHOPS.filter(s => s.category === 'suit').length;
  const suncheonTotal = ATTIRE_SHOPS.filter(s => s.city === '순천').length;
  const mokpoTotal = ATTIRE_SHOPS.filter(s => s.city === '목포').length;
  const checkDone = ATTIRE_CHECK_ITEMS.filter(([id]) => checkSet.has(id)).length;
  const checkTotal = ATTIRE_CHECK_ITEMS.length;

  const showCompareTray = attireSubTab !== 'guide' && compareShops.length > 0;
  document.body.classList.toggle('has-compare-tray', showCompareTray);

  const switchSubTab = nextTab => {
    setAttireSubTab(nextTab);
    if (ctx.setSubTabHash) ctx.setSubTabHash('attire', nextTab);
    else ctx.render();
    ctx.getMain().querySelector(`.subtab-btn[data-subtab="${nextTab}"]`)?.focus({ preventScroll: true });
  };

  const syncAttireQuotesToBudget = () => {
    if (quoteSummary.totalSum === null) {
      ctx.toast('먼저 1곳 이상 업체에 실견적 총액을 입력해 주세요.', true);
      return;
    }
    const prevPlan = structuredClone(ctx.getPrefs().budgetPlan || {});
    const nextPlan = structuredClone(prevPlan);
    const curRings = nextPlan.rings || { planned: null, actual: null, note: '' };
    const shopNames = Object.keys(quoteMap)
      .filter(id => quoteMap[id]?.total != null)
      .map(id => ATTIRE_SHOPS.find(s => s.id === id)?.name)
      .filter(Boolean)
      .slice(0, 3)
      .join(', ');
    nextPlan.rings = {
      planned: curRings.planned ?? quoteSummary.totalSum,
      actual: quoteSummary.totalSum,
      note: shopNames ? `한복·예복 실견적 연동 (${shopNames})` : '한복·예복 실견적 연동'
    };
    ctx.queuePreference(async () => {
      const ok = await ctx.savePrefs({ ...ctx.getPrefs(), budgetPlan: nextPlan });
      if (ok) {
        ctx.render();
        ctx.toast(`한복·예복 실견적 합계(${fmtWon(quoteSummary.totalSum)})를 통합 예산 ‘예물·예복·한복’에 반영했습니다.`, {
          undoLabel: '되돌리기',
          onUndo: () => ctx.queuePreference(async () => {
            const restored = await ctx.savePrefs({ ...ctx.getPrefs(), budgetPlan: prevPlan });
            if (restored) { ctx.render(); ctx.toast('통합 예산 반영을 되돌렸습니다.'); }
            return restored;
          })
        });
      }
      return ok;
    });
  };

  const toggleFav = shopId => {
    const shop = ATTIRE_SHOPS.find(s => s.id === shopId);
    ctx.queuePreference(async () => {
      const latest = ctx.getPrefs();
      const set = new Set(latest.attireFavorites || []);
      const wasFav = set.has(shopId);
      if (wasFav) set.delete(shopId); else set.add(shopId);
      const ok = await ctx.savePrefs({ ...latest, attireFavorites: [...set] });
      if (ok && ctx.currentRoute() === 'attire') {
        ctx.render();
        if (wasFav) {
          ctx.toast(`‘${shop?.name || '업체'}’ 관심 표시를 해제했습니다.`, {
            undoLabel: '되돌리기',
            onUndo: () => ctx.queuePreference(async () => {
              const cur = ctx.getPrefs();
              const restoredSet = new Set(cur.attireFavorites || []);
              restoredSet.add(shopId);
              const restored = await ctx.savePrefs({ ...cur, attireFavorites: [...restoredSet] });
              if (restored && ctx.currentRoute() === 'attire') {
                ctx.render();
                ctx.toast(`‘${shop?.name || '업체'}’ 관심 표시를 복구했습니다.`);
              }
              return restored;
            })
          });
        }
      }
      return ok;
    });
  };

  const toggleCompare = shopId => {
    const shop = ATTIRE_SHOPS.find(s => s.id === shopId);
    ctx.queuePreference(async () => {
      const latest = ctx.getPrefs();
      const cur = (latest.attireCompare || []).filter(id => ATTIRE_SHOPS.some(s => s.id === id));
      const exists = cur.includes(shopId);
      if (!exists && cur.length >= 3) {
        ctx.toast('비교함은 최대 3곳까지 담을 수 있습니다. 기존 1곳을 뺀 뒤 추가해 주세요.', true);
        return false;
      }
      const next = exists ? cur.filter(id => id !== shopId) : [...cur, shopId];
      const ok = await ctx.savePrefs({ ...latest, attireCompare: next });
      if (ok && ctx.currentRoute() === 'attire') {
        ctx.render();
        if (exists) {
          ctx.toast(`‘${shop?.name || '업체'}’을(를) 비교함에서 뺐습니다.`, {
            undoLabel: '되돌리기',
            onUndo: () => ctx.queuePreference(async () => {
              const curPrefs = ctx.getPrefs();
              const curList = (curPrefs.attireCompare || []).filter(id => id !== shopId).slice(0, 2);
              const restored = await ctx.savePrefs({ ...curPrefs, attireCompare: [...curList, shopId] });
              if (restored && ctx.currentRoute() === 'attire') ctx.render();
              return restored;
            })
          });
        } else {
          ctx.toast(`‘${shop?.name || '업체'}’을(를) 비교함에 담았습니다 (${next.length}/3).`);
        }
      }
      return ok;
    });
  };

  const clearCompare = () => {
    ctx.queuePreference(async () => {
      const latest = ctx.getPrefs();
      const prev = [...(latest.attireCompare || [])];
      if (!prev.length) return true;
      const ok = await ctx.savePrefs({ ...latest, attireCompare: [] });
      if (ok && ctx.currentRoute() === 'attire') {
        ctx.render();
        ctx.toast('한복·예복 비교함을 비웠습니다.', {
          undoLabel: '되돌리기',
          onUndo: () => ctx.queuePreference(async () => {
            const cur = ctx.getPrefs();
            const restored = await ctx.savePrefs({ ...cur, attireCompare: prev.slice(0, 3) });
            if (restored && ctx.currentRoute() === 'attire') {
              ctx.render();
              ctx.toast(`비교함 ${prev.length}곳을 복구했습니다.`);
            }
            return restored;
          })
        });
      }
      return ok;
    });
  };

  const toggleCheck = (cid, checked) => {
    const checkItem = ATTIRE_CHECK_ITEMS.find(([id]) => id === cid);
    ctx.queuePreference(async () => {
      const latest = ctx.getPrefs();
      const set = new Set(latest.attireChecks || []);
      if (checked) set.add(cid); else set.delete(cid);
      const ok = await ctx.savePrefs({ ...latest, attireChecks: [...set] });
      if (ok && ctx.currentRoute() === 'attire') {
        ctx.render();
        if (!checked) {
          ctx.toast(`‘${checkItem?.[2] || '준비 항목'}’ 체크를 해제했습니다.`, {
            undoLabel: '되돌리기',
            onUndo: () => ctx.queuePreference(async () => {
              const cur = ctx.getPrefs();
              const restoredSet = new Set(cur.attireChecks || []);
              restoredSet.add(cid);
              const restored = await ctx.savePrefs({ ...cur, attireChecks: [...restoredSet] });
              if (restored && ctx.currentRoute() === 'attire') ctx.render();
              return restored;
            })
          });
        }
      }
      return ok;
    });
  };

  const kpiStrip = E('section', { class: 'prenatal-kpi-strip attire-kpi-strip', 'aria-label': '목포·순천 한복 및 양복 현황 요약' },
    E('article', { class: 'prenatal-kpi-card is-primary' },
      E('span', { class: 'prenatal-kpi-label' }, '📍 등록 업체'),
      E('strong', { class: 'prenatal-kpi-val' }, `총 ${totalCount}곳`),
      E('span', { class: 'small muted' }, `순천 ${suncheonTotal} · 목포/남악 ${mokpoTotal}`)),
    E('article', { class: 'prenatal-kpi-card' },
      E('span', { class: 'prenatal-kpi-label' }, '👘 웨딩·혼주 한복'),
      E('strong', { class: 'prenatal-kpi-val' }, `${hanbokCount}곳`),
      E('span', { class: 'small muted' }, '순천 10 · 목포/남악 6')),
    E('article', { class: 'prenatal-kpi-card' },
      E('span', { class: 'prenatal-kpi-label' }, '🤵 양복·맞춤예복'),
      E('strong', { class: 'prenatal-kpi-val' }, `${suitCount}곳`),
      E('span', { class: 'small muted' }, '순천 6 · 목포/남악 7')),
    E('article', { class: 'prenatal-kpi-card' },
      E('span', { class: 'prenatal-kpi-label' }, '♥ 관심 · 비교 · 견적'),
      E('strong', { class: 'prenatal-kpi-val' }, `관심 ${favSet.size} · 비교 ${compareShops.length}/3`),
      E('span', { class: 'small muted' }, `실견적 ${quoteSummary.count} · 체크 ${checkDone}/${checkTotal}`)));

  const isRingsSynced = quoteSummary.totalSum !== null && prefs.budgetPlan?.rings?.actual === quoteSummary.totalSum;
  const quoteSyncBar = quoteSummary.totalSum !== null ? E('section', { class: 'attire-budget-sync-bar', role: 'region', 'aria-label': '한복·예복 실견적 통합 예산 연동' },
    E('div', { class: 'attire-budget-sync-copy' },
      E('strong', {}, `💰 기록한 한복·예복 실견적 ${quoteSummary.pricedCount}곳 합계 ${fmtWon(quoteSummary.totalSum)}`),
      E('span', { class: 'small muted' }, `${quoteSummary.depositSum ? `기납부 계약금 ${fmtWon(quoteSummary.depositSum)} · ` : ''}통합 예산표 ‘예물·예복·한복·예단’ 항목에 바로 반영할 수 있어요.`)),
    E('div', { class: 'attire-budget-sync-actions' },
      isRingsSynced ? E('span', { class: 'spec-chip direct budget-synced-badge' }, '✓ 통합 예산표 반영됨') : null,
      button(isRingsSynced ? '예산표 다시 반영' : '💰 통합 예산표(예복·한복) 반영', syncAttireQuotesToBudget, isRingsSynced ? 'button quiet small-copy-btn' : 'button small-copy-btn'),
      button('📊 예산표 보기 →', () => ctx.navigateToRoute('tips', 'budget'), 'button quiet small-copy-btn'))) : null;

  const subTabBar = enhanceTablistKeyboard(E('div', { class: 'subtab-bar prenatal-subtabs', role: 'tablist', 'aria-label': '한복·예복 세부 메뉴' },
    [
      ['all', '🗂️ 전체 업체', `${totalCount}곳`],
      ['hanbok', '👘 한복 (웨딩·혼주)', `${hanbokCount}곳`],
      ['suit', '🤵 양복·맞춤예복', `${suitCount}곳`],
      ['guide', '✅ 준비 체크·투어 팁', `${checkDone}/${checkTotal}`]
    ].map(([id, label, badgeText]) => E('button', {
      type: 'button',
      role: 'tab',
      class: 'subtab-btn' + (attireSubTab === id ? ' is-active' : ''),
      'data-subtab': id,
      'aria-selected': String(attireSubTab === id),
      onclick: () => switchSubTab(id)
    }, label, E('span', { class: 'subtab-badge' }, badgeText)))));

  const renderShopCard = shop => {
    const isFav = favSet.has(shop.id);
    const isCompared = compareSet.has(shop.id);
    const memo = (noteMap[shop.id] || '').trim();
    const quote = quoteMap[shop.id] || null;
    const booking = bookingByShopId.get(shop.id) || null;
    const isHanbok = shop.category === 'hanbok';
    const cityDisplay = shop.district === '남악신도시' ? '목포·남악' : shop.city;
    const phoneHref = shop.phone ? `tel:${shop.phone.replace(/[^0-9+]/g, '')}` : '';

    return E('article', {
      class: 'attire-shop-card' + (isFav ? ' is-fav' : '') + (isCompared ? ' is-compared' : '') + (isHanbok ? ' is-hanbok' : ' is-suit'),
      'data-attire-id': shop.id,
      'data-attire-city': shop.city,
      'data-attire-area': getShopAreaCluster(shop),
      'data-attire-cat': shop.category
    },
      E('div', { class: 'attire-card-top' },
        E('div', { class: 'attire-card-badges' },
          E('span', { class: `attire-city-pill is-${shop.city === '순천' ? 'sc' : 'mp'}` }, cityDisplay),
          E('span', { class: `attire-cat-pill is-${shop.category}` }, isHanbok ? '👘 한복' : '🤵 양복·예복'),
          E('span', { class: 'spec-chip' }, shop.district),
          booking?.date ? E('span', { class: 'spec-chip direct attire-booked-chip' }, `📅 예약 ${booking.date}`) : null),
        E('div', { class: 'attire-card-top-actions' },
          E('button', {
            type: 'button',
            class: 'attire-compare-btn' + (isCompared ? ' is-active' : ''),
            'data-attire-compare': shop.id,
            'aria-pressed': String(isCompared),
            'aria-label': `${shop.name} 비교함 ${isCompared ? '빼기' : '담기'}`,
            onclick: () => toggleCompare(shop.id)
          }, isCompared ? '⚖️ 비교 중' : '⚖️ 비교'),
          E('button', {
            type: 'button',
            class: 'attire-fav-btn' + (isFav ? ' is-active' : ''),
            'aria-pressed': String(isFav),
            'aria-label': `${shop.name} 관심 업체 ${isFav ? '해제' : '저장'}`,
            onclick: () => toggleFav(shop.id)
          }, isFav ? '♥ 관심' : '♡ 관심'))),
      E('div', { class: 'attire-card-title-row' },
        E('h3', {}, shop.name),
        E('div', { class: 'attire-service-tags' },
          shop.services.map(tag => E('span', { class: 'badge attire-service-badge' }, tag)))),
      E('p', { class: 'small attire-shop-summary' }, shop.summary),
      shop.priceNote ? E('p', { class: 'small attire-price-callout' }, `💰 ${shop.priceNote}`) : null,
      quote ? E('div', { class: 'attire-private-quote-box' },
        E('strong', { class: 'small' }, `💳 내 실견적${quote.checkedOn ? ` (${quote.checkedOn})` : ''}`),
        E('p', { class: 'small' }, formatQuoteLine(quote))) : null,
      E('div', { class: 'attire-meta-block' },
        E('div', { class: 'attire-meta-row' },
          E('span', { class: 'attire-meta-label' }, '📍 주소'),
          E('span', { class: 'attire-meta-val' }, shop.address),
          button('복사', () => ctx.copyVenueAddress(shop.address, `${shop.name} 주소`), 'text-button attire-inline-copy')),
        E('div', { class: 'attire-meta-row' },
          E('span', { class: 'attire-meta-label' }, '📞 연락처'),
          shop.phone
            ? E('span', { class: 'attire-meta-val' },
              E('a', { href: phoneHref, class: 'attire-phone-link' }, shop.phone),
              shop.phoneNote ? E('span', { class: 'small muted' }, ` · ${shop.phoneNote}`) : null)
            : E('span', { class: 'attire-meta-val small muted' }, shop.phoneNote || '전화번호 미확인 · 네이버 플레이스 확인')),
        shop.hoursNote ? E('div', { class: 'attire-meta-row' },
          E('span', { class: 'attire-meta-label' }, '⏰ 참고'),
          E('span', { class: 'attire-meta-val small muted' }, shop.hoursNote)) : null),
      memo ? E('div', { class: 'attire-memo-preview' },
        E('strong', { class: 'small' }, '📝 내 상담 메모'),
        E('p', { class: 'small' }, memo)) : null,
      (() => {
        const extraChannels = [
          ['🗺️ 카카오맵 ↗', null, { href: kakaoMapUrl(shop) }],
          shop.website ? ['🌐 공식 홈페이지 ↗', null, { href: shop.website }] : null,
          shop.kakao ? ['💬 카카오톡 채널 ↗', null, { href: shop.kakao }] : null,
          shop.instagram ? [`📷 @${shop.instagram} ↗`, null, { href: `https://www.instagram.com/${shop.instagram}/` }] : null
        ].filter(Boolean);
        return E('div', { class: 'attire-card-actions' },
          shop.phone ? E('a', { href: phoneHref, class: 'button small-copy-btn' }, '📞 전화') : null,
          externalLink('🗺️ 네이버 지도 ↗', naverMapUrl(shop), 'button quiet small-copy-btn'),
          button(quote ? '💰 실견적 수정' : '💰 실견적', () => openAttireQuoteModal(ctx, shop), 'button quiet small-copy-btn'),
          button(booking ? '📅 예약 수정' : '📅 피팅 예약', () => openAttireBookingModal(ctx, shop), 'button quiet small-copy-btn'),
          button(memo ? '📝 메모 수정' : '📝 상담 메모', () => openShopMemoModal(ctx, shop), 'button quiet small-copy-btn'),
          extraChannels.length >= 2
            ? actionOverflowMenu(extraChannels, {
              label: `⋯ 채널 (${extraChannels.length})`,
              ariaLabel: `${shop.name} 지도 및 외부 채널 열기`,
              summaryClass: 'button quiet small-copy-btn action-more-summary'
            })
            : externalLink('🗺️ 카카오맵 ↗', kakaoMapUrl(shop), 'button quiet small-copy-btn'));
      })(),
      E('p', { class: 'small muted attire-source-line' }, `출처: ${shop.source}`));
  };

  const renderTable = shops => {
    return E('div', { class: 'attire-table-wrap' },
      E('table', { class: 'attire-table' },
        E('thead', {},
          E('tr', {},
            E('th', {}, '관심 · 비교'),
            E('th', {}, '지역 · 분류'),
            E('th', {}, '업체명 · 서비스'),
            E('th', {}, '주소'),
            E('th', {}, '연락처 · 실견적'),
            E('th', {}, '바로가기'))),
        E('tbody', {},
          shops.map(shop => {
            const isFav = favSet.has(shop.id);
            const isCompared = compareSet.has(shop.id);
            const quote = quoteMap[shop.id];
            const phoneHref = shop.phone ? `tel:${shop.phone.replace(/[^0-9+]/g, '')}` : '';
            const cityDisplay = shop.district === '남악신도시' ? '목포·남악' : shop.city;
            return E('tr', { 'data-attire-id': shop.id, class: (isFav ? 'is-fav' : '') + (isCompared ? ' is-compared' : '') },
              E('td', {},
                E('div', { class: 'attire-table-toggles' },
                  E('button', {
                    type: 'button',
                    class: 'attire-fav-btn is-compact' + (isFav ? ' is-active' : ''),
                    'aria-pressed': String(isFav),
                    'aria-label': `${shop.name} 관심 토글`,
                    onclick: () => toggleFav(shop.id)
                  }, isFav ? '♥' : '♡'),
                  E('button', {
                    type: 'button',
                    class: 'attire-compare-btn is-compact' + (isCompared ? ' is-active' : ''),
                    'data-attire-compare': shop.id,
                    'aria-pressed': String(isCompared),
                    'aria-label': `${shop.name} 비교함 토글`,
                    onclick: () => toggleCompare(shop.id)
                  }, isCompared ? '⚖️✓' : '⚖️'))),
              E('td', {},
                E('span', { class: `attire-city-pill is-${shop.city === '순천' ? 'sc' : 'mp'}` }, cityDisplay),
                ' ',
                E('span', { class: `attire-cat-pill is-${shop.category}` }, shop.category === 'hanbok' ? '한복' : '양복')),
              E('td', {},
                E('strong', {}, shop.name),
                E('div', { class: 'small muted' }, `${shop.district} · ${shop.services.join('/')}`)),
              E('td', { class: 'small' }, shop.address),
              E('td', { class: 'small' },
                shop.phone
                  ? E('a', { href: phoneHref, class: 'attire-phone-link' }, shop.phone)
                  : E('span', { class: 'muted' }, '플레이스 확인'),
                quote?.total != null ? E('div', { class: 'small' }, `💰 ${fmtWon(quote.total)}`) : null),
              E('td', {},
                E('div', { class: 'attire-table-actions' },
                  externalLink('지도 ↗', naverMapUrl(shop), 'text-button'),
                  button(quote ? '견적✓' : '견적', () => openAttireQuoteModal(ctx, shop), 'text-button'),
                  button(noteMap[shop.id] ? '메모✓' : '메모', () => openShopMemoModal(ctx, shop), 'text-button'))));
          }))));
  };

  let bodyPanel;
  if (attireSubTab === 'guide') {
    const progressPct = Math.round((checkDone / checkTotal) * 100);
    bodyPanel = E('section', { class: 'attire-guide-panel', 'aria-label': '한복·예복 준비 체크리스트 및 투어 가이드' },
      E('article', { class: 'prenatal-card' },
        E('div', { class: 'prenatal-card-head' },
          E('div', {},
            E('p', { class: 'eyebrow' }, 'PREPARATION CHECKLIST'),
            E('h2', {}, '✅ 한복 · 맞춤예복 준비 체크리스트 (10단계)'),
            E('p', { class: 'small muted' }, '라크마 웨딩촬영(2027-02-03)과 순천아모르 본식(2027-06-05) 일정에 맞춘 시기별 점검표입니다. 체크 내역은 이 기기 개인 설정에 보관됩니다.')),
          E('span', { class: 'checklist-summary-pill' }, `${checkDone}/${checkTotal} 완료 (${progressPct}%)`)),
        E('div', { class: 'checklist-progress-track', role: 'progressbar', 'aria-valuenow': String(progressPct), 'aria-valuemin': '0', 'aria-valuemax': '100' },
          E('div', { class: 'checklist-progress-fill', style: `width:${progressPct}%` })),
        E('ul', { class: 'attire-check-list' },
          ATTIRE_CHECK_ITEMS.map(([cid, stage, title, desc]) => {
            const done = checkSet.has(cid);
            const checkbox = E('input', {
              type: 'checkbox',
              checked: done,
              onchange: e => toggleCheck(cid, e.target.checked)
            });
            return E('li', { class: 'attire-check-item' + (done ? ' is-done' : ''), 'data-attire-check': cid },
              E('label', { class: 'attire-check-label' },
                checkbox,
                E('span', { class: 'attire-check-copy' },
                  E('span', { class: 'attire-check-head' },
                    E('span', { class: 'lachma-step-badge' }, stage),
                    E('strong', {}, title)),
                  E('span', { class: 'small muted' }, desc))));
          }))),

      E('article', { class: 'prenatal-card' },
        E('div', { class: 'prenatal-card-head' },
          E('div', {},
            E('p', { class: 'eyebrow' }, 'HALF-DAY FITTING ROUTES'),
            E('h2', {}, '🗺️ 목포 · 순천 반나절 피팅 투어 추천 동선'),
            E('p', { class: 'small muted' }, '같은 생활권 업체를 2~3곳씩 묶어 예약하면 이동 피로를 크게 줄일 수 있습니다. 아래 업체 칩을 누르면 바로 해당 매장으로 이동합니다.'))),
        E('div', { class: 'attire-tour-grid' },
          ATTIRE_TOUR_ROUTES.map(route => E('section', { class: 'attire-tour-box' },
            E('div', { class: 'attire-tour-head' },
              E('h3', {}, route.city),
              E('span', { class: 'badge' }, route.badge)),
            route.clusters.map(c => E('div', { class: 'attire-tour-cluster' },
              E('strong', { class: 'small' }, c.title),
              E('p', { class: 'small muted' }, c.detail),
              c.shopIds?.length ? E('div', { class: 'attire-tour-shop-chips' },
                c.shopIds.map(sid => {
                  const s = ATTIRE_SHOPS.find(item => item.id === sid);
                  if (!s) return null;
                  return E('button', {
                    type: 'button',
                    class: 'attire-tour-shop-chip',
                    'data-tour-shop': s.id,
                    onclick: () => {
                      focusAttireSearch(s.name);
                      if (ctx.setSubTabHash) ctx.setSubTabHash('attire', 'all');
                      else ctx.render();
                    }
                  }, `${s.category === 'hanbok' ? '👘' : '🤵'} ${s.name} →`);
                })) : null)))))),

      E('article', { class: 'prenatal-card' },
        E('div', { class: 'prenatal-card-head' },
          E('div', {},
            E('p', { class: 'eyebrow' }, 'CONSULTATION QUESTIONS'),
            E('h2', {}, '💬 방문 상담 시 꼭 물어볼 질문 8선'),
            E('p', { class: 'small muted' }, '한복 피팅·예복 상담 전에 휴대폰에 복사해 가면 추가금 누락 없이 정확히 비교할 수 있습니다.')),
          button('📋 질문집 전체 복사', () => ctx.copyTextToClipboard(buildQuestionsCopyText(), '한복·예복 상담 질문집을 복사했습니다.', '상담 질문집 복사'), 'button quiet')),
        E('div', { class: 'prenatal-callout-grid' },
          ATTIRE_CONSULT_QUESTIONS.map(([cat, title, desc], idx) => E('article', { class: 'prenatal-callout-box' },
            mobileFold(`attire-q-${idx}`, [E('span', { class: 'lachma-step-badge' }, cat), E('h4', {}, title)], [
              E('p', { class: 'small' }, desc)
            ], { className: 'prenatal-callout-fold' }))))),

      E('div', { class: 'prenatal-sources-box' },
        E('strong', { class: 'small' }, `ℹ️ 정보 확인 기준일: ${ATTIRE_VERIFIED_ON} (웹 공개 정보 · 공식 사이트 · 지자체 상가 안내 기준)`),
        E('p', { class: 'small muted' }, '영업시간·정기휴무·피팅비·예약 필수 여부·패키지 가격은 매장 사정에 따라 수시로 변동될 수 있습니다. 특히 전화번호가 미확인인 매장(예술한복뷰티살롱, 해리슨테일러 순천, 스토프테일러)과 원도심 전통 양복·한복점은 방문 전 네이버 플레이스 또는 전화로 영업 현황을 꼭 확인하세요.')));
  } else {
    const activeCategory = attireSubTab === 'hanbok' || attireSubTab === 'suit' ? attireSubTab : 'all';
    const catPool = ATTIRE_SHOPS.filter(s => activeCategory === 'all' || s.category === activeCategory);
    const scInCat = catPool.filter(s => s.city === '순천').length;
    const mpInCat = catPool.filter(s => s.city === '목포').length;
    const cityPool = attireCityFilter === 'all' ? catPool : catPool.filter(s => s.city === attireCityFilter);

    const visibleClusters = ATTIRE_AREA_CLUSTERS
      .filter(c => attireCityFilter === 'all' || c.city === attireCityFilter)
      .map(c => ({ ...c, count: cityPool.filter(s => getShopAreaCluster(s) === c.id).length }))
      .filter(c => c.count > 0);
    if (attireAreaFilter !== 'all' && !visibleClusters.some(c => c.id === attireAreaFilter)) {
      attireAreaFilter = 'all';
    }

    const resultsWrap = E('div', { class: 'attire-results-wrap', id: 'attire-results-wrap' });
    const statusLine = E('p', { class: 'small muted attire-result-count', 'aria-live': 'polite' });

    const drawResults = () => {
      const filtered = filterAttireShops({
        category: activeCategory,
        city: attireCityFilter,
        area: attireAreaFilter,
        service: attireServiceFilter,
        query: attireSearchQuery,
        favoritesOnly: attireFavOnly,
        notesOnly: attireNoteOnly,
        quotesOnly: attireQuoteOnly,
        prefs
      });
      const activeAreaLabel = ATTIRE_AREA_CLUSTERS.find(c => c.id === attireAreaFilter)?.label || '';
      const activeFilters = [
        attireCityFilter !== 'all' ? (attireCityFilter === '목포' ? '목포·남악' : attireCityFilter) : '',
        activeAreaLabel ? `생활권 ${activeAreaLabel}` : '',
        attireServiceFilter === 'custom' ? '맞춤·예복' : attireServiceFilter === 'rental' ? '대여 가능' : '',
        attireFavOnly ? '관심만' : '',
        attireNoteOnly ? '메모 있음' : '',
        attireQuoteOnly ? '실견적 있음' : '',
        attireSearchQuery.trim() ? `검색 “${attireSearchQuery.trim()}”` : ''
      ].filter(Boolean);

      if (!filtered.length) {
        statusLine.textContent = `표시 중 0곳 / 현재 탭 ${catPool.length}곳${activeFilters.length ? ` · 조건: ${activeFilters.join(', ')}` : ''}`;
        resultsWrap.replaceChildren(
          E('div', { class: 'empty-state attire-empty' },
            E('span', { class: 'empty-mark', 'aria-hidden': 'true' }, '👘'),
            E('h2', {}, '조건에 맞는 업체가 없어요'),
            E('p', {}, '지역이나 필터 조건을 풀고 전체 목포·순천 한복·예복 업체를 다시 확인해 보세요.'),
            button('필터 초기화', () => { resetAttireFilters(); ctx.render(); })));
        return;
      }
      if (attireViewMode === 'table') {
        statusLine.textContent = `표시 중 ${filtered.length}곳 / 현재 탭 ${catPool.length}곳${activeFilters.length ? ` · 조건: ${activeFilters.join(', ')}` : ''}`;
        resultsWrap.replaceChildren(renderTable(filtered));
        return;
      }

      const searching = Boolean(attireSearchQuery.trim());
      const shown = searching ? filtered : filtered.slice(0, attireVisibleLimit);
      const remaining = filtered.length - shown.length;
      statusLine.textContent = remaining > 0
        ? `표시 중 ${shown.length}곳 / 일치 ${filtered.length}곳 (현재 탭 ${catPool.length}곳)${activeFilters.length ? ` · 조건: ${activeFilters.join(', ')}` : ''}`
        : `표시 중 ${filtered.length}곳 / 현재 탭 ${catPool.length}곳${activeFilters.length ? ` · 조건: ${activeFilters.join(', ')}` : ''}`;

      const nodes = [E('div', { class: 'attire-shop-grid' }, shown.map(renderShopCard))];
      if (!searching && remaining > 0) {
        const nextStep = Math.min(ATTIRE_PAGE_SIZE, remaining);
        nodes.push(E('div', { class: 'attire-load-more-bar' },
          button(`더 보기 (+${nextStep}곳 · 남은 ${remaining}곳)`, () => {
            attireVisibleLimit += ATTIRE_PAGE_SIZE;
            drawResults();
          }, 'button'),
          button(`전체 ${filtered.length}곳 펼치기`, () => {
            attireVisibleLimit = filtered.length;
            drawResults();
          }, 'button quiet')));
      } else if (!searching && filtered.length > ATTIRE_PAGE_SIZE) {
        nodes.push(E('div', { class: 'attire-load-more-bar is-expanded' },
          E('span', { class: 'small muted' }, `전체 ${filtered.length}곳을 모두 보고 있어요.`),
          button(`처음 ${ATTIRE_PAGE_SIZE}곳만 접어 보기`, () => {
            attireVisibleLimit = ATTIRE_PAGE_SIZE;
            drawResults();
            document.querySelector('.attire-controls-bar')?.scrollIntoView({ behavior: 'smooth', block: 'start' });
          }, 'text-button')));
      }
      resultsWrap.replaceChildren(...nodes);
    };

    const searchInput = E('input', {
      type: 'search',
      id: 'attire-search',
      class: 'attire-search-input',
      value: attireSearchQuery,
      placeholder: '업체명, 동네(왕지·조례·신대·하당·남악·옥암), 원단·비스포크·메모 검색…',
      'aria-label': '목포·순천 한복·예복 업체 검색'
    });
    searchInput.addEventListener('input', () => {
      attireSearchQuery = searchInput.value;
      drawResults();
    });

    const filterChip = (label, active, onClick, attrs = {}) => E('button', {
      type: 'button',
      class: 'button quiet trip-filter-chip' + (active ? ' is-active' : ''),
      'aria-pressed': String(active),
      onclick: onClick,
      ...attrs
    }, label);

    const hasFilter = attireCityFilter !== 'all' || attireAreaFilter !== 'all' || attireServiceFilter !== 'all' || attireFavOnly || attireNoteOnly || attireQuoteOnly || Boolean(attireSearchQuery.trim());
    const extraFilterCount = [
      attireAreaFilter !== 'all',
      attireServiceFilter !== 'all',
      attireFavOnly,
      attireNoteOnly,
      attireQuoteOnly
    ].filter(Boolean).length;
    const mobileFiltersExpanded = attireMobileFiltersOpen || extraFilterCount > 0;

    const controls = E('section', { class: 'attire-controls-bar is-sticky-toolbar', 'aria-label': '한복·예복 검색 및 필터' },
      E('div', { class: 'attire-controls-row is-primary-row' },
        E('div', { class: 'attire-chip-group', role: 'group', 'aria-label': '지역 필터' },
          filterChip(`전체 지역 (${catPool.length})`, attireCityFilter === 'all', () => { attireCityFilter = 'all'; attireAreaFilter = 'all'; attireVisibleLimit = ATTIRE_PAGE_SIZE; ctx.render(); }),
          filterChip(`순천 (${scInCat})`, attireCityFilter === '순천', () => { attireCityFilter = '순천'; attireAreaFilter = 'all'; attireVisibleLimit = ATTIRE_PAGE_SIZE; ctx.render(); }),
          filterChip(`목포·남악 (${mpInCat})`, attireCityFilter === '목포', () => { attireCityFilter = '목포'; attireAreaFilter = 'all'; attireVisibleLimit = ATTIRE_PAGE_SIZE; ctx.render(); })),
        searchInput,
        E('div', { class: 'attire-primary-right' },
          E('div', { class: 'attire-view-toggle', role: 'group', 'aria-label': '보기 방식' },
            filterChip('🃏 카드', attireViewMode === 'cards', () => { attireViewMode = 'cards'; ctx.render(); }),
            filterChip('📊 표', attireViewMode === 'table', () => { attireViewMode = 'table'; ctx.render(); })),
          E('button', {
            type: 'button',
            class: 'button quiet trip-filter-chip attire-mobile-filter-toggle' + (mobileFiltersExpanded ? ' is-active' : ''),
            'aria-expanded': String(mobileFiltersExpanded),
            'aria-controls': 'attire-extra-filters',
            onclick: () => { attireMobileFiltersOpen = !attireMobileFiltersOpen; ctx.render(); }
          }, extraFilterCount ? `🎛️ 필터 (${extraFilterCount})` : (mobileFiltersExpanded ? '🎛️ 필터 접기' : '🎛️ 상세 필터')))),
      E('div', { id: 'attire-extra-filters', class: 'attire-extra-filters' + (mobileFiltersExpanded ? ' is-mobile-open' : '') },
        E('div', { class: 'attire-area-row', role: 'group', 'aria-label': '생활권 빠른 필터' },
          E('span', { class: 'small muted attire-area-label' }, '📍 생활권'),
          filterChip('전체', attireAreaFilter === 'all', () => { attireAreaFilter = 'all'; attireVisibleLimit = ATTIRE_PAGE_SIZE; ctx.render(); }, { 'data-attire-area': 'all' }),
          ...visibleClusters.map(c => filterChip(
            `${c.label} (${c.count})`,
            attireAreaFilter === c.id,
            () => {
              attireAreaFilter = attireAreaFilter === c.id ? 'all' : c.id;
              attireVisibleLimit = ATTIRE_PAGE_SIZE;
              ctx.render();
            },
            { 'data-attire-area': c.id, 'data-attire-area-label': c.label }
          ))),
        E('div', { class: 'attire-controls-row is-secondary-row' },
          E('div', { class: 'attire-chip-group', role: 'group', 'aria-label': '서비스 및 개인 필터' },
            filterChip('맞춤·예복', attireServiceFilter === 'custom', () => { attireServiceFilter = attireServiceFilter === 'custom' ? 'all' : 'custom'; attireVisibleLimit = ATTIRE_PAGE_SIZE; ctx.render(); }),
            filterChip('대여 가능', attireServiceFilter === 'rental', () => { attireServiceFilter = attireServiceFilter === 'rental' ? 'all' : 'rental'; attireVisibleLimit = ATTIRE_PAGE_SIZE; ctx.render(); }),
            filterChip(`♥ 관심만 (${favSet.size})`, attireFavOnly, () => { attireFavOnly = !attireFavOnly; attireVisibleLimit = ATTIRE_PAGE_SIZE; ctx.render(); }),
            filterChip(`💰 실견적 (${quoteSummary.count})`, attireQuoteOnly, () => { attireQuoteOnly = !attireQuoteOnly; attireVisibleLimit = ATTIRE_PAGE_SIZE; ctx.render(); }, { 'data-attire-quotes-filter': 'true' }),
            filterChip(`📝 메모 (${Object.keys(noteMap).length})`, attireNoteOnly, () => { attireNoteOnly = !attireNoteOnly; attireVisibleLimit = ATTIRE_PAGE_SIZE; ctx.render(); }),
            hasFilter ? button('초기화', () => { resetAttireFilters(); ctx.render(); }, 'text-button') : null),
          statusLine)));

    drawResults();

    bodyPanel = E('section', { class: 'attire-directory-panel', 'aria-label': '목포·순천 한복 및 양복·예복 업체 목록' },
      controls,
      resultsWrap,
      E('div', { class: 'prenatal-sources-box attire-disclaimer-box' },
        E('strong', { class: 'small' }, `ℹ️ 공개 정보 기준일: ${ATTIRE_VERIFIED_ON} · 방문 전 전화·플레이스 확인 권장`),
        E('p', { class: 'small muted' }, '남악신도시 매장(단한복 목포점, 루쏘소 목포남악점)은 행정구역상 무안군 삼향읍이지만 목포 생활권으로 함께 분류했습니다. 관심 표시(♡), 비교함(⚖️), 실견적, 피팅 예약, 상담 메모는 이 기기 브라우저(wedding:v1:preferences)에만 개인 보관됩니다.')));
  }

  const compareTray = showCompareTray ? E('aside', {
    class: 'compare-floating-tray attire-compare-tray',
    role: 'region',
    'aria-label': '한복·예복 비교함'
  },
    E('div', { class: 'compare-tray-info' },
      E('strong', { class: 'compare-tray-title' }, `⚖️ 비교함 (${compareShops.length}/3)`),
      E('div', { class: 'compare-tray-chips' },
        compareShops.map(s => E('span', { class: 'compare-tray-chip' },
          s.name,
          E('button', {
            type: 'button',
            'aria-label': `${s.name} 비교함에서 제거`,
            onclick: () => toggleCompare(s.id)
          }, '×'))))),
    E('div', { class: 'compare-tray-actions' },
      button('⚖️ 나란히 비교 보기', () => openAttireCompareModal(ctx, compareShops, toggleCompare, clearCompare), 'button small-copy-btn'),
      button('비우기', clearCompare, 'button quiet small-copy-btn'))) : null;

  const header = ctx.pageHeader(
    '목포 · 순천 한복 & 양복·예복',
    `순천 ${suncheonTotal}곳 · 목포·남악 ${mokpoTotal}곳, 총 ${totalCount}곳을 생활권별로 비교하고 실견적·피팅 예약·최대 3곳 나란히 비교를 관리해요.`,
    E('div', { class: 'page-actions' },
      button(favSet.size ? `📋 관심 업체 ${favSet.size}곳 복사` : '📋 업체 목록 복사', () => ctx.copyTextToClipboard(buildFavoritesCopyText(ctx.getPrefs()), '한복·예복 업체 요약을 복사했습니다.', '한복·예복 업체 복사'), 'button quiet'),
      button('💬 상담 질문집 복사', () => ctx.copyTextToClipboard(buildQuestionsCopyText(), '한복·예복 상담 질문집을 복사했습니다.', '상담 질문집 복사'), 'button quiet')),
    'HANBOK & SUIT'
  );
  header.classList.add('attire-slim-header');

  return [
    header,
    kpiStrip,
    quoteSyncBar,
    subTabBar,
    bodyPanel,
    compareTray
  ];
}
