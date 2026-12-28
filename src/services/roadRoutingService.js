import { BUS_STOPS } from '../data/busStops.js';
import { getRouteIntermediateStops, getStoredApiKey, fetchTagoOfficialSegmentStops } from '../engine/tagoApi.js';
import { calculateDistanceKm } from '../utils/geoUtils.js';

const OSRM_BASE_URL = 'https://router.project-osrm.org/route/v1/driving';
const CACHE_STORAGE_KEY = 'KOREA_CITYBUS_ROAD_CACHE_V2';
const MAX_LOCAL_CACHE_ENTRIES = 120;
const MAX_WAYPOINTS_PER_REQUEST = 25;

// 주요 시내버스 노선 중간 경유 정류장 실제 좌표 (고속도로 이탈 방지 및 실제 국도/시내도로 추종)
const INTERMEDIATE_STOP_COORDS = {
  // 수도권 (1번 국도 / 시흥대로 / 경수대로)
  '숭례문': [37.5599, 126.9753],
  '숙대입구역': [37.5446, 126.9721],
  '삼각지역': [37.5347, 126.9731],
  '신용산역': [37.5292, 126.9679],
  '노량진역': [37.5133, 126.9424],
  '신림역': [37.4842, 126.9297],
  '시흥사거리': [37.4532, 126.9038],
  '명학역': [37.3847, 126.9355],
  '의왕시청': [37.3449, 126.9683],
  '지지대고개': [37.3268, 126.9885],
  '세류역': [37.2452, 127.0132],
  '병점역': [37.2073, 127.0332],
  '진위역': [37.1095, 127.0623],
  '송탄역': [37.0757, 127.0543],

  // 충청권 (1번 국도 / 4번 국도)
  '직산역': [36.8705, 127.1438],
  '천안종합터미널': [36.8195, 127.1566],
  '천안터미널': [36.8195, 127.1566],
  '성거읍': [36.8712, 127.2043],
  '입장면': [36.9125, 127.2168],
  '전의면사무소': [36.6805, 127.2035],
  '서창리': [36.6135, 127.2896],
  '수왕리': [36.6258, 127.2951],
  '조치원버스터미널': [36.6022, 127.2989],
  '반석역': [36.3921, 127.3143],
  '세종시청': [36.478752, 127.288994],
  '소담동': [36.482643, 127.297516],
  '한국개발연구원(KDI)': [36.481045, 127.30786],
  '국제과학비즈니스벨트': [36.46709, 127.3649],
  '대덕산업단지': [36.437763, 127.39641],
  '오정농수산시장': [36.358673, 127.40468],
  '한남오거리(BRT)': [36.349724, 127.4144],
  '대덕구청': [36.346073, 127.418785],
  '서대전역': [36.3227, 127.4040],
  '계룡시청': [36.2745, 127.2487],
  '연무대': [36.1225, 127.0994],
  '판암역': [36.3168, 127.4582],
  '세천삼거리': [36.3175, 127.4955],
  '군서면': [36.2895, 127.5471],
  '이원면': [36.2358, 127.6245],
  '하마곡': [36.2248, 127.6692],
  '심천역': [36.2121, 127.7163],
  '황간면': [36.2248, 127.9022],

  // 영남권 (4번 국도 / 7번 국도 / 35번 국도)
  '광천': [36.1785, 128.0278],
  '봉산면': [36.1520, 128.0558],
  '아포읍': [36.1538, 128.2345],
  '사곡역': [36.0928, 128.3568],
  '약목면': [36.0345, 128.3688],
  '지천면': [35.9652, 128.4775],
  '팔달시장': [35.8902, 128.5675],
  '대구역': [35.8761, 128.5961],
  '하양역': [35.9125, 128.8178],
  '금호읍': [35.9325, 128.8758],
  '북안면': [35.9255, 129.0135],
  '건천읍': [35.8535, 129.1008],
  '내남면': [35.7525, 129.1885],
  '두서면': [35.6352, 129.1628],
  '신복환승센터': [35.5458, 129.2612],
  '공업탑': [35.5326, 129.3075],
  '웅촌': [35.4682, 129.2045],
  '웅상': [35.4085, 129.1525],
  '범어사입구': [35.2731, 129.0925],
  '부산대역': [35.2297, 129.0894],
  '동래역': [35.2055, 129.0785],
  '교대역': [35.1960, 129.0801],
  '서면역': [35.1578, 129.0591],
  '양재역': [37.4841, 127.0341],
  '공도': [36.9975, 127.1712],
  '한경국립대학교': [37.0118, 127.2642],
  '오창': [36.7128, 127.4342],
  '율량동': [36.6665, 127.4952],
  '낭성면': [36.6185, 127.5892],
  '마로면': [36.4255, 127.7985],
  '용산면': [36.2565, 127.7872],
  '부산 하단역': [35.1062, 128.9668],
  '명지신도시': [35.0938, 128.9182],
  '가덕천성': [35.0252, 128.8155],
  '거가대교': [35.0135, 128.7582],
  '칠곡경대병원역': [35.9554, 128.5638],
  '효령면': [36.1438, 128.6042],

  // 강원 / 충북 / 호남
  '엄정면': [37.0975, 127.9348],
  '북평': [37.4922, 129.1245],
  '추암입구': [37.4768, 129.1528],
  '황등역': [36.0085, 126.9532],
  '함열역': [36.0772, 126.9552],
  '용안면': [36.1195, 126.9682]
};

