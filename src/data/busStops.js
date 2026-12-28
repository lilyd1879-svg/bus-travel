import { calculateDistanceKm } from '../utils/geoUtils.js';
import { BusRouteAutoUpdater } from '../services/busRouteAutoUpdater.js';

// 대한민국 전국 시내버스/농어촌버스 정류장 종합 데이터베이스 (전국 17개 시도 세부 버스정류장)
export const BUS_STOPS = [
  // === 1. 수도권 (서울 / 경기 / 인천 / 공항 / 구리) ===
  { id: "STOP_SEOUL_01", name: "서울역 (버스환승센터)", city: "서울특별시 중구", region: "수도권", lat: 37.5559, lng: 126.9723, isHub: true, desc: "전국 시내버스 일주 출발 1위 거점" },
  { id: "STOP_SEOUL_02", name: "강남역 버스정류장", city: "서울특별시 강남구", region: "수도권", lat: 37.4979, lng: 127.0276, isHub: true, desc: "경기 남부/동부 광역 및 시내버스 연계 정류장" },
  { id: "STOP_SEOUL_03", name: "청량리역 환승센터", city: "서울특별시 동대문구", region: "수도권", lat: 37.580154, lng: 127.045817, isHub: true, desc: "경기 동북부(구리, 남양주, 가평) 시내버스 환승 거점" },
  { id: "STOP_SEOUL_04", name: "사당역 버스정류장", city: "서울특별시 동작구", region: "수도권", lat: 37.4765, lng: 126.9816, isHub: true, desc: "과천, 안양, 수원, 화성행 광역시내버스 터미널" },
  { id: "STOP_SEOUL_JAMSIL_STADIUM", name: "종합운동장역.잠실야구장 버스정류장", city: "서울특별시 송파구 잠실동", region: "수도권", lat: 37.5109, lng: 127.0736, isHub: false, desc: "잠실 종합운동장 나들목 및 잠실야구장 바로 앞 정류장" },
  { id: "STOP_SEOUL_JAMSIL", name: "잠실역.신천동 버스정류장", city: "서울특별시 송파구 신천동", region: "수도권", lat: 37.5133, lng: 127.1001, isHub: false, desc: "잠실 롯데월드타워 및 송파구 버스 환승 거점" },
  { id: "STOP_SEOUL_SAMSEONG", name: "삼성역.무역센터 버스정류장", city: "서울특별시 강남구 삼성동", region: "수도권", lat: 37.507955, lng: 127.064058, isHub: false, desc: "코엑스 및 봉은사로 시내버스 정류장" },
  { id: "STOP_INCHEON_AIRPORT_T2", name: "인천공항T2 버스정류장", city: "인천광역시 중구 운서동", region: "수도권", lat: 37.469339, lng: 126.433241, isHub: false, desc: "인천국제공항 제2여객터미널 고가도로 및 시내/좌석버스 승차장" },
  { id: "STOP_INCHEON_AIRPORT_T1", name: "인천공항T1 버스정류장", city: "인천광역시 중구 운서동", region: "수도권", lat: 37.4491, lng: 126.4514, isHub: false, desc: "인천국제공항 제1여객터미널 시내버스 승차장" },
  { id: "STOP_SIHEUNG_01", name: "시흥사거리 버스정류장", city: "서울특별시 금천구 시흥동", region: "수도권", lat: 37.45256, lng: 126.901619, isHub: true, desc: "서울 올빼미 N75번 종점 및 경기 안양/수원 연계 정류장" },
  { id: "STOP_INCHEON_01", name: "인천터미널역 버스정류장", city: "인천광역시 미추홀구", region: "수도권", lat: 37.4412, lng: 126.7011, isHub: true, desc: "인천 시내 및 부천, 시흥 연계 정류장" },
  { id: "STOP_GYEONGGI_01", name: "안양역 버스정류장", city: "안양시 만안구", region: "수도권", lat: 37.402323, lng: 126.921228, isHub: true, desc: "서울 150번 및 경기 900번 시내버스 환승역" },
  { id: "STOP_GYEONGGI_02", name: "수원역 (AK플라자)", city: "수원시 팔달구", region: "수도권", lat: 37.26539, lng: 126.999086, isHub: true, desc: "경기 남부 최고의 교통 허브. 평택, 용인, 화성 연계" },
  { id: "STOP_GYEONGGI_03", name: "오산역 환승센터", city: "오산시", region: "수도권", lat: 37.1459, lng: 127.0667, isHub: true, desc: "수원과 평택, 화성 동탄을 잇는 시내버스 중간 요충지" },
  { id: "STOP_GYEONGGI_04", name: "평택역 (AK플라자)", city: "평택시", region: "수도권", lat: 36.989622, lng: 127.084593, isHub: true, desc: "수도권 시내버스의 최남단 핵심 거점. 충남 성환/천안 연계" },
  { id: "STOP_GYEONGGI_05", name: "화성 동탄역 버스정류장", city: "화성시 동탄동", region: "수도권", lat: 37.1995, lng: 127.0965, isHub: true, desc: "화성 동탄신도시 시내버스 환승 거점" },
  { id: "STOP_GYEONGGI_GURI", name: "구리역.돌다리 버스정류장", city: "경기도 구리시 인창동/안골로", region: "수도권", lat: 37.602314, lng: 127.144011, isHub: false, desc: "구리시 안골로, 돌다리시장 및 청량리/남양주 시내버스 거점" },
  { id: "STOP_GYEONGGI_NAMYANGJU", name: "남양주시청.금곡역 버스정류장", city: "경기도 남양주시 금곡동", region: "수도권", lat: 37.6358, lng: 127.2062, isHub: false, desc: "남양주시 시내버스 및 가평/춘천 연계 정류장" },

  // === 2. 충청권 (충남 / 충북 / 대전 / 세종 / 공주 / 청주 / 충주) ===
  { id: "STOP_CHUNGNAM_01", name: "성환버스터미널", city: "천안시 성환읍", region: "충청권", lat: 36.9168, lng: 127.1325, isHub: true, desc: "수도권(평택)과 충청권(천안) 시내버스가 만나는 역사적 접점" },
  { id: "STOP_CHUNGNAM_02", name: "천안역 (동부광장)", city: "천안시 동남구", region: "충청권", lat: 36.808418, lng: 127.147703, isHub: true, desc: "충남 교통의 요충지. 공주, 아산, 전의/세종 시내버스 이동" },
  { id: "STOP_CHUNGNAM_GANGGYEONG", name: "강경버스터미널", city: "충남 논산시 강경읍", region: "충청권", lat: 36.1554, lng: 127.0142, isHub: true, desc: "대전/논산 시내버스와 익산 시내버스(39번/3330D번) 환승 필수 접점" },
  { id: "STOP_CHUNGNAM_03", name: "전의역 정류장", city: "세종특별자치시 전의면", region: "충청권", lat: 36.67951, lng: 127.2037, isHub: true, desc: "천안시내버스(700번)와 세종시내버스(801번) 환승 필수 거점" },
  { id: "STOP_CHUNGNAM_04", name: "공주 종합버스터미널 앞 버스정류장", city: "공주시 신관동", region: "충청권", lat: 36.4623, lng: 127.1264, isHub: true, desc: "백제 문화 거점 및 세종/천안/대전 시내버스 교차점" },
  { id: "STOP_SEJONG_01", name: "조치원역 버스정류장", city: "세종특별자치시 조치원읍", region: "충청권", lat: 36.6014, lng: 127.2965, isHub: true, desc: "세종시, 청주시, 대전시 시내버스 삼각 교차점" },
  { id: "STOP_SEJONG_02", name: "세종고속시외버스터미널 (시내버스)", city: "세종특별자치시 대평동", region: "충청권", lat: 36.469277, lng: 127.273978, isHub: true, desc: "세종시청, 보람동, 아름동 시내버스 및 BRT 중심 거점" },
  { id: "STOP_SEJONG_03", name: "세종충남대학교병원 버스정류장", city: "세종특별자치시 도담동", region: "충청권", lat: 36.52084, lng: 127.259542, isHub: true, desc: "세종충남대병원 헬스케어센터 및 보듬7로 시내버스 정류장" },
  { id: "STOP_SEJONG_SUMOK", name: "국립세종수목원 / 세종호수공원 버스정류장", city: "세종특별자치시 수목원로", region: "충청권", lat: 36.4950, lng: 127.2800, isHub: false, desc: "국립세종수목원 정문 및 세종호수공원 수목원로 정류장" },
  { id: "STOP_SEJONG_GOVERNMENT", name: "정부세종청사 버스정류장", city: "세종특별자치시 어진동", region: "충청권", lat: 36.504197, lng: 127.261162, isHub: false, desc: "정부세종청사 중앙동 및 시내버스 환승장" },
  { id: "STOP_DAEJEON_01", name: "대전역 동광장", city: "대전광역시 동구", region: "충청권", lat: 36.3323, lng: 127.4342, isHub: true, desc: "대전 시내버스의 중심. 옥천(607번), 공주, 세종 BRT 탑승" },
  { id: "STOP_DAEJEON_02", name: "대전 유성온천역 버스정류장", city: "대전광역시 유성구", region: "충청권", lat: 36.3538, lng: 127.3415, isHub: true, desc: "세종, 공주, 논산 방면 대전 서부 시내버스 거점" },
  { id: "STOP_CHUNGBUK_01", name: "옥천 시내버스종점", city: "충북 옥천군", region: "충청권", lat: 36.3015, lng: 127.5681, isHub: true, desc: "대전 607번 내리는 곳 및 영동 시내버스 환승 정류장" },
  { id: "STOP_CHUNGBUK_02", name: "영동역 버스정류장", city: "충북 영동군", region: "충청권", lat: 36.1751, lng: 127.7772, isHub: true, desc: "충북 영동군과 경북 김천시 도경계(추풍령)로 향하는 시내버스" },
  { id: "STOP_CHUNGBUK_03", name: "추풍령 시내버스정류장", city: "충북 영동군 추풍령면", region: "충청권", lat: 36.2163, lng: 127.9942, isHub: true, desc: "충청북도와 경상북도의 경계! 시내버스 전국일주 거점" },
  { id: "STOP_CHUNGBUK_04", name: "충주시외버스터미널 앞 정류장", city: "충주시 칠금동", region: "충청권", lat: 36.981994, lng: 127.914565, isHub: true, desc: "중원 문화 거점 및 원주, 제천, 음성 연계 시내버스 정류장" },
  { id: "STOP_CHUNGBUK_05", name: "청주 오송역 / 청주공항 환승센터", city: "청주시 흥덕구 오송읍", region: "충청권", lat: 36.6348, lng: 127.2858, isHub: true, desc: "청주 747번 및 세종 B1/B2/B3/B4 BRT 핵심 기점" },

  // === 3. 강원권 (강원특별자치도 - 춘천, 홍천, 원주, 강릉) ===
  { id: "STOP_GANGWON_01", name: "춘천역 환승정류장", city: "춘천시", region: "강원권", lat: 37.8848, lng: 127.7169, isHub: true, desc: "가평/청평 시내버스 연계 춘천 중심 정류장" },
  { id: "STOP_GANGWON_02", name: "홍천터미널 앞 (시내버스)", city: "홍천군", region: "강원권", lat: 37.6892, lng: 127.8821, isHub: true, desc: "양평/용문에서 홍천, 인제 방면 농어촌버스" },
  { id: "STOP_GANGWON_03", name: "원주시외버스터미널 앞 정류장", city: "원주시 단계동", region: "강원권", lat: 37.3441, lng: 127.9304, isHub: true, desc: "강원 남부 시내버스 허브 (제천, 충주, 횡성, 춘천 연계)" },
  { id: "STOP_GANGWON_04", name: "강릉역 버스정류장", city: "강릉시", region: "강원권", lat: 37.7638, lng: 128.8996, isHub: true, desc: "서울-강릉 시내버스 일주 최종 도달지!" },

  // === 4. 영남권 (경북 / 경남 / 대구 / 울산 / 부산 / 포항 / 창원 / 진주) ===
  { id: "STOP_GYEONGBUK_01", name: "김천역 버스정류장", city: "김천시", region: "영남권", lat: 36.1241, lng: 128.1189, isHub: true, desc: "추풍령 시내버스 11-6번(추풍11-6) 경유지. 구미행 555번 환승" },
  { id: "STOP_GYEONGBUK_02", name: "구미역 버스정류장", city: "구미시", region: "영남권", lat: 36.12859, lng: 128.332279, isHub: true, desc: "김천-구미 555번 및 왜관/대구 방면 111번 시내버스 환승" },
  { id: "STOP_GYEONGBUK_03", name: "왜관북부정류장", city: "칠곡군 왜관읍", region: "영남권", lat: 35.997068, lng: 128.398956, isHub: true, desc: "구미 시내버스와 대구 진입 칠곡 250번 버스의 환승장" },
  { id: "STOP_DAEGU_01", name: "대구 북부정류장 (태전역)", city: "대구광역시 북구", region: "영남권", lat: 35.9189, lng: 128.5492, isHub: true, desc: "칠곡250번 하차 및 대구시내버스 708/55번 환승" },
  { id: "STOP_DAEGU_02", name: "대구 동대구역 복합환승센터", city: "대구광역시 동구", region: "영남권", lat: 35.8778, lng: 128.6285, isHub: true, desc: "영천(55번/555번), 경산, 하양 방면 시내버스 탑승" },
  { id: "STOP_GYEONGBUK_04", name: "영천 시외버스터미널 앞", city: "영천시", region: "영남권", lat: 35.9678, lng: 128.9351, isHub: true, desc: "대구 555번 완착 및 경주 아화 방면 영천 753번 시내버스 탑승" },
  { id: "STOP_GYEONGBUK_05", name: "경주 아화 버스정류장", city: "경주시 서면", region: "영남권", lat: 35.8943, lng: 129.0442, isHub: true, desc: "영천시내버스(753번) 및 효리 도보(2.8km)와 경주시내버스(300번)가 만나는 핵심 거점" },
  { id: "STOP_GYEONGBUK_HYORI", name: "영천 효리초입 정류장", city: "영천시 북안면 효리", region: "영남권", lat: 35.8782, lng: 129.0196, isHub: true, desc: "나무위키 '효리 도보(아화 걷기 2.8km)' 시점! 영천 750/751/763번 하차 후 경주 아화 도보 연계" },
  { id: "STOP_GYEONGBUK_06", name: "경주고속버스터미널 앞 정류장", city: "경주시", region: "영남권", lat: 35.838693, lng: 129.203598, isHub: true, desc: "경주시내버스 500번/506번 탑승하여 울산 언양으로 이동" },
  { id: "STOP_GYEONGBUK_07", name: "포항 시외버스터미널 앞 버스정류장", city: "포항시 남구", region: "영남권", lat: 36.0124, lng: 129.3512, isHub: true, desc: "동해안 해안선 시내버스(포항 5000번) 및 경주 안강행(포항 600번) 거점" },
  { id: "STOP_ULSAN_01", name: "언양임시공용버스터미널 (시내버스)", city: "울산광역시 울주군", region: "영남권", lat: 35.5684, lng: 129.1235, isHub: true, desc: "경주 500번 하차 후 울산 직행좌석 1713·1723번 및 양산 2100·2300번 환승장" },
  { id: "STOP_BUSAN_01", name: "부산 노포역 (종합버스터미널 시내버스)", city: "부산광역시 금정구", region: "영남권", lat: 35.2847, lng: 129.0954, isHub: true, desc: "울산/양산 시내버스가 부산으로 들어오는 관문" },
  { id: "STOP_BUSAN_02", name: "부산역 (시내버스 환승센터)", city: "부산광역시 동구", region: "영남권", lat: 35.115486, lng: 129.039895, isHub: true, desc: "서울-부산 시내버스 일주 최후의 도달지점!" },
  { id: "STOP_GYEONGNAM_01", name: "창원 종합버스터미널 앞 정류장", city: "창원시 의창구", region: "영남권", lat: 35.2361, lng: 128.6558, isHub: true, desc: "경남 시내버스 중심 및 김해(97/98번)/창원 100·108번 연계" },
  { id: "STOP_GYEONGNAM_02", name: "진주시외버스터미널 앞 정류장", city: "진주시 장대동", region: "영남권", lat: 35.1872, lng: 128.0881, isHub: true, desc: "서부경남 시내버스 중심 및 의령(888번)/고성(390번)/지리산 연계" },

  // === 5. 호남권 (전북 / 전남 / 광주 / 정읍 / 순천 / 목포) ===
  { id: "STOP_JEONBUK_01", name: "익산역 버스정류장", city: "익산시", region: "호남권", lat: 35.941982, lng: 126.948062, isHub: true, desc: "충남 논산/강경(익산 39번)에서 전북으로 들어오는 시내버스 접점" },
  { id: "STOP_JEONBUK_02", name: "전주시외버스터미널 앞 (시내버스)", city: "전주시 덕진구", region: "호남권", lat: 35.8341, lng: 127.1332, isHub: true, desc: "전주 한옥마을, 원평/정읍(644번), 삼례(1001번) 시내버스 연계" },
  { id: "STOP_JEONBUK_03", name: "정읍역 버스정류장", city: "정읍시 연지동", region: "호남권", lat: 35.5756, lng: 126.8524, isHub: true, desc: "원평(241번) 및 복흥·쌍치 경유 순창행 농어촌버스 거점" },
  { id: "STOP_JEONNAM_01", name: "장성버스터미널 앞 정류장", city: "전남 장성군 장성읍", region: "호남권", lat: 35.29678, lng: 126.780565, isHub: true, desc: "장성 100번(광주 양동시장·롯데백화점 방면) 시내·농어촌버스 기점" },
  { id: "STOP_GWANGJU_01", name: "광주 유스퀘어 (종합버스터미널 시내버스)", city: "광주광역시 서구", region: "호남권", lat: 35.1601, lng: 126.8793, isHub: true, desc: "호남권 최고 시내버스 교통 허브" },
  { id: "STOP_JEONNAM_02", name: "목포역 버스정류장", city: "목포시", region: "호남권", lat: 34.791774, lng: 126.386196, isHub: true, desc: "전남 서남권 시내버스 최종 목적지" },
  { id: "STOP_JEONNAM_03", name: "순천역 버스정류장", city: "순천시 덕암동", region: "호남권", lat: 34.9458, lng: 127.5032, isHub: true, desc: "여수, 광양, 남원 연계 동전남 시내버스 중심 정류장" },

  // === 6. 제주특별자치도 ===
  { id: "STOP_JEJU_01", name: "제주국제공항 (시내버스 환승)", city: "제주시", region: "제주도", lat: 33.5068, lng: 126.4929, isHub: true, desc: "제주 전역 시내버스 & 급행버스 시작점" },
  { id: "STOP_JEJU_02", name: "서귀포 버스터미널", city: "서귀포시", region: "제주도", lat: 33.2491, lng: 126.5098, isHub: true, desc: "제주 남부 시내버스 중심 정류장" },

  // === 7. 강원 동해안/산간권 (태백·삼척·동해·강릉·속초·고성·인제·양양) ===
  { id: "STOP_GANGWON_TAEBAEK", name: "태백시외버스터미널 앞 정류장", city: "태백시", region: "강원권", lat: 37.1698, lng: 128.9854, isHub: true, desc: "태백 시내버스 중심. 삼척·정선·영월 연계" },
  { id: "STOP_GANGWON_SAMCHEOK", name: "삼척종합버스터미널 앞 정류장", city: "삼척시", region: "강원권", lat: 37.4512, lng: 129.1649, isHub: true, desc: "동해안 시내버스 및 태백·동해 연계" },
  { id: "STOP_GANGWON_DONGHAE", name: "동해시외버스터미널 앞 정류장", city: "동해시", region: "강원권", lat: 37.5213, lng: 129.1148, isHub: true, desc: "강릉·삼척 방면 시내버스 연결 거점" },
  { id: "STOP_GANGWON_JEONGSEON", name: "정선공용버스터미널 앞", city: "정선군", region: "강원권", lat: 37.3808, lng: 128.6608, isHub: true, desc: "정선군 시내버스 중심. 영월·태백 연계" },
  { id: "STOP_GANGWON_YEONGWOL", name: "영월버스터미널 앞 정류장", city: "영월군", region: "강원권", lat: 37.1837, lng: 128.4615, isHub: true, desc: "제천·충주·정선 방면 농어촌버스 허브" },
  { id: "STOP_GANGWON_INJE", name: "인제버스터미널 앞 정류장", city: "인제군", region: "강원권", lat: 38.065905, lng: 128.174958, isHub: true, desc: "춘천·속초·양양 연계 산간 버스 거점" },
  { id: "STOP_GANGWON_YANGYANG", name: "양양버스터미널 앞 정류장", city: "양양군", region: "강원권", lat: 38.0777, lng: 128.6192, isHub: true, desc: "속초·강릉·인제 방면 동해안 연계" },
  { id: "STOP_GANGWON_SOKCHO", name: "속초종합버스터미널 앞", city: "속초시", region: "강원권", lat: 38.211181, lng: 128.59088, isHub: true, desc: "고성·양양·인제 연계 동해안 북단 허브" },
  { id: "STOP_GANGWON_GOSEONG", name: "고성버스터미널 앞", city: "고성군 (강원)", region: "강원권", lat: 38.3802, lng: 128.4675, isHub: true, desc: "속초 북방 및 통일전망대 방면 농어촌버스" },

  // === 8. 경북 내륙권 (안동·영주·봉화·청송·영양·영덕·의성·군위) ===
  { id: "STOP_GYEONGBUK_ANDONG", name: "안동버스터미널 앞 정류장", city: "안동시", region: "영남권", lat: 36.56397, lng: 128.723702, isHub: true, desc: "경북 북부 시내버스 핵심 허브. 영주·의성·청송 연계" },
  { id: "STOP_GYEONGBUK_YEONGJU", name: "영주시외버스터미널 앞 정류장", city: "영주시", region: "영남권", lat: 36.8047, lng: 128.6238, isHub: true, desc: "봉화·안동·단양 연계 경북 서북부 허브" },
  { id: "STOP_GYEONGBUK_BONGHWA", name: "봉화버스터미널 앞 정류장", city: "봉화군", region: "영남권", lat: 36.8934, lng: 128.7327, isHub: true, desc: "영주·태백·울진 연계 농어촌버스" },
  { id: "STOP_GYEONGBUK_CHEONGSONG", name: "청송버스터미널 앞 정류장", city: "청송군", region: "영남권", lat: 36.4349, lng: 129.0568, isHub: true, desc: "안동·영덕·포항 연계 경북 내륙 거점" },
  { id: "STOP_GYEONGBUK_YEONGYANG", name: "영양버스터미널 앞 정류장", city: "영양군", region: "영남권", lat: 36.6684, lng: 129.1133, isHub: true, desc: "청송·봉화·울진 연계 농어촌버스 정류장" },
  { id: "STOP_GYEONGBUK_YEONGDEOK", name: "영덕버스터미널 앞 정류장", city: "영덕군", region: "영남권", lat: 36.4154, lng: 129.3650, isHub: true, desc: "포항·청송·울진 연계 동해안 시내버스" },
  { id: "STOP_GYEONGBUK_UISEONG", name: "의성버스터미널 앞 정류장", city: "의성군", region: "영남권", lat: 36.3528, lng: 128.6966, isHub: true, desc: "안동·군위·구미 연계 경북 중부 농어촌버스" },
  { id: "STOP_GYEONGBUK_GUNWI", name: "군위버스터미널 앞 정류장", city: "군위군 (대구)", region: "영남권", lat: 36.2417, lng: 128.5723, isHub: true, desc: "대구·의성·상주 연계 농어촌버스" },
  { id: "STOP_GYEONGBUK_ULCHIN", name: "울진버스터미널 앞 정류장", city: "울진군", region: "영남권", lat: 36.9935, lng: 129.4006, isHub: true, desc: "영덕·영양·봉화·삼척 연계 동해안 북부" },

  // === 9. 경남 산간권 (거창·함양·산청·합천·남해·하동·통영·고성) ===
  { id: "STOP_GYEONGNAM_GEOCHANG", name: "거창버스터미널 앞 정류장", city: "거창군", region: "영남권", lat: 35.6878, lng: 127.9099, isHub: true, desc: "합천·함양·대구 연계 경남 북부 산간 거점" },
  { id: "STOP_GYEONGNAM_HAMYANG", name: "함양버스터미널 앞 정류장", city: "함양군", region: "영남권", lat: 35.521422, lng: 127.731785, isHub: true, desc: "거창·산청·전주 연계 지리산권 시내버스" },
  { id: "STOP_GYEONGNAM_SANCHEONG", name: "산청버스터미널 앞 정류장", city: "산청군", region: "영남권", lat: 35.416264, lng: 127.87879, isHub: true, desc: "함양·진주 연계 지리산 동쪽 농어촌버스" },
  { id: "STOP_GYEONGNAM_HAPCHEON", name: "합천버스터미널 앞 정류장", city: "합천군", region: "영남권", lat: 35.567262, lng: 128.162924, isHub: true, desc: "거창·대구(옥포)·진주 연계 경남 내륙" },
  { id: "STOP_GYEONGNAM_NAMHAE", name: "남해버스터미널 앞 정류장", city: "남해군", region: "영남권", lat: 34.8373, lng: 127.8920, isHub: true, desc: "남해안 시내버스. 진주·여수 연계" },
  { id: "STOP_GYEONGNAM_HADONG", name: "하동버스터미널 앞 정류장", city: "하동군", region: "영남권", lat: 35.0674, lng: 127.7514, isHub: true, desc: "진주·광양·순천 연계 경남-전남 도경계 거점" },
  { id: "STOP_GYEONGNAM_TONGYEONG", name: "통영버스터미널 앞 정류장", city: "통영시", region: "영남권", lat: 34.8545, lng: 128.4335, isHub: true, desc: "고성·거제·마산 연계 남해안 시내버스" },
  { id: "STOP_GYEONGNAM_GOSEONG", name: "고성버스터미널 앞 정류장 (경남)", city: "고성군 (경남)", region: "영남권", lat: 34.9732, lng: 128.3225, isHub: true, desc: "통영·창원·진주 연계 경남 내륙" },
  { id: "STOP_GYEONGNAM_SACHEON", name: "사천버스터미널 앞 정류장", city: "사천시", region: "영남권", lat: 35.0033, lng: 128.0636, isHub: true, desc: "진주·남해 연계 경남 남해안 시내버스" },
  { id: "STOP_GYEONGNAM_YEOSU", name: "여수버스터미널 앞 정류장", city: "여수시", region: "호남권", lat: 34.7604, lng: 127.6622, isHub: true, desc: "순천·광양·광주 연계 전남 동부 시내버스" },

  // === 10. 충북 내륙권 (제천·단양·보은·괴산·음성) ===
  { id: "STOP_CHUNGBUK_JECHEON", name: "제천시외버스터미널 앞 정류장", city: "제천시", region: "충청권", lat: 37.1327, lng: 128.2047, isHub: true, desc: "충주·원주·단양·영월 연계 충북 동북부 허브" },
  { id: "STOP_CHUNGBUK_DANYANG", name: "단양버스터미널 앞 정류장", city: "단양군", region: "충청권", lat: 36.985837, lng: 128.370794, isHub: true, desc: "제천·영월·영주 연계 소백산권 농어촌버스" },
  { id: "STOP_CHUNGBUK_BOEUN", name: "보은버스터미널 앞 정류장", city: "보은군", region: "충청권", lat: 36.4892, lng: 127.7295, isHub: true, desc: "청주·옥천·속리산 연계 충북 중남부 거점" },
  { id: "STOP_GYEONGGI_JUKSAN", name: "죽산터미널 앞 정류장", city: "경기도 안성시 죽산면", region: "수도권", lat: 37.0725, lng: 127.4222, isHub: true, desc: "안성 370번 및 충북 진천 광혜원행 안성 17번 월경 노선 환승 거점" },
  { id: "STOP_CHUNGBUK_GWANGHYEWON", name: "광혜원터미널 정류장", city: "충북 진천군 광혜원면", region: "충청권", lat: 36.993004, lng: 127.443983, isHub: true, desc: "경기도 안성 17번과 충북 진천 500/511번이 만나는 중부선 당일치기 핵심 접점" },
  { id: "STOP_CHUNGBUK_MIWON", name: "미원터미널 앞 정류장", city: "충북 청주시 상당구 미원면", region: "충청권", lat: 36.6382, lng: 127.6581, isHub: true, desc: "청주 211번과 보은군 농어촌버스가 연계되는 청주-보은 환승 거점" },
  { id: "STOP_CHUNGBUK_CHEONGSAN", name: "청산버스터미널 정류장", city: "충북 옥천군 청산면", region: "충청권", lat: 36.345615, lng: 127.793014, isHub: true, desc: "보은 410번과 영동 510번이 만나는 중부선 당일치기 충북 남부 핵심 환승점" },
  { id: "STOP_ULSAN_BONGYE", name: "울산 봉계 정류장", city: "울산광역시 울주군 두동면", region: "영남권", lat: 35.6728, lng: 129.1802, isHub: true, desc: "경주 500번 종점이자 울산 313번(언양 방면) 환승 접점" },
  { id: "STOP_GYEONGGI_SANGJUNG", name: "안성 상중리상촌 정류장", city: "경기도 안성시 금광면 상중리", region: "수도권", lat: 36.9423, lng: 127.3147, isHub: true, desc: "나무위키 '배티고개 도보(3.4km)' 시점! 안성 100/100-1번 하차 후 진천 배티마을 도보 월경" },
  { id: "STOP_CHUNGBUK_BAETI", name: "진천 배티마을·배티성지 정류장", city: "충북 진천군 백곡면 양백리", region: "충청권", lat: 36.92694, lng: 127.32611, isHub: true, desc: "배티고개 도보(3.4km) 종점! 진천 백곡방면 농어촌버스 환승 거점" },
  { id: "STOP_CHUNGBUK_MIREUKRI", name: "충주 수안보 미륵리 정류장", city: "충북 충주시 수안보면 미륵리", region: "충청권", lat: 36.8275, lng: 128.0865, isHub: true, desc: "나무위키 '하늘재(미륵리-포암) 도보(3.0km)' 시점! 충주 240/246번 종점" },
  { id: "STOP_GYEONGBUK_POAM", name: "문경 관음리·포암 정류장", city: "경북 문경시 문경읍 관음리", region: "영남권", lat: 36.8145, lng: 128.1125, isHub: true, desc: "하늘재 도보(3.0km) 종점! 문경 100번대 농어촌버스(문경읍·점촌 방면) 환승 거점" },
  { id: "STOP_CHUNGBUK_GAMGOK", name: "음성 감곡(왕장3리·다리앞) 정류장", city: "충북 음성군 감곡면", region: "충청권", lat: 37.1162, lng: 127.6388, isHub: true, desc: "나무위키 '감곡 도보(1.2km)'! 이천 장호원에서 청미천을 건너 충북 음성·충주 시내버스로 환승" },
  { id: "STOP_CHUNGBUK_JEOLGOL", name: "옥천 이원 절골 정류장", city: "충북 옥천군 이원면", region: "충청권", lat: 36.2285, lng: 127.6945, isHub: true, desc: "나무위키 '절골 도보(2.5km)' 시점! 영동 심천역 방면 도보 월경" },
  { id: "STOP_CHUNGBUK_SIMCHEON", name: "영동 심천역 정류장", city: "충북 영동군 심천면", region: "충청권", lat: 36.2121, lng: 127.7163, isHub: true, desc: "절골 도보(2.5km) 종점! 영동 401/402번 환승 거점" },
  { id: "STOP_CHUNGNAM_HYEONNAE", name: "금산 제원 현내리 정류장", city: "충남 금산군 제원면", region: "충청권", lat: 36.1185, lng: 127.5842, isHub: true, desc: "나무위키 '금산 현내리 도보(1.8km)' 시점! 충남 금산↔충북 영동 도경계" },
  { id: "STOP_CHUNGBUK_YANGSAN_YD", name: "영동 양산면(봉곡) 정류장", city: "충북 영동군 양산면", region: "충청권", lat: 36.1312, lng: 127.5998, isHub: true, desc: "금산 현내리 도보(1.8km) 종점! 영동 120번(영동역 방면) 환승 거점" },
  { id: "STOP_GYEONGBUK_IJO", name: "경주 내남 이조네거리·명계3리", city: "경북 경주시 내남면", region: "영남권", lat: 35.6948, lng: 129.1862, isHub: true, desc: "나무위키 '명계·이조-봉계 도보(2.5km)' 시점! 경주 500번 미연계 시 울산 봉계 도보 이동" },
  { id: "STOP_GYEONGNAM_MASA", name: "양산 원동 마사입구 정류장", city: "경남 양산시 원동면", region: "영남권", lat: 35.3842, lng: 128.8675, isHub: true, desc: "나무위키 '마사-삼랑진 도보(2.8km)' 시점! 양산 원동↔밀양 삼랑진 도보 연계" },
  { id: "STOP_GYEONGNAM_SAMNANGJIN", name: "밀양 삼랑진역·송지삼거리 정류장", city: "경남 밀양시 삼랑진읍", region: "영남권", lat: 35.3995, lng: 128.8425, isHub: true, desc: "마사-삼랑진 도보(2.8km) 종점! 밀양 시내버스(밀양역 방면) 환승 거점" },
  { id: "STOP_GYEONGNAM_MYOSAN", name: "합천 묘산 정류장", city: "경남 합천군 묘산면", region: "영남권", lat: 35.6365, lng: 128.1482, isHub: true, desc: "나무위키 '석사-묘산 도보(3.1km)' 합천측 거점" },
  { id: "STOP_GYEONGNAM_SEOKSA", name: "거창·합천 경계 석사 정류장", city: "경남 거창군/합천군", region: "영남권", lat: 35.6525, lng: 128.1185, isHub: true, desc: "나무위키 '석사-묘산 도보(3.1km)' 거창측 거점" },
  { id: "STOP_CHUNGBUK_IHWARYEONG_W", name: "괴산 연풍 행촌(이화령 서측)", city: "충북 괴산군 연풍면", region: "충청권", lat: 36.7685, lng: 128.0215, isHub: true, desc: "나무위키 '이화령 도보(3.6km)' 충북측 거점 (3번 국도 백두대간)" },
  { id: "STOP_GYEONGBUK_IHWARYEONG_E", name: "문경 각서(이화령 동측)", city: "경북 문경시 문경읍", region: "영남권", lat: 36.7542, lng: 128.0558, isHub: true, desc: "나무위키 '이화령 도보(3.6km)' 경북측 거점 (문경 농어촌버스 환승)" },
  { id: "STOP_GYEONGBUK_HUIBANGSA", name: "영주 풍기 희방사입구 정류장", city: "경북 영주시 풍기읍", region: "영남권", lat: 36.8995, lng: 128.4582, isHub: true, desc: "나무위키 '죽령 도보(3.5km)' 영주측 거점! 영주 22/25번 환승" },
  { id: "STOP_CHUNGBUK_GOESAN", name: "괴산버스터미널 앞 정류장", city: "괴산군", region: "충청권", lat: 36.8153, lng: 127.7873, isHub: true, desc: "충주·청주·문경 연계 농어촌버스" },
  { id: "STOP_CHUNGBUK_EUMSEONG", name: "음성버스터미널 앞 정류장", city: "음성군", region: "충청권", lat: 36.9403, lng: 127.6907, isHub: true, desc: "충주·청주·이천 연계 충북 북서부" },

  // === 11. 전남 동부·남해안권 (광양·고흥·보성·장흥·해남·완도) ===
  { id: "STOP_JEONNAM_GWANGYANG", name: "광양버스터미널 앞 정류장", city: "광양시", region: "호남권", lat: 34.9404, lng: 127.6963, isHub: true, desc: "순천·여수·하동 연계 전남-경남 도경계 거점" },
  { id: "STOP_JEONNAM_GOHEUNG", name: "고흥버스터미널 앞 정류장", city: "고흥군", region: "호남권", lat: 34.6038, lng: 127.2798, isHub: true, desc: "보성·순천 연계 남해안 전남 농어촌버스" },
  { id: "STOP_JEONNAM_BOSEONG", name: "보성버스터미널 앞 정류장", city: "보성군", region: "호남권", lat: 34.7718, lng: 127.0803, isHub: true, desc: "광주·순천·고흥 연계 전남 중남부" },
  { id: "STOP_JEONNAM_HAENAM", name: "해남버스터미널 앞 정류장", city: "해남군", region: "호남권", lat: 34.5727, lng: 126.5998, isHub: true, desc: "목포·완도·강진 연계 한반도 최남단 거점" },
  { id: "STOP_JEONNAM_WANDO", name: "완도버스터미널 앞 정류장", city: "완도군", region: "호남권", lat: 34.3143, lng: 126.7542, isHub: true, desc: "해남·강진 연계 전남 도서권 시내버스" },
  { id: "STOP_JEONNAM_SUNCHEON_YEOMSU", name: "여수터미널 연결 순천 정류장", city: "순천시/여수시", region: "호남권", lat: 34.8732, lng: 127.5843, isHub: false, desc: "순천-여수 시내버스 중간 경유 거점" },

  // === 12. 충남 서해안 / 북부 접경 / 산간 추가 정류소 ===
  { id: "STOP_CHUNGNAM_SEOSAN", name: "서산공용버스터미널 앞 정류장", city: "서산시", region: "충청권", lat: 36.7844, lng: 126.4503, isHub: true, desc: "당진·태안·홍성 연계 충남 서해안 허브" },
  { id: "STOP_CHUNGNAM_TAEAN", name: "태안공용버스터미널 앞 정류장", city: "태안군", region: "충청권", lat: 36.7533, lng: 126.2977, isHub: true, desc: "서산·안면도 연계 충남 서해안 최서단 거점" },
  { id: "STOP_GANGWON_CHEORWON", name: "철원 신철원버스터미널 앞", city: "철원군", region: "강원권", lat: 38.145418, lng: 127.308125, isHub: true, desc: "포천·화천·동송 연계 강원 북서단 버스 거점" },
  { id: "STOP_GANGWON_HWACHEON", name: "화천공영버스터미널 앞", city: "화천군", region: "강원권", lat: 38.1062, lng: 127.7082, isHub: true, desc: "춘천·철원·양구 연계 산간 농어촌버스" },
  { id: "STOP_GANGWON_YANGGU", name: "양구시외버스터미널 앞", city: "양구군", region: "강원권", lat: 38.107659, lng: 127.989375, isHub: true, desc: "춘천·화천·인제 연계 국토정중앙 거점" },
  { id: "STOP_GYEONGNAM_GEOJE", name: "거제 고현버스터미널 앞 정류장", city: "거제시", region: "영남권", lat: 34.8879, lng: 128.6231, isHub: true, desc: "부산 2000번 및 통영 시내버스 연계 거제도 중심" },

  // === 13. 세종특별자치시 생활권별 상세 실제 버스정류장 (OSM 실제 버스정류장 좌표 검증) ===
  { id: "STOP_SEJONG_AREUM", name: "아름초등학교.아름동 버스정류장", city: "세종특별자치시 아름동", region: "충청권", lat: 36.514754, lng: 127.250605, isHub: false, desc: "세종 1-2생활권 아름동 중심(달빛로). 세종 221번/201번/1004번 탑승" },
  { id: "STOP_SEJONG_DODAM", name: "도담동.도담역 버스정류장", city: "세종특별자치시 도담동", region: "충청권", lat: 36.514821, lng: 127.258966, isHub: false, desc: "세종 BRT B0/B2 노선 및 1-4생활권 중심" },
  { id: "STOP_SEJONG_JONGCHON", name: "종촌동.가재마을 버스정류장", city: "세종특별자치시 종촌동", region: "충청권", lat: 36.503711, lng: 127.241248, isHub: false, desc: "세종 1-3생활권 종촌동 중심 정류장" },
  { id: "STOP_SEJONG_GOUN", name: "고운동.가락마을 버스정류장", city: "세종특별자치시 고운동", region: "충청권", lat: 36.504378, lng: 127.234775, isHub: false, desc: "세종 1-1생활권 고운동 중심 시내버스 정류장" },
  { id: "STOP_SEJONG_DAJEONG", name: "다정동.가온마을 버스정류장", city: "세종특별자치시 다정동", region: "충청권", lat: 36.494023, lng: 127.256419, isHub: false, desc: "세종 2-1생활권 다정동 중심 정류장" },
  { id: "STOP_SEJONG_SAEROM", name: "새롬동.새뜸마을 버스정류장", city: "세종특별자치시 새롬동", region: "충청권", lat: 36.486911, lng: 127.257792, isHub: false, desc: "세종 2-2생활권 새롬동 중심 정류장" },
  { id: "STOP_SEJONG_HANSOL", name: "한솔동.첫마을 버스정류장", city: "세종특별자치시 한솔동", region: "충청권", lat: 36.481084, lng: 127.261771, isHub: false, desc: "세종 2-3생활권 첫마을 환승 정류장" },
  { id: "STOP_SEJONG_BORAM", name: "세종시청.보람동 버스정류장", city: "세종특별자치시 보람동", region: "충청권", lat: 36.478347, lng: 127.288137, isHub: false, desc: "세종 3-2생활권 세종시청 및 보람동 중심" },
  { id: "STOP_SEJONG_NASEONG", name: "나성동.어반아트리움 버스정류장", city: "세종특별자치시 나성동", region: "충청권", lat: 36.487684, lng: 127.257301, isHub: false, desc: "세종 2-4생활권 나성동 중심 상업지구 정류장" },

  // === 14. 서울 / 수도권 주요 동·역·랜드마크 상세 정류장 ===
  { id: "STOP_SEOUL_GWANGHWAMUN", name: "광화문역.세종문화회관 버스정류장", city: "서울특별시 종로구", region: "수도권", lat: 37.5714, lng: 126.9768, isHub: false, desc: "광화문광장 및 세종대로 시내버스 거점" },
  { id: "STOP_SEOUL_CITYHALL", name: "서울시청.덕수궁 버스정류장", city: "서울특별시 중구", region: "수도권", lat: 37.5663, lng: 126.9778, isHub: false, desc: "서울 도심 시청앞 광장 및 덕수궁 버스정류장" },
  { id: "STOP_SEOUL_YEOUIDO", name: "여의도환승센터 버스정류장", city: "서울특별시 영등포구 여의도동", region: "수도권", lat: 37.5255, lng: 126.9242, isHub: true, desc: "여의도 금융가 및 인천/경기 서부 광역환승 거점" },
  { id: "STOP_SEOUL_SINCHON", name: "신촌역.신촌오거리 버스정류장", city: "서울특별시 마포구/서대문구", region: "수도권", lat: 37.5552, lng: 126.9368, isHub: false, desc: "연세대·이화여대·서강대 대학가 중심 정류장" },
  { id: "STOP_SEOUL_HONGDAE", name: "홍대입구역 버스정류장", city: "서울특별시 마포구", region: "수도권", lat: 37.5572, lng: 126.9245, isHub: false, desc: "양화로 중앙버스전용차로 및 홍대 상권 정류장" },
  { id: "STOP_SEOUL_JONGNO", name: "종로3가.탑골공원 버스정류장", city: "서울특별시 종로구", region: "수도권", lat: 37.5704, lng: 126.9918, isHub: false, desc: "종로 중앙버스전용차로 핵심 정류장" },
  { id: "STOP_SEOUL_NOWON", name: "노원역.롯데백화점 버스정류장", city: "서울특별시 노원구", region: "수도권", lat: 37.6552, lng: 127.0612, isHub: false, desc: "서울 동북권 최고 상권 및 버스 환승 거점" },
  { id: "STOP_SEOUL_SUYU", name: "수유역.강북구청 버스정류장", city: "서울특별시 강북구", region: "수도권", lat: 37.6380, lng: 127.0257, isHub: false, desc: "도봉로 중앙차로 및 의정부 방면 시내버스 환승" },
  { id: "STOP_SEOUL_KONKUK", name: "건대입구역 버스정류장", city: "서울특별시 광진구", region: "수도권", lat: 37.54088, lng: 127.06812, isHub: false, desc: "건국대·세종대 및 아차산로 시내버스 정류장" },
  { id: "STOP_SEOUL_YEONGDEUNGPO", name: "영등포역 버스환승센터", city: "서울특별시 영등포구", region: "수도권", lat: 37.514616, lng: 126.907745, isHub: true, desc: "경서지역 및 안양/수원/부천 연계 버스 환승센터" },
  { id: "STOP_GYEONGGI_PANGYO", name: "판교역.현대백화점 버스정류장", city: "성남시 분당구 백현동", region: "수도권", lat: 37.395441, lng: 127.112777, isHub: true, desc: "판교테크노밸리 및 안양/분당/수원 방면 광역·시내버스 거점" },
  { id: "STOP_GYEONGGI_SEOHYEON", name: "분당 서현역.AK플라자 정류장", city: "성남시 분당구 서현동", region: "수도권", lat: 37.3850, lng: 127.1230, isHub: false, desc: "분당 신도시 중심 상권 및 시내/광역버스 거점" },
  { id: "STOP_GYEONGGI_GWANGGYO", name: "광교중앙역.아주대 환승센터", city: "수원시 영통구 이의동", region: "수도권", lat: 37.2882, lng: 127.0515, isHub: false, desc: "광교신도시 및 경기도청 신청사 버스 환승센터" },
  { id: "STOP_GYEONGGI_ILSAN", name: "일산 대화역.마두역 버스정류장", city: "고양시 일산서구/일산동구", region: "수도권", lat: 37.6760, lng: 126.7478, isHub: true, desc: "일산 중앙로 핵심 거점 및 서울 광역(1000번)/파주(92번) 시내버스 연계" },
  { id: "STOP_GYEONGGI_BUCHEON", name: "부천역.심곡동 버스정류장", city: "부천시 원미구", region: "수도권", lat: 37.4833, lng: 126.781202, isHub: false, desc: "경인로 시내버스 및 인천-서울 연계 정류장" },
  { id: "STOP_GYEONGGI_ANSAN", name: "안산역.중앙역 버스정류장", city: "안산시 단원구 원곡동/고잔동", region: "수도권", lat: 37.3275, lng: 126.7904, isHub: true, desc: "안산 시내 및 수원역 직행좌석(9090번), 인천/시흥 연계 거점" },
  { id: "STOP_INCHEON_SONGDO", name: "송도 센트럴파크.컨벤시아 정류장", city: "인천광역시 연수구 송도동", region: "수도권", lat: 37.3930, lng: 126.6450, isHub: false, desc: "송도국제도시 및 인천 8번/M6405번 시내버스 거점" },
  { id: "STOP_INCHEON_BUPYEONG", name: "부평역 버스정류장", city: "인천광역시 부평구", region: "수도권", lat: 37.491161, lng: 126.725196, isHub: true, desc: "인천 최대 교통 요충지 및 부천/서울 연계 정류장" },

  // === 15. 대전 / 충청 주요 로컬 정류장 ===
  { id: "STOP_DAEJEON_DUNSAN", name: "대전시청.둔산동 버스정류장", city: "대전광역시 서구 둔산동", region: "충청권", lat: 36.3504, lng: 127.3845, isHub: false, desc: "대전 행정·금융 중심 둔산신도시 정류장" },
  { id: "STOP_DAEJEON_CNU", name: "충남대학교 대덕캠퍼스 정문 정류장", city: "대전광역시 유성구 궁동", region: "충청권", lat: 36.362642, lng: 127.3438, isHub: false, desc: "충남대·카이스트 대학로 시내버스 정류장" },
  { id: "STOP_DAEJEON_EUNHAENG", name: "은행동.성심당.중앙로역 정류장", city: "대전광역시 중구 은행동", region: "충청권", lat: 36.328913, lng: 127.426773, isHub: false, desc: "대전 원도심 으능정이거리 및 성심당 본점 정류장" },
  { id: "STOP_CHUNGNAM_ASAN", name: "아산 온양온천역 버스정류장", city: "아산시 온천동", region: "충청권", lat: 36.7800, lng: 127.0040, isHub: true, desc: "천안-아산 900번 연계 시내버스 및 온양 중심 환승 거점" },
  { id: "STOP_CHUNGBUK_CHEONGJU_SANGDANG", name: "청주 상당산성.육거리시장 정류장", city: "청주시 상당구 남문로", region: "충청권", lat: 36.6350, lng: 127.4900, isHub: false, desc: "청주 구도심 및 상당로 시내버스 메인 정류장" },

  // === 16. 대구 / 경북 주요 로컬 정류장 ===
  { id: "STOP_DAEGU_DONGSEONGRO", name: "대구 동성로.반월당역 정류장", city: "대구광역시 중구 동성로", region: "영남권", lat: 35.8655, lng: 128.5933, isHub: false, desc: "대구 최고 번화가 및 달구벌대로 시내버스 환승 거점" },
  { id: "STOP_DAEGU_KNU", name: "경북대학교 북문 버스정류장", city: "대구광역시 북구 산격동", region: "영남권", lat: 35.893036, lng: 128.609693, isHub: false, desc: "경북대 대학가 및 칠곡/동대구 방면 시내버스 정류장" },
  { id: "STOP_DAEGU_SUSEONG", name: "대구 수성못 버스정류장", city: "대구광역시 수성구 두산동", region: "영남권", lat: 35.8270, lng: 128.6160, isHub: false, desc: "수성못 및 범어동 연계 시내버스 정류장" },
  { id: "STOP_GYEONGBUK_GYEONGSAN", name: "경산 영남대학교 정문 정류장", city: "경산시 대동", region: "영남권", lat: 35.8350, lng: 128.7530, isHub: false, desc: "대구-경산 연계 시내버스 (대구 직행1·814·509번 / 경산 100·818번)" },

  // === 17. 부산 / 울산 / 경남 주요 로컬 정류장 ===
  { id: "STOP_BUSAN_SEOMYEON", name: "부산 서면역.롯데백화점 정류장", city: "부산광역시 부산진구 부전동", region: "영남권", lat: 35.1578, lng: 129.0594, isHub: true, desc: "부산 교통·상권의 심장 및 중앙대로 BRT 정류장" },
  { id: "STOP_BUSAN_HAEUNDAE", name: "해운대역.해운대해수욕장 정류장", city: "부산광역시 해운대구 우동", region: "영남권", lat: 35.1631, lng: 129.1636, isHub: true, desc: "해운대 해변 및 부산역 급행 1003번, 기장/송정 방면 시내버스 환승 거점" },
  { id: "STOP_BUSAN_CENTUM", name: "벡스코.센텀시티역 버스정류장", city: "부산광역시 해운대구 우동", region: "영남권", lat: 35.169718, lng: 129.132804, isHub: false, desc: "신세계 센텀시티 및 해운대로 BRT 환승 정류장" },
  { id: "STOP_BUSAN_NAMPO", name: "남포동.자갈치시장 버스정류장", city: "부산광역시 중구 남포동", region: "영남권", lat: 35.0975, lng: 129.0305, isHub: false, desc: "자갈치시장, BIFF광장, 영도 연계 시내버스 정류장" },
  { id: "STOP_BUSAN_GWANGAN", name: "광안리해수욕장 입구 정류장", city: "부산광역시 수영구 광안동", region: "영남권", lat: 35.154333, lng: 129.117638, isHub: false, desc: "광안대교 조망 및 수영로 시내버스 정류장" },
  { id: "STOP_BUSAN_SASANG", name: "사상역.서부버스터미널 정류장", city: "부산광역시 사상구 괘법동", region: "영남권", lat: 35.1628, lng: 128.9855, isHub: true, desc: "서부산 최고 교통 허브 및 김해/창원/양산 연계" },
  { id: "STOP_ULSAN_SAMSAN", name: "울산 롯데백화점.삼산동 정류장", city: "울산광역시 남구 삼산동", region: "영남권", lat: 35.5390, lng: 129.3360, isHub: false, desc: "울산 신도심 삼산로 시내버스 중심 정류장" },
  { id: "STOP_GYEONGNAM_SANGNAM", name: "창원 상남동.창원시청 정류장", city: "창원시 성산구 상남동", region: "영남권", lat: 35.227504, lng: 128.682374, isHub: false, desc: "창원 중앙대로 및 상남상업지구 시내버스 정류장" },
  { id: "STOP_GYEONGNAM_MASAN", name: "마산 어시장.합포구청 정류장", city: "창원시 마산합포구", region: "영남권", lat: 35.2050, lng: 128.5750, isHub: false, desc: "마산 해안도로 및 창원/진해 연계 시내버스 정류장" },

  // === 18. 광주 / 전라 주요 로컬 정류장 ===
  { id: "STOP_GWANGJU_SANGMU", name: "광주 상무지구.광주시청 정류장", city: "광주광역시 서구 치평동", region: "호남권", lat: 35.1595, lng: 126.8526, isHub: false, desc: "광주 신도심 상무중앙로 시내버스 핵심 정류장" },
  { id: "STOP_GWANGJU_CHUNGJANG", name: "충장로.국립아시아문화전당 정류장", city: "광주광역시 동구 금남로", region: "호남권", lat: 35.1465, lng: 126.9200, isHub: false, desc: "광주 구도심 충장로 및 금남로 버스 정류장" },
  { id: "STOP_GWANGJU_CNU", name: "전남대학교 용봉캠퍼스 정문 정류장", city: "광주광역시 북구 용봉동", region: "호남권", lat: 35.1760, lng: 126.9090, isHub: false, desc: "전남대 대학로 및 광주 북구 시내버스 정류장" },
  { id: "STOP_GWANGJU_SONGJEONG", name: "광주송정역 버스정류장", city: "광주광역시 광산구 송정동", region: "호남권", lat: 35.138201, lng: 126.79178, isHub: true, desc: "호남선 KTX 연계 및 나주/영광/함평 방면 시내버스" },
  { id: "STOP_JEONBUK_HANOK", name: "전주 한옥마을 버스정류장", city: "전주시 완산구 교동", region: "호남권", lat: 35.8145, lng: 127.1525, isHub: false, desc: "전주 대표 관광지 한옥마을 및 기린대로 시내버스" },
  { id: "STOP_JEONBUK_JBNU", name: "전북대학교 정문 버스정류장", city: "전주시 덕진구 덕진동", region: "호남권", lat: 35.842928, lng: 127.125217, isHub: false, desc: "전북대 대학로 및 익산/군산 방면 시내버스 정류장" },
  { id: "STOP_JEONBUK_GUNSAN", name: "군산시외터미널.근대역사박물관 정류장", city: "군산시 장미동/대명동", region: "호남권", lat: 35.9890, lng: 126.7110, isHub: true, desc: "군산 시내버스(7, 85번) 및 충남 장항/서천 연계(군산 71, 72번), 익산 연계 거점" },

  // === 19. 전국 주요 도시권 시내(Intra-City) 핵심 생활권 & 관광 랜드마크 정류장 ===
  // 강원권 시내
  { id: "STOP_GANGW_ANMOK", name: "강릉 안목커피거리 정류장", city: "강릉시 견소동", region: "강원권", lat: 37.7718, lng: 128.9485, isHub: false, desc: "강릉 안목해변 및 카페거리 시내버스 종점" },
  { id: "STOP_GANGW_GYEONGPO", name: "강릉 경포대.경포해변 정류장", city: "강릉시 안현동", region: "강원권", lat: 37.804239, lng: 128.906719, isHub: false, desc: "강릉 경포호 및 경포해변 시내버스 (202번 등)" },
  { id: "STOP_GANGW_SOKCHO_BEACH", name: "속초해수욕장.속초아이 정류장", city: "속초시 조양동", region: "강원권", lat: 38.1905, lng: 128.6030, isHub: false, desc: "속초 청초호 및 속초해변 시내버스" },
  { id: "STOP_GANGW_CHUNCHEON_KNU", name: "강원대학교 춘천캠퍼스 정문 정류장", city: "춘천시 효자동", region: "강원권", lat: 37.86594, lng: 127.75, isHub: false, desc: "춘천 대학로 및 명동/남춘천역 연계 시내버스" },
  { id: "STOP_GANGW_WONJU_INNO", name: "원주 혁신도시.건강보험공단 정류장", city: "원주시 반곡동", region: "강원권", lat: 37.3210, lng: 127.9780, isHub: false, desc: "원주 혁신도시 공공기관 및 원주역 연계 시내버스" },

  // 충청권 시내
  { id: "STOP_CHUNGNAM_CHEONAN_TERM", name: "천안 종합터미널.신세계백화점 정류장", city: "천안시 동남구 신부동", region: "충청권", lat: 36.8198, lng: 127.1558, isHub: true, desc: "천안 최대 교통 상권 요충지 및 시내버스 환승센터" },
  { id: "STOP_CHUNGBUK_CHEONGJU_GAGYEONG", name: "청주 가경동 시외고속터미널 앞 정류장", city: "청주시 흥덕구 가경동", region: "충청권", lat: 36.626931, lng: 127.430489, isHub: true, desc: "청주 서부 대규모 상권 및 시내버스 환승 결절점" },
  { id: "STOP_CHUNGBUK_CHEONGJU_CBNU", name: "충북대학교 중문.사창사거리 정류장", city: "청주시 서원구 사창동", region: "충청권", lat: 36.633602, lng: 127.460506, isHub: false, desc: "충북대 대학로 및 청주 동서축 시내버스 메인 정류장" },
  { id: "STOP_DAEJEON_EXPO", name: "대전 신세계.엑스포과학공원 정류장", city: "대전광역시 유성구 도룡동", region: "충청권", lat: 36.3760, lng: 127.3820, isHub: false, desc: "대전 엑스포, DCC 컨벤션센터 및 신세계백화점 시내버스" },

  // 영남권 시내
  { id: "STOP_DAEGU_DURYU", name: "대구 두류공원.이월드 정류장", city: "대구광역시 달서구 두류동", region: "영남권", lat: 35.8530, lng: 128.5640, isHub: false, desc: "대구 이월드·두류타워 및 달구벌대로 시내버스" },
  { id: "STOP_BUSAN_TAEJONGDAE", name: "부산 영도 태종대 정류장", city: "부산광역시 영도구 동삼동", region: "영남권", lat: 35.0535, lng: 129.0870, isHub: false, desc: "영도 절영로 및 남포동/부산역 직통 시내버스 (8, 30, 88번)" },
  { id: "STOP_BUSAN_DONGNAE", name: "부산 동래역.온천천 정류장", city: "부산광역시 동래구 온천동", region: "영남권", lat: 35.2055, lng: 129.0780, isHub: true, desc: "부산 중북부 최고 상권 및 중앙대로/금강로 시내버스" },
  { id: "STOP_ULSAN_TAEHWA", name: "울산 태화강 국가정원 정류장", city: "울산광역시 중구 태화동", region: "영남권", lat: 35.5510, lng: 129.2970, isHub: false, desc: "울산 태화강 십리대숲 및 삼산/공업탑 연계 시내버스" },
  { id: "STOP_GYEONGBUK_POHANG_YEONGIL", name: "포항 영일대해수욕장.해상누각 정류장", city: "포항시 북구 두호동", region: "영남권", lat: 36.0560, lng: 129.3780, isHub: false, desc: "포항 도심 해변 및 죽도시장/포항역 연계 시내버스 (105, 207번)" },
  { id: "STOP_GYEONGBUK_GYEONGJU_BOMUN", name: "경주 보문단지.힐튼호텔 정류장", city: "경주시 신평동", region: "영남권", lat: 35.8420, lng: 129.2880, isHub: false, desc: "경주 보문관광단지 및 경주역/터미널 연계 시내버스 (10, 11번)" },
  { id: "STOP_GYEONGNAM_JINJU_GNU", name: "경상국립대학교 가좌캠퍼스 정문", city: "진주시 가좌동", region: "영남권", lat: 35.1530, lng: 128.0990, isHub: false, desc: "진주 남부 대학가 및 진주역/시외터미널 연계 시내버스" },

  // 호남권 시내
  { id: "STOP_JEONBUK_PYEONGHWA", name: "전주 평화동 종점 버스정류장", city: "전주시 완산구 평화동", region: "호남권", lat: 35.7890, lng: 127.1350, isHub: true, desc: "전주 남부 최대 버스 차고지 및 남원/임실/순창 방면 연계" },
  { id: "STOP_JEONBUK_WONKWANG", name: "익산 원광대학교.원대병원 정류장", city: "익산시 신동", region: "호남권", lat: 35.9680, lng: 126.9580, isHub: false, desc: "익산 대학로 및 익산역/터미널/함열 연계 시내버스 (104, 108번)" },
  { id: "STOP_JEONNAM_SUNCHEON_GARDEN", name: "순천만 국가정원.만습지 정류장", city: "순천시 오천동", region: "호남권", lat: 34.9290, lng: 127.5110, isHub: false, desc: "순천만국가정원 및 순천역 연계 시내버스 (66번 등)" },
  { id: "STOP_JEONNAM_YEOSU_ODONGDO", name: "여수 오동도 입구.엑스포공원 정류장", city: "여수시 수정동", region: "호남권", lat: 34.7460, lng: 127.7660, isHub: false, desc: "오동도, 해상케이블카 및 여수엑스포역 연계 시내버스 (2, 999번)" },
  { id: "STOP_JEONNAM_MOKPO_PEACE", name: "목포 평화광장.갓바위 정류장", city: "목포시 상동", region: "호남권", lat: 34.7950, lng: 126.4250, isHub: false, desc: "목포 하당 신도심 및 목포역/터미널 연계 시내버스 (1, 20번)" },

  // 제주도 시내
  { id: "STOP_JEJU_DONGMUN", name: "제주 동문시장.관덕정 정류장", city: "제주시 일도일동", region: "제주도", lat: 33.5130, lng: 126.5270, isHub: false, desc: "제주 구도심 중앙로 및 제주공항 연계 간선버스 (316, 365번)" },
  { id: "STOP_JEJU_JUNGMUN", name: "서귀포 중문관광단지입구 정류장", city: "서귀포시 색달동", region: "제주도", lat: 33.2530, lng: 126.4180, isHub: false, desc: "중문단지 및 서귀포터미널/제주공항 연계 급행·간선버스 (182, 510, 600번)" },
  { id: "STOP_JEJU_SEONGSAN", name: "성산일출봉 입구 정류장", city: "서귀포시 성산읍", region: "제주도", lat: 33.4580, lng: 126.9340, isHub: false, desc: "성산일출봉 및 제주/서귀포 동일주 간선버스 (101, 201번)" },

  // === 8. 추가 전국 핵심 거점 및 지자체 연계 버스정류장 ===
  // 수도권 북부/동남/서남부
  { id: "STOP_GYEONGGI_PAJU", name: "파주 문산역 버스정류장", city: "파주시 문산읍", region: "수도권", lat: 37.8545, lng: 126.7885, isHub: true, desc: "경기 서북단 핵심 시내버스 거점 (파주 92, 93, 058번)" },
  { id: "STOP_GYEONGGI_UIJEONGBU", name: "의정부역.흥선지하도 버스정류장", city: "의정부시 의정부동", region: "수도권", lat: 37.7384, lng: 127.0459, isHub: true, desc: "경기 북부 최대 환승 허브. 포천(72번)/도봉산역 연계 시내버스" },
  { id: "STOP_SEOUL_DOBONGSAN", name: "도봉산역 광역환승센터", city: "서울특별시 도봉구 도봉동", region: "수도권", lat: 37.6892, lng: 127.0463, isHub: true, desc: "서울 북부 관문 및 의정부/포천/동두천 방면 시내버스 환승 거점" },
  { id: "STOP_GYEONGGI_SEONGNAM", name: "성남 모란역.모란시장 버스정류장", city: "성남시 중원구", region: "수도권", lat: 37.4323, lng: 127.1292, isHub: true, desc: "성남 구도심과 분당·판교를 잇는 중심 환승 거점 (성남 51, 3330번)" },
  { id: "STOP_GYEONGGI_GIMPO", name: "김포 사우역.김포고 버스정류장", city: "김포시 사우동", region: "수도권", lat: 37.6202, lng: 126.7158, isHub: true, desc: "김포 원도심 및 서울 영등포/송정역 연계 시내버스 (60번, 88번)" },

  // 충청권 서해안 및 내륙
  { id: "STOP_CHUNGNAM_DANGJIN", name: "당진버스터미널 (시내버스)", city: "당진시 수청동", region: "충청권", lat: 36.8967, lng: 126.6438, isHub: true, desc: "충남 북서부 시내버스 허브. 합덕, 서산 방면 연계" },
  { id: "STOP_CHUNGNAM_HAPDOK", name: "합덕버스터미널", city: "당진시 합덕읍", region: "충청권", lat: 36.8203, lng: 126.7725, isHub: true, desc: "당진-예산 신례원-아산 온양을 연결하는 서해안 시내버스 요충지" },
  { id: "STOP_CHUNGNAM_BORYEONG", name: "보령종합터미널 / 대천역 앞", city: "보령시 궁촌동", region: "충청권", lat: 36.3402, lng: 126.5878, isHub: true, desc: "보령 시내버스(100번) 및 대천해수욕장, 서천 방면 환승 거점" },
  { id: "STOP_CHUNGNAM_DAECHEON_BEACH", name: "대천해수욕장 머드광장 정류장", city: "보령시 신흑동", region: "충청권", lat: 36.3045, lng: 126.5175, isHub: false, desc: "서해안 대표 해수욕장 및 대천역 직결 시내버스 (100번, 101번)" },
  { id: "STOP_CHUNGNAM_SEOCHEON", name: "서천시외버스터미널 앞", city: "서천군 서천읍", region: "충청권", lat: 36.0805, lng: 126.6908, isHub: true, desc: "충남 서천-전북 군산 도경계 광역 시내버스 (군산 72번) 환승 거점" },
  { id: "STOP_CHUNGBUK_JINCHEON", name: "진천종합버스터미널 앞", city: "충북 진천군 진천읍", region: "충청권", lat: 36.8585, lng: 127.4475, isHub: true, desc: "청주 711번 및 충북혁신도시, 음성 방면 시내/농어촌버스 거점" },

  // 호남권
  { id: "STOP_JEONNAM_NAJU", name: "나주역 버스정류장", city: "전남 나주시 송월동", region: "호남권", lat: 35.0152, lng: 126.7185, isHub: true, desc: "광주 160번 및 나주 원도심, 영산포, 빛가람혁신도시 연계 거점" },
  { id: "STOP_JEONNAM_DAMYANG", name: "담양공용버스터미널", city: "전남 담양군 담양읍", region: "호남권", lat: 35.3195, lng: 126.9856, isHub: true, desc: "광주 유스퀘어 ↔ 담양 311번 및 죽녹원, 순창 방면 농어촌버스 기점" },

  // 영남권
  { id: "STOP_GYEONGNAM_GIMHAE", name: "김해여객터미널.봉황역 정류장", city: "김해시 외동", region: "영남권", lat: 35.2285, lng: 128.8741, isHub: true, desc: "김해 경전철 및 부산 구포/덕천역 연계 시내버스 (김해 911, 912번)" },
  { id: "STOP_GYEONGNAM_YANGSAN_TONGDO", name: "양산 통도사신평터미널", city: "양산시 하북면 순지리", region: "영남권", lat: 35.4952, lng: 129.0838, isHub: true, desc: "양산 12번 버스 종점 및 부산 노포역, 울산 언양 연계 요충지" },

  // 강원권
  { id: "STOP_GANGWON_CHUNCHEON_SOYANG", name: "춘천 소양강댐정상 버스정류장", city: "춘천시 신북읍 신이리", region: "강원권", lat: 37.9542, lng: 127.8185, isHub: false, desc: "소양강댐 정상 및 남춘천역/춘천역 직결 시내버스 (춘천 11번, 11-1번)" },
  { id: "STOP_GANGWON_WONJU_STN", name: "원주역 버스정류장", city: "원주시 무실동", region: "강원권", lat: 37.3325, lng: 127.9152, isHub: true, desc: "원주 도심 및 시외버스터미널, 혁신도시 연계 시내버스 (원주 34-1, 16번)" },
  { id: "STOP_GANGWON_MUNMAK", name: "원주 문막읍행정복지센터.문막시장 정류장", city: "원주시 문막읍 건등리", region: "강원권", lat: 37.3119, lng: 127.8179, isHub: true, desc: "경기 여주(110번)와 강원 원주(51, 55번)를 잇는 영서 남부 도경계 핵심 환승 거점" },

  // === 20. 1권역 수도권 전 시·군·구 완비 정류장 (서울 25구 · 경기 31시군 · 인천 10군구 공공데이터/카카오맵 실측) ===
  // [서울특별시 미수록 11개 자치구 및 남산 순환 거점]
  { id: "STOP_SEOUL_YONGSAN", name: "신용산역.용산역광장 버스정류장", city: "서울특별시 용산구 한강로동", region: "수도권", lat: 37.5280, lng: 126.9667, isHub: true, desc: "한강대로 중앙차로 핵심 환승점 (서울 100, 150, 501, 502, N15번)" },
  { id: "STOP_SEOUL_NAMSAN", name: "남산서울타워 버스정류장", city: "서울특별시 용산구 용산동2가", region: "수도권", lat: 37.5513, lng: 126.9883, isHub: false, desc: "남산 친환경 전기 순환버스 01A·01B번 핵심 경유 정류장" },
  { id: "STOP_SEOUL_WANGSIMNI", name: "왕십리역 환승정류장", city: "서울특별시 성동구 행당동", region: "수도권", lat: 37.5614, lng: 127.0384, isHub: true, desc: "성동구 중심 환승점 (서울 263, 302, 2012, N62번)" },
  { id: "STOP_SEOUL_SANGBONG", name: "상봉역.중랑우체국 중앙차로 정류장", city: "서울특별시 중랑구 상봉동", region: "수도권", lat: 37.5961, lng: 127.0842, isHub: true, desc: "망우로 중앙버스전용차로 및 구리·남양주 연계 거점 (서울 272, N26, 경기 165번)" },
  { id: "STOP_SEOUL_GIREUM", name: "길음역.성신여대입구 중앙차로 정류장", city: "서울특별시 성북구 길음동", region: "수도권", lat: 37.6017, lng: 127.0242, isHub: true, desc: "동소문로·도봉로 간선축 핵심 정류장 (서울 140, 143, 150, N15, N16번)" },
  { id: "STOP_SEOUL_GUPABAL", name: "구파발역.롯데몰 광역환승센터", city: "서울특별시 은평구 진관동", region: "수도권", lat: 37.6370, lng: 126.9186, isHub: true, desc: "서울 서북부 관문 및 고양·양주 시내버스 환승센터 (서울 704, 741, N37, N75번)" },
  { id: "STOP_SEOUL_MOKDONG", name: "목동역.오목교역 버스정류장", city: "서울특별시 양천구 목동", region: "수도권", lat: 37.5259, lng: 126.8654, isHub: true, desc: "양천구 중심 상권 및 영등포·신촌 연계 거점 (서울 603, 6624, N62번)" },
  { id: "STOP_SEOUL_GIMPO_AIRPORT", name: "김포공항 국내선.국제선 버스정류장", city: "서울특별시 강서구 방화동", region: "수도권", lat: 37.5595, lng: 126.8033, isHub: true, desc: "서울 서부 항공·광역 시내버스 허브 (서울 601, 651, 김포 88, 시흥 12번)" },
  { id: "STOP_SEOUL_SINDORIM", name: "신도림역.구로디지털단지역 환승정류장", city: "서울특별시 구로구 신도림동/구로동", region: "수도권", lat: 37.5096, lng: 126.8890, isHub: true, desc: "경인로 중앙차로 서남권 최대 환승 허브 (서울 160, 503, 651, N16, 광명 17번)" },
  { id: "STOP_SEOUL_SNU", name: "서울대입구역.관악구청 버스정류장", city: "서울특별시 관악구 봉천동", region: "수도권", lat: 37.4812, lng: 126.9516, isHub: true, desc: "관악구 남부순환로·관악로 시내버스 중심 (서울 501, 651, 5528, N15, N61, N75번)" },
  { id: "STOP_SEOUL_EXPRESS_TERM", name: "고속터미널 중앙차로 정류장", city: "서울특별시 서초구 반포동", region: "수도권", lat: 37.5058, lng: 127.0040, isHub: true, desc: "신반포로 중앙차로 핵심 환승 거점 (서울 143, 360, 401, 740번)" },
  { id: "STOP_SEOUL_YANGJAE", name: "양재역.서초문화예술회관 환승정류장", city: "서울특별시 서초구 양재동", region: "수도권", lat: 37.4835, lng: 127.0354, isHub: true, desc: "경부축 광역·간선버스 최대 집결지 (서울 140, 470, 과천 6, 포천 3100번)" },
  { id: "STOP_SEOUL_CHEONHO", name: "천호역.강동역 중앙차로 정류장", city: "서울특별시 강동구 천호동", region: "수도권", lat: 37.5377, lng: 127.1268, isHub: true, desc: "천호대로 중앙차로 및 하남·남양주 관문 (서울 370, 340, 하남 30-3, 112-5번)" },

  // [경기도 미수록 17개 시·군 및 도경계 핵심 터미널]
  { id: "STOP_GYEONGGI_GWANGMYEONG", name: "KTX광명역.광명종합터미널 정류장", city: "경기도 광명시 일직동", region: "수도권", lat: 37.4163, lng: 126.8857, isHub: true, desc: "광명 시내버스 허브 및 여의도/안양/구로 직결 (광명 11-1, 12, 17, 22, 3001번)" },
  { id: "STOP_GYEONGGI_SIHEUNG", name: "시흥 정왕역환승센터.오이도역 정류장", city: "경기도 시흥시 정왕동", region: "수도권", lat: 37.3515, lng: 126.7431, isHub: true, desc: "시흥 서해안 중심 및 대부도·영흥도·소래포구 연계 (시흥 23, 63, 인천 790번)" },
  { id: "STOP_GYEONGGI_SIHEUNG_SAMMI", name: "시흥 삼미시장.신천역 버스정류장", city: "경기도 시흥시 신천동", region: "수도권", lat: 37.4409, lng: 126.7839, isHub: true, desc: "시흥 북부 원도심 및 부천/김포공항 직통 거점 (시흥 12, 31, 63번)" },
  { id: "STOP_GYEONGGI_GWACHEON", name: "과천역.정부과천청사 버스정류장", city: "경기도 과천시 별양동", region: "수도권", lat: 37.4329, lng: 126.9985, isHub: true, desc: "과천대로 사당·양재·안양·군포 연결 요충지 (과천 6, 안양 1-1, 11-2, 11-5번)" },
  { id: "STOP_GYEONGGI_GUNPO", name: "군포 금정역.산본역 환승정류장", city: "경기도 군포시 금정동", region: "수도권", lat: 37.3718, lng: 126.9422, isHub: true, desc: "군포·산본 중심 및 안양·의왕·제부도 연계 (군포 30, 31, 100, 화성 330번)" },
  { id: "STOP_GYEONGGI_UIWANG", name: "의왕역.고천 환승정류장", city: "경기도 의왕시 삼동", region: "수도권", lat: 37.3214, lng: 126.9487, isHub: true, desc: "경수대로 수원-안양-사당 시내버스 핵심 경유지 (수원 301, 777, 군포 100번)" },
  { id: "STOP_GYEONGGI_HANAM", name: "하남시청.미사역 환승정류장", city: "경기도 하남시 신장동", region: "수도권", lat: 37.5403, lng: 127.2141, isHub: true, desc: "하남 BRT 및 천호·잠실·양평 연계 거점 (하남 30-3, 30-5, 112-5, 9302번)" },
  { id: "STOP_GYEONGGI_YONGIN", name: "용인공영버스터미널 정류장", city: "경기도 용인시 처인구 김량장동", region: "수도권", lat: 37.2328, lng: 127.2097, isHub: true, desc: "용인 처인구 중심 및 수원·이천·안성 시내버스 결절점 (용인 3, 10-5, 22-1, 66번)" },
  { id: "STOP_GYEONGGI_GIHEUNG", name: "용인 기흥역.신갈오거리 정류장", city: "경기도 용인시 기흥구 구갈동", region: "수도권", lat: 37.2760, lng: 127.1146, isHub: true, desc: "수원-용인 동서축 시내버스 핵심 환승점 (용인 10-5, 66, 66-4번)" },
  { id: "STOP_GYEONGGI_GWANGJU", name: "경기광주역.광주터미널 정류장", city: "경기도 광주시 역동", region: "수도권", lat: 37.3990, lng: 127.2522, isHub: true, desc: "경기 동남부 성남·잠실·이천 연계 허브 (광주 300, 500-1, 이천 114번)" },
  { id: "STOP_GYEONGGI_ICHEON", name: "이천종합터미널.이천역 정류장", city: "경기도 이천시 중리동", region: "수도권", lat: 37.2782, lng: 127.4472, isHub: true, desc: "영동선 국도축 핵심 거점. 광주·용인·여주·장호원 직결 (이천 111, 114, 525, 용인 3번)" },
  { id: "STOP_GYEONGGI_JANGHOWON", name: "이천 장호원터미널.감곡장호원역 정류장", city: "경기도 이천시 장호원읍", region: "수도권", lat: 37.1269, lng: 127.6347, isHub: true, desc: "경기도 이천과 충북 음성 감곡이 맞닿은 중부내륙 시내버스 도경계 요충지 (이천 114, 525, 여주 929번)" },
  { id: "STOP_GYEONGGI_YEOJU", name: "여주역.여주종합터미널 정류장", city: "경기도 여주시 교동", region: "수도권", lat: 37.2823, lng: 127.6286, isHub: true, desc: "이천·안성 및 강원 원주(문막), 충북 감곡 도경계 기점 (여주 110, 929, 이천 111, 안성 37번)" },
  { id: "STOP_GYEONGGI_ANSEONG", name: "안성종합버스터미널 정류장", city: "경기도 안성시 가사동", region: "수도권", lat: 37.0123, lng: 127.2916, isHub: true, desc: "경기 최남단 내륙 거점. 평택·용인·여주 및 천안(201번)·진천(17번) 도경계 허브" },
  { id: "STOP_GYEONGGI_HWASEONG_JEBU", name: "화성 제부도입구(장외리).서신 정류장", city: "경기도 화성시 서신면 장외리", region: "수도권", lat: 37.1767, lng: 126.6664, isHub: false, desc: "서해 바닷길 제부도 입구 및 수원역·금정역 직통 시내버스 종점 (화성 1004, 330번)" },
  { id: "STOP_GYEONGGI_YANGJU", name: "양주 덕정역.양주역 환승정류장", city: "경기도 양주시 덕정동", region: "수도권", lat: 37.8434, lng: 127.0621, isHub: true, desc: "경기 북부 의정부·동두천·포천·수유역 연계 거점 (양주 31, 78, 80, 118, 포천 62번)" },
  { id: "STOP_GYEONGGI_DONGDUCHEON", name: "동두천중앙역.소요산역 정류장", city: "경기도 동두천시 생연동", region: "수도권", lat: 37.9024, lng: 127.0569, isHub: true, desc: "경기 북부 평화로 축선 및 연천·전곡 진입 관문 (동두천 11, 연천 39-2, G2001번)" },
  { id: "STOP_GYEONGGI_YEONCHEON", name: "연천 전곡역.전곡터미널 정류장", city: "경기도 연천군 전곡읍", region: "수도권", lat: 38.0241, lng: 127.0712, isHub: true, desc: "연천군 중심 시내·농어촌버스 허브 (연천 39-2, 100, G2001, 포천 56번)" },
  { id: "STOP_GYEONGGI_SINTANRI", name: "연천 신탄리역.고대산입구 정류장", city: "경기도 연천군 신서면 대광리", region: "수도권", lat: 38.2130, lng: 127.1384, isHub: true, desc: "경기도 최북단 경원선 종점 및 강원 철원 도경계 접점 (연천 39-2, G2001번 기점)" },
  { id: "STOP_GYEONGGI_POCHEON", name: "포천시청.포천고 버스정류장", city: "경기도 포천시 신읍동", region: "수도권", lat: 37.8951, lng: 127.2014, isHub: true, desc: "포천 시내버스 중심 및 의정부·도봉산·운천·전곡 연계 (포천 72, 138, 53, 56, 62번)" },
  { id: "STOP_GYEONGGI_UNCHEON", name: "포천 운천버스터미널.영북면 정류장", city: "경기도 포천시 영북면 운천리", region: "수도권", lat: 38.0852, lng: 127.2749, isHub: true, desc: "경기 포천과 강원 철원(신철원 12, 22번)을 잇는 국도 43호선 도경계 요충지" },
  { id: "STOP_GYEONGGI_GAPYEONG", name: "가평터미널.가평역 버스정류장", city: "경기도 가평군 가평읍", region: "수도권", lat: 37.8246, lng: 127.5153, isHub: true, desc: "남이섬(10-4번) 및 서천리·춘천 도경계(10-6번), 청평(73-1, 1330-2번) 거점" },
  { id: "STOP_GYEONGGI_CHEONGPYEONG", name: "청평터미널 버스정류장", city: "경기도 가평군 청평면", region: "수도권", lat: 37.7383, lng: 127.4207, isHub: true, desc: "경춘국도 남양주-청평-가평-현리 분기 환승 터미널 (가평 73-1, 43, 1330-2, 1330-4번)" },
  { id: "STOP_GYEONGGI_YANGPYEONG", name: "양평터미널.용문터미널 정류장", city: "경기도 양평군 양평읍", region: "수도권", lat: 37.4912, lng: 127.5022, isHub: true, desc: "경기 동부 하남·강변 및 강원 홍천(용두리) 도경계 기점 (양평 2000-1, 2-8, 7-4번)" },

  // [인천광역시 미수록 6개 군·구 및 서해 도서 시내버스 거점]
  { id: "STOP_INCHEON_DONGINCHEON", name: "동인천역북광장.차이나타운 정류장", city: "인천광역시 동구 송현동", region: "수도권", lat: 37.4764, lng: 126.6323, isHub: true, desc: "인천 원도심 동구·중구 핵심 기점 (인천 7, 12, 24, 45, 306번)" },
  { id: "STOP_INCHEON_SORAEPORGU", name: "소래포구역.논현 버스정류장", city: "인천광역시 남동구 논현동", region: "수도권", lat: 37.4019, lng: 126.7400, isHub: true, desc: "인천 남동구 해안 및 시흥 오이도·영흥도 연결 거점 (인천 순환52, 790, 38번)" },
  { id: "STOP_INCHEON_GYEYANG", name: "계양역.작전역 환승정류장", city: "인천광역시 계양구 다남동", region: "수도권", lat: 37.5711, lng: 126.7358, isHub: true, desc: "인천 북부 관문 및 부평·김포·강화 연계 (인천 87, 인천e음88, 김포 90번)" },
  { id: "STOP_INCHEON_CHEONGNA", name: "청라국제도시역.검단사거리 정류장", city: "인천광역시 서구 청라동", region: "수도권", lat: 37.5129, lng: 126.6221, isHub: true, desc: "인천 서구 청라BRT·검단신도시 중심 및 강화·동인천 연결 (인천 7, 70, 92, e음84번)" },
  { id: "STOP_INCHEON_GANGHWA", name: "강화여객자동차터미널 정류장", city: "인천광역시 강화군 강화읍", region: "수도권", lat: 37.7396, lng: 126.4910, isHub: true, desc: "강화도 군내버스 총기점 및 김포·청라·부평·신촌 연결 허브 (김포 88, 90, 인천 70, 800, 3000번)" },
  { id: "STOP_INCHEON_YEONGHEUNG", name: "옹진 영흥버스터미널 정류장", city: "인천광역시 옹진군 영흥면 내리", region: "수도권", lat: 37.2590, lng: 126.4936, isHub: false, desc: "시흥 오이도·안산 대부도·선재대교를 건너 시내좌석버스(인천 790번)로 도달 가능한 서해 도서 종점" },

  // === 21. 브라우저 카카오맵 실측 도경계·시군경계 필수 환승 거점 ===
  { id: "STOP_GAPYEONG_SEOCHEON", name: "가평 서천리 도경계 정류장", city: "경기도 가평군 가평읍 서천리", region: "수도권", lat: 37.8235, lng: 127.5685, isHub: true, desc: "가평 10-6번과 춘천 904번·남산5번이 만나는 경춘국도 도경계 환승점" },
  { id: "STOP_GANGWON_HOENGSEONG", name: "횡성버스터미널.횡성중고교 정류장", city: "강원특별자치도 횡성군 횡성읍", region: "강원권", lat: 37.4882, lng: 127.9850, isHub: true, desc: "홍천 112번·횡성 50번과 원주 2-1번이 연결되는 영서 중심 거점" },
  { id: "STOP_GANGWON_OKGYE", name: "강릉 옥계면사무소 정류장", city: "강원특별자치도 강릉시 옥계면", region: "강원권", lat: 37.6145, lng: 129.0385, isHub: true, desc: "강릉 110·965번과 동해 312·313번이 환승하는 동해안 시군경계 거점" },
  { id: "STOP_GANGWON_HOSAN", name: "삼척 호산버스터미널 정류장", city: "강원특별자치도 삼척시 원덕읍 호산리", region: "강원권", lat: 37.1678, lng: 129.3385, isHub: true, desc: "삼척 240번·50-2번과 울진 고포행 농어촌버스가 이어지는 강원-경북 해안 접점" },
  { id: "STOP_GANGWON_GANCHEOK", name: "화천 간척사거리 정류장", city: "강원특별자치도 화천군 간동면 간척리", region: "강원권", lat: 38.0195, lng: 127.7985, isHub: true, desc: "춘천 간동·북산 방면 버스와 화천 대진교통 5번이 만나는 접경 환승점" },
  { id: "STOP_CHUNGBUK_HAMAGOK", name: "옥천 이원.하마곡 환승정류장", city: "충북 옥천군 이원면", region: "충청권", lat: 36.2385, lng: 127.6520, isHub: true, desc: "옥천 705·706번과 영동 401·402번이 연결되는 금강변 시군경계 정류장" },
  { id: "STOP_CHUNGBUK_MIWON", name: "청주 미원정류소", city: "충북 청주시 상당구 미원면", region: "충청권", lat: 36.6185, lng: 127.6565, isHub: true, desc: "청주 211번과 보은 110·111번이 만나는 충북 내륙 환승 거점" },
  { id: "STOP_CHUNGBUK_INNO", name: "충북혁신도시공용터미널 정류장", city: "충북 음성군 맹동면 / 진천군 덕산읍", region: "충청권", lat: 36.9065, lng: 127.5410, isHub: true, desc: "진천 1333번과 음성 급행 3001번이 교차하는 충북혁신도시 환승터미널" },
  { id: "STOP_CHUNGNAM_SINRYEWON", name: "예산 신례원버스터미널 정류장", city: "충남 예산군 예산읍 신례원리", region: "충청권", lat: 36.7215, lng: 126.8685, isHub: true, desc: "아산 430-1·430-2번과 당진 450·451·452번이 환승하는 내포 관문" },
  { id: "STOP_GYEONGBUK_JUKRYEONG", name: "죽령휴게소 도경계 정류장", city: "충북 단양군 대강면 / 경북 영주시 풍기읍", region: "영남권", lat: 36.9175, lng: 128.4425, isHub: true, desc: "단양 516·517·518번과 영주 125번이 소백산 고개에서 만나는 도경계 정류장" },
  { id: "STOP_GYEONGBUK_JINBO", name: "청송 진보시장.진보터미널 정류장", city: "경북 청송군 진보면 진안리", region: "영남권", lat: 36.5305, lng: 129.0465, isHub: true, desc: "청송 122·180번, 영양 175·350번, 영덕 190~192번이 분기하는 경북 동북부 삼거리 거점" },
  { id: "STOP_DAEGU_CHILGOK", name: "대구 칠곡경대병원역.동호동 정류장", city: "대구광역시 북구 동호동", region: "영남권", lat: 35.9585, lng: 128.5640, isHub: true, desc: "대구 급행9번·급행9-1번(군위행) 기점 및 대구 북구 간선버스 환승점" },
  { id: "STOP_BUSAN_HADAN", name: "부산 하단역 환승센터", city: "부산광역시 사하구 하단동", region: "영남권", lat: 35.1062, lng: 128.9665, isHub: true, desc: "거제 고현행 직행좌석 부산 2000번 기점 및 김해·창원 220번 환승 거점" },
  { id: "STOP_GYEONGNAM_UIRYEONG", name: "의령버스터미널.의령우체국 정류장", city: "경남 의령군 의령읍", region: "영남권", lat: 35.3220, lng: 128.2615, isHub: true, desc: "진주-의령 888번과 함안 1-90번이 환승하는 경남 중부 내륙 거점" },
  { id: "STOP_GYEONGNAM_GUNBUK", name: "함안 군북버스터미널 정류장", city: "경남 함안군 군북면", region: "영남권", lat: 35.2650, lng: 128.3480, isHub: true, desc: "함안 1-90번과 창원 114-16·252-20번이 연결되는 마산·창원 서부 관문" },
  { id: "STOP_JEONBUK_SAMRYE", name: "완주 삼례시장.삼례터미널 정류장", city: "전북특별자치도 완주군 삼례읍", region: "호남권", lat: 35.9085, lng: 127.0750, isHub: true, desc: "익산 111·66·73번과 전주 1001·1002·355·385번이 환승하는 필수 거점" },
  { id: "STOP_JEONBUK_WONPYEONG", name: "김제 원평버스터미널 정류장", city: "전북특별자치도 김제시 금산면 원평리", region: "호남권", lat: 35.7245, lng: 126.9685, isHub: true, desc: "전주 644번과 정읍 241·242번이 연결되는 전주-정읍 시내버스 환승터미널" },
  { id: "STOP_JEONBUK_SUNCHANG", name: "순창공용버스터미널 정류장", city: "전북특별자치도 순창군 순창읍", region: "호남권", lat: 35.3745, lng: 127.1425, isHub: true, desc: "정읍·전주 농어촌버스와 전남 담양 60-1번이 이어지는 전북-전남 도경계 요충지" },
  { id: "STOP_JEONNAM_HAMPYEONG", name: "함평공용버스터미널 정류장", city: "전남 함평군 함평읍", region: "호남권", lat: 35.0658, lng: 126.5215, isHub: true, desc: "광주 유스퀘어발 함평 500번과 함평 100번(무안행)·무안 280번이 환승하는 서남권 관문" },
  { id: "STOP_JEONNAM_MUAN", name: "무안버스터미널.용산 정류장", city: "전남 무안군 무안읍", region: "호남권", lat: 34.9904, lng: 126.4789, isHub: true, desc: "무안 280·100번과 목포 좌석 200번이 환승하는 목포권 진입 거점" },
  { id: "STOP_JEONNAM_HWASUN", name: "화순 사평터미널 정류장", city: "전남 화순군 사평면", region: "호남권", lat: 35.0120, lng: 127.0850, isHub: true, desc: "광주 217번과 보성 문덕80-6·80-7번이 연결되는 광주-보성 내륙 환승점" },
  { id: "STOP_JEONNAM_BEOLGYO", name: "보성 벌교구터미널.벌교여고 정류장", city: "전남 보성군 벌교읍", region: "호남권", lat: 34.8465, lng: 127.3405, isHub: true, desc: "순천 88번, 보성 순환01·02번, 고흥 200·206번이 모이는 남해안 삼각 허브" },
  { id: "STOP_JEONNAM_NAMCHANG", name: "해남 남창정류장", city: "전남 해남군 북평면 남창리", region: "호남권", lat: 34.4125, lng: 126.6435, isHub: true, desc: "해남 728·286번과 완도 100·120번이 완도대교 앞에서 환승하는 최남단 접점" },
  { id: "STOP_GYEONGBUK_ANGANG", name: "경주 안강시장.강동 환승정류장", city: "경북 경주시 안강읍 / 강동면", region: "영남권", lat: 35.9922, lng: 129.2248, isHub: true, desc: "포항 600번과 경주 203·200번이 만나는 동해안 포항-경주 시내버스 필수 환승점" },

  // === 22. 충청권 전 시·군·구 완비 정류장 (대전 5구 · 세종 · 충북 11시군 · 충남 15시군 TAGO/카카오맵 실측) ===
  // [대전광역시 대덕구·복합터미널·서대전 & 세종 부강]
  { id: "STOP_DAEJEON_SINTANJIN", name: "신탄진역.신탄진시장 정류장", city: "대전광역시 대덕구 신탄진동", region: "충청권", lat: 36.4497, lng: 127.4289, isHub: true, desc: "대전 대덕구 북부 관문 및 청주(407번)·세종 부강(300번) 연계 거점 (대전 급행2, 701, 703번)" },
  { id: "STOP_DAEJEON_COMPLEX_TERM", name: "대전복합터미널 버스정류장", city: "대전광역시 동구 용전동", region: "충청권", lat: 36.3490, lng: 127.4372, isHub: true, desc: "대전 동북부 최대 시내·급행버스 결절점 (대전 급행2, 102, 106, 201, 601, 701번)" },
  { id: "STOP_DAEJEON_SEODAEJEON", name: "서대전네거리역.서대전역 정류장", city: "대전광역시 중구 오류동", region: "충청권", lat: 36.3220, lng: 127.4105, isHub: true, desc: "대전 서남부 계룡·논산 방면 시내버스 핵심 환승축 (대전 201, 202, 2002, 119번)" },
  { id: "STOP_SEJONG_BUGANG", name: "세종 부강역.부강버스종점 정류장", city: "세종특별자치시 부강면 부강리", region: "충청권", lat: 36.5269, lng: 127.3696, isHub: true, desc: "세종 동부 관문. 세종 430·300번과 청주 412번, 대전 신탄진 노선이 만나는 삼각 거점" },

  // [충청북도 증평군·청원구 오창·속리산·수안보·구인사]
  { id: "STOP_CHUNGBUK_JEUNGPYEONG", name: "증평군청.증평우체국.증평역 정류장", city: "충청북도 증평군 증평읍 교동리", region: "충청권", lat: 36.7843, lng: 127.5817, isHub: true, desc: "청주 105·111번과 괴산 102·201번, 음성 농어촌버스가 만나는 충북 중부 핵심 거점" },
  { id: "STOP_CHUNGBUK_OCHANG", name: "청주 오창프라자.오창종점 정류장", city: "충청북도 청주시 청원구 오창읍 양청리", region: "충청권", lat: 36.7109, lng: 127.4283, isHub: true, desc: "청주시 청원구 과학산업단지 중심 및 진천(711번)·오송(53번) 연계 환승점" },
  { id: "STOP_CHUNGBUK_SONGRISAN", name: "보은 속리산터미널.법주사 정류장", city: "충청북도 보은군 속리산면 사내리", region: "충청권", lat: 36.5438, lng: 127.8350, isHub: false, desc: "속리산 국립공원·법주사 입구 및 보은 510·520번, 괴산 청천·화양동 연계 정류장" },
  { id: "STOP_CHUNGBUK_SUANBO", name: "충주 수안보온천.수안보온천역 정류장", city: "충청북도 충주시 수안보면 온천리", region: "충청권", lat: 36.8478, lng: 128.0166, isHub: true, desc: "충주 240번(충주역·터미널발) 종점 및 괴산 연풍·문경새재 백두대간 연계 온천 거점" },
  { id: "STOP_CHUNGBUK_GUINSA", name: "단양 구인사공용정류장", city: "충청북도 단양군 영춘면 백자리", region: "충청권", lat: 37.0365, lng: 128.4810, isHub: false, desc: "소백산 구인사 입구. 단양 600번대 농어촌버스 및 제천 260번 직통 종점" },

  // [충청남도 미수록 시·군 본시가지 및 내포도청·보령해저터널·안면도 거점]
  { id: "STOP_CHUNGNAM_CHEONAN_ASAN_STN", name: "천안아산역(KTX).배방환승정류장", city: "충청남도 아산시 배방읍 장재리", region: "충청권", lat: 36.7939, lng: 127.1038, isHub: true, desc: "천안·아산 광역 시내버스 최대 환승센터 (천안 13, 20, 900, 아산 990, 991, 777번)" },
  { id: "STOP_CHUNGNAM_INDEPENDENCE", name: "천안 독립기념관.병천 정류장", city: "충청남도 천안시 동남구 목천읍 남화리", region: "충청권", lat: 36.7781, lng: 127.2307, isHub: true, desc: "독립기념관 경내 승강장 및 병천순대거리·진천 동면 연계 거점 (천안 400, 401, 815번)" },
  { id: "STOP_CHUNGNAM_GYERYONG", name: "계룡역.엄사네거리 버스정류장", city: "충청남도 계룡시 금암동/엄사면", region: "충청권", lat: 36.2723, lng: 127.2658, isHub: true, desc: "계룡시 중심 환승점. 대전 202·2002번, 세종 3002번, 계룡 45·48·100번 운행" },
  { id: "STOP_CHUNGNAM_NONSAN", name: "논산역.논산시내버스터미널 정류장", city: "충청남도 논산시 반월동", region: "충청권", lat: 36.2078, lng: 127.0919, isHub: true, desc: "논산 덕성여객 총기점. 강경(101번)·연무대(201번)·계룡(301번)·공주·부여(701번) 연결" },
  { id: "STOP_CHUNGNAM_YEONMUDAE", name: "논산 연무대.육군훈련소 정류장", city: "충청남도 논산시 연무읍 안심리", region: "충청권", lat: 36.1353, lng: 127.1002, isHub: true, desc: "논산 201·217번 및 전북 익산 여산·익산역 도경계 시내버스 연계 관문" },
  { id: "STOP_CHUNGNAM_GEUMSAN", name: "금산시내버스터미널 정류장", city: "충청남도 금산군 금산읍 상리", region: "충청권", lat: 36.1106, lng: 127.4910, isHub: true, desc: "금산 한일교통 총기점. 추부 마전(900·910번, 대전 501번 환승) 및 진산·부리·무주 연계" },
  { id: "STOP_CHUNGNAM_MAJEON", name: "금산 추부.마전종점 환승정류장", city: "충청남도 금산군 추부면 마전리", region: "충청권", lat: 36.1899, lng: 127.4676, isHub: true, desc: "대전 501번 종점과 금산 900·910번, 충북 옥천 801·803번이 만나는 3시군 교차 요충지" },
  { id: "STOP_CHUNGNAM_BUYEO", name: "부여시내버스터미널(부여여객).궁남지 정류장", city: "충청남도 부여군 부여읍 동남리", region: "충청권", lat: 36.2976, lng: 126.9395, isHub: true, desc: "백제 고도 부여 중심. 논산(701번)·강경(301번)·공주·청양·서천 방면 농어촌버스 기점" },
  { id: "STOP_CHUNGNAM_CHEONGYANG", name: "청양시내버스터미널 정류장", city: "충청남도 청양군 청양읍 읍내리", region: "충청권", lat: 36.4493, lng: 126.8023, isHub: true, desc: "충남 중앙 5방 분기점. 보령(900번)·공주 정산(400번)·홍성(100번)·예산(200번)·부여(800번) 연결" },
  { id: "STOP_CHUNGNAM_DONGHAKSA", name: "공주 계룡산 동학사입구 정류장", city: "충청남도 공주시 반포면 학봉리", region: "충청권", lat: 36.3601, lng: 127.2438, isHub: true, desc: "대전 107번 종점과 공주 350번이 계룡산 자락에서 만나는 대전-공주 관광 환승점" },
  { id: "STOP_CHUNGNAM_HONGSEONG", name: "홍성종합터미널.홍성역 정류장", city: "충청남도 홍성군 홍성읍 고암리", region: "충청권", lat: 36.6017, lng: 126.6756, isHub: true, desc: "충남 서해안 장항선 중심 허브. 내포도청(900·990번)·광천(824번)·청양·서산·보령 연계" },
  { id: "STOP_CHUNGNAM_NAEPO", name: "내포신도시환승센터.충남도청앞 정류장", city: "충청남도 홍성군 홍북읍 신경리", region: "충청권", lat: 36.6576, lng: 126.6706, isHub: true, desc: "충청남도청 행정중심. 홍성 내포순환 1000번·예산 내포순환 2000번·수덕사 990번 환승센터" },
  { id: "STOP_CHUNGNAM_YESAN", name: "예산종합버스터미널.예산역 정류장", city: "충청남도 예산군 예산읍 산성리", region: "충청권", lat: 36.6943, lng: 126.8327, isHub: true, desc: "예산교통 중심 거점. 신례원(411번)·합덕(450번)·덕산·내포(2000번)·공주 유구(250번) 연결" },
  { id: "STOP_CHUNGNAM_WONSANDO", name: "보령 원산도 선촌항(해저터널) 정류장", city: "충청남도 보령시 오천면 원산도리", region: "충청권", lat: 36.3815, lng: 126.4328, isHub: false, desc: "국내 최장 보령해저터널을 통과하는 보령 102번 시내버스 종점 (원산안면대교 남단)" },
  { id: "STOP_CHUNGNAM_ANMYEON", name: "태안 안면버스정류소.꽃지 정류장", city: "충청남도 태안군 안면읍 승언리", region: "충청권", lat: 36.5181, lng: 126.3456, isHub: true, desc: "안면도 중심 정류소. 태안터미널발 1000·900번 및 고남·영목항행 500~502번 기점" },

  // === 23. 영남권 전 시·군·구 완비 정류장 (부산 16구군 · 대구 9구군 · 울산 5구군 · 경북 22시군 · 경남 18시군 TAGO 실측) ===
  // [부산광역시 미수록 6개 구·군 및 가덕도 거점]
  { id: "STOP_BUSAN_SONGDO", name: "충무동교차로.송도해수욕장 정류장", city: "부산광역시 서구 충무동/암남동", region: "영남권", lat: 35.0767, lng: 129.0159, isHub: true, desc: "부산 서구 중심 및 송도해변 시내버스 거점 (부산 6, 26, 27, 126번)" },
  { id: "STOP_BUSAN_ORYUKDO", name: "경성대·부경대역.오륙도스카이워크 정류장", city: "부산광역시 남구 대연동/용호동", region: "영남권", lat: 35.1364, lng: 129.1007, isHub: true, desc: "부산 남구 대학가·이기대·오륙도 시내버스 거점 (부산 27, 41, 131번)" },
  { id: "STOP_BUSAN_DEOKCHEON", name: "덕천역.구포역 버스환승정류장", city: "부산광역시 북구 덕천동/구포동", region: "영남권", lat: 35.2104, lng: 129.0071, isHub: true, desc: "북부산 최대 환승 요충지. 양산(21, 23번)·김해(8-1, 911, 912번)·김해공항(307번) 직결" },
  { id: "STOP_BUSAN_GIMHAE_AIRPORT", name: "김해국제공항.명지신도시 정류장", city: "부산광역시 강서구 대저2동/명지동", region: "영남권", lat: 35.1736, lng: 128.9473, isHub: true, desc: "부산 강서구 관문. 김해공항 시내버스(부산 307번) 및 명지·하단(58-1, 520번) 연계" },
  { id: "STOP_BUSAN_GADEOKDO", name: "부산 가덕도 천성항.선창 정류장", city: "부산광역시 강서구 천성동", region: "영남권", lat: 35.0306, lng: 128.8129, isHub: false, desc: "가덕대교·거가대교 관문 도서 정류장 (부산 520번, 직행좌석 2000번 경유)" },
  { id: "STOP_BUSAN_CITYHALL", name: "부산시청.연산역 중앙차로 정류장", city: "부산광역시 연제구 연산동", region: "영남권", lat: 35.1779, lng: 129.0754, isHub: true, desc: "연제구 행정 중심 및 중앙대로 BRT 핵심 정류장 (부산 33, 86, 131, 1002번)" },
  { id: "STOP_BUSAN_GIJANG", name: "기장군청.해동용궁사.정관·월내 정류장", city: "부산광역시 기장군 기장읍/정관읍", region: "영남권", lat: 35.2446, lng: 129.2211, isHub: true, desc: "동부산 기장·정관·월내 시내버스 거점 및 울산 남창(울주82번) 동해안 연결점 (부산 37, 181, 182, 1003번)" },

  // [대구광역시 미수록 3개 구·군 및 달성군 현풍·다사 거점]
  { id: "STOP_DAEGU_SEODAEGU", name: "서대구역(남측) 버스환승정류장", city: "대구광역시 서구 이현동", region: "영남권", lat: 35.8806, lng: 128.5398, isHub: true, desc: "대구 서구 KTX서대구역 환승 거점 (대구 급행8, 309, 402, 802, 서구2번)" },
  { id: "STOP_DAEGU_SEOBU_APSAN", name: "대구 서부정류장(관문시장).앞산공원 정류장", city: "대구광역시 남구 대명동", region: "영남권", lat: 35.8360, lng: 128.5563, isHub: true, desc: "대구 남구·서남권 관문 및 고령 606번 종점권 (대구 300, 410-1, 650, 남구1번)" },
  { id: "STOP_DAEGU_HYEONPUNG", name: "달성 현풍공영터미널.테크노폴리스 정류장", city: "대구광역시 달성군 현풍읍/유가읍", region: "영남권", lat: 35.6967, lng: 128.4404, isHub: true, desc: "달성군 남부 테크노폴리스·국가산단 중심 (대구 급행8, 직행2, 655, 달성3, 달성7번)" },
  { id: "STOP_DAEGU_DASA", name: "달성 다사읍.문양역.매곡 정류장", city: "대구광역시 달성군 다사읍 매곡리", region: "영남권", lat: 35.8606, lng: 128.4536, isHub: true, desc: "달성군 서북부 관문 및 성주·왜관 250번 연계점 (대구 급행1, 425, 성서2, 성서3번)" },

  // [울산광역시 미수록 2개 구 및 울주 남창 동해안 거점]
  { id: "STOP_ULSAN_DAEWANGAM", name: "울산 일산해수욕장.대왕암공원 정류장", city: "울산광역시 동구 일산동", region: "영남권", lat: 35.4891, lng: 129.4359, isHub: true, desc: "울산 동구 해안 종점 및 도심 직통 거점 (2024.12 개편 울산 114, 124, 1411번)" },
  { id: "STOP_ULSAN_NONGSO", name: "울산 농소공영차고지.호계 정류장", city: "울산광역시 북구 창평동/호계동", region: "영남권", lat: 35.6113, lng: 129.3574, isHub: true, desc: "울산 북구 최대 공영차고지 및 노포역 좌석버스 기점 (울산 142, 472, 1214, 1224, 1234번)" },
  { id: "STOP_ULSAN_NAMCHANG", name: "울산 남창역.옹기종기시장 정류장", city: "울산광역시 울주군 온양읍 남창리", region: "영남권", lat: 35.4184, lng: 129.2825, isHub: true, desc: "남울주 중심 및 부산 기장 월내역(울주82번)·울산 삼산(715번)·울산역(5004번) 연결점" },

  // [경상북도 미수록 7개 시·군 및 도청신도시·화령·구룡포·후포·울릉도 거점]
  { id: "STOP_GYEONGBUK_SANGJU", name: "상주종합버스터미널 앞 정류장", city: "경상북도 상주시 무양동", region: "영남권", lat: 36.4188, lng: 128.1522, isHub: true, desc: "경북 서북부 중심. 문경 점촌(110·111번), 구미 선산(540번), 화령(931번), 화북(830번) 기점" },
  { id: "STOP_GYEONGBUK_HWARYEONG", name: "상주 화령공용버스터미널 정류장", city: "경상북도 상주시 화서면 신봉리", region: "영남권", lat: 36.4438, lng: 127.9486, isHub: true, desc: "상주 931·711번과 충북 보은 210·211번 무료 농어촌버스가 만나는 백두대간 도경계 환승터미널" },
  { id: "STOP_GYEONGBUK_MUNGYEONG", name: "문경 점촌시내버스터미널 정류장", city: "경상북도 문경시 점촌동", region: "영남권", lat: 36.6012, lng: 128.2050, isHub: true, desc: "2025년 전국 시 단위 최초 전 노선 무료화 시행! 문경새재(급행1·211번)·상주(110번)·예천 연계" },
  { id: "STOP_GYEONGBUK_SAEJAE", name: "문경새재도립공원.문경역 정류장", city: "경상북도 문경시 문경읍 상초리", region: "영남권", lat: 36.7585, lng: 128.0776, isHub: false, desc: "문경여객 전면 무료버스 급행1번·211번 종점 및 백두대간 조령 관문" },
  { id: "STOP_GYEONGBUK_YECHEON", name: "예천시내버스터미널 정류장", city: "경상북도 예천군 예천읍 남본리", region: "영남권", lat: 36.6637, lng: 128.4612, isHub: true, desc: "경북도청신도시(77, 88번) 및 문경 점촌·영주 풍기 방면 농어촌버스 기점" },
  { id: "STOP_GYEONGBUK_DOCHEONG", name: "경북도청신도시(정부경북지방합동청사) 정류장", city: "경상북도 안동시 풍천면 / 예천군 호명읍", region: "영남권", lat: 36.5776, lng: 128.4661, isHub: true, desc: "경상북도청 행정중심. 안동 급행1·212번, 하회마을 급행2번, 예천 77·88번 광역환승 허브" },
  { id: "STOP_GYEONGBUK_CHEONGDO", name: "청도공용버스터미널.청도역 정류장", city: "경상북도 청도군 청도읍 고수리", region: "영남권", lat: 35.6416, lng: 128.7461, isHub: true, desc: "청도 0번(동대구역·경산 직통) 경유지 및 청도 5번(밀양 상동역 도경계)·운문사 3번 기점" },
  { id: "STOP_GYEONGBUK_GORYEONG", name: "고령시외버스터미널.대가야여객 정류장", city: "경상북도 고령군 대가야읍 쾌빈리", region: "영남권", lat: 35.7208, lng: 128.2732, isHub: true, desc: "대가야 고도 고령 중심. 고령 606번(대구 화원·서부정류장 직통, 대경권 광역환승) 기점" },
  { id: "STOP_GYEONGBUK_SEONGJU", name: "성주버스터미널 정류장", city: "경상북도 성주군 성주읍 경산리", region: "영남권", lat: 35.9171, lng: 128.2852, isHub: true, desc: "성주·칠곡 250번(왜관·다사·대구 북부정류장행) 및 김천 14·14-0번 직통 기점" },
  { id: "STOP_GYEONGBUK_HOMIGOT", name: "포항 구룡포환승센터.호미곶 정류장", city: "경상북도 포항시 남구 구룡포읍/호미곶면", region: "영남권", lat: 35.9903, lng: 129.5554, isHub: false, desc: "포항 급행 9000번(양덕·영일대·포항역·구룡포·호미곶 해맞이광장) 핵심 환승 거점" },
  { id: "STOP_GYEONGBUK_HUPO", name: "울진 후포터미널.후포항 정류장", city: "경상북도 울진군 후포면 삼율리", region: "영남권", lat: 36.6826, lng: 129.4422, isHub: true, desc: "울진 남부 거점. 울진 105번(전면 무료 농어촌버스)과 영덕 230·232번이 만나는 동해안 환승점" },
  { id: "STOP_GYEONGBUK_ULLEUNG_DODONG", name: "울릉도 도동항(도동정류소) 버스기점", city: "경상북도 울릉군 울릉읍 도동리", region: "영남권", lat: 37.4831, lng: 130.9076, isHub: true, desc: "울릉군 농어촌버스 1번(내수전·천부)·2번(사동·통구미·천부)·3번 총기점 (해상 단절 도서 내부망)" },
  { id: "STOP_GYEONGBUK_ULLEUNG_JEODONG", name: "울릉도 저동여객선터미널 정류장", city: "경상북도 울릉군 울릉읍 저동리", region: "영남권", lat: 37.4963, lng: 130.9096, isHub: true, desc: "울릉도 관문 저동항 및 도동·내수전·관음도·천부 일주버스(1, 2, 3번) 경유지" },
  { id: "STOP_GYEONGBUK_ULLEUNG_CHEONBU", name: "울릉도 천부정류장.나리분지 환승점", city: "경상북도 울릉군 북면 천부리", region: "영남권", lat: 37.5411, lng: 130.8733, isHub: true, desc: "울릉 북면 중심 정류장. 도동발 1·2번과 성인봉 길목 나리분지행 4번 농어촌버스 환승점" },

  // [경상남도 미수록 2개 시·군 및 양산 본시가지·진해·마산회원·삼천포·해인사 거점]
  { id: "STOP_GYEONGNAM_MIRYANG", name: "밀양시외버스터미널.밀양역 정류장", city: "경상남도 밀양시 내이동/가곡동", region: "영남권", lat: 35.4987, lng: 128.7435, isHub: true, desc: "밀양 교통 중심. 상동역(청도 5번 연계)·수산터미널·삼랑진·표충사(22번) 시내버스 기점" },
  { id: "STOP_GYEONGNAM_CHANGNYEONG", name: "창녕 영신버스터미널 정류장", city: "경상남도 창녕군 창녕읍 말흘리", region: "영남권", lat: 35.5440, lng: 128.4892, isHub: true, desc: "창녕군 농어촌버스 총기점. 남지(25-1·29번), 부곡온천(33-1·34번), 적교·합천(12번) 연결" },
  { id: "STOP_GYEONGNAM_NAMJI", name: "창녕 남지버스터미널 정류장", city: "경상남도 창녕군 남지읍 남지리", region: "영남권", lat: 35.3915, lng: 128.4841, isHub: true, desc: "창녕 남부 유채꽃단지 거점. 창녕 25-1번과 마산 직결 함안 113-38·113-39번 환승터미널" },
  { id: "STOP_GYEONGNAM_YANGSAN", name: "양산역환승센터.물금역 정류장", city: "경상남도 양산시 중부동/물금읍", region: "영남권", lat: 35.3374, lng: 129.0256, isHub: true, desc: "양산 신도시 핵심 환승센터. 부산 덕천·명륜(양산 21, 16, 1500번) 및 원동(138번) 직결" },
  { id: "STOP_GYEONGNAM_JINHAE", name: "창원 진해 중원로터리.속천 정류장", city: "경상남도 창원시 진해구 통신동/속천동", region: "영남권", lat: 35.1496, lng: 128.6583, isHub: true, desc: "진해구 중심. 창원중앙역(150번)·덕동(160번)·성산구·마산(305, 315, 760번) 시내버스 기점" },
  { id: "STOP_GYEONGNAM_MASAN_TERM", name: "마산시외버스터미널.합성동 정류장", city: "경상남도 창원시 마산회원구 합성동", region: "영남권", lat: 35.2379, lng: 128.5824, isHub: true, desc: "마산회원구 최대 교통 허브. 창원 100·108번, 김해 140번, 함안·남지 113-38·250번 집결" },
  { id: "STOP_GYEONGNAM_SAMCHEONPO", name: "삼천포시외버스터미널.삼천포항 정류장", city: "경상남도 사천시 벌리동/동동", region: "영남권", lat: 34.9391, lng: 128.0798, isHub: true, desc: "사천 해안권 거점. 사천읍 직결(사천 110·111번) 및 창선·삼천포대교 남해 연계(사천 194번·남해 802·804번)" },
  { id: "STOP_GYEONGNAM_HAEINSA", name: "합천 가야·해인사 합동정류장", city: "경상남도 합천군 가야면 구원리/치인리", region: "영남권", lat: 35.7611, lng: 128.1389, isHub: false, desc: "해인사·가야산 관문 정류장. 합천 가야 900번대 농어촌버스 및 합천읍·고령 연계 거점" },

  // === 24. 강원권 전 시·군 완비 정류장 (강원특별자치도 18개 시·군 TAGO/OSM 실측) ===
  // [평창군 4대 핵심 거점 (기존 미수록 완벽 보강)]
  { id: "STOP_GANGWON_PYEONGCHANG", name: "평창버스터미널 앞 정류장", city: "강원특별자치도 평창군 평창읍 천변리", region: "강원권", lat: 37.3665, lng: 128.3934, isHub: true, desc: "평창군 농어촌버스 1,000원 단일요금 중심 기점. 대화·장평(311·350·380번), 영월 주천(330~333번), 영월 직통(영월 75번)" },
  { id: "STOP_GANGWON_JANGPYEONG", name: "평창 장평시외버스터미널 정류장", city: "강원특별자치도 평창군 용평면 장평리", region: "강원권", lat: 37.5861, lng: 128.4145, isHub: true, desc: "평창 중부 환승 허브. 진부(120·121번), 평창읍·대화(311·350·380번) 연계" },
  { id: "STOP_GANGWON_JINBU", name: "평창 진부역(KTX).진부터미널 정류장", city: "강원특별자치도 평창군 진부면 상진부리", region: "강원권", lat: 37.6426, lng: 128.5748, isHub: true, desc: "오대산·평창 동부 관문. 횡계(240·420번), 장평(210·211번), 정선 와와버스 21·21-1번(정선읍 직결) 환승점" },
  { id: "STOP_GANGWON_HOENGGYE", name: "평창 대관령 횡계공용정류장", city: "강원특별자치도 평창군 대관령면 횡계리", region: "강원권", lat: 37.7038, lng: 128.7115, isHub: true, desc: "대관령 양떼목장(440번)·알펜시아(441·442번)·삼양목장(443번) 및 진부(240·420번) 농어촌버스 거점" },
  // [영월 주천 · 정선 고한사북(무료 와와버스) · 양구 방산(전면 무료)]
  { id: "STOP_GANGWON_JUCHEON", name: "영월 주천터미널.한반도면 정류장", city: "강원특별자치도 영월군 주천면 주천리", region: "강원권", lat: 37.2707, lng: 128.2680, isHub: true, desc: "영월 50번(한반도지형 경유)과 평창 330~333번 농어촌버스가 만나는 영월-평창 시군경계 환승 거점" },
  { id: "STOP_GANGWON_GOHAN_SABUK", name: "정선 고한사북공영버스터미널 정류장", city: "강원특별자치도 정선군 고한읍/사북읍", region: "강원권", lat: 37.2197, lng: 128.8346, isHub: true, desc: "정선 와와버스 남부 허브. 정선읍(2·2-1번, 2025.07~ 전면 무료), 신동(52번, 무료), 태백(60·60-1번, 시계외)" },
  { id: "STOP_GANGWON_YANGGU_BANGSAN", name: "양구 방산면.두타연입구 정류장", city: "강원특별자치도 양구군 방산면 현리", region: "강원권", lat: 38.2239, lng: 127.9498, isHub: false, desc: "2025.01 전 주민·관광객 전면 무료화 시행! 양구 30·31번(방산·오미리) 농어촌버스 거점" },
  // [영동 해안권 · 설악권 · 북부 접경권 핵심 거점]
  { id: "STOP_GANGWON_JUMUNJIN", name: "강릉 주문진터미널.향호리 정류장", city: "강원특별자치도 강릉시 주문진읍", region: "강원권", lat: 37.8954, lng: 128.8314, isHub: true, desc: "강릉 북부 관문. 강릉 300·300-1·314번과 양양 12번(향호리 환승) 연결 거점" },
  { id: "STOP_GANGWON_JEONGDONGJIN", name: "강릉 정동진역.모래시계공원 정류장", city: "강원특별자치도 강릉시 강동면 정동진리", region: "강원권", lat: 37.6918, lng: 129.0325, isHub: false, desc: "동해안 해돋이 명소. 강릉 112·113번 현행 직결 (구 109·111번 폐선 반영)" },
  { id: "STOP_GANGWON_SEORAKSAN", name: "속초 설악산소공원 버스종점", city: "강원특별자치도 속초시 설악동", region: "강원권", lat: 38.1606, lng: 128.4959, isHub: false, desc: "설악산 국립공원 관문. 속초 7번·7-1번(터미널·대포항 경유) 시내버스 종점" },
  { id: "STOP_GANGWON_NAKSANSA", name: "양양 낙산사입구.낙산해변 정류장", city: "강원특별자치도 양양군 강현면 주청리", region: "강원권", lat: 38.1245, lng: 128.6291, isHub: false, desc: "낙산사·낙산해변 정류장. 속초·양양 9번·9-1번 시내버스 경유" },
  { id: "STOP_GANGWON_DAEJIN", name: "고성 대진버스터미널.화진포 정류장", city: "강원특별자치도 고성군 현내면 대진리", region: "강원권", lat: 38.4990, lng: 128.4194, isHub: true, desc: "강원 고성군 동해안 최북단 거점. 고성·속초 1번·1-1번(간성·거진·대진) 종점권 및 통일전망대 방면" },
  { id: "STOP_GANGWON_WONTONG", name: "인제 원통공영버스터미널 정류장", city: "강원특별자치도 인제군 북면 원통리", region: "강원권", lat: 38.1233, lng: 128.2029, isHub: true, desc: "인제군 교통 중심. 인제 5번(용대리·진부령→고성 10번 환승), 1·1-1·2번(서화), 28·33번(인제읍) 집결" },
  { id: "STOP_GANGWON_SACHANGRI", name: "화천 사창리터미널(사내면) 정류장", city: "강원특별자치도 화천군 사내면 사창리", region: "강원권", lat: 38.0716, lng: 127.5230, isHub: true, desc: "화천 서부 사내면 중심. 화천 50번·60번 순환 농어촌버스(화천읍-원천리-사창리-다목리) 핵심 거점" },
  { id: "STOP_GANGWON_DONGSONG", name: "철원 동송(이평리)시외버스터미널 정류장", city: "강원특별자치도 철원군 동송읍 이평리", region: "강원권", lat: 38.2097, lng: 127.2185, isHub: true, desc: "철원 최대 시가지 동송 중심. 철원 1·2번(신철원), 5·6번(와수리), 13번(백마고지·연천 신탄리역)" },
  { id: "STOP_GANGWON_WASURI", name: "철원 와수리시외버스터미널 정류장", city: "강원특별자치도 철원군 서면 와수리", region: "강원권", lat: 38.2427, lng: 127.4326, isHub: true, desc: "철원 동부 김화·서면 거점. 철원 3·4번(신철원), 5·6번(동송), 14번 농어촌버스 기점" },

  // === 25. 호남권 전 시·군·구 완비 정류장 (광주 5구 · 전북 14시군 · 전남 22시군 TAGO/OSM 실측) ===
  // [광주광역시 남구·첨단]
  { id: "STOP_GWANGJU_NAMGU_BAEGUN", name: "광주 백운광장.남구청.양림동 정류장", city: "광주광역시 남구 주월동/양림동", region: "호남권", lat: 35.1318, lng: 126.9001, isHub: true, desc: "광주 남구 교통 중심. 광주 급행05·진월07·봉선27번 및 화순 217·218번(화순읍·화순전남대병원) 환승점" },
  { id: "STOP_GWANGJU_CHEOMDAN", name: "광주 첨단지구.첨단공영차고지 정류장", city: "광주광역시 광산구 월계동/첨단동", region: "호남권", lat: 35.2141, lng: 126.8385, isHub: true, desc: "광주 북서부 첨단과학산업단지 기점. 광주 급행03·첨단09·첨단20·첨단40번 운행" },

  // [전북특별자치도 미수록 7개 시군(남원·진안·무주·장수·임실·고창·부안) 및 김제 본시가지]
  { id: "STOP_JEONBUK_GIMJE", name: "김제역.김제시내버스터미널 정류장", city: "전북특별자치도 김제시 신풍동/요촌동", region: "호남권", lat: 35.7932, lng: 126.9021, isHub: true, desc: "김제 본시가지 중심. 김제 5·9(원평), 20(만경), 26(전주 이서), 39(정읍 감곡) 시내버스 기점" },
  { id: "STOP_JEONBUK_BUAN", name: "부안시외버스터미널 정류장", city: "전북특별자치도 부안군 부안읍 봉덕리", region: "호남권", lat: 35.7269, lng: 126.7392, isHub: true, desc: "부안 농어촌버스 총기점. 격포항(200·201번), 줄포(300·500·501번), 동진·김제경계(70번) 운행" },
  { id: "STOP_JEONBUK_GYEOKPO", name: "부안 격포항터미널.채석강 정류장", city: "전북특별자치도 부안군 변산면 격포리", region: "호남권", lat: 35.6205, lng: 126.4712, isHub: false, desc: "변산반도 채석강·격포항 종점. 부안 200·201·213·214·301번 직결" },
  { id: "STOP_JEONBUK_JULPO", name: "부안 줄포터미널.줄포시장 정류장", city: "전북특별자치도 부안군 줄포면 줄포리", region: "호남권", lat: 35.5907, lng: 126.6786, isHub: true, desc: "부안 300·500·501번, 정읍 211번, 고창 흥덕(301·302번)이 맞닿는 서해안 3시군 환승터미널" },
  { id: "STOP_JEONBUK_GOCHANG", name: "고창공용버스터미널 정류장", city: "전북특별자치도 고창군 고창읍 읍내리", region: "호남권", lat: 35.4380, lng: 126.6942, isHub: true, desc: "대한고속 고창 총기점. 흥덕(301·302번), 공음(131·133번), 전남 영광 직통(214번), 고인돌(355번)" },
  { id: "STOP_JEONBUK_GWANCHON", name: "임실 관촌터미널.관촌시장 정류장", city: "전북특별자치도 임실군 관촌면 관촌리", region: "호남권", lat: 35.6733, lng: 127.2701, isHub: true, desc: "전주 752번, 임실 203번, 진안 72·82·83번이 교차하는 전북 동부 3시군 필수 환승터미널" },
  { id: "STOP_JEONBUK_IMSIL", name: "임실공용버스터미널 정류장", city: "전북특별자치도 임실군 임실읍 이도리", region: "호남권", lat: 35.6151, lng: 127.2829, isHub: true, desc: "임순여객 중심 거점. 관촌(임실 203번), 오수, 강진·순창 방면 농어촌버스 운행" },
  { id: "STOP_JEONBUK_OSU", name: "임실 오수공용버스정류장", city: "전북특별자치도 임실군 오수면 오수리", region: "호남권", lat: 35.5396, lng: 127.3263, isHub: true, desc: "임실 남부 및 남원 321·322·540번대 시내버스가 연결되는 임실-남원 경계 거점" },
  { id: "STOP_JEONBUK_JINAN", name: "진안시외버스터미널.마이산 정류장", city: "전북특별자치도 진안군 진안읍 군하리", region: "호남권", lat: 35.7920, lng: 127.4308, isHub: true, desc: "무진장여객 진안 중심. 관촌(진안 72·82·83번), 동향·안천(진안 73·74·79번), 장수 연계" },
  { id: "STOP_JEONBUK_MUJU", name: "무주공용버스터미널 정류장", city: "전북특별자치도 무주군 무주읍 읍내리", region: "호남권", lat: 36.0048, lng: 127.6646, isHub: true, desc: "무주군 농어촌버스 총기점. 안성(무주 1번), 설천·구천동(무주 3-1·3-2·4-2번), 충북 영동·충남 금산 도경계 연계" },
  { id: "STOP_JEONBUK_JANGSU", name: "장수공용터미널 정류장", city: "전북특별자치도 장수군 장수읍 장수리", region: "호남권", lat: 35.6479, lng: 127.5181, isHub: true, desc: "장수군 중심 터미널. 장수 1-1~1-5번, 장계(2-1~2-3번), 남원 번암(남원 150번대) 연계" },
  { id: "STOP_JEONBUK_JANGGYE", name: "장수 장계시외버스터미널 정류장", city: "전북특별자치도 장수군 장계면 장계리", region: "호남권", lat: 35.7308, lng: 127.5819, isHub: true, desc: "장수 북부 환승점. 장수 2-1·2-2·2-3번 및 무주 안성(무주 1번)·경남 함양 안의 도경계 연계" },
  { id: "STOP_JEONBUK_NAMWON", name: "남원시외버스터미널.남원역 정류장", city: "전북특별자치도 남원시 동충동", region: "호남권", lat: 35.4099, lng: 127.3887, isHub: true, desc: "남원여객 총기점. 인월·함양(110~140번대), 번암·장수(150번대), 곡성(210~240번대), 순창(260번대), 오수(321번)" },

  // [전라남도 미수록 8개 군(곡성·구례·장흥·강진·영암·영광·진도·신안) 및 화순읍·무료버스·비연륙도]
  { id: "STOP_JEONNAM_HWASUN_EUP", name: "화순공용버스터미널.화순전남대병원 정류장", city: "전라남도 화순군 화순읍 훈리/일심리", region: "호남권", lat: 35.0594, lng: 126.9731, isHub: true, desc: "화순읍 중심 및 화순전남대병원. 화순 217·218·218-1번(광주 광역환승), 관내 천원버스" },
  { id: "STOP_JEONNAM_GOKSEONG", name: "곡성버스터미널.섬진강기차마을 정류장", city: "전라남도 곡성군 곡성읍 읍내리", region: "호남권", lat: 35.2789, lng: 127.2942, isHub: true, desc: "2026.01.01 곡성군 군내버스 전면 무료화 시행! 옥과·석곡·압록·남원(210번대)·구례 연결" },
  { id: "STOP_JEONNAM_OKGWA", name: "곡성 옥과공용버스터미널 정류장", city: "전라남도 곡성군 옥과면 옥과리", region: "호남권", lat: 35.2764, lng: 127.1364, isHub: true, desc: "곡성 서부 중심. 곡성-옥과 전면 무료버스(0원) 및 담양군(담양 225·311번 연계) 관문" },
  { id: "STOP_JEONNAM_GURYE", name: "구례공영버스터미널 정류장", city: "전라남도 구례군 구례읍 봉동리", region: "호남권", lat: 35.2064, lng: 127.4684, isHub: true, desc: "구례 1,000원 단일요금 중심. 하동 화개·쌍계사(구례 9-1번), 피아골(8-1번), 화엄사(5-1번), 구례구역(순천 37번 연계)" },
  { id: "STOP_JEONNAM_HWAEOMSA", name: "구례 화엄사 버스종점", city: "전라남도 구례군 마산면 황전리", region: "호남권", lat: 35.2580, lng: 127.4981, isHub: false, desc: "지리산 화엄사 입구. 구례공영터미널발 구례 5-1·5-2·5-3번 직통 종점" },
  { id: "STOP_JEONNAM_GOHEUNG_NOKDONG", name: "고흥 녹동버스터미널.녹동항 정류장", city: "전라남도 고흥군 도양읍 봉암리", region: "호남권", lat: 34.5332, lng: 127.1390, isHub: true, desc: "고흥 서남부 소록도 관문. 고흥 100·400·401번(고흥읍↔녹동터미널 직결)" },
  { id: "STOP_JEONNAM_JANGHEUNG", name: "장흥시외버스터미널 정류장", city: "전라남도 장흥군 장흥읍 건산리", region: "호남권", lat: 34.6771, lng: 126.9101, isHub: true, desc: "장흥 1,000원 단일요금 중심. 관산·대덕·회진(2-1·3-6·7-4·11-5번), 보성·강진 연계" },
  { id: "STOP_JEONNAM_GANGJIN", name: "강진버스여객터미널 정류장", city: "전라남도 강진군 강진읍 남성리", region: "호남권", lat: 34.6327, lng: 126.7538, isHub: true, desc: "강진 1,000원 단일요금 중심. 성전(해남 550·551번), 장흥, 마량 방면 농어촌버스 기점" },
  { id: "STOP_JEONNAM_SEONGJEON", name: "강진 성전버스터미널 정류장", city: "전라남도 강진군 성전면 월평리", region: "호남권", lat: 34.6912, lng: 126.7080, isHub: true, desc: "해남 550·551번, 영암 101·103번(전면무료), 강진읍 노선이 만나는 남도 3군 환승터미널" },
  { id: "STOP_JEONNAM_YEONGAM", name: "영암여객자동차터미널 정류장", city: "전라남도 영암군 영암읍 역리", region: "호남권", lat: 34.7974, lng: 126.7032, isHub: true, desc: "2024.09.01 영암군 '누구나 무료버스' 전면 시행! 영암 101·103·110·130·208번 총기점" },
  { id: "STOP_JEONNAM_DOKCHEON", name: "영암 독천버스터미널 정류장", city: "전라남도 영암군 학산면 독천리", region: "호남권", lat: 34.7247, lng: 126.5692, isHub: true, desc: "영암 130·137번(영암읍 전면무료 0원) 및 해남 555·557·562번, 목포 삼호 연계 핵심 터미널" },
  { id: "STOP_JEONNAM_USUYEONG", name: "해남 우수영.명량대첩지 정류장", city: "전라남도 해남군 문내면 학동리", region: "호남권", lat: 34.5971, lng: 126.3127, isHub: true, desc: "진도대교 북단 환승 거점. 해남 313·315·323번과 진도 40-1·104번 직결" },
  { id: "STOP_JEONNAM_TTANGKKEUT", name: "해남 땅끝마을(갈두항) 정류장", city: "전라남도 해남군 송지면 송호리", region: "호남권", lat: 34.2997, lng: 126.5281, isHub: false, desc: "한반도 육지 최남단! 해남터미널발 해남 263·286·288·728번 농어촌버스 종점" },
  { id: "STOP_JEONNAM_JINDO", name: "진도공용터미널 정류장", city: "전라남도 진도군 진도읍 남동리", region: "호남권", lat: 34.4787, lng: 126.2632, isHub: true, desc: "2024.07.01 진도군 농어촌버스 전면 무료화 시행! 세방낙조(100-1번 무료), 진도대교·우수영(40-1·104번)" },
  { id: "STOP_JEONNAM_JINDO_SEBANG", name: "진도 세방낙조.지산면 정류장", city: "전라남도 진도군 지산면 가학리", region: "호남권", lat: 34.4426, lng: 126.1082, isHub: false, desc: "한국 최고 낙조 명소. 진도공용터미널발 진도 100-1번 전면 무료 농어촌버스 운행" },
  { id: "STOP_JEONNAM_WANDO_SINJI", name: "완도 신지 명사십리(신지대교 연륙) 정류장", city: "전라남도 완도군 신지면 대곡리", region: "호남권", lat: 34.3344, lng: 126.8428, isHub: false, desc: "2023.09 전남 최초 전면 무료버스 시행! 완도읍↔신지대교 건너 명사십리 0원 연결" },
  { id: "STOP_JEONNAM_YEONGGWANG", name: "영광종합버스터미널 정류장", city: "전라남도 영광군 영광읍 신하리", region: "호남권", lat: 35.2754, lng: 126.5021, isHub: true, desc: "영광교통 총기점. 불갑·함평(150번대), 백수(200번대), 법성포(400번), 고창 직통(고창 214번)" },
  { id: "STOP_JEONNAM_BEOPSEONG", name: "영광 법성포터미널 정류장", city: "전라남도 영광군 법성면 법성리", region: "호남권", lat: 35.3545, lng: 126.4681, isHub: true, desc: "법성포 굴비거리. 영광 400·440·450번(영광읍 및 전북 고창 공음면 연계)" },
  { id: "STOP_JEONNAM_SHINAN_APHAE", name: "신안 압해도.신안군청 정류장", city: "전라남도 신안군 압해읍 학교리", region: "호남권", lat: 34.8312, lng: 126.3505, isHub: true, desc: "압해대교·천사대교 관문. 신안 1004·2004번(목포터미널↔천사대교 연륙도 직통)" },
  { id: "STOP_JEONNAM_SHINAN_AMTAE", name: "신안 암태도 남강선착장.천사대교 정류장", city: "전라남도 신안군 암태면 신석리", region: "호남권", lat: 34.8032, lng: 126.1195, isHub: true, desc: "천사대교 연륙도 허브. 신안 1004번(자은 분계), 2004번(팔금·안좌 복호), 안좌1·2번 연결" },
  { id: "STOP_JEONNAM_SHINAN_JAEUN", name: "신안 자은도 분계해수욕장(1004뮤지엄파크) 정류장", city: "전라남도 신안군 자은면 송산리", region: "호남권", lat: 34.8711, lng: 125.9863, isHub: false, desc: "천사대교·은암대교 연륙도 서단. 목포터미널 직통 신안 1004번 종점 및 자은1·2·3번" },
  { id: "STOP_JEONNAM_SHINAN_HEUKSAN_YERI", name: "신안 흑산도 예리항(비연륙도) 정류장", city: "전라남도 신안군 흑산면 예리", region: "호남권", lat: 34.6941, lng: 125.4226, isHub: true, desc: "육지와 다리로 이어지지 않은 비연륙도! 흑산도 일주 공영버스 기점 (해상 단절 유지)" },
  { id: "STOP_JEONNAM_SHINAN_HEUKSAN_SARI", name: "신안 흑산도 사리(비연륙도) 정류장", city: "전라남도 신안군 흑산면 사리", region: "호남권", lat: 34.6456, lng: 125.4096, isHub: false, desc: "흑산도 남부 일주도로 종점권. 흑산도 내부 공영버스 운행 (해상 단절 도서 내부망)" },

  // === 26. 제주특별자치도 전 권역 완비 정류장 (제주시 · 서귀포시 동·서·남·북·한라산 TAGO/OSM 실측) ===
  { id: "STOP_JEJU_TERM", name: "제주버스터미널 환승정류장", city: "제주특별자치도 제주시 오라일동", region: "제주도", lat: 33.4984, lng: 126.5131, isHub: true, desc: "제주 전역 급행·간선버스 총기점 (102, 151, 181, 182, 201, 202, 240, 281, 282번)" },
  { id: "STOP_JEJU_HAMDEOK", name: "제주 함덕환승정류장(함덕해수욕장)", city: "제주특별자치도 제주시 조천읍 함덕리", region: "제주도", lat: 33.5410, lng: 126.6688, isHub: true, desc: "제주 동부 조천·함덕해변 허브. 제주 101(급행)·201(동일주)·311·325번 정차" },
  { id: "STOP_JEJU_SEHWA", name: "제주 구좌 세화환승정류장", city: "제주특별자치도 제주시 구좌읍 세화리", region: "제주도", lat: 33.5234, lng: 126.8556, isHub: true, desc: "제주 구좌읍 세화오일장·비자림 관문. 제주 101(급행)·201(동일주)번 정차" },
  { id: "STOP_JEJU_PYOSEON", name: "서귀포 표선환승정류장(제주민속촌)", city: "제주특별자치도 서귀포시 표선면 표선리", region: "제주도", lat: 33.3266, lng: 126.8332, isHub: true, desc: "제주 동남부 표선해변·민속촌 허브. 제주 101(급행)·121·201(동일주)번 정차" },
  { id: "STOP_JEJU_AEWOL", name: "제주 애월환승정류장(애월해안)", city: "제주특별자치도 제주시 애월읍 애월리", region: "제주도", lat: 33.4648, lng: 126.3187, isHub: true, desc: "제주 서북부 애월 카페거리 관문. 제주 102(서일주 급행)·202(서일주 간선)번 정차" },
  { id: "STOP_JEJU_HALLIM", name: "제주 한림환승정류장.협재해수욕장 정류장", city: "제주특별자치도 제주시 한림읍 한림리", region: "제주도", lat: 33.4144, lng: 126.2634, isHub: true, desc: "한림·협재해수욕장·비양도 관문. 제주 102(급행)·202(서일주 간선)번 정차" },
  { id: "STOP_JEJU_MOSEULPO", name: "서귀포 모슬포항(운진항).대정읍 정류장", city: "제주특별자치도 서귀포시 대정읍 하모리", region: "제주도", lat: 33.2110, lng: 126.2573, isHub: true, desc: "제주 서남부 대정·마라도여객선 관문. 제주 102·151(급행)·202(서일주 간선)번 정차" },
  { id: "STOP_JEJU_SEONGPANAK", name: "제주 한라산 성판악 탐방안내소 정류장", city: "제주특별자치도 제주시 조천읍 교래리", region: "제주도", lat: 33.3851, lng: 126.6205, isHub: false, desc: "한라산 백록담 동쪽 등반로 입구. 5.16도로 제주 181(급행)·281번(일반간선) 직결" }
];

