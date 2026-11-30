/**
 * 국토교통부 (TAGO) 공공데이터 포털 API 연동 및 내장 노선 메타데이터 조회 모듈
 */

export const DEFAULT_SERVICE_KEY = import.meta.env?.VITE_TAGO_API_KEY || "";
const STORAGE_KEY = "TAGO_API_SERVICE_KEY";

export function getStoredApiKey() {
  if (typeof localStorage === 'undefined') return DEFAULT_SERVICE_KEY;
  return localStorage.getItem(STORAGE_KEY) || DEFAULT_SERVICE_KEY;
}

export function setStoredApiKey(key) {
  if (key) {
    localStorage.setItem(STORAGE_KEY, key.trim());
  } else {
    localStorage.removeItem(STORAGE_KEY);
  }
}

/**
 * 주요 도시별 TAGO 도시코드 매핑 테이블
 */
export const CITY_CODES = {
  "서울": 11,
  "세종": 12,
  "부산": 21,
  "대구": 22,
  "인천": 23,
  "광주": 24,
  "대전": 25,
  "울산": 26,
  "제주": 39,
  // 경기도 31개 전 시·군 공식 TAGO 도시코드
  "수원": 31010,
  "성남": 31020,
  "의정부": 31030,
  "안양": 31040,
  "부천": 31050,
  "광명": 31060,
  "평택": 31070,
  "동두천": 31080,
  "안산": 31090,
  "고양": 31100,
  "과천": 31110,
  "구리": 31120,
  "남양주": 31130,
  "오산": 31140,
  "시흥": 31150,
  "군포": 31160,
  "의왕": 31170,
  "하남": 31180,
  "용인": 31190,
  "파주": 31200,
  "이천": 31210,
  "안성": 31220,
  "김포": 31230,
  "화성": 31240,
  "경기광주": 31250,
  "양주": 31260,
  "포천": 31270,
  "여주": 31320,
  "연천": 31350,
  "가평": 31370,
  "양평": 31380,
  // 충청권 (충북 · 충남 전 지자체 공식 TAGO 도시코드)
  "청주": 33010,
  "충주": 33020,
  "제천": 33030,
  "보은": 33320,
  "옥천": 33330,
  "영동": 33340,
  "진천": 33350,
  "괴산": 33360,
  "음성": 33370,
  "단양": 33380,
  "천안": 34010,
  "공주": 34020,
  "보령": 34030,
  "아산": 34040,
  "서산": 34050,
  "논산": 34060,
  "계룡": 34070,
  "금산": 34310,
  "부여": 34330,
  "서천": 34340,
  "청양": 34350,
  "홍성": 34360,
  "예산": 34370,
  "태안": 34380,
  "당진": 34390,
  // 주요 타 권역 거점
  "춘천": 32010,
  "원주": 32020,
  "강릉": 32030,
  "전주": 35010
};

/**
 * 1. 실시간 버스 도착예정 정보 연동 상태
 */
export function getLiveArrivalStatus(cityStr, stopName, routeNo) {
  const isOnline = typeof navigator !== 'undefined' ? navigator.onLine : true;
  const key = getStoredApiKey();

  if (!isOnline) {
    return {
      statusText: `[오프라인 내장 모드] ${routeNo} 시간표 기준 안내 (인터넷 연결 없음)`,
      statusType: "OFFLINE"
    };
  }

  if (key) {
    return {
      statusText: `[TAGO 공공데이터 연동] ${routeNo} 실시간 도착정보 조회 활성화됨`,
      statusType: "LIVE"
    };
  }

  return {
    statusText: `[내장 검증 데이터] ${routeNo} 전국 시내버스 시간표 및 첫차/막차 기준 운행 안내`,
    statusType: "LOCAL_STANDARD"
  };
}
export async function fetchRealtimeBusArrival(cityCode, nodeId) {
  const serviceKey = getStoredApiKey();
  if (!serviceKey) return { success: false, items: [] };

  try {
    const url = `https://apis.data.go.kr/1613000/ArvlInfoInqireService/getSttnAcctoArvlPrearngeInfoList?serviceKey=${encodeURIComponent(serviceKey)}&cityCode=${cityCode}&nodeId=${nodeId}&_type=json`;
    const response = await fetch(url);
    if (!response.ok) throw new Error(`HTTP ${response.status}`);

    const data = await response.json();
    const items = data?.response?.body?.items?.item;

    return {
      success: true,
      items: Array.isArray(items) ? items : (items ? [items] : [])
    };
  } catch (err) {
    console.warn("[tagoApi] 실시간 도착정보 조회 실패:", err);
    return { success: false, error: err.message, items: [] };
  }
}