const memoryCache = new Map();
let localCacheLoaded = false;

function loadLocalCacheOnce() {
  if (localCacheLoaded || typeof localStorage === 'undefined') return;
  localCacheLoaded = true;
  try {
    const raw = localStorage.getItem(CACHE_STORAGE_KEY);
    if (!raw) return;
    const parsed = JSON.parse(raw);
    if (parsed && typeof parsed === 'object') {
      Object.entries(parsed).forEach(([k, v]) => {
        if (Array.isArray(v) && v.length >= 2) {
          memoryCache.set(k, v);
        }
      });
    }
  } catch {
    // ignore storage errors
  }
}

function persistLocalCache() {
  if (typeof localStorage === 'undefined') return;
  try {
    const entries = Array.from(memoryCache.entries()).slice(-MAX_LOCAL_CACHE_ENTRIES);
    const obj = {};
    entries.forEach(([k, v]) => {
      obj[k] = v;
    });
    localStorage.setItem(CACHE_STORAGE_KEY, JSON.stringify(obj));
  } catch {
    // ignore quota errors
  }
}

function isValidCoord(c) {
  return Array.isArray(c) && c.length === 2 && Number.isFinite(c[0]) && Number.isFinite(c[1]);
}

function coordKey(coordsList) {
  return coordsList
    .map(([lat, lng]) => `${lat.toFixed(4)},${lng.toFixed(4)}`)
    .join(';');
}

function resolveStopNameToCoords(stopName) {
  if (!stopName) return null;
  const clean = stopName.trim();

  if (INTERMEDIATE_STOP_COORDS[clean]) {
    return INTERMEDIATE_STOP_COORDS[clean];
  }

  for (const [key, coords] of Object.entries(INTERMEDIATE_STOP_COORDS)) {
    if (clean.includes(key) || key.includes(clean)) {
      return coords;
    }
  }

  const matchedStop = BUS_STOPS.find(
    (s) => s.name === clean || (clean.length >= 4 && s.name.includes(clean))
  );
  if (matchedStop && Number.isFinite(matchedStop.lat) && Number.isFinite(matchedStop.lng)) {
    return [matchedStop.lat, matchedStop.lng];
  }

  return null;
}

function isSameStopLabel(a, b) {
  if (!a || !b) return false;
  const norm = (str) => str.replace(/\(.*?\)|버스정류장|정류장|정류소|시외버스터미널|고속버스터미널|버스터미널|터미널|환승센터|환승|임시공용|공용|시내버스|앞/g, '').replace(/[.\s]/g, '');
  const na = norm(a);
  const nb = norm(b);
  if (!na || !nb) return false;
  return na === nb || (na.length >= 2 && nb.includes(na)) || (nb.length >= 2 && na.includes(nb));
}

/**
 * 세그먼트의 실제 경유 정류장(출발 -> 중간 경유지 -> 도착) 좌표 체인 구성
 * 출발~도착 직선거리 대비 과도하게 벗어나는 오매칭 경유지는 자동 제외
 */
