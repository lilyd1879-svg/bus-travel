/**
 * 국토교통부 (TAGO) 공공데이터 포털 API 연동 및 내장 노선 메타데이터 조회 모듈
 */

// 프로덕션 번들(GitHub Pages 공개 배포)에 개인 API 키가 인라인 유출되지 않도록 DEV 환경에서만 .env.local 키 사용
export const DEFAULT_SERVICE_KEY = import.meta.env?.DEV ? (import.meta.env?.VITE_TAGO_API_KEY || "") : "";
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
  // 영남권 (경북 22시군 · 경남 18시군 공식 TAGO 도시코드)
  "포항": 37010,
  "경주": 37020,
  "김천": 37030,
  "안동": 37040,
  "구미": 37050,
  "영주": 37060,
  "영천": 37070,
  "상주": 37080,
  "문경": 37090,
  "경산": 37100,
  "의성": 37320,
  "청송": 37330,
  "영양": 37340,
  "영덕": 37350,
  "청도": 37360,
  "고령": 37370,
  "성주": 37380,
  "칠곡": 37390,
  "예천": 37400,
  "봉화": 37410,
  "울진": 37420,
  "울릉": 37430,
  "창원": 38010,
  "진주": 38030,
  "통영": 38050,
  "사천": 38060,
  "김해": 38070,
  "밀양": 38080,
  "거제": 38090,
  "양산": 38100,
  "의령": 38310,
  "함안": 38320,
  "창녕": 38330,
  "경남고성": 38340,
  "남해": 38350,
  "하동": 38360,
  "산청": 38370,
  "함양": 38380,
  "거창": 38390,
  "합천": 38400,
  // 강원권 (강원특별자치도 18개 시·군 공식 TAGO/행정표준 도시코드)
  "춘천": 32010,
  "원주": 32020,
  "강릉": 32030,
  "동해": 32040,
  "태백": 32050,
  "속초": 32060,
  "삼척": 32070,
  "홍천": 32310,
  "횡성": 32020, // TAGO 공식 32020(원주시/횡성군 통합), 행정표준 32320
  "영월": 32330,
  "평창": 32340,
  "정선": 32350,
  "철원": 32360,
  "화천": 32370,
  "양구": 32380,
  "인제": 32390,
  "강원고성": 32400,
  "양양": 32410,
  // 호남권 (전북 14시군 · 전남 22시군 공식 TAGO/행정표준 도시코드, 광주 24는 상단 정의)
  "전주": 35010,
  "군산": 35020,
  "익산": 35030,
  "정읍": 35040,
  "남원": 35050,
  "김제": 35060,
  "완주": 35010, // TAGO 공식 전주·완주 통합 35010, 행정표준 35310
  "진안": 35320,
  "무주": 35330,
  "장수": 35340,
  "임실": 35350,
  "순창": 35360,
  "고창": 35370,
  "부안": 35380,
  "목포": 36010,
  "여수": 36020,
  "순천": 36030,
  "나주": 36040,
  "광양": 36060,
  "담양": 36310,
  "곡성": 36320,
  "구례": 36330,
  "고흥": 36350,
  "보성": 36360,
  "화순": 36370,
  "장흥": 36380,
  "강진": 36390,
  "해남": 36400,
  "영암": 36410,
  "무안": 36420,
  "함평": 36430,
  "영광": 36440,
  "장성": 36450,
  "완도": 36460,
  "진도": 36470,
  "신안": 36480,
  // 제주권 (제주시 · 서귀포시 전역 통합 TAGO 코드 39)
  "제주시": 39,
  "서귀포": 39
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

const tagoRouteStopsCache = new Map();

/**
 * 세그먼트의 도시명과 노선명에서 TAGO 공식 도시코드(cityCode)와 순수 버스번호 추출
 * (서울특별시 11은 TAGO 버스노선정보 미지원으로 null 반환하여 내장 경유지 사용)
 */