export const REGIONS = [
  { id: "ALL", name: "전국 전체" },
  { id: "수도권", name: "수도권 (서울/경기/인천)" },
  { id: "충청권", name: "충청권 (대전/세종/충남/충북)" },
  { id: "영남권", name: "영남권 (부산/대구/울산/경북/경남)" },
  { id: "호남권", name: "호남권 (광주/전북/전남)" },
  { id: "강원권", name: "강원특별자치도" },
  { id: "제주도", name: "제주특별자치도" }
];

export function findNearestRealBusStop(lat, lng) {
  let minDistanceKm = Infinity;
  let nearestStop = null;

  BUS_STOPS.forEach(stop => {
    // 임시/동적 검색 노드는 제외하고 오직 검증된 실제 버스정류소/환승거점만 탐색
    if (stop.id && (stop.id.startsWith("DYNAMIC_NODE_") || stop.id.startsWith("USER_"))) return;
    const dist = calculateDistanceKm(lat, lng, stop.lat, stop.lng);
    if (dist < minDistanceKm) {
      minDistanceKm = dist;
      nearestStop = stop;
    }
  });

  if (!nearestStop) {
    nearestStop = BUS_STOPS.find(s => !s.id.startsWith("DYNAMIC_NODE_")) || BUS_STOPS[0];
  }

  const distMeters = Math.round(minDistanceKm * 1000);
  const walkMin = Math.max(1, Math.round(distMeters / 70));

  return {
    nearestStop,
    distMeters,
    walkMin,
    formattedText: `🚏 가장 가까운 버스정류장: ${nearestStop.name} (약 ${distMeters}m, 도보 ${walkMin}분)`
  };
}