export function buildSegmentWaypoints(seg) {
  const fromCoords = isValidCoord(seg?.fromCoords) ? seg.fromCoords : null;
  const toCoords = isValidCoord(seg?.toCoords) ? seg.toCoords : null;

  if (!fromCoords || !toCoords) {
    return [];
  }

  const waypoints = [
    { name: seg.fromStop || '승차 정류장', coords: fromCoords, role: 'start' }
  ];

  const directKm = calculateDistanceKm(fromCoords[0], fromCoords[1], toCoords[0], toCoords[1]);
  const stopNames = getRouteIntermediateStops(seg.routeNo, seg.fromStop, seg.toStop);

  if (Array.isArray(stopNames) && stopNames.length > 2) {
    const middleNames = stopNames.slice(1, -1);
    middleNames.forEach((name) => {
      // 출발지 또는 도착지와 사실상 같은 정류장이면 중복 제외
      if (isSameStopLabel(name, seg.fromStop) || isSameStopLabel(name, seg.toStop)) return;

      const coords = resolveStopNameToCoords(name);
      if (!coords) return;

      const dFrom = calculateDistanceKm(fromCoords[0], fromCoords[1], coords[0], coords[1]);
      const dTo = calculateDistanceKm(coords[0], coords[1], toCoords[0], toCoords[1]);

      // 출발/도착과 너무 가깝거나(500m 미만), 직선거리 대비 과도한 우회(1.6배+6km 초과) 제외
      if (dFrom < 0.5 || dTo < 0.5) return;
      if (dFrom + dTo > Math.max(directKm * 1.6 + 6, 8)) return;

      const prev = waypoints[waypoints.length - 1].coords;
      if (calculateDistanceKm(prev[0], prev[1], coords[0], coords[1]) < 0.5) return;

      waypoints.push({ name, coords, role: 'via' });
    });
  }

  waypoints.push({ name: seg.toStop || '하차 정류장', coords: toCoords, role: 'end' });
  return waypoints;
}

/**
 * OSRM steps 응답에서 각 leg별 [lat, lng] 도로 좌표 배열 추출
 */
function extractLegPathsFromOsrmRoute(osrmRoute) {
  if (!osrmRoute || !Array.isArray(osrmRoute.legs)) return [];

  return osrmRoute.legs.map((leg) => {
    const legCoords = [];
    const steps = Array.isArray(leg.steps) ? leg.steps : [];

    steps.forEach((step) => {
      const rawCoords = step?.geometry?.coordinates;
      if (!Array.isArray(rawCoords)) return;

      rawCoords.forEach(([lng, lat]) => {
        if (!Number.isFinite(lat) || !Number.isFinite(lng)) return;
        const prev = legCoords[legCoords.length - 1];
        if (!prev || Math.abs(prev[0] - lat) > 1e-6 || Math.abs(prev[1] - lng) > 1e-6) {
          legCoords.push([lat, lng]);
        }
      });
    });

    return legCoords;
  });
}

/**
 * OSRM 공개 API 단일 청크 요청 (최대 25개 좌표)
 */
async function requestOsrmChunk(coordsList, signal) {
  const coordStr = coordsList.map(([lat, lng]) => `${lng.toFixed(6)},${lat.toFixed(6)}`).join(';');
  const url = `${OSRM_BASE_URL}/${coordStr}?overview=false&steps=true&geometries=geojson&continue_straight=true`;

  const response = await fetch(url, { signal });
  if (!response.ok) {
    throw new Error(`OSRM HTTP ${response.status}`);
  }

  const data = await response.json();
  if (data.code !== 'Ok' || !Array.isArray(data.routes) || !data.routes[0]) {
    throw new Error(`OSRM error: ${data.code || 'NO_ROUTE'}`);
  }

  return extractLegPathsFromOsrmRoute(data.routes[0]);
}

/**
 * TAGO 공식 경유 정류소 목록을 OSRM 웨이포인트용(최대 maxCount개)으로 균등 샘플링
 */
function buildTagoWaypoints(tagoStops, maxCount = 10) {
  if (!Array.isArray(tagoStops) || tagoStops.length < 2) return [];
  if (tagoStops.length <= maxCount) {
    return tagoStops.map((s, i) => ({
      name: s.name || `정류장 ${i + 1}`,
      coords: [s.lat, s.lng],
      role: i === 0 ? 'start' : (i === tagoStops.length - 1 ? 'end' : 'via')
    }));
  }

  const picked = [];
  const step = (tagoStops.length - 1) / (maxCount - 1);
  for (let i = 0; i < maxCount; i += 1) {
    const idx = i === maxCount - 1 ? tagoStops.length - 1 : Math.round(i * step);
    const s = tagoStops[idx];
    picked.push({
      name: s.name || `정류장 ${idx + 1}`,
      coords: [s.lat, s.lng],
      role: i === 0 ? 'start' : (i === maxCount - 1 ? 'end' : 'via')
    });
  }
  return picked;
}