export function resolveTagoCityAndRouteNo(operatingCity, routeNo) {
  if (!routeNo) return null;
  const primaryRoute = routeNo.split(/\s+\/\s+|\s+→\s+/)[0].trim();

  // 버스 번호 추출 (예: "대전 607번 (대전-옥천)" -> "607", "김천 555-1번" -> "555-1", "대전 B1번" -> "B1")
  const numMatch = primaryRoute.match(/([A-Z]?\d+(?:-\d+)?)\s*번?/i);
  if (!numMatch) return null;
  const cleanRouteNo = numMatch[1].toUpperCase();

  // 1순위: 노선명 자체에 명시된 도시 접두사 우선 매칭 (예: "대전 B1번 BRT" -> 대전 25)
  let matchedCityCode = null;
  const sortedKeys = Object.keys(CITY_CODES).sort((a, b) => b.length - a.length);
  for (const cityKey of sortedKeys) {
    if (cityKey === "서울") continue;
    if (primaryRoute.includes(cityKey)) {
      matchedCityCode = CITY_CODES[cityKey];
      break;
    }
  }

  // 2순위: 노선명에 도시명이 없으면 operatingCity에서 매칭
  if (!matchedCityCode) {
    const cityText = operatingCity || "";
    for (const cityKey of sortedKeys) {
      if (cityKey === "서울") continue;
      if (cityText.includes(cityKey)) {
        matchedCityCode = CITY_CODES[cityKey];
        break;
      }
    }
  }

  if (!matchedCityCode || matchedCityCode === 11) return null;
  return { cityCode: matchedCityCode, routeNo: cleanRouteNo };
}

function approxDistSq(lat1, lng1, lat2, lng2) {
  const dLat = lat1 - lat2;
  const dLng = (lng1 - lng2) * 0.8;
  return dLat * dLat + dLng * dLng;
}

/**
 * 국토교통부 TAGO BusRouteInfoInqireService 공식 API로 노선별 실제 경유 정류소 좌표열 조회
 * 1) /getRouteNoList 로 공식 routeid 조회
 * 2) /getRouteAcctoThrghSttnList 로 전체 경유 정류소(nodenm, gpslati, gpslong) 조회
 * 3) 승차(fromCoords) ~ 하차(toCoords) 구간만 정확히 슬라이싱하여 반환
 */