export function resolveOrCreateStop(input, customCoords = null) {
  if (!input && !customCoords) return null;

  if (typeof input === 'string' && (!customCoords || !customCoords.lat)) {
    const trimmed = input.trim();
    const exactMatch = BUS_STOPS.find(s => s.id === trimmed || s.name === trimmed);
    if (exactMatch) return exactMatch;
  }

  // 1. GPS 지도 핀 선택 시 exact 공간 매칭
  if (customCoords && customCoords.lat && customCoords.lng) {
    const lat = Number(customCoords.lat);
    const lng = Number(customCoords.lng);

    // 인천공항 영종도 핀 선택 시
    if (lat >= 37.430 && lat <= 37.490 && lng >= 126.400 && lng <= 126.480) {
      return BUS_STOPS.find(s => s.id === "STOP_INCHEON_AIRPORT_T2") || BUS_STOPS[0];
    }
    // 구리시 안골로/돌다리 핀 선택 시
    if (lat >= 37.590 && lat <= 37.620 && lng >= 127.120 && lng <= 127.160) {
      return BUS_STOPS.find(s => s.id === "STOP_GYEONGGI_GURI") || BUS_STOPS[0];
    }
    // 세종 수목원/호수공원 핀 선택 시
    if (lat >= 36.485 && lat <= 36.508 && lng >= 127.270 && lng <= 127.290) {
      return BUS_STOPS.find(s => s.id === "STOP_SEJONG_SUMOK") || BUS_STOPS[0];
    }
    // 잠실/종합운동장/야구장 핀 선택 시
    if (lat >= 37.502 && lat <= 37.518 && lng >= 127.065 && lng <= 127.085) {
      return BUS_STOPS.find(s => s.id === "STOP_SEOUL_JAMSIL_STADIUM") || BUS_STOPS[0];
    }

    const nearestInfo = findNearestRealBusStop(lat, lng);
    const name = input || `찍은 위치 (${lat.toFixed(4)}, ${lng.toFixed(4)})`;

    if (nearestInfo.distMeters < 150) {
      return nearestInfo.nearestStop;
    }

    // 전국 모든 버스 정류장 노드 동적 동기화
    return BusRouteAutoUpdater.registerDynamicStopNode({ lat, lng, name }, nearestInfo.nearestStop.city);
  }

  // 2. 키워드 검색 시 정밀 세부 정류소 매핑
  if (typeof input === 'string' && input.trim()) {
    const name = input.trim();

    // 2-1. 공항별 정밀 분기 (김포공항·김해공항·제주공항·청주공항·인천공항 구분)
    if (name.includes("김포공항") || name.includes("방화") || name.includes("마곡") || name.includes("발산")) {
      return BUS_STOPS.find(s => s.id === "STOP_SEOUL_GIMPO_AIRPORT") || BUS_STOPS[0];
    }
    if (name.includes("김해공항") || name.includes("김해국제공항") || name.includes("명지")) {
      return BUS_STOPS.find(s => s.id === "STOP_BUSAN_GIMHAE_AIRPORT") || BUS_STOPS[0];
    }
    if (name.includes("제주공항") || name.includes("제주국제공항")) {
      return BUS_STOPS.find(s => s.id === "STOP_JEJU_01") || BUS_STOPS[0];
    }
    if (name.includes("청주공항")) {
      return BUS_STOPS.find(s => s.id === "STOP_CHUNGBUK_05") || BUS_STOPS[0];
    }
    if (name.includes("인천공항") || name.includes("T2") || name.includes("제2터미널") || name.includes("고가도로")) {
      return BUS_STOPS.find(s => s.id === "STOP_INCHEON_AIRPORT_T2") || BUS_STOPS[0];
    }
    if (name.includes("T1") || name.includes("제1터미널")) {
      return BUS_STOPS.find(s => s.id === "STOP_INCHEON_AIRPORT_T1") || BUS_STOPS[0];
    }

    // 2-2. 구리시 / 안골로 / 돌다리
    if (name.includes("구리") || name.includes("안골로") || name.includes("돌다리") || name.includes("인창")) {
      return BUS_STOPS.find(s => s.id === "STOP_GYEONGGI_GURI") || BUS_STOPS[0];
    }

    // 2-3. 세종 수목원 / 호수공원
    if (name.includes("수목원") || name.includes("호수공원") || name.includes("수목원로")) {
      return BUS_STOPS.find(s => s.id === "STOP_SEJONG_SUMOK") || BUS_STOPS[0];
    }

    // 2-4. 서울 종합운동장 / 잠실야구장 / 나들목
    if (name.includes("종합운동장") || name.includes("야구장") || name.includes("나들목") || name.includes("잠실운동장")) {
      return BUS_STOPS.find(s => s.id === "STOP_SEOUL_JAMSIL_STADIUM") || BUS_STOPS[0];
    }

    // 2-5. 수도권(서울 25구 · 경기 31시군 · 인천 10군구) 정밀 매핑
    if (name.includes("남산") || name.includes("서울타워")) return BUS_STOPS.find(s => s.id === "STOP_SEOUL_NAMSAN") || BUS_STOPS[0];
    if (name.includes("용산") || name.includes("이태원") || name.includes("삼각지")) return BUS_STOPS.find(s => s.id === "STOP_SEOUL_YONGSAN") || BUS_STOPS[0];
    if (name.includes("왕십리") || name.includes("성수") || name.includes("성동")) return BUS_STOPS.find(s => s.id === "STOP_SEOUL_WANGSIMNI") || BUS_STOPS[0];
    if (name.includes("상봉") || name.includes("면목") || name.includes("망우") || name.includes("중랑")) return BUS_STOPS.find(s => s.id === "STOP_SEOUL_SANGBONG") || BUS_STOPS[0];
    if (name.includes("길음") || name.includes("성신여대") || name.includes("정릉") || name.includes("성북") || name.includes("미아")) return BUS_STOPS.find(s => s.id === "STOP_SEOUL_GIREUM") || BUS_STOPS[0];
    if (name.includes("구파발") || name.includes("연신내") || name.includes("진관") || name.includes("은평")) return BUS_STOPS.find(s => s.id === "STOP_SEOUL_GUPABAL") || BUS_STOPS[0];
    if (name.includes("목동") || name.includes("오목교") || name.includes("양천")) return BUS_STOPS.find(s => s.id === "STOP_SEOUL_MOKDONG") || BUS_STOPS[0];
    if (name.includes("신도림") || name.includes("구로") || name.includes("개봉")) return BUS_STOPS.find(s => s.id === "STOP_SEOUL_SINDORIM") || BUS_STOPS[0];
    if (name.includes("서울대") || name.includes("신림") || name.includes("관악") || name.includes("봉천")) return BUS_STOPS.find(s => s.id === "STOP_SEOUL_SNU") || BUS_STOPS[0];
    if ((name.includes("고속터미널") || name.includes("반포")) && !name.includes("경주") && !name.includes("청주") && !name.includes("세종")) {
      return BUS_STOPS.find(s => s.id === "STOP_SEOUL_EXPRESS_TERM") || BUS_STOPS[0];
    }
    if (name.includes("양재") || name.includes("서초")) return BUS_STOPS.find(s => s.id === "STOP_SEOUL_YANGJAE") || BUS_STOPS[0];
    if (name.includes("천호") || name.includes("강동") || name.includes("상일동") || name.includes("길동")) return BUS_STOPS.find(s => s.id === "STOP_SEOUL_CHEONHO") || BUS_STOPS[0];

    if (name.includes("신탄리") || name.includes("고대산")) return BUS_STOPS.find(s => s.id === "STOP_GYEONGGI_SINTANRI") || BUS_STOPS[0];
    if (name.includes("연천") || name.includes("전곡")) return BUS_STOPS.find(s => s.id === "STOP_GYEONGGI_YEONCHEON") || BUS_STOPS[0];
    if (name.includes("동두천") || name.includes("소요산")) return BUS_STOPS.find(s => s.id === "STOP_GYEONGGI_DONGDUCHEON") || BUS_STOPS[0];
    if (name.includes("남양주") || name.includes("금곡") || name.includes("마석") || name.includes("호평")) return BUS_STOPS.find(s => s.id === "STOP_GYEONGGI_NAMYANGJU") || BUS_STOPS[0];
    if (name.includes("양주") || name.includes("덕정") || name.includes("옥정")) return BUS_STOPS.find(s => s.id === "STOP_GYEONGGI_YANGJU") || BUS_STOPS[0];
    if (name.includes("운천") || name.includes("영북")) return BUS_STOPS.find(s => s.id === "STOP_GYEONGGI_UNCHEON") || BUS_STOPS[0];
    if (name.includes("포천")) return BUS_STOPS.find(s => s.id === "STOP_GYEONGGI_POCHEON") || BUS_STOPS[0];
    if (name.includes("청평")) return BUS_STOPS.find(s => s.id === "STOP_GYEONGGI_CHEONGPYEONG") || BUS_STOPS[0];
    if (name.includes("가평") || name.includes("남이섬")) return BUS_STOPS.find(s => s.id === "STOP_GYEONGGI_GAPYEONG") || BUS_STOPS[0];
    if (name.includes("양평") || name.includes("용문")) return BUS_STOPS.find(s => s.id === "STOP_GYEONGGI_YANGPYEONG") || BUS_STOPS[0];
    if (name.includes("하남") || name.includes("미사")) return BUS_STOPS.find(s => s.id === "STOP_GYEONGGI_HANAM") || BUS_STOPS[0];
    if (name.includes("경기광주") || name.includes("경기도 광주") || name.includes("경안")) return BUS_STOPS.find(s => s.id === "STOP_GYEONGGI_GWANGJU") || BUS_STOPS[0];
    if (name.includes("백운광장") || name.includes("양림동") || (name.includes("광주") && name.includes("남구"))) return BUS_STOPS.find(s => s.id === "STOP_GWANGJU_NAMGU_BAEGUN") || BUS_STOPS[0];
    if (name.includes("첨단") && (name.includes("광주") || name.includes("월계") || name.includes("광산"))) return BUS_STOPS.find(s => s.id === "STOP_GWANGJU_CHEOMDAN") || BUS_STOPS[0];
    if (name.includes("광주광역시") || name.includes("유스퀘어") || name === "광주") return BUS_STOPS.find(s => s.id === "STOP_GWANGJU_01") || BUS_STOPS[0];
    if (name.includes("장호원") || name.includes("감곡")) return BUS_STOPS.find(s => s.id === "STOP_GYEONGGI_JANGHOWON") || BUS_STOPS[0];
    if (name.includes("이천")) return BUS_STOPS.find(s => s.id === "STOP_GYEONGGI_ICHEON") || BUS_STOPS[0];
    if (name.includes("여주")) return BUS_STOPS.find(s => s.id === "STOP_GYEONGGI_YEOJU") || BUS_STOPS[0];
    if (name.includes("문막")) return BUS_STOPS.find(s => s.id === "STOP_GANGWON_MUNMAK") || BUS_STOPS[0];
    if (name.includes("안성") || name.includes("죽산") || name.includes("일죽")) return BUS_STOPS.find(s => s.id === "STOP_GYEONGGI_ANSEONG") || BUS_STOPS[0];
    if (name.includes("기흥") || name.includes("수지") || name.includes("신갈")) return BUS_STOPS.find(s => s.id === "STOP_GYEONGGI_GIHEUNG") || BUS_STOPS[0];
    if (name.includes("용인") || name.includes("에버랜드") || name.includes("처인")) return BUS_STOPS.find(s => s.id === "STOP_GYEONGGI_YONGIN") || BUS_STOPS[0];
    if (name.includes("제부도") || name.includes("장외리") || name.includes("서신")) return BUS_STOPS.find(s => s.id === "STOP_GYEONGGI_HWASEONG_JEBU") || BUS_STOPS[0];
    if (name.includes("과천")) return BUS_STOPS.find(s => s.id === "STOP_GYEONGGI_GWACHEON") || BUS_STOPS[0];
    if (name.includes("군포") || name.includes("산본") || name.includes("금정")) return BUS_STOPS.find(s => s.id === "STOP_GYEONGGI_GUNPO") || BUS_STOPS[0];
    if (name.includes("의왕") || name.includes("고천")) return BUS_STOPS.find(s => s.id === "STOP_GYEONGGI_UIWANG") || BUS_STOPS[0];
    if (name.includes("광명") || name.includes("철산")) return BUS_STOPS.find(s => s.id === "STOP_GYEONGGI_GWANGMYEONG") || BUS_STOPS[0];
    if (name.includes("시흥사거리") || name.includes("시흥동") || name.includes("금천")) return BUS_STOPS.find(s => s.id === "STOP_SIHEUNG_01") || BUS_STOPS[0];
    if (name.includes("삼미시장") || name.includes("시흥대야") || name.includes("신천역")) return BUS_STOPS.find(s => s.id === "STOP_GYEONGGI_SIHEUNG_SAMMI") || BUS_STOPS[0];
    if (name.includes("시흥") || name.includes("정왕") || name.includes("오이도") || name.includes("월곶")) return BUS_STOPS.find(s => s.id === "STOP_GYEONGGI_SIHEUNG") || BUS_STOPS[0];

    if (name.includes("영흥") || name.includes("선재도") || name.includes("대부도") || name.includes("옹진")) return BUS_STOPS.find(s => s.id === "STOP_INCHEON_YEONGHEUNG") || BUS_STOPS[0];
    if (name.includes("강화")) return BUS_STOPS.find(s => s.id === "STOP_INCHEON_GANGHWA") || BUS_STOPS[0];
    if (name.includes("청라") || name.includes("검단")) return BUS_STOPS.find(s => s.id === "STOP_INCHEON_CHEONGNA") || BUS_STOPS[0];
    if (name.includes("계양") || name.includes("작전")) return BUS_STOPS.find(s => s.id === "STOP_INCHEON_GYEYANG") || BUS_STOPS[0];
    if (name.includes("소래포구") || name.includes("남동")) return BUS_STOPS.find(s => s.id === "STOP_INCHEON_SORAEPORGU") || BUS_STOPS[0];
    if (name.includes("동인천") || name.includes("차이나타운")) return BUS_STOPS.find(s => s.id === "STOP_INCHEON_DONGINCHEON") || BUS_STOPS[0];

    if (name.includes("일산") || name.includes("대화역") || name.includes("고양")) return BUS_STOPS.find(s => s.id === "STOP_GYEONGGI_ILSAN") || BUS_STOPS[0];
    if (name.includes("문산") || name.includes("파주")) return BUS_STOPS.find(s => s.id === "STOP_GYEONGGI_PAJU") || BUS_STOPS[0];
    if (name.includes("의정부")) return BUS_STOPS.find(s => s.id === "STOP_GYEONGGI_UIJEONGBU") || BUS_STOPS[0];
    if (name.includes("도봉산")) return BUS_STOPS.find(s => s.id === "STOP_SEOUL_DOBONGSAN") || BUS_STOPS[0];
    if (name.includes("모란") || name.includes("성남시청") || name.includes("성남")) return BUS_STOPS.find(s => s.id === "STOP_GYEONGGI_SEONGNAM") || BUS_STOPS[0];
    if (name.includes("판교")) return BUS_STOPS.find(s => s.id === "STOP_GYEONGGI_PANGYO") || BUS_STOPS[0];
    if (name.includes("안산")) return BUS_STOPS.find(s => s.id === "STOP_GYEONGGI_ANSAN") || BUS_STOPS[0];
    if (name.includes("김포") || name.includes("사우역")) return BUS_STOPS.find(s => s.id === "STOP_GYEONGGI_GIMPO") || BUS_STOPS[0];
    if (name.includes("천안아산") || name.includes("배방")) return BUS_STOPS.find(s => s.id === "STOP_CHUNGNAM_CHEONAN_ASAN_STN") || BUS_STOPS[0];
    if (name.includes("독립기념관") || name.includes("병천") || name.includes("목천")) return BUS_STOPS.find(s => s.id === "STOP_CHUNGNAM_INDEPENDENCE") || BUS_STOPS[0];
    if (name.includes("온양") || name.includes("아산")) return BUS_STOPS.find(s => s.id === "STOP_CHUNGNAM_ASAN") || BUS_STOPS[0];
    if (name.includes("성환")) return BUS_STOPS.find(s => s.id === "STOP_CHUNGNAM_01") || BUS_STOPS[0];
    if (name.includes("천안터미널") || name.includes("신부동")) return BUS_STOPS.find(s => s.id === "STOP_CHUNGNAM_CHEONAN_TERM") || BUS_STOPS[0];
    if (name.includes("천안")) return BUS_STOPS.find(s => s.id === "STOP_CHUNGNAM_02") || BUS_STOPS[0];
    if (name.includes("신탄진") || name.includes("대덕구")) return BUS_STOPS.find(s => s.id === "STOP_DAEJEON_SINTANJIN") || BUS_STOPS[0];
    if (name.includes("대전복합") || name.includes("복합터미널") || name.includes("용전동")) return BUS_STOPS.find(s => s.id === "STOP_DAEJEON_COMPLEX_TERM") || BUS_STOPS[0];
    if (name.includes("서대전")) return BUS_STOPS.find(s => s.id === "STOP_DAEJEON_SEODAEJEON") || BUS_STOPS[0];
    if (name.includes("부강")) return BUS_STOPS.find(s => s.id === "STOP_SEJONG_BUGANG") || BUS_STOPS[0];
    if (name.includes("동학사") || name.includes("계룡산")) return BUS_STOPS.find(s => s.id === "STOP_CHUNGNAM_DONGHAKSA") || BUS_STOPS[0];
    if (name.includes("화엄사")) return BUS_STOPS.find(s => s.id === "STOP_JEONNAM_HWAEOMSA") || BUS_STOPS[0];
    if (name.includes("계룡") || (name.includes("엄사") && !name.includes("화엄사")) || name.includes("신도안")) return BUS_STOPS.find(s => s.id === "STOP_CHUNGNAM_GYERYONG") || BUS_STOPS[0];
    if (name.includes("강경")) return BUS_STOPS.find(s => s.id === "STOP_CHUNGNAM_GANGGYEONG") || BUS_STOPS[0];
    if (name.includes("연무") || name.includes("육군훈련소")) return BUS_STOPS.find(s => s.id === "STOP_CHUNGNAM_YEONMUDAE") || BUS_STOPS[0];
    if (name.includes("논산")) return BUS_STOPS.find(s => s.id === "STOP_CHUNGNAM_NONSAN") || BUS_STOPS[0];
    if (name.includes("마전") || name.includes("추부")) return BUS_STOPS.find(s => s.id === "STOP_CHUNGNAM_MAJEON") || BUS_STOPS[0];
    if (name.includes("금산")) return BUS_STOPS.find(s => s.id === "STOP_CHUNGNAM_GEUMSAN") || BUS_STOPS[0];
    if (name.includes("부여") || name.includes("궁남지")) return BUS_STOPS.find(s => s.id === "STOP_CHUNGNAM_BUYEO") || BUS_STOPS[0];
    if (name.includes("청양") || name.includes("칠갑산")) return BUS_STOPS.find(s => s.id === "STOP_CHUNGNAM_CHEONGYANG") || BUS_STOPS[0];
    if (name.includes("내포") || name.includes("충남도청")) return BUS_STOPS.find(s => s.id === "STOP_CHUNGNAM_NAEPO") || BUS_STOPS[0];
    if (name.includes("홍성") || name.includes("광천")) return BUS_STOPS.find(s => s.id === "STOP_CHUNGNAM_HONGSEONG") || BUS_STOPS[0];
    if (name.includes("신례원")) return BUS_STOPS.find(s => s.id === "STOP_CHUNGNAM_SINRYEWON") || BUS_STOPS[0];
    if (name.includes("예산") || name.includes("수덕사") || name.includes("덕산온천")) return BUS_STOPS.find(s => s.id === "STOP_CHUNGNAM_YESAN") || BUS_STOPS[0];
    if (name.includes("합덕")) return BUS_STOPS.find(s => s.id === "STOP_CHUNGNAM_HAPDOK") || BUS_STOPS[0];
    if (name.includes("당진")) return BUS_STOPS.find(s => s.id === "STOP_CHUNGNAM_DANGJIN") || BUS_STOPS[0];
    if (name.includes("서산") || name.includes("해미") || name.includes("삼길포")) return BUS_STOPS.find(s => s.id === "STOP_CHUNGNAM_SEOSAN") || BUS_STOPS[0];
    if (name.includes("안면") || name.includes("꽃지") || name.includes("영목")) return BUS_STOPS.find(s => s.id === "STOP_CHUNGNAM_ANMYEON") || BUS_STOPS[0];
    if (name.includes("태안") || name.includes("만리포")) return BUS_STOPS.find(s => s.id === "STOP_CHUNGNAM_TAEAN") || BUS_STOPS[0];
    if (name.includes("원산도") || name.includes("선촌") || name.includes("보령해저터널")) return BUS_STOPS.find(s => s.id === "STOP_CHUNGNAM_WONSANDO") || BUS_STOPS[0];
    if (name.includes("대천해수욕장") || name.includes("머드광장")) return BUS_STOPS.find(s => s.id === "STOP_CHUNGNAM_DAECHEON_BEACH") || BUS_STOPS[0];
    if (name.includes("보령") || name.includes("대천")) return BUS_STOPS.find(s => s.id === "STOP_CHUNGNAM_BORYEONG") || BUS_STOPS[0];
    if (name.includes("서천") || name.includes("장항")) return BUS_STOPS.find(s => s.id === "STOP_CHUNGNAM_SEOCHEON") || BUS_STOPS[0];
    if (name.includes("오창")) return BUS_STOPS.find(s => s.id === "STOP_CHUNGBUK_OCHANG") || BUS_STOPS[0];
    if (name.includes("증평")) return BUS_STOPS.find(s => s.id === "STOP_CHUNGBUK_JEUNGPYEONG") || BUS_STOPS[0];
    if (name.includes("속리산") || name.includes("법주사")) return BUS_STOPS.find(s => s.id === "STOP_CHUNGBUK_SONGRISAN") || BUS_STOPS[0];
    if (name.includes("수안보")) return BUS_STOPS.find(s => s.id === "STOP_CHUNGBUK_SUANBO") || BUS_STOPS[0];
    if (name.includes("구인사") || name.includes("영춘")) return BUS_STOPS.find(s => s.id === "STOP_CHUNGBUK_GUINSA") || BUS_STOPS[0];
    if (name.includes("진천")) return BUS_STOPS.find(s => s.id === "STOP_CHUNGBUK_JINCHEON") || BUS_STOPS[0];
    if (name.includes("송정역") || name.includes("광주송정")) return BUS_STOPS.find(s => s.id === "STOP_GWANGJU_SONGJEONG") || BUS_STOPS[0];
    if (name.includes("나주")) return BUS_STOPS.find(s => s.id === "STOP_JEONNAM_NAJU") || BUS_STOPS[0];
    if (name.includes("담양")) return BUS_STOPS.find(s => s.id === "STOP_JEONNAM_DAMYANG") || BUS_STOPS[0];
    if (name.includes("군산")) return BUS_STOPS.find(s => s.id === "STOP_JEONBUK_GUNSAN") || BUS_STOPS[0];
    if (name.includes("부산시청") || name.includes("연산역") || name.includes("연제")) return BUS_STOPS.find(s => s.id === "STOP_BUSAN_CITYHALL") || BUS_STOPS[0];
    if (name.includes("송도해수욕장") || name.includes("충무동") || (name.includes("부산") && (name.includes("송도") || name.includes("서구")))) return BUS_STOPS.find(s => s.id === "STOP_BUSAN_SONGDO") || BUS_STOPS[0];
    if (name.includes("오륙도") || name.includes("경성대") || name.includes("부경대") || (name.includes("부산") && name.includes("남구"))) return BUS_STOPS.find(s => s.id === "STOP_BUSAN_ORYUKDO") || BUS_STOPS[0];
    if (name.includes("덕천") || name.includes("구포") || (name.includes("부산") && name.includes("북구"))) return BUS_STOPS.find(s => s.id === "STOP_BUSAN_DEOKCHEON") || BUS_STOPS[0];
    if (name.includes("가덕도") || name.includes("천성항")) return BUS_STOPS.find(s => s.id === "STOP_BUSAN_GADEOKDO") || BUS_STOPS[0];
    if (name.includes("기장") || name.includes("정관") || name.includes("월내") || name.includes("용궁사")) return BUS_STOPS.find(s => s.id === "STOP_BUSAN_GIJANG") || BUS_STOPS[0];
    if (name.includes("해운대")) return BUS_STOPS.find(s => s.id === "STOP_BUSAN_HAEUNDAE") || BUS_STOPS[0];
    if (name.includes("김해")) return BUS_STOPS.find(s => s.id === "STOP_GYEONGNAM_GIMHAE") || BUS_STOPS[0];
    if (name.includes("통도사") || name.includes("신평터미널")) return BUS_STOPS.find(s => s.id === "STOP_GYEONGNAM_YANGSAN_TONGDO") || BUS_STOPS[0];
    if (name.includes("양산") || name.includes("물금") || name.includes("원동")) return BUS_STOPS.find(s => s.id === "STOP_GYEONGNAM_YANGSAN") || BUS_STOPS[0];
    if (name.includes("밀양") || name.includes("삼랑진") || name.includes("표충사")) return BUS_STOPS.find(s => s.id === "STOP_GYEONGNAM_MIRYANG") || BUS_STOPS[0];
    if (name.includes("남지")) return BUS_STOPS.find(s => s.id === "STOP_GYEONGNAM_NAMJI") || BUS_STOPS[0];
    if (name.includes("창녕") || name.includes("부곡") || name.includes("우포")) return BUS_STOPS.find(s => s.id === "STOP_GYEONGNAM_CHANGNYEONG") || BUS_STOPS[0];
    if (name.includes("진해") || name.includes("속천") || name.includes("중원로터리")) return BUS_STOPS.find(s => s.id === "STOP_GYEONGNAM_JINHAE") || BUS_STOPS[0];
    if (name.includes("합성동") || name.includes("마산시외") || name.includes("마산역") || name.includes("마산회원")) return BUS_STOPS.find(s => s.id === "STOP_GYEONGNAM_MASAN_TERM") || BUS_STOPS[0];
    if (name.includes("삼천포")) return BUS_STOPS.find(s => s.id === "STOP_GYEONGNAM_SAMCHEONPO") || BUS_STOPS[0];
    if (name.includes("해인사")) return BUS_STOPS.find(s => s.id === "STOP_GYEONGNAM_HAEINSA") || BUS_STOPS[0];
    if (name.includes("고성") && (name.includes("경남") || name.includes("배둔") || name.includes("당항포"))) return BUS_STOPS.find(s => s.id === "STOP_GYEONGNAM_GOSEONG") || BUS_STOPS[0];
    if (name.includes("대진") || name.includes("화진포") || name.includes("통일전망대") || (name.includes("고성") && (name.includes("현내") || name.includes("거진")))) return BUS_STOPS.find(s => s.id === "STOP_GANGWON_DAEJIN") || BUS_STOPS[0];
    if (name.includes("고성") && (name.includes("강원") || name.includes("간성"))) return BUS_STOPS.find(s => s.id === "STOP_GANGWON_GOSEONG") || BUS_STOPS[0];
    if (name.includes("횡계") || name.includes("대관령") || name.includes("양떼목장") || name.includes("알펜시아") || name.includes("용평리조트")) return BUS_STOPS.find(s => s.id === "STOP_GANGWON_HOENGGYE") || BUS_STOPS[0];
    if (name.includes("진부") || name.includes("오대산") || name.includes("월정사")) return BUS_STOPS.find(s => s.id === "STOP_GANGWON_JINBU") || BUS_STOPS[0];
    if (name.includes("장평") || name.includes("봉평")) return BUS_STOPS.find(s => s.id === "STOP_GANGWON_JANGPYEONG") || BUS_STOPS[0];
    if (name.includes("평창")) return BUS_STOPS.find(s => s.id === "STOP_GANGWON_PYEONGCHANG") || BUS_STOPS[0];
    if (name.includes("주천") || name.includes("한반도지형")) return BUS_STOPS.find(s => s.id === "STOP_GANGWON_JUCHEON") || BUS_STOPS[0];
    if (name.includes("고한") || name.includes("사북") || name.includes("하이원") || name.includes("민둥산")) return BUS_STOPS.find(s => s.id === "STOP_GANGWON_GOHAN_SABUK") || BUS_STOPS[0];
    if (name.includes("방산") || name.includes("두타연")) return BUS_STOPS.find(s => s.id === "STOP_GANGWON_YANGGU_BANGSAN") || BUS_STOPS[0];
    if (name.includes("주문진") || name.includes("향호리")) return BUS_STOPS.find(s => s.id === "STOP_GANGWON_JUMUNJIN") || BUS_STOPS[0];
    if (name.includes("정동진") || name.includes("모래시계")) return BUS_STOPS.find(s => s.id === "STOP_GANGWON_JEONGDONGJIN") || BUS_STOPS[0];
    if (name.includes("설악산") || name.includes("소공원") || name.includes("설악동")) return BUS_STOPS.find(s => s.id === "STOP_GANGWON_SEORAKSAN") || BUS_STOPS[0];
    if (name.includes("낙산사") || name.includes("낙산해변")) return BUS_STOPS.find(s => s.id === "STOP_GANGWON_NAKSANSA") || BUS_STOPS[0];
    if (name.includes("원통") || name.includes("백담사") || name.includes("진부령")) return BUS_STOPS.find(s => s.id === "STOP_GANGWON_WONTONG") || BUS_STOPS[0];
    if (name.includes("사창리") || name.includes("사내면")) return BUS_STOPS.find(s => s.id === "STOP_GANGWON_SACHANGRI") || BUS_STOPS[0];
    if (name.includes("동송") || name.includes("이평리") || name.includes("고석정")) return BUS_STOPS.find(s => s.id === "STOP_GANGWON_DONGSONG") || BUS_STOPS[0];
    if (name.includes("와수리") || name.includes("김화")) return BUS_STOPS.find(s => s.id === "STOP_GANGWON_WASURI") || BUS_STOPS[0];
    if (name.includes("서대구") || (name.includes("대구") && name.includes("서구") && !name.includes("달서"))) return BUS_STOPS.find(s => s.id === "STOP_DAEGU_SEODAEGU") || BUS_STOPS[0];
    if (name.includes("서부정류장") || name.includes("앞산") || name.includes("안지랑") || (name.includes("대구") && name.includes("남구"))) return BUS_STOPS.find(s => s.id === "STOP_DAEGU_SEOBU_APSAN") || BUS_STOPS[0];
    if (name.includes("현풍") || name.includes("테크노폴리스") || name.includes("유가읍") || name.includes("구지")) return BUS_STOPS.find(s => s.id === "STOP_DAEGU_HYEONPUNG") || BUS_STOPS[0];
    if (name.includes("다사") || name.includes("문양") || name.includes("매곡") || name.includes("달성")) return BUS_STOPS.find(s => s.id === "STOP_DAEGU_DASA") || BUS_STOPS[0];
    if (name.includes("동대구")) return BUS_STOPS.find(s => s.id === "STOP_DAEGU_02") || BUS_STOPS[0];
    if (name.includes("영남대") || name.includes("경산")) return BUS_STOPS.find(s => s.id === "STOP_GYEONGBUK_GYEONGSAN") || BUS_STOPS[0];
    if (name.includes("대왕암") || name.includes("일산해수욕장") || (name.includes("울산") && name.includes("동구"))) return BUS_STOPS.find(s => s.id === "STOP_ULSAN_DAEWANGAM") || BUS_STOPS[0];
    if (name.includes("농소") || name.includes("호계") || (name.includes("울산") && name.includes("북구"))) return BUS_STOPS.find(s => s.id === "STOP_ULSAN_NONGSO") || BUS_STOPS[0];
    if (name.includes("남창역") || name.includes("옹기종기") || (name.includes("남창") && (name.includes("울산") || name.includes("울주") || name.includes("온양")))) return BUS_STOPS.find(s => s.id === "STOP_ULSAN_NAMCHANG") || BUS_STOPS[0];
    if (name.includes("화령")) return BUS_STOPS.find(s => s.id === "STOP_GYEONGBUK_HWARYEONG") || BUS_STOPS[0];
    if (name.includes("상주")) return BUS_STOPS.find(s => s.id === "STOP_GYEONGBUK_SANGJU") || BUS_STOPS[0];
    if (name.includes("문경새재") || name.includes("조령")) return BUS_STOPS.find(s => s.id === "STOP_GYEONGBUK_SAEJAE") || BUS_STOPS[0];
    if (name.includes("문경") || name.includes("점촌")) return BUS_STOPS.find(s => s.id === "STOP_GYEONGBUK_MUNGYEONG") || BUS_STOPS[0];
    if (name.includes("경북도청") || name.includes("도청신도시") || name.includes("호명읍")) return BUS_STOPS.find(s => s.id === "STOP_GYEONGBUK_DOCHEONG") || BUS_STOPS[0];
    if (name.includes("예천")) return BUS_STOPS.find(s => s.id === "STOP_GYEONGBUK_YECHEON") || BUS_STOPS[0];
    if (name.includes("청도") || name.includes("운문사") || name.includes("풍각")) return BUS_STOPS.find(s => s.id === "STOP_GYEONGBUK_CHEONGDO") || BUS_STOPS[0];
    if (name.includes("고령") || name.includes("대가야")) return BUS_STOPS.find(s => s.id === "STOP_GYEONGBUK_GORYEONG") || BUS_STOPS[0];
    if (name.includes("성주")) return BUS_STOPS.find(s => s.id === "STOP_GYEONGBUK_SEONGJU") || BUS_STOPS[0];
    if (name.includes("구룡포") || name.includes("호미곶")) return BUS_STOPS.find(s => s.id === "STOP_GYEONGBUK_HOMIGOT") || BUS_STOPS[0];
    if (name.includes("후포") || name.includes("평해")) return BUS_STOPS.find(s => s.id === "STOP_GYEONGBUK_HUPO") || BUS_STOPS[0];
    if (name.includes("저동")) return BUS_STOPS.find(s => s.id === "STOP_GYEONGBUK_ULLEUNG_JEODONG") || BUS_STOPS[0];
    if (name.includes("천부") || name.includes("나리분지")) return BUS_STOPS.find(s => s.id === "STOP_GYEONGBUK_ULLEUNG_CHEONBU") || BUS_STOPS[0];
    if (name.includes("울릉") || name.includes("도동항")) return BUS_STOPS.find(s => s.id === "STOP_GYEONGBUK_ULLEUNG_DODONG") || BUS_STOPS[0];
    if (name.includes("소양강댐")) return BUS_STOPS.find(s => s.id === "STOP_GANGWON_CHUNCHEON_SOYANG") || BUS_STOPS[0];
    if (name.includes("원주역")) return BUS_STOPS.find(s => s.id === "STOP_GANGWON_WONJU_STN") || BUS_STOPS[0];
    if (name.includes("횡성")) return BUS_STOPS.find(s => s.id === "STOP_GANGWON_HOENGSEONG") || BUS_STOPS[0];
    if (name.includes("옥계")) return BUS_STOPS.find(s => s.id === "STOP_GANGWON_OKGYE") || BUS_STOPS[0];
    if (name.includes("호산")) return BUS_STOPS.find(s => s.id === "STOP_GANGWON_HOSAN") || BUS_STOPS[0];
    if (name.includes("혁신도시") && (name.includes("충북") || name.includes("맹동") || name.includes("덕산"))) return BUS_STOPS.find(s => s.id === "STOP_CHUNGBUK_INNO") || BUS_STOPS[0];
    if (name.includes("미원")) return BUS_STOPS.find(s => s.id === "STOP_CHUNGBUK_MIWON") || BUS_STOPS[0];
    if (name.includes("죽령")) return BUS_STOPS.find(s => s.id === "STOP_GYEONGBUK_JUKRYEONG") || BUS_STOPS[0];
    if (name.includes("진보")) return BUS_STOPS.find(s => s.id === "STOP_GYEONGBUK_JINBO") || BUS_STOPS[0];
    if (name.includes("안강") || name.includes("양동마을")) return BUS_STOPS.find(s => s.id === "STOP_GYEONGBUK_ANGANG") || BUS_STOPS[0];
    if (name.includes("하단")) return BUS_STOPS.find(s => s.id === "STOP_BUSAN_HADAN") || BUS_STOPS[0];
    if (name.includes("의령")) return BUS_STOPS.find(s => s.id === "STOP_GYEONGNAM_UIRYEONG") || BUS_STOPS[0];
    if (name.includes("함안") || name.includes("군북")) return BUS_STOPS.find(s => s.id === "STOP_GYEONGNAM_GUNBUK") || BUS_STOPS[0];
    if (name.includes("삼례") || name.includes("완주")) return BUS_STOPS.find(s => s.id === "STOP_JEONBUK_SAMRYE") || BUS_STOPS[0];
    if (name.includes("원평")) return BUS_STOPS.find(s => s.id === "STOP_JEONBUK_WONPYEONG") || BUS_STOPS[0];
    if (name.includes("김제")) return BUS_STOPS.find(s => s.id === "STOP_JEONBUK_GIMJE") || BUS_STOPS[0];
    if (name.includes("격포") || name.includes("채석강") || name.includes("변산")) return BUS_STOPS.find(s => s.id === "STOP_JEONBUK_GYEOKPO") || BUS_STOPS[0];
    if (name.includes("줄포")) return BUS_STOPS.find(s => s.id === "STOP_JEONBUK_JULPO") || BUS_STOPS[0];
    if (name.includes("부안")) return BUS_STOPS.find(s => s.id === "STOP_JEONBUK_BUAN") || BUS_STOPS[0];
    if (name.includes("고창") || name.includes("선운사") || name.includes("흥덕")) return BUS_STOPS.find(s => s.id === "STOP_JEONBUK_GOCHANG") || BUS_STOPS[0];
    if (name.includes("관촌")) return BUS_STOPS.find(s => s.id === "STOP_JEONBUK_GWANCHON") || BUS_STOPS[0];
    if (name.includes("오수")) return BUS_STOPS.find(s => s.id === "STOP_JEONBUK_OSU") || BUS_STOPS[0];
    if (name.includes("임실")) return BUS_STOPS.find(s => s.id === "STOP_JEONBUK_IMSIL") || BUS_STOPS[0];
    if (name.includes("진안") || name.includes("마이산")) return BUS_STOPS.find(s => s.id === "STOP_JEONBUK_JINAN") || BUS_STOPS[0];
    if (name.includes("무주") || name.includes("덕유산") || name.includes("구천동")) return BUS_STOPS.find(s => s.id === "STOP_JEONBUK_MUJU") || BUS_STOPS[0];
    if (name.includes("장계")) return BUS_STOPS.find(s => s.id === "STOP_JEONBUK_JANGGYE") || BUS_STOPS[0];
    if (name.includes("장수")) return BUS_STOPS.find(s => s.id === "STOP_JEONBUK_JANGSU") || BUS_STOPS[0];
    if (name.includes("남원") && !name.includes("제주") && !name.includes("서귀포")) return BUS_STOPS.find(s => s.id === "STOP_JEONBUK_NAMWON") || BUS_STOPS[0];
    if (name.includes("순창")) return BUS_STOPS.find(s => s.id === "STOP_JEONBUK_SUNCHANG") || BUS_STOPS[0];
    if (name.includes("함평")) return BUS_STOPS.find(s => s.id === "STOP_JEONNAM_HAMPYEONG") || BUS_STOPS[0];
    if (name.includes("무안")) return BUS_STOPS.find(s => s.id === "STOP_JEONNAM_MUAN") || BUS_STOPS[0];
    if (name.includes("사평")) return BUS_STOPS.find(s => s.id === "STOP_JEONNAM_HWASUN") || BUS_STOPS[0];
    if (name.includes("화순")) return BUS_STOPS.find(s => s.id === "STOP_JEONNAM_HWASUN_EUP") || BUS_STOPS[0];
    if (name.includes("옥과")) return BUS_STOPS.find(s => s.id === "STOP_JEONNAM_OKGWA") || BUS_STOPS[0];
    if (name.includes("곡성") || name.includes("기차마을")) return BUS_STOPS.find(s => s.id === "STOP_JEONNAM_GOKSEONG") || BUS_STOPS[0];
    if (name.includes("화엄사")) return BUS_STOPS.find(s => s.id === "STOP_JEONNAM_HWAEOMSA") || BUS_STOPS[0];
    if (name.includes("구례")) return BUS_STOPS.find(s => s.id === "STOP_JEONNAM_GURYE") || BUS_STOPS[0];
    if (name.includes("녹동") || name.includes("소록도")) return BUS_STOPS.find(s => s.id === "STOP_JEONNAM_GOHEUNG_NOKDONG") || BUS_STOPS[0];
    if (name.includes("장흥")) return BUS_STOPS.find(s => s.id === "STOP_JEONNAM_JANGHEUNG") || BUS_STOPS[0];
    if (name.includes("성전")) return BUS_STOPS.find(s => s.id === "STOP_JEONNAM_SEONGJEON") || BUS_STOPS[0];
    if (name.includes("강진") && !name.includes("임실")) return BUS_STOPS.find(s => s.id === "STOP_JEONNAM_GANGJIN") || BUS_STOPS[0];
    if (name.includes("독천")) return BUS_STOPS.find(s => s.id === "STOP_JEONNAM_DOKCHEON") || BUS_STOPS[0];
    if (name.includes("영암") || name.includes("월출산")) return BUS_STOPS.find(s => s.id === "STOP_JEONNAM_YEONGAM") || BUS_STOPS[0];
    if (name.includes("우수영") || name.includes("명량")) return BUS_STOPS.find(s => s.id === "STOP_JEONNAM_USUYEONG") || BUS_STOPS[0];
    if (name.includes("땅끝") || name.includes("갈두")) return BUS_STOPS.find(s => s.id === "STOP_JEONNAM_TTANGKKEUT") || BUS_STOPS[0];
    if (name.includes("세방")) return BUS_STOPS.find(s => s.id === "STOP_JEONNAM_JINDO_SEBANG") || BUS_STOPS[0];
    if (name.includes("진도")) return BUS_STOPS.find(s => s.id === "STOP_JEONNAM_JINDO") || BUS_STOPS[0];
    if (name.includes("명사십리") || (name.includes("신지") && name.includes("완도"))) return BUS_STOPS.find(s => s.id === "STOP_JEONNAM_WANDO_SINJI") || BUS_STOPS[0];
    if (name.includes("법성포") || name.includes("법성")) return BUS_STOPS.find(s => s.id === "STOP_JEONNAM_BEOPSEONG") || BUS_STOPS[0];
    if (name.includes("영광") || name.includes("백수해안")) return BUS_STOPS.find(s => s.id === "STOP_JEONNAM_YEONGGWANG") || BUS_STOPS[0];
    if (name.includes("흑산") && name.includes("사리")) return BUS_STOPS.find(s => s.id === "STOP_JEONNAM_SHINAN_HEUKSAN_SARI") || BUS_STOPS[0];
    if (name.includes("흑산") || name.includes("예리항")) return BUS_STOPS.find(s => s.id === "STOP_JEONNAM_SHINAN_HEUKSAN_YERI") || BUS_STOPS[0];
    if (name.includes("자은") || name.includes("분계") || name.includes("1004뮤지엄")) return BUS_STOPS.find(s => s.id === "STOP_JEONNAM_SHINAN_JAEUN") || BUS_STOPS[0];
    if (name.includes("암태") || name.includes("천사대교") || name.includes("남강선착장")) return BUS_STOPS.find(s => s.id === "STOP_JEONNAM_SHINAN_AMTAE") || BUS_STOPS[0];
    if (name.includes("신안") || name.includes("압해")) return BUS_STOPS.find(s => s.id === "STOP_JEONNAM_SHINAN_APHAE") || BUS_STOPS[0];
    if (name.includes("벌교")) return BUS_STOPS.find(s => s.id === "STOP_JEONNAM_BEOLGYO") || BUS_STOPS[0];
    if (name.includes("남창")) return BUS_STOPS.find(s => s.id === "STOP_JEONNAM_NAMCHANG") || BUS_STOPS[0];
    // 제주권 정밀 분기
    if (name.includes("제주버스터미널") || name.includes("제주터미널")) return BUS_STOPS.find(s => s.id === "STOP_JEJU_TERM") || BUS_STOPS[0];
    if (name.includes("함덕")) return BUS_STOPS.find(s => s.id === "STOP_JEJU_HAMDEOK") || BUS_STOPS[0];
    if (name.includes("세화") || name.includes("구좌")) return BUS_STOPS.find(s => s.id === "STOP_JEJU_SEHWA") || BUS_STOPS[0];
    if (name.includes("표선")) return BUS_STOPS.find(s => s.id === "STOP_JEJU_PYOSEON") || BUS_STOPS[0];
    if (name.includes("애월")) return BUS_STOPS.find(s => s.id === "STOP_JEJU_AEWOL") || BUS_STOPS[0];
    if (name.includes("한림") || name.includes("협재")) return BUS_STOPS.find(s => s.id === "STOP_JEJU_HALLIM") || BUS_STOPS[0];
    if (name.includes("모슬포") || name.includes("운진항") || name.includes("대정")) return BUS_STOPS.find(s => s.id === "STOP_JEJU_MOSEULPO") || BUS_STOPS[0];
    if (name.includes("성판악") || name.includes("한라산")) return BUS_STOPS.find(s => s.id === "STOP_JEJU_SEONGPANAK") || BUS_STOPS[0];
    if (name.includes("성산일출봉") || name.includes("성산항") || name.includes("성산")) return BUS_STOPS.find(s => s.id === "STOP_JEJU_SEONGSAN") || BUS_STOPS[0];
    if (name.includes("중문")) return BUS_STOPS.find(s => s.id === "STOP_JEJU_JUNGMUN") || BUS_STOPS[0];
    if (name.includes("동문시장") || name.includes("관덕정")) return BUS_STOPS.find(s => s.id === "STOP_JEJU_DONGMUN") || BUS_STOPS[0];
    if (name.includes("세종충남대") || name.includes("충남대병원")) {
      return BUS_STOPS.find(s => s.id === "STOP_SEJONG_03") || BUS_STOPS[0];
    }
    if (name.includes("잠실역") || name.includes("롯데월드")) {
      return BUS_STOPS.find(s => s.id === "STOP_SEOUL_JAMSIL") || BUS_STOPS[0];
    }

    const partialMatch = BUS_STOPS.find(s =>
      s.name.toLowerCase().includes(name.toLowerCase()) ||
      (s.city && s.city.toLowerCase().includes(name.toLowerCase()))
    );
    if (partialMatch) return partialMatch;

    let approxLat = 37.5665;
    let approxLng = 126.9780;
    let city = name;

    // 세종 / 충청권
    if (name.includes("시흥사거리") || name.includes("시흥동")) { approxLat = 37.4532; approxLng = 126.9038; city = "서울특별시 금천구 시흥동"; }
    else if (name.includes("세종시청") || name.includes("보람동")) { approxLat = 36.4801; approxLng = 127.2890; city = "세종특별자치시 보람동"; }
    else if (name.includes("세종") || name.includes("아름") || name.includes("범지기") || name.includes("한누리대로")) { approxLat = 36.5050; approxLng = 127.2580; city = "세종특별자치시"; }
    else if (name.includes("조치원") || name.includes("오송")) { approxLat = 36.6015; approxLng = 127.2990; city = "세종/청주 오송"; }
    else if (name.includes("공주")) { approxLat = 36.4623; approxLng = 127.1264; city = "충청남도 공주시"; }
    else if (name.includes("청주") || name.includes("상당")) { approxLat = 36.6350; approxLng = 127.4900; city = "충청북도 청주시"; }
    else if (name.includes("증평")) { approxLat = 36.7850; approxLng = 127.5810; city = "충청북도 증평군"; }
    else if (name.includes("음성")) { approxLat = 36.9340; approxLng = 127.6900; city = "충청북도 음성군"; }
    else if (name.includes("충주") || name.includes("주덕")) { approxLat = 36.9804; approxLng = 127.9142; city = "충청북도 충주시"; }
    else if (name.includes("제천") || name.includes("백운") || name.includes("산척")) { approxLat = 37.1326; approxLng = 128.2052; city = "충청북도 제천시"; }
    else if (name.includes("단양") || name.includes("죽령") || name.includes("고수동굴")) { approxLat = 36.9845; approxLng = 128.3655; city = "충청북도 단양군"; }
    else if (name.includes("보은") || name.includes("속리산")) { approxLat = 36.4890; approxLng = 127.7340; city = "충청북도 보은군"; }
    else if (name.includes("옥천")) { approxLat = 36.3060; approxLng = 127.5710; city = "충청북도 옥천군"; }
    else if (name.includes("영동") || name.includes("추풍령")) { approxLat = 36.1750; approxLng = 127.7830; city = "충청북도 영동군"; }
    else if (name.includes("괴산")) { approxLat = 36.8150; approxLng = 127.7860; city = "충청북도 괴산군"; }

    // 경북 내륙 / 동해안
    else if (name.includes("청송") || name.includes("주왕산") || name.includes("상의리") || name.includes("달기약수")) { approxLat = 36.4020; approxLng = 129.1350; city = "경상북도 청송군"; }
    else if (name.includes("영주") || name.includes("풍기") || name.includes("소수서원")) { approxLat = 36.8057; approxLng = 128.6241; city = "경상북도 영주시"; }
    else if (name.includes("안동") || name.includes("하회마을") || name.includes("도산서원") || name.includes("길안")) { approxLat = 36.5684; approxLng = 128.7294; city = "경상북도 안동시"; }
    else if (name.includes("봉화") || name.includes("춘양") || name.includes("석포")) { approxLat = 36.8930; approxLng = 128.7320; city = "경상북도 봉화군"; }
    else if (name.includes("영양")) { approxLat = 36.6660; approxLng = 129.1120; city = "경상북도 영양군"; }
    else if (name.includes("영덕") || name.includes("강구") || name.includes("축산")) { approxLat = 36.4150; approxLng = 129.3650; city = "경상북도 영덕군"; }
    else if (name.includes("울진") || name.includes("후포") || name.includes("죽변")) { approxLat = 36.9930; approxLng = 129.4000; city = "경상북도 울진군"; }
    else if (name.includes("의성")) { approxLat = 36.3525; approxLng = 128.6970; city = "경상북도 의성군"; }
    else if (name.includes("군위")) { approxLat = 36.2420; approxLng = 128.5720; city = "대구광역시 군위군"; }
    else if (name.includes("김천")) { approxLat = 36.1398; approxLng = 128.1136; city = "경상북도 김천시"; }
    else if (name.includes("구미")) { approxLat = 36.1195; approxLng = 128.3444; city = "경상북도 구미시"; }
    else if (name.includes("포항")) { approxLat = 36.0124; approxLng = 129.3512; city = "경상북도 포항시"; }
    else if (name.includes("경주")) { approxLat = 35.8562; approxLng = 129.2247; city = "경상북도 경주시"; }

    // 강원권
    else if (name.includes("태백") || name.includes("황지") || name.includes("통리")) { approxLat = 37.1640; approxLng = 128.9850; city = "강원특별자치도 태백시"; }
    else if (name.includes("삼척") || name.includes("도계") || name.includes("임원")) { approxLat = 37.4498; approxLng = 129.1652; city = "강원특별자치도 삼척시"; }
    else if (name.includes("동해") || name.includes("묵호") || name.includes("추암")) { approxLat = 37.5247; approxLng = 129.1143; city = "강원특별자치도 동해시"; }
    else if (name.includes("강릉") || name.includes("주문진") || name.includes("정동진") || name.includes("안목")) { approxLat = 37.7519; approxLng = 128.8761; city = "강원특별자치도 강릉시"; }
    else if (name.includes("속초")) { approxLat = 38.2070; approxLng = 128.5918; city = "강원특별자치도 속초시"; }
    else if (name.includes("고성") && (name.includes("강원") || name.includes("간성") || name.includes("거진") || name.includes("통일전망대"))) { approxLat = 38.3800; approxLng = 128.4670; city = "강원특별자치도 고성군"; }
    else if (name.includes("양양")) { approxLat = 38.0754; approxLng = 128.6189; city = "강원특별자치도 양양군"; }
    else if (name.includes("원주")) { approxLat = 37.3441; approxLng = 127.9304; city = "강원특별자치도 원주시"; }
    else if (name.includes("춘천")) { approxLat = 37.8813; approxLng = 127.7298; city = "강원특별자치도 춘천시"; }
    else if (name.includes("정선") || name.includes("사북") || name.includes("고한")) { approxLat = 37.3800; approxLng = 128.6600; city = "강원특별자치도 정선군"; }
    else if (name.includes("영월")) { approxLat = 37.1830; approxLng = 128.4610; city = "강원특별자치도 영월군"; }
    else if (name.includes("평창") || name.includes("대관령") || name.includes("진부")) { approxLat = 37.3700; approxLng = 128.3900; city = "강원특별자치도 평창군"; }
    else if (name.includes("홍천")) { approxLat = 37.6970; approxLng = 127.8880; city = "강원특별자치도 홍천군"; }
    else if (name.includes("인제") || name.includes("원통")) { approxLat = 38.0690; approxLng = 128.1700; city = "강원특별자치도 인제군"; }

    // 경남 / 호남 / 수도권
    else if (name.includes("창원") || name.includes("마산") || name.includes("진해")) { approxLat = 35.2361; approxLng = 128.6558; city = "경상남도 창원시"; }
    else if (name.includes("진주")) { approxLat = 35.1872; approxLng = 128.0881; city = "경상남도 진주시"; }
    else if (name.includes("통영")) { approxLat = 34.8540; approxLng = 128.4330; city = "경상남도 통영시"; }
    else if (name.includes("거제")) { approxLat = 34.8800; approxLng = 128.6210; city = "경상남도 거제시"; }
    else if (name.includes("사천") || name.includes("삼천포")) { approxLat = 35.0030; approxLng = 128.0640; city = "경상남도 사천시"; }
    else if (name.includes("거창")) { approxLat = 35.6860; approxLng = 127.9090; city = "경상남도 거창군"; }
    else if (name.includes("함양")) { approxLat = 35.5200; approxLng = 127.7250; city = "경상남도 함양군"; }
    else if (name.includes("산청")) { approxLat = 35.4150; approxLng = 127.8730; city = "경상남도 산청군"; }
    else if (name.includes("합천")) { approxLat = 35.5660; approxLng = 128.1650; city = "경상남도 합천군"; }
    else if (name.includes("남해")) { approxLat = 34.8370; approxLng = 127.8920; city = "경상남도 남해군"; }
    else if (name.includes("하동")) { approxLat = 35.0670; approxLng = 127.7510; city = "경상남도 하동군"; }
    else if (name.includes("순천")) { approxLat = 34.9458; approxLng = 127.5032; city = "전라남도 순천시"; }
    else if (name.includes("여수")) { approxLat = 34.7604; approxLng = 127.6622; city = "전라남도 여수시"; }
    else if (name.includes("목포")) { approxLat = 34.8118; approxLng = 126.3922; city = "전라남도 목포시"; }
    else if (name.includes("광주")) { approxLat = 35.1595; approxLng = 126.8526; city = "광주광역시"; }
    else if (name.includes("전주")) { approxLat = 35.8242; approxLng = 127.1480; city = "전북특별자치도 전주시"; }
    else if (name.includes("익산")) { approxLat = 35.9483; approxLng = 126.9576; city = "전북특별자치도 익산시"; }
    else if (name.includes("군산")) { approxLat = 35.9676; approxLng = 126.7366; city = "전북특별자치도 군산시"; }
    else if (name.includes("부산")) { approxLat = 35.1796; approxLng = 129.0756; city = "부산광역시"; }
    else if (name.includes("대구")) { approxLat = 35.8714; approxLng = 128.6014; city = "대구광역시"; }
    else if (name.includes("대전")) { approxLat = 36.3504; approxLng = 127.3845; city = "대전광역시"; }
    else if (name.includes("울산")) { approxLat = 35.5384; approxLng = 129.3114; city = "울산광역시"; }
    else if (name.includes("인천")) { approxLat = 37.4563; approxLng = 126.7052; city = "인천광역시"; }
    else if (name.includes("수원")) { approxLat = 37.2636; approxLng = 127.0286; city = "경기도 수원시"; }
    else if (name.includes("평택")) { approxLat = 36.9921; approxLng = 127.1129; city = "경기도 평택시"; }
    else if (name.includes("천안")) { approxLat = 36.8151; approxLng = 127.1139; city = "충청남도 천안시"; }
    else if (name.includes("제주")) { approxLat = 33.4996; approxLng = 126.5312; city = "제주특별자치도"; }

    return BusRouteAutoUpdater.registerDynamicStopNode({ lat: approxLat, lng: approxLng, name }, city);
  }

  return null;
}