/**
 * 전체 세그먼트 목록에 대해 실제 도로 경로 조회 (TAGO 공식 경유정류소 연동 + 캐시 + OSRM 청크 배치 요청)
 */
export async function fetchSegmentRoadPaths(segments, signal, options = {}) {
  loadLocalCacheOnce();

  if (!Array.isArray(segments) || segments.length === 0) {
    return { segments: [], osrmCount: 0, tagoCount: 0, totalCount: 0, error: null };
  }

  // 1단계: TAGO API 키가 설정된 경우 공식 노선별 경유 정류소 좌표열을 병렬(동시 4건) 조회
  const tagoKey = options.tagoApiKey || getStoredApiKey();
  const tagoWaypointsPerSeg = new Array(segments.length).fill(null);

  if (tagoKey) {
    const CONCURRENCY = 4;
    for (let i = 0; i < segments.length; i += CONCURRENCY) {
      if (signal?.aborted) throw new DOMException('Aborted', 'AbortError');
      const batch = segments.slice(i, i + CONCURRENCY);
      const batchRes = await Promise.all(
        batch.map((seg) => fetchTagoOfficialSegmentStops(seg, signal, tagoKey).catch(() => null))
      );
      batchRes.forEach((stops, offset) => {
        if (Array.isArray(stops) && stops.length >= 2) {
          tagoWaypointsPerSeg[i + offset] = buildTagoWaypoints(stops, 10);
        }
      });
    }
  }

  const results = new Array(segments.length);
  const uncachedIndices = [];
  let tagoCount = 0;

  segments.forEach((seg, idx) => {
    const tagoWps = tagoWaypointsPerSeg[idx];
    const isTagoOfficial = Boolean(tagoWps && tagoWps.length >= 2);
    if (isTagoOfficial) tagoCount += 1;

    const waypoints = isTagoOfficial ? tagoWps : buildSegmentWaypoints(seg);
    const wpCoords = waypoints.map((w) => w.coords);
    const key = coordKey(wpCoords);

    if (wpCoords.length < 2) {
      results[idx] = { coords: wpCoords, source: 'fallback', waypoints, isTagoOfficial };
      return;
    }

    // 1.5km 이하 단거리 정류장 접근 도보는 짧은 연결선으로 처리 (1.5km 초과 월경 도보는 OSRM 실제 고갯길·도로 경로 조회)
    const isWalkSeg = Boolean(seg.isWalk || seg.busType === '도보');
    const directKm = calculateDistanceKm(wpCoords[0][0], wpCoords[0][1], wpCoords[wpCoords.length - 1][0], wpCoords[wpCoords.length - 1][1]);
    if (isWalkSeg && directKm <= 1.5) {
      results[idx] = { coords: [wpCoords[0], wpCoords[wpCoords.length - 1]], source: 'walk', waypoints, isTagoOfficial: false };
      return;
    }

    // 출발~도착이 동일 좌표면 API 요청 불필요
    const first = wpCoords[0];
    const last = wpCoords[wpCoords.length - 1];
    if (wpCoords.length === 2 && directKm < 0.05) {
      results[idx] = { coords: wpCoords, source: isWalkSeg ? 'walk' : 'osrm', waypoints, isTagoOfficial };
      return;
    }

    const cached = memoryCache.get(key);
    if (cached && cached.length >= 2) {
      results[idx] = { coords: cached, source: isWalkSeg ? 'walk' : 'osrm', waypoints, isTagoOfficial };
    } else {
      results[idx] = { coords: wpCoords, source: isWalkSeg ? 'walk' : 'fallback', waypoints, isTagoOfficial };
      uncachedIndices.push({ idx, key, wpCoords, waypoints, isWalkSeg, isTagoOfficial });
    }
  });

  let lastError = null;

  if (uncachedIndices.length > 0) {
    // 캐시에 없는 세그먼트들을 OSRM 청크로 묶어서 최소 횟수로 요청
    let cursor = 0;

    while (cursor < uncachedIndices.length) {
      if (signal?.aborted) {
        throw new DOMException('Aborted', 'AbortError');
      }

      const chunkItems = [];
      const chunkCoords = [];
      const itemLegRanges = [];

      while (cursor < uncachedIndices.length) {
        const item = uncachedIndices[cursor];
        const firstCoord = item.wpCoords[0];
        const prevLastCoord = chunkCoords[chunkCoords.length - 1];

        const sharesPreviousEnd =
          prevLastCoord &&
          Math.abs(prevLastCoord[0] - firstCoord[0]) < 1e-5 &&
          Math.abs(prevLastCoord[1] - firstCoord[1]) < 1e-5;

        const neededPoints = sharesPreviousEnd ? item.wpCoords.length - 1 : item.wpCoords.length;

        if (chunkCoords.length > 0 && chunkCoords.length + neededPoints > MAX_WAYPOINTS_PER_REQUEST) {
          break;
        }

        const startLegIdx = chunkCoords.length === 0
          ? 0
          : (sharesPreviousEnd ? chunkCoords.length - 1 : chunkCoords.length);

        if (sharesPreviousEnd) {
          chunkCoords.push(...item.wpCoords.slice(1));
        } else {
          chunkCoords.push(...item.wpCoords);
        }

        const legCount = item.wpCoords.length - 1;
        itemLegRanges.push({ item, startLegIdx, legCount });
        chunkItems.push(item);
        cursor += 1;
      }

      try {
        const legPaths = await requestOsrmChunk(chunkCoords, signal);
        let cacheUpdated = false;

        itemLegRanges.forEach(({ item, startLegIdx, legCount }) => {
          const mergedCoords = [];
          for (let l = 0; l < legCount; l += 1) {
            const pts = legPaths[startLegIdx + l];
            if (Array.isArray(pts)) {
              pts.forEach((pt) => {
                const prev = mergedCoords[mergedCoords.length - 1];
                if (!prev || Math.abs(prev[0] - pt[0]) > 1e-6 || Math.abs(prev[1] - pt[1]) > 1e-6) {
                  mergedCoords.push(pt);
                }
              });
            }
          }

          if (mergedCoords.length >= 2) {
            results[item.idx] = {
              coords: mergedCoords,
              source: item.isWalkSeg ? 'walk' : 'osrm',
              waypoints: item.waypoints,
              isTagoOfficial: Boolean(item.isTagoOfficial)
            };
            memoryCache.set(item.key, mergedCoords);
            cacheUpdated = true;
          }
        });

        if (cacheUpdated) {
          persistLocalCache();
        }
      } catch (err) {
        if (err?.name === 'AbortError') throw err;
        lastError = err?.message || '도로 경로 조회 실패';
        // 청크 실패 시 해당 청크 항목들은 fallback(점선)으로 유지됨
      }
    }
  }

  const osrmCount = results.filter((r) => r && (r.source === 'osrm' || r.source === 'walk')).length;

  return {
    segments: results,
    osrmCount,
    tagoCount,
    totalCount: segments.length,
    error: osrmCount < segments.length ? (lastError || '일부 구간 도로 경로를 불러오지 못했습니다.') : null
  };
}