export async function fetchTagoOfficialSegmentStops(seg, signal, explicitKey = null) {
  const serviceKey = explicitKey || getStoredApiKey();
  if (!serviceKey || !seg || seg.isWalk || seg.busType === '도보') return null;

  const resolved = resolveTagoCityAndRouteNo(seg.operatingCity, seg.routeNo);
  if (!resolved) return null;

  const { cityCode, routeNo } = resolved;
  const cacheKey = `${cityCode}:${routeNo}`;

  let allStops = tagoRouteStopsCache.get(cacheKey);

  if (!allStops) {
    try {
      const listUrl = `https://apis.data.go.kr/1613000/BusRouteInfoInqireService/getRouteNoList?serviceKey=${encodeURIComponent(serviceKey)}&cityCode=${cityCode}&routeNo=${encodeURIComponent(routeNo)}&_type=json&numOfRows=15`;
      const r1 = await fetch(listUrl, { signal });
      if (!r1.ok) return null;
      const d1 = await r1.json();
      const rawRoutes = d1?.response?.body?.items?.item;
      const routeList = Array.isArray(rawRoutes) ? rawRoutes : (rawRoutes ? [rawRoutes] : []);
      if (routeList.length === 0) return null;

      // 정확히 번호가 일치하는 노선 우선 선택
      const exactRoute = routeList.find((r) => String(r.routeno).toUpperCase() === routeNo) || routeList[0];
      if (!exactRoute?.routeid) return null;

      const stopsUrl = `https://apis.data.go.kr/1613000/BusRouteInfoInqireService/getRouteAcctoThrghSttnList?serviceKey=${encodeURIComponent(serviceKey)}&cityCode=${cityCode}&routeId=${encodeURIComponent(exactRoute.routeid)}&_type=json&numOfRows=300`;
      const r2 = await fetch(stopsUrl, { signal });
      if (!r2.ok) return null;
      const d2 = await r2.json();
      const rawStops = d2?.response?.body?.items?.item;
      const stopsArr = Array.isArray(rawStops) ? rawStops : (rawStops ? [rawStops] : []);

      allStops = stopsArr
        .map((s) => ({
          name: s.nodenm || '',
          lat: Number(s.gpslati),
          lng: Number(s.gpslong),
          ord: Number(s.nodeord) || 0
        }))
        .filter((s) => Number.isFinite(s.lat) && Number.isFinite(s.lng) && s.lat > 32 && s.lat < 40)
        .sort((a, b) => a.ord - b.ord);

      if (allStops.length < 2) return null;
      tagoRouteStopsCache.set(cacheKey, allStops);
    } catch (err) {
      if (err?.name === 'AbortError') throw err;
      return null;
    }
  }

  const fromCoords = seg.fromCoords;
  const toCoords = seg.toCoords;
  if (!Array.isArray(fromCoords) || !Array.isArray(toCoords)) return null;

  // 왕복 노선 내에서 fromCoords -> toCoords 순방향(startIdx < endIdx)으로 가장 가까운 쌍 찾기
  let bestStart = -1;
  let bestEnd = -1;
  let bestScore = Infinity;

  // 출발 후보(2.5km 이내) & 도착 후보(2.5km 이내)
  const MAX_DIST_SQ = 0.025 * 0.025; // ~2.5km
  const startCandidates = [];
  const endCandidates = [];

  allStops.forEach((s, idx) => {
    const dS = approxDistSq(s.lat, s.lng, fromCoords[0], fromCoords[1]);
    const dE = approxDistSq(s.lat, s.lng, toCoords[0], toCoords[1]);
    if (dS <= MAX_DIST_SQ) startCandidates.push({ idx, d: dS });
    if (dE <= MAX_DIST_SQ) endCandidates.push({ idx, d: dE });
  });

  for (const sc of startCandidates) {
    for (const ec of endCandidates) {
      if (sc.idx < ec.idx) {
        const score = sc.d + ec.d;
        if (score < bestScore) {
          bestScore = score;
          bestStart = sc.idx;
          bestEnd = ec.idx;
        }
      }
    }
  }

  // 순방향 쌍이 없으면 역방향 허용 후 뒤집기
  let reversed = false;
  if (bestStart === -1 || bestEnd === -1) {
    for (const sc of startCandidates) {
      for (const ec of endCandidates) {
        if (sc.idx > ec.idx) {
          const score = sc.d + ec.d;
          if (score < bestScore) {
            bestScore = score;
            bestStart = ec.idx;
            bestEnd = sc.idx;
            reversed = true;
          }
        }
      }
    }
  }

  if (bestStart === -1 || bestEnd === -1 || bestEnd - bestStart < 1) return null;

  let sliced = allStops.slice(bestStart, bestEnd + 1);
  if (reversed) sliced = sliced.reverse();

  return sliced;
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
    // 출발지·도착지 어느 쪽과도 일치하지 않는 타 지역 노선 오매칭 방지
    return [fStopStr, tStopStr];
  }

  // Ensure index 0 is always fromStop and last index is always toStop
  trajectory[0] = fStopStr;
  trajectory[trajectory.length - 1] = tStopStr;

  // Remove duplicates while preserving order
  return Array.from(new Set(trajectory));
}

function hasExactBusNumber(text, numStr) {
  const escaped = numStr.replace(/[.*+?^${}()|[\]\\]/g, '\\$&');
  return new RegExp(`(?:^|[^\\d-])${escaped}(?:번|\\b|[^\\d-]|$)`).test(text);
}