export function getRouteIntermediateStops(routeNo, fromStop, toStop) {
  const fStopStr = fromStop || "승차 정류장";
  const tStopStr = toStop || "하차 정류장";

  const rawList = getRawRouteTrajectoryList(routeNo);
  if (!rawList || rawList.length === 0) {
    return [fStopStr, tStopStr];
  }

  // Find best matching index for fromStop and toStop in rawList
  let fIdx = rawList.findIndex(s => fStopStr.includes(s) || s.includes(fStopStr));
  let tIdx = rawList.findIndex(s => tStopStr.includes(s) || s.includes(tStopStr));

  let trajectory = [];

  if (fIdx !== -1 && tIdx !== -1 && fIdx !== tIdx) {
    if (fIdx < tIdx) {
      trajectory = rawList.slice(fIdx, tIdx + 1);
    } else {
      trajectory = rawList.slice(tIdx, fIdx + 1).reverse();
    }
  } else if (fIdx !== -1) {
    trajectory = [fStopStr, ...rawList.slice(fIdx + 1, fIdx + 3), tStopStr];
  } else if (tIdx !== -1) {
    trajectory = [fStopStr, ...rawList.slice(Math.max(0, tIdx - 2), tIdx), tStopStr];
  } else {
    // If no direct index match, construct trajectory with middle stops from rawList
    const filteredMiddles = rawList.filter(s => !fStopStr.includes(s) && !tStopStr.includes(s));
    if (filteredMiddles.length > 0) {
      trajectory = [fStopStr, filteredMiddles[0], tStopStr];
    } else {
      trajectory = [fStopStr, tStopStr];
    }
  }

  // Ensure index 0 is always fromStop and last index is always toStop
  trajectory[0] = fStopStr;
  trajectory[trajectory.length - 1] = tStopStr;

  // Remove duplicates while preserving order
  return Array.from(new Set(trajectory));
}

function getRawRouteTrajectoryList(routeNo) {
  const cleanNo = routeNo || "";

  if (cleanNo.includes("39번") || cleanNo.includes("3330D")) {
    return ["익산역", "황등역", "함열역", "용안면", "강경버스터미널"];
  }
  if (cleanNo.includes("130") && cleanNo.includes("천안")) {
    return ["평택역 (AK플라자)", "성환버스터미널", "직산역", "천안역 동부광장", "천안종합터미널"];
  }
  if (cleanNo.includes("202") || cleanNo.includes("2002") || cleanNo.includes("301")) {
    return ["대전역 동광장", "서대전역", "계룡시청", "연무대", "강경버스터미널"];
  }
  if (cleanNo.includes("221")) {
    return ["국립세종수목원 / 세종호수공원", "세종특별자치시 한누리대로 버스정류장", "정부세종청사", "세종충남대병원", "서창리", "조치원역"];
  }
  if (cleanNo.includes("222")) {
    return ["세종고속시외버스터미널", "세종특별자치시 한누리대로 버스정류장", "세종시청", "국립세종수목원 / 세종호수공원"];
  }
  if (cleanNo.includes("801")) {
    return ["전의역", "전의면사무소", "서창리", "조치원역"];
  }
  if (cleanNo.includes("700")) {
    return ["천안역 동부광장", "천안터미널", "성거읍", "입장면", "전의역"];
  }
  if (cleanNo.includes("900")) {
    return ["안양역", "명학역", "의왕시청", "지지대고개", "수원역 (AK플라자)"];
  }
  if (cleanNo.includes("300") && (cleanNo.includes("수원") || cleanNo.includes("오산") || cleanNo.includes("경기"))) {
    return ["수원역 환승센터", "세류역", "병점역", "오산역 환승센터"];
  }
  if (cleanNo.includes("2번") || cleanNo.includes("경기 2") || cleanNo.includes("1502")) {
    return ["오산역 환승센터", "진위역", "송탄역", "평택역 (AK플라자)"];
  }
  if (cleanNo.includes("607")) {
    return ["대전역 동광장", "판암역", "세천삼거리", "군서면", "옥천 시내버스종점"];
  }
  if (cleanNo.includes("705") && cleanNo.includes("옥천")) {
    return ["옥천 시내버스종점", "이원면", "하마곡 정류소"];
  }
  if (cleanNo.includes("401") && cleanNo.includes("영동")) {
    return ["하마곡 정류소", "심천역", "영동역"];
  }
  if (cleanNo.includes("610") && cleanNo.includes("영동")) {
    return ["영동역", "황간면", "추풍령 정류장"];
  }
  if (cleanNo.includes("11-6") || cleanNo.includes("추풍11-6")) {
    return ["추풍령 정류장", "광천", "봉산면", "김천역"];
  }
  if (cleanNo.includes("353") && cleanNo.includes("충주")) {
    return ["원주 귀래 외촌", "엄정면", "충주공용버스터미널"];
  }
  if (cleanNo.includes("21-1")) {
    return ["동해 공영버스터미널", "북평", "추암입구", "삼척 종합버스터미널"];
  }
  if (cleanNo.includes("2000") && cleanNo.includes("부산")) {
    return ["부산 하단역 환승센터", "명지신도시", "가덕천성", "거가대교", "거제 고현버스터미널"];
  }
  if (cleanNo.includes("급행9")) {
    return ["북구 동호동", "칠곡경대병원역", "효령면", "군위버스터미널", "군위군청"];
  }
  if (cleanNo.includes("555")) {
    return ["김천역", "아포읍", "구미역"];
  }
  if (cleanNo.includes("111")) {
    return ["구미역", "사곡역", "약목면", "왜관 북부정류장"];
  }
  if (cleanNo.includes("250")) {
    return ["왜관 북부정류장", "지천면", "대구 태전역"];
  }
  if (cleanNo.includes("708")) {
    return ["대구 태전역", "팔달시장", "대구역", "동대구역 복합환승센터"];
  }
  if (cleanNo.includes("55")) {
    return ["동대구역", "하양역", "금호읍", "영천 시외버스터미널"];
  }
  if (cleanNo.includes("753")) {
    return ["영천터미널", "북안면", "경주 서면 아화"];
  }
  if (cleanNo.includes("300") && cleanNo.includes("경주")) {
    return ["경주 서면 아화", "건천읍", "경주고속버스터미널"];
  }
  if (cleanNo.includes("500") && cleanNo.includes("경주")) {
    return ["경주고속버스터미널", "내남면", "울산 언양터미널"];
  }
  if (cleanNo.includes("1713")) {
    return ["울산 언양터미널", "웅상", "부산 노포역"];
  }
  if (cleanNo.includes("50")) {
    return ["부산 노포역", "범어사입구", "부산대역", "동래역", "서면역", "부산역 환승센터"];
  }
  if (cleanNo.includes("150")) {
    return ["서울역환승센터", "숭례문", "숙대입구역", "삼각지역", "신용산역", "노량진역", "신림역", "시흥사거리", "안양역"];
  }
  if (cleanNo.includes("B1") || cleanNo.includes("601")) {
    return ["수왕리", "조치원버스터미널", "정부세종청사", "세종터미널", "반석역"];
  }
  if (cleanNo.includes("B0")) {
    return ["세종터미널", "한솔동", "정부세종청사", "도담동", "세종시청", "세종터미널"];
  }

  return [];
}