/**
 * 도로 좌표열 위에서 거리 비례(ratio: 0~1)로 정확한 현재 위치 [lat, lng] 보간
 */
export function interpolateAlongPath(coords, ratio) {
  if (!Array.isArray(coords) || coords.length === 0) {
    return [37.5559, 126.9723];
  }
  if (coords.length === 1 || ratio <= 0) {
    return coords[0];
  }
  if (ratio >= 1) {
    return coords[coords.length - 1];
  }

  const cumDist = [0];
  let totalDist = 0;

  for (let i = 1; i < coords.length; i += 1) {
    const dLat = coords[i][0] - coords[i - 1][0];
    const dLng = coords[i][1] - coords[i - 1][1];
    totalDist += Math.hypot(dLat, dLng);
    cumDist.push(totalDist);
  }

  if (totalDist === 0) {
    return coords[0];
  }

  const targetDist = totalDist * ratio;

  // 이진 탐색으로 targetDist가 속한 구간 찾기
  let low = 0;
  let high = cumDist.length - 1;
  while (low < high - 1) {
    const mid = (low + high) >> 1;
    if (cumDist[mid] <= targetDist) {
      low = mid;
    } else {
      high = mid;
    }
  }

  const segStart = cumDist[low];
  const segLen = cumDist[high] - segStart;
  const localRatio = segLen > 0 ? (targetDist - segStart) / segLen : 0;

  const p1 = coords[low];
  const p2 = coords[high];

  return [
    p1[0] + (p2[0] - p1[0]) * localRatio,
    p1[1] + (p2[1] - p1[1]) * localRatio
  ];
}