function getRawRouteTrajectoryList(routeNo) {
  const cleanNo = routeNo || "";

  if ((cleanNo.includes("익산") && hasExactBusNumber(cleanNo, "39")) || cleanNo.includes("3330D")) {
    return ["익산역", "황등역", "함열역", "용안면", "강경버스터미널"];
  }
  if (cleanNo.includes("천안") && hasExactBusNumber(cleanNo, "130")) {
    return ["평택역 (AK플라자)", "성환버스터미널", "직산역", "천안역 동부광장", "천안종합터미널"];
  }
  if (cleanNo.includes("대전") && hasExactBusNumber(cleanNo, "202")) {
    return ["대전역 동광장", "서대전역", "계룡역.엄사네거리"];
  }
  if (cleanNo.includes("논산") && (hasExactBusNumber(cleanNo, "303") || hasExactBusNumber(cleanNo, "305"))) {
    return ["계룡역.엄사네거리", "연산", "논산역.논산시내버스터미널"];
  }
  if (cleanNo.includes("논산") && hasExactBusNumber(cleanNo, "101")) {
    return ["논산역.논산시내버스터미널", "채운면", "강경버스터미널"];
  }
  if (cleanNo.includes("세종") && hasExactBusNumber(cleanNo, "221")) {
    return ["국립세종수목원 / 세종호수공원", "세종특별자치시 한누리대로 버스정류장", "정부세종청사", "세종충남대병원", "서창리", "조치원역"];
  }
  if (cleanNo.includes("세종") && hasExactBusNumber(cleanNo, "222")) {
    return ["세종고속시외버스터미널", "세종특별자치시 한누리대로 버스정류장", "세종시청", "국립세종수목원 / 세종호수공원"];
  }
  if (cleanNo.includes("세종") && hasExactBusNumber(cleanNo, "801")) {
    return ["전의역", "전의면사무소", "서창리", "조치원역"];
  }
  if (cleanNo.includes("천안") && hasExactBusNumber(cleanNo, "700")) {
    return ["천안역 동부광장", "천안터미널", "성거읍", "입장면", "전의역"];
  }
  if ((cleanNo.includes("수원") || cleanNo.includes("경기")) && hasExactBusNumber(cleanNo, "900")) {
    return ["안양역", "명학역", "의왕시청", "지지대고개", "수원역 (AK플라자)"];
  }
  if ((cleanNo.includes("수원") || cleanNo.includes("오산") || cleanNo.includes("경기")) && hasExactBusNumber(cleanNo, "300")) {
    return ["수원역 환승센터", "세류역", "병점역", "오산역 환승센터"];
  }
  if (cleanNo.includes("경기 2") || hasExactBusNumber(cleanNo, "1502")) {
    return ["오산역 환승센터", "진위역", "송탄역", "평택역 (AK플라자)"];
  }
  if (cleanNo.includes("대전") && hasExactBusNumber(cleanNo, "607")) {
    return ["대전역 동광장", "판암역", "세천삼거리", "군서면", "옥천 시내버스종점"];
  }
  if (cleanNo.includes("옥천") && hasExactBusNumber(cleanNo, "705")) {
    return ["옥천 시내버스종점", "이원면", "하마곡 정류소"];
  }
  if (cleanNo.includes("영동") && hasExactBusNumber(cleanNo, "401")) {
    return ["하마곡 정류소", "심천역", "영동역"];
  }
  if (cleanNo.includes("영동") && hasExactBusNumber(cleanNo, "610")) {
    return ["영동역", "황간면", "추풍령 정류장"];
  }
  if (cleanNo.includes("11-6") || cleanNo.includes("추풍11-6")) {
    return ["추풍령 정류장", "광천", "봉산면", "김천역"];
  }
  if (cleanNo.includes("충주") && hasExactBusNumber(cleanNo, "353")) {
    return ["원주 귀래 외촌", "엄정면", "충주공용버스터미널"];
  }
  if ((cleanNo.includes("동해") || cleanNo.includes("삼척")) && cleanNo.includes("21-1")) {
    return ["동해 공영버스터미널", "북평", "추암입구", "삼척 종합버스터미널"];
  }
  if (cleanNo.includes("부산") && hasExactBusNumber(cleanNo, "2000")) {
    return ["부산 하단역 환승센터", "명지신도시", "가덕천성", "거가대교", "거제 고현버스터미널"];
  }
  if (cleanNo.includes("급행9")) {
    return ["북구 동호동", "칠곡경대병원역", "효령면", "군위버스터미널", "군위군청"];
  }
  if ((cleanNo.includes("김천") || cleanNo.includes("구미")) && (hasExactBusNumber(cleanNo, "555-1") || hasExactBusNumber(cleanNo, "555"))) {
    return ["김천역", "아포읍", "구미역"];
  }
  if ((cleanNo.includes("구미") || cleanNo.includes("칠곡")) && hasExactBusNumber(cleanNo, "111")) {
    return ["구미역", "사곡역", "약목면", "왜관 북부정류장"];
  }
  if ((cleanNo.includes("칠곡") || cleanNo.includes("성주")) && hasExactBusNumber(cleanNo, "250")) {
    return ["왜관 북부정류장", "지천면", "대구 태전역"];
  }
  if (cleanNo.includes("대구") && hasExactBusNumber(cleanNo, "708")) {
    return ["대구 태전역", "팔달시장", "대구역", "동대구역 복합환승센터"];
  }
  if ((cleanNo.includes("대구") || cleanNo.includes("영천")) && hasExactBusNumber(cleanNo, "55")) {
    return ["동대구역", "하양역", "금호읍", "영천 시외버스터미널"];
  }
  if (cleanNo.includes("영천") && hasExactBusNumber(cleanNo, "753")) {
    return ["영천터미널", "북안면", "경주 서면 아화"];
  }
  if (cleanNo.includes("경주") && hasExactBusNumber(cleanNo, "300")) {
    return ["경주 서면 아화", "건천읍", "경주고속버스터미널"];
  }
  if (cleanNo.includes("경주") && hasExactBusNumber(cleanNo, "500")) {
    return ["경주고속버스터미널", "내남면", "울산 봉계 정류장"];
  }
  if (cleanNo.includes("울산") && hasExactBusNumber(cleanNo, "313")) {
    return ["울산 봉계 정류장", "두서면", "언양임시공용버스터미널"];
  }
  if (cleanNo.includes("울산") && (hasExactBusNumber(cleanNo, "1127") || cleanNo.includes("2100"))) {
    return ["울산 롯데백화점.삼산동", "공업탑", "웅촌", "웅상", "부산 노포역"];
  }
  if (cleanNo.includes("울산") && hasExactBusNumber(cleanNo, "1713")) {
    return ["언양임시공용버스터미널", "신복환승센터", "공업탑", "울산 롯데백화점.삼산동"];
  }
  if (cleanNo.includes("서울") && hasExactBusNumber(cleanNo, "150")) {
    return ["서울역 (버스환승센터)", "숭례문", "숙대입구역", "삼각지역", "신용산역", "노량진역", "신림역", "시흥사거리"];
  }
  if (cleanNo.includes("안성") && hasExactBusNumber(cleanNo, "4401")) {
    return ["강남역", "양재역", "공도", "한경국립대학교", "안성종합버스터미널"];
  }
  if (cleanNo.includes("청주") && hasExactBusNumber(cleanNo, "711")) {
    return ["진천종합버스터미널", "오창", "율량동", "청주 상당산성.육거리시장"];
  }
  if (cleanNo.includes("청주") && hasExactBusNumber(cleanNo, "211")) {
    return ["청주 상당산성.육거리시장", "낭성면", "미원터미널"];
  }
  if (cleanNo.includes("보은") && hasExactBusNumber(cleanNo, "410")) {
    return ["보은버스터미널", "마로면", "청산버스터미널"];
  }
  if (cleanNo.includes("영동") && hasExactBusNumber(cleanNo, "510")) {
    return ["청산버스터미널", "용산면", "영동역"];
  }
  if (cleanNo.includes("부산") && hasExactBusNumber(cleanNo, "50")) {
    return ["부산 노포역", "범어사입구", "부산대역", "부산 동래역"];
  }
  if (cleanNo.includes("부산") && hasExactBusNumber(cleanNo, "43")) {
    return ["부산 동래역", "교대역", "서면역", "부산역"];
  }
  if ((cleanNo.includes("세종") || cleanNo.includes("대전")) && cleanNo.includes("B1")) {
    return [
      "오송역", "도담동", "정부세종청사", "다정동", "한솔동",
      "세종고속시외버스터미널 (시내버스)", "세종시청", "소담동",
      "한국개발연구원(KDI)", "국제과학비즈니스벨트", "대덕산업단지",
      "오정농수산시장", "한남오거리(BRT)", "대덕구청", "대전역 동광장"
    ];
  }
  if ((cleanNo.includes("세종") || cleanNo.includes("대전")) && hasExactBusNumber(cleanNo, "601")) {
    return ["조치원역", "정부세종청사", "세종고속시외버스터미널 (시내버스)"];
  }
  if (cleanNo.includes("세종") && cleanNo.includes("B0")) {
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