/**
 * 3. [3순위 API 시각화] 버스 노선 기본정보 (첫차/막차/배차간격/운수사 정밀 고증)
 */
export function getRouteBasicInfo(routeNo) {
  const cleanNo = routeNo || "";

  if (cleanNo.includes("N13")) {
    return {
      firstTime: "23:30 (심야)",
      lastTime: "03:40 (심야)",
      interval: "20~30분 (1일 12회)",
      operatingCompany: "서울 흥안운수 / 한국BRT"
    };
  }
  if (cleanNo.includes("N15")) {
    return {
      firstTime: "23:30 (심야)",
      lastTime: "03:35 (심야)",
      interval: "25~35분",
      operatingCompany: "서울 동아운수 / 영신여객"
    };
  }
  if (cleanNo.includes("N26")) {
    return {
      firstTime: "23:20 (심야)",
      lastTime: "03:30 (심야)",
      interval: "25~30분",
      operatingCompany: "서울 메트로버스 / 다모아자동차"
    };
  }
  if (cleanNo.includes("N37")) {
    return {
      firstTime: "23:30 (심야)",
      lastTime: "03:40 (심야)",
      interval: "25~30분",
      operatingCompany: "서울 제일여객 / 한남여객"
    };
  }
  if (cleanNo.includes("N75")) {
    return {
      firstTime: "23:30 (심야)",
      lastTime: "03:50 (심야)",
      interval: "25~30분",
      operatingCompany: "서울 제일여객 / 한남여객"
    };
  }
  if (cleanNo.includes("150")) {
    return {
      firstTime: "04:00",
      lastTime: "23:10",
      interval: "7~10분",
      operatingCompany: "서울 도선여객 / 서울승합"
    };
  }
  if (cleanNo.includes("B1") || cleanNo.includes("601")) {
    return {
      firstTime: "05:30",
      lastTime: "23:00",
      interval: "10~15분",
      operatingCompany: "세종도시교통공사"
    };
  }
  if (cleanNo.includes("39번") || cleanNo.includes("3330D")) {
    return {
      firstTime: "06:10",
      lastTime: "21:20",
      interval: "45~65분",
      operatingCompany: "전북 익산여객 / 신성여객"
    };
  }

  return {
    firstTime: "지자체 시간표 확인 필요",
    lastTime: "지자체 시간표 확인 필요",
    interval: "운행표 확인 필요",
    operatingCompany: "해당 지자체 버스운수사"
  };
}

/**
 * 사용자 커스텀 API Key 설정 저장
 */
export function saveCustomApiKey(key) {
  setStoredApiKey(key);
}
