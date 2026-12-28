import { BUS_STOPS, resolveOrCreateStop, findNearestRealBusStop } from '../data/busStops.js';
import { BUS_ROUTES } from '../data/busRoutes.js';
import { calculateDistanceKm } from '../utils/geoUtils.js';

/**
 * 대한민국 전국 100% 실제 시내버스 자율 그래프 기반 최적 경로 알고리즘 엔진
 * - 대한민국 광역 환승 할인 구역 정밀 반영 및 서울-부산 시내버스 현실적 요금 계산 (약 20,000원)
 */
export function findCityBusRoutes(startInput, endInput, option = "FASTEST", departureTimeStr = null) {
  try {
    let startHour = 6;
    let startMin = 0;

    if (departureTimeStr) {
      const parts = departureTimeStr.split(":");
      startHour = parseInt(parts[0], 10) || 6;
      startMin = parseInt(parts[1], 10) || 0;
    } else {
      const now = new Date();
      startHour = now.getHours();
      startMin = now.getMinutes();
    }

    const initialDepMinutes = startHour * 60 + startMin;
    const isStrictLateNight = startHour === 23 || (startHour >= 0 && startHour < 4);

    const startStop = typeof startInput === 'object' && startInput !== null
      ? startInput
      : resolveOrCreateStop(startInput || "서울역 (버스환승센터)");

    const endStop = typeof endInput === 'object' && endInput !== null
      ? endInput
      : resolveOrCreateStop(endInput || "부산역 (시내버스 환승센터)");

    const sStop = startStop || BUS_STOPS[0];
    const eStop = endStop || BUS_STOPS[1];

    const sLat = Number(sStop.lat) || 37.5559;
    const sLng = Number(sStop.lng) || 126.9723;
    const eLat = Number(eStop.lat) || 35.1152;
    const eLng = Number(eStop.lng) || 129.0422;

    const nearestStartInfo = findNearestRealBusStop(sLat, sLng);
    const nearestEndInfo = findNearestRealBusStop(eLat, eLng);

    const startHub = nearestStartInfo.nearestStop;
    const endHub = nearestEndInfo.nearestStop;

    const isSeoulToBusan = (sStop.name.includes("서울") || sStop.city.includes("서울")) &&
                           (eStop.name.includes("부산") || eStop.city.includes("부산"));
    const distDirectKm = calculateDistanceKm(sLat, sLng, eLat, eLng);

    // 1. 다익스트라 경로 탐색
    const mainPath = runDijkstraOnRealRoutes(startHub.id, endHub.id, "FASTEST", []);

    // 육로 시내버스 그래프가 단절된 구간(예: 내륙 ↔ 제주도 등 해상 단절)은 가짜 관내버스를 생성하지 않고 빈 배열 반환
    if (startHub.id !== endHub.id && mainPath === null) {
      return [];
    }

    const minTransferPath = runDijkstraOnRealRoutes(startHub.id, endHub.id, "MIN_TRANSFERS", []);
    const namuJungbuPath = isSeoulToBusan ? runNamuJungbuDaytripPath(startHub.id, endHub.id) : null;
    const namuWalkJumpPath = isSeoulToBusan ? runNamuWalkJumpPath(startHub.id, endHub.id) : null;
    const gyeongbuClassicPath = isSeoulToBusan ? runGyeongbuClassicPath(startHub.id, endHub.id) : null;
    const chuncheonPath = isSeoulToBusan ? runChuncheonDetourPath(startHub.id, endHub.id) : null;
    const donghaePath = isSeoulToBusan ? runDonghaePath(startHub.id, endHub.id) : null;
    const baekjePath = isSeoulToBusan ? runBaekjePath(startHub.id, endHub.id) : null;

    // 후보 노선 목록 생성
    const rawCandidates = [];

    if (isSeoulToBusan) {
      if (namuJungbuPath) {
        rawCandidates.push({
          id: "R_TOP_1",
          title: `${sStop.name} → ${eStop.name} 나무위키 중부선 24시간 당일치기 정석`,
          tag: "⚡ Top 1: 나무위키 중부선 당일치기 정석 (24시간 이내)",
          graphPath: namuJungbuPath,
          fareDiscount: 0
        });
      }
      if (namuWalkJumpPath) {
        rawCandidates.push({
          id: "R_TOP_WALK",
          title: `${sStop.name} → ${eStop.name} 도보 점프 연계 (배티고개 3.4km · 아화 2.8km)`,
          tag: "🚶 도보 연계: 배티고개·효리-아화 4km 이내 도보 포함",
          graphPath: namuWalkJumpPath,
          fareDiscount: 0
        });
      }
      if (gyeongbuClassicPath) {
        rawCandidates.push({
          id: "R_TOP_2",
          title: `${sStop.name} → ${eStop.name} 경부축 시내버스 종단 정석`,
          tag: "🔥 Top 2: 경부축 1·4번 국도 종단 정석",
          graphPath: gyeongbuClassicPath,
          fareDiscount: 0
        });
      } else if (mainPath !== null) {
        rawCandidates.push({
          id: "R_TOP_2",
          title: `${sStop.name} → ${eStop.name} 최단 시간 시내버스 종단`,
          tag: "🔥 Top 2: 최단 시간 시내버스 종단",
          graphPath: mainPath,
          fareDiscount: 0
        });
      }
      if (chuncheonPath) {
        rawCandidates.push({
          id: "R_TOP_3",
          title: `${sStop.name} → ${eStop.name} 춘천-원주-충주 낭만 우회 코스`,
          tag: "🌲 Top 3: 춘천-원주-충주 낭만 우회 코스",
          graphPath: chuncheonPath,
          fareDiscount: 0
        });
      }
      if (donghaePath) {
        rawCandidates.push({
          id: "R_TOP_4",
          title: `${sStop.name} → ${eStop.name} 동해안 해안선 낭만 종단 코스`,
          tag: "🌊 Top 4: 강원-동해안 해안선 낭만 종단",
          graphPath: donghaePath,
          fareDiscount: 0
        });
      }
      if (baekjePath) {
        rawCandidates.push({
          id: "R_TOP_5",
          title: `${sStop.name} → ${eStop.name} 백제문화권 공주-호남 횡단 코스`,
          tag: "🏛️ Top 5: 백제문화권-호남 횡단 코스",
          graphPath: baekjePath,
          fareDiscount: 0
        });
      }
    } else if (distDirectKm < 35) {
      // 단거리 / 시내 도심 생활권
      if (mainPath !== null) {
        rawCandidates.push({
          id: "R_TOP_1",
          title: `${sStop.name} → ${eStop.name} 시내 간선 최적 직결 노선`,
          tag: "⚡ Top 1: 시내 간선 최적 직결",
          graphPath: mainPath,
          fareDiscount: 0
        });
      }
      if (minTransferPath) {
        rawCandidates.push({
          id: "R_TOP_2",
          title: `${sStop.name} → ${eStop.name} 최소 환승 편안한 경로`,
          tag: "🛋️ Top 2: 최소 환승 추천",
          graphPath: minTransferPath,
          fareDiscount: 0
        });
      }
    } else {
      // 중장거리 / 광역 지자체 이동
      if (mainPath !== null) {
        rawCandidates.push({
          id: "R_TOP_1",
          title: `${sStop.name} → ${eStop.name} 광역 시내버스 최적 연계 경로`,
          tag: "🔥 Top 1: 광역 시내버스 최적 연계",
          graphPath: mainPath,
          fareDiscount: 0
        });
      }
      if (minTransferPath) {
        rawCandidates.push({
          id: "R_TOP_2",
          title: `${sStop.name} → ${eStop.name} 최소 환승 안정 노선`,
          tag: "🛋️ Top 2: 최소 환승 안정 노선",
          graphPath: minTransferPath,
          fareDiscount: 0
        });
      }
    }

    // 후보 객체 빌드 및 중복 제거
    const routesList = [];
    const seenSignatures = new Set();

    rawCandidates.forEach((cand) => {
      const built = buildRouteObject({
        id: cand.id,
        title: cand.title,
        tag: cand.tag,
        graphPath: cand.graphPath,
        sStop, eStop, startHub, endHub, nearestStartInfo, nearestEndInfo,
        initialDepMinutes, isStrictLateNight, fareDiscount: cand.fareDiscount
      });

      const signature = (built.segments || []).map(s => `${s.routeNo}_${s.fromStop}_${s.toStop}`).join('|');
      if (!seenSignatures.has(signature)) {
        seenSignatures.add(signature);
        routesList.push(built);
      }
    });

    return routesList;
  } catch (err) {
    console.error("findCityBusRoutes error:", err);
    return [];
  }
}

function buildRouteObject({
  id, title, tag, graphPath, sStop, eStop, startHub, endHub,
  nearestStartInfo, nearestEndInfo, initialDepMinutes, isStrictLateNight, fareDiscount
}) {
  const sLat = Number(sStop.lat) || 37.5559;
  const sLng = Number(sStop.lng) || 126.9723;
  const eLat = Number(eStop.lat) || 35.1152;
  const eLng = Number(eStop.lng) || 129.0422;

  let realSegments = [];

  // 1. 출발지 연계 버스 세그먼트
  const isStartSameHub = sStop.id === startHub.id || nearestStartInfo.distMeters < 150 || (sStop.name && sStop.name.includes(startHub.name));

  if (!isStartSameHub) {
    const distM = nearestStartInfo.distMeters;
    const walkMin = nearestStartInfo.walkMin;
    const city = sStop.city || startHub.city || "출발지 구간";

    const isWalkLink = distM <= 1500;
    let busNo = isWalkLink ? "도보 이동" : getRealLocalBusNo(city, sStop.name, startHub.name);
    let busType = isWalkLink ? "도보" : getBusTypeForNo(busNo);
    let fare = isWalkLink ? 0 : 1400;
    let operatingCompany = isWalkLink ? "도보 접근" : getOperatingCompanyForCity(city);
    let backupLines = isWalkLink ? [] : getBackupLinesForCity(city, busNo);

    let tip = "";
    let durationMin = 5;
    if (distM < 300) {
      tip = `🚏 출발 정류소 [${startHub.name}] 도보 ${Math.max(1, walkMin)}분 (${distM}m) 이동`;
      durationMin = Math.max(2, walkMin);
    } else if (distM <= 1500) {
      tip = `🚶 지정 위치에서 인근 정류소 [${startHub.name}]까지 도보 ${walkMin}분 (${distM}m) 이동`;
      durationMin = Math.max(3, walkMin);
    } else {
      const transitMin = Math.max(6, Math.round((distM / 1000) * 2.5));
      tip = `🚌 출발지 [${sStop.name}]에서 관내 시내/마을버스 ${busNo} 탑승 → [${startHub.name}] 환승 거점 이동 (약 ${transitMin}분 소요)`;
      durationMin = transitMin + 3;
    }

    const startHubRef = distM > 1500 ? BUS_ROUTES.find(r => r.toStopId === startHub.id || r.fromStopId === startHub.id) : null;

    realSegments.push({
      routeNo: busNo,
      busType,
      isWalk: isWalkLink,
      fromStop: sStop.name,
      fromCity: city,
      fromCoords: [sLat, sLng],
      toStop: startHub.name,
      toCity: startHub.city,
      toCoords: [startHub.lat, startHub.lng],
      durationMin,
      distanceKm: Math.round((distM / 1000) * 10) / 10 || 0.5,
      fare,
      tip,
      operatingCity: city,
      firstTime: isWalkLink ? "상시" : (startHubRef?.firstTime || "첫차 확인 필요"),
      lastTime: isWalkLink ? "상시" : (startHubRef?.lastTime || "막차 확인 필요"),
      intervalText: isWalkLink ? "도보 이동" : (startHubRef?.intervalText || "관내 시간표 확인"),
      operatingCompany,
      backupLines,
      transferDiscount: "INTEGRATED"
    });
  }

  // 2. 그래프 세그먼트
  if (graphPath && graphPath.length > 0) {
    graphPath.forEach(route => {
      const from = BUS_STOPS.find(s => s.id === route.fromStopId);
      const to = BUS_STOPS.find(s => s.id === route.toStopId);

      let routeNo = route.routeNo;
      let busType = route.busType;
      let fare = (route.fare !== undefined && route.fare !== null) ? route.fare : 1500;
      let isFreePolicyBus = route.fare === 0;
      let backupLines = route.backupLines || [];
      let tip = route.tip || `${to ? to.name : '환승점'} 방면 시내버스 탑승`;
      let operatingCompany = route.operatingCompany || "해당 지자체 시내버스";
      let firstTime = route.firstTime || "첫차 확인 필요";
      let lastTime = route.lastTime || "막차 확인 필요";
      let intervalText = route.intervalText || "운행표 확인 필요";

      let toStopName = to ? to.name : route.toStopId;
      let toCityName = to ? to.city : "";
      let toCoordsArr = to ? [to.lat, to.lng] : [37.5109, 127.0736];

      if (isStrictLateNight && routeNo.includes("서울 150번") && route.fromStopId === "STOP_SEOUL_01" && route.toStopId === "STOP_SIHEUNG_01") {
        routeNo = "서울 N51번 (하계동-종로-영등포-시흥동)";
        busType = "심야 N버스";
        fare = 2500;
        firstTime = "23:30 (심야)";
        lastTime = "03:50 (심야)";
        intervalText = "25~30분";
        operatingCompany = "범일운수 / 한성여객";
        backupLines = ["서울 N15번", "서울 N75번 (신림종점)"];
        tip = "🌙 서울 N51번 올빼미 버스 탑승하여 금천구 시흥동 종점 이동!";
      }

      realSegments.push({
        routeNo,
        busType,
        isWalk: Boolean(route.isWalk || busType === "도보"),
        fromStop: from ? from.name : route.fromStopId,
        fromCity: from ? from.city : "",
        fromCoords: from ? [from.lat, from.lng] : [37.5559, 126.9723],
        toStop: toStopName,
        toCity: toCityName,
        toCoords: toCoordsArr,
        durationMin: route.durationMin || 25,
        distanceKm: route.distanceKm || 10,
        intervalMin: route.intervalMin || 12,
        fare,
        isFreePolicyBus,
        tip,
        operatingCity: route.operatingCity || "해당 지자체",
        firstTime,
        lastTime,
        intervalText,
        operatingCompany,
        backupLines,
        transferDiscount: route.transferDiscount || "INTEGRATED"
      });
    });
  }

  // 3. 도착지 연계 버스
  const isEndSameHub = eStop.id === endHub.id || nearestEndInfo.distMeters < 150 || (eStop.name && eStop.name.includes(endHub.name));

  if (!isEndSameHub) {
    const distM = nearestEndInfo.distMeters;
    const walkMin = nearestEndInfo.walkMin;
    const city = eStop.city || endHub.city || "도착지 구간";

    const isWalkLink = distM <= 1500;
    let busNo = isWalkLink ? "도보 이동" : getRealLocalBusNo(city, eStop.name, endHub.name);
    let busType = isWalkLink ? "도보" : getBusTypeForNo(busNo);
    let operatingCompany = isWalkLink ? "도보 접근" : getOperatingCompanyForCity(city);
    let backupLines = isWalkLink ? [] : getBackupLinesForCity(city, busNo);

    let tip = "";
    let durationMin = 5;
    if (distM < 300) {
      tip = `🏁 목적지 인근 정류소 [${endHub.name}] 하차 후 도보 ${Math.max(1, walkMin)}분 (${distM}m)`;
      durationMin = Math.max(2, walkMin);
    } else if (distM <= 1500) {
      tip = `🏁 [${endHub.name}] 하차 후 최종 목적지 [${eStop.name}]까지 도보 ${walkMin}분 (${distM}m) 이동`;
      durationMin = Math.max(3, walkMin);
    } else {
      const transitMin = Math.max(6, Math.round((distM / 1000) * 2.5));
      tip = `🚌 [${endHub.name}] 환승 거점에서 관내 시내/마을버스 ${busNo} 환승 탑승 → [${eStop.name}] 도착 (약 ${transitMin}분 소요)`;
      durationMin = transitMin + 3;
    }

    const endHubRef = distM > 1500 ? BUS_ROUTES.find(r => r.fromStopId === endHub.id || r.toStopId === endHub.id) : null;

    realSegments.push({
      routeNo: busNo,
      busType,
      isWalk: isWalkLink,
      fromStop: endHub.name,
      fromCity: endHub.city,
      fromCoords: [endHub.lat, endHub.lng],
      toStop: eStop.name,
      toCity: city,
      toCoords: [eLat, eLng],
      durationMin,
      distanceKm: Math.round((distM / 1000) * 10) / 10 || 0.5,
      fare: 0,
      tip,
      operatingCity: city,
      firstTime: isWalkLink ? "상시" : (endHubRef?.firstTime || "첫차 확인 필요"),
      lastTime: isWalkLink ? "상시" : (endHubRef?.lastTime || "막차 확인 필요"),
      intervalText: isWalkLink ? "도보 이동" : (endHubRef?.intervalText || "관내 시간표 확인"),
      operatingCompany,
      backupLines,
      transferDiscount: "INTEGRATED"
    });
  }

  // 3-1. 동일 허브/초근접 이동 시 관내 순환 버스 세그먼트 보장
  if (realSegments.length === 0) {
    const city = sStop.city || eStop.city || startHub.city || "관내 시내버스";
    const busNo = getRealLocalBusNo(city, sStop.name, eStop.name);
    const busType = getBusTypeForNo(busNo);
    const directDistKm = Math.max(0.3, Math.round(calculateDistanceKm(sLat, sLng, eLat, eLng) * 10) / 10);
    const durationMin = Math.max(5, Math.round(directDistKm * 2.5));

    realSegments.push({
      routeNo: busNo,
      busType,
      fromStop: sStop.name,
      fromCity: sStop.city || city,
      fromCoords: [sLat, sLng],
      toStop: eStop.name,
      toCity: eStop.city || city,
      toCoords: [eLat, eLng],
      durationMin,
      distanceKm: directDistKm,
      intervalMin: 10,
      fare: 1400,
      tip: `🚌 [${sStop.name}]에서 [${eStop.name}] 방면 ${busNo} 탑승 (관내 이동)`,
      operatingCity: city,
      firstTime: "05:50",
      lastTime: "22:40",
      intervalText: "8~12분",
      operatingCompany: getOperatingCompanyForCity(city),
      backupLines: getBackupLinesForCity(city, busNo),
      transferDiscount: "INTEGRATED"
    });
  }

  // 3-2. 연속된 동일 버스 노선 탑승 구간 자동 통합
  realSegments = mergeRedundantAdjacentSegments(realSegments);

  // 4. 시간대 타임라인 & 실제 지자체 광역 환승구역 요금 계산
  let currentTimeMin = initialDepMinutes;
  let totalDurationMin = 0;
  let totalDistanceKm = 0;
  let totalFare = 0;
  let prevZoneGroup = null;
  let currentTransferCount = 0;

  const startTimeText = `${formatMinutesToHHMM(initialDepMinutes)} 출발`;

  const finalSegments = realSegments.map((seg, idx) => {
    // 계획된 시내버스 여행 시간표 연계 기준 대기시간 (도보 구간은 대기 0분, 농어촌버스는 최대 18분 캡)
    let baseWait = (idx === 0 || seg.isWalk) ? 0 : (seg.intervalMin ? Math.min(18, Math.max(3, Math.floor(seg.intervalMin / 2))) : 8);
    let wait = baseWait;
    let serviceNote = "";

    // 2. 버스 첫차/막차 운행시간대 검증
    const { firstMin, lastMin } = parseOperatingHours(seg.firstTime, seg.lastTime);
    let dayMin = (currentTimeMin + wait) % 1440;
    let daysPassed = Math.floor((currentTimeMin + wait) / 1440);

    if (firstMin !== null && lastMin !== null) {
      if (firstMin <= lastMin) {
        // 일반 주간 운행 (예: 05:30 ~ 23:00)
        if (dayMin < firstMin) {
          wait += (firstMin - dayMin);
          currentTimeMin = daysPassed * 1440 + firstMin;
          serviceNote = `🚏 첫차 운행 개시 대기 (${seg.firstTime} 탑승)`;
        } else if (dayMin > lastMin) {
          const overnightWait = (1440 - dayMin) + firstMin;
          wait += overnightWait;
          currentTimeMin = (daysPassed + 1) * 1440 + firstMin;
          serviceNote = `🌙 당일 운행 종료 (익일 첫차 ${seg.firstTime} 탑승)`;
        } else {
          currentTimeMin += wait;
        }
      } else {
        // 심야 버스 (예: 23:30 ~ 03:50)
        const isLateActive = dayMin >= firstMin || dayMin <= lastMin;
        if (!isLateActive) {
          const nightWait = dayMin < firstMin ? (firstMin - dayMin) : (1440 - dayMin + firstMin);
          wait += nightWait;
          currentTimeMin = daysPassed * 1440 + firstMin;
          serviceNote = `🌙 심야 운행 개시 대기 (${seg.firstTime} 탑승)`;
        } else {
          currentTimeMin += wait;
        }
      }
    } else {
      currentTimeMin += wait;
    }

    const depTime = formatMinutesToHHMM(currentTimeMin);
    currentTimeMin += (seg.durationMin || 25);
    const arrTime = formatMinutesToHHMM(currentTimeMin);

    const baseSegFare = (seg.fare !== undefined && seg.fare !== null) ? seg.fare : 1500;
    let stepFare = baseSegFare;
    let transferNote = serviceNote;

    const currCityStr = seg.operatingCity || seg.fromCity || "";
    const currZoneGroup = getTransportZoneGroup(currCityStr);

    if (seg.isFreePolicyBus || (seg.fare === 0 && seg.busType && seg.busType.includes("무료"))) {
      stepFare = 0;
      transferNote = serviceNote ? `${serviceNote} · 지자체 전면 무료버스 (0원)` : "지자체 전면 무료 농어촌버스 (0원)";
      prevZoneGroup = currZoneGroup;
    } else if (idx === 0) {
      stepFare = (seg.fare !== undefined && seg.fare !== null) ? seg.fare : 1400;
      transferNote = serviceNote ? `${serviceNote} · 첫 승차 기본요금` : "첫 승차 기본요금 차감";
      prevZoneGroup = currZoneGroup;
      currentTransferCount = 0;
    } else if (seg.transferDiscount === "NO_DISCOUNT" || seg.transferDiscount === "NONE") {
      stepFare = baseSegFare;
      transferNote = serviceNote ? `${serviceNote} · ⚠️ 지자체 경계 환승 미적용` : "⚠️ 지자체 경계 환승 미적용 (관외 기본요금 재차감)";
      prevZoneGroup = currZoneGroup;
      currentTransferCount = 0;
    } else if (seg.transferDiscount === "CITY_BORDER_SURCHARGE") {
      stepFare = 300;
      transferNote = serviceNote ? `${serviceNote} · 시계외 할증` : "⚠️ 시계외(관외) 할증 요금 (+300원) 차감";
    } else if (prevZoneGroup && prevZoneGroup !== currZoneGroup) {
      // 광역 환승 통합권역이 바뀐 경우
      stepFare = baseSegFare;
      transferNote = serviceNote ? `${serviceNote} · 광역권 변경` : `⚠️ 광역권 변경 [${prevZoneGroup} ➔ ${currZoneGroup}] (기본요금 재차감)`;
      prevZoneGroup = currZoneGroup;
      currentTransferCount = 0;
    } else if (currentTransferCount >= 4 || wait > 35) {
      stepFare = baseSegFare;
      transferNote = serviceNote ? `${serviceNote} · 환승 한도 초과` : "⚠️ 광역 환승 한도(4회/35분) 초과 (기본요금 재차감)";
      currentTransferCount = 0;
    } else {
      stepFare = 0;
      transferNote = serviceNote ? `${serviceNote} · 환승 할인` : "하차 태그 환승 할인 적용 (0원)";
      currentTransferCount++;
    }

    totalDurationMin += (seg.durationMin || 25) + wait;
    totalDistanceKm += (seg.distanceKm || 10);
    totalFare += stepFare;

    const fCoords = Array.isArray(seg.fromCoords) && seg.fromCoords.length === 2 && !isNaN(seg.fromCoords[0])
      ? seg.fromCoords : [36.4950, 127.2800];
    const tCoords = Array.isArray(seg.toCoords) && seg.toCoords.length === 2 && !isNaN(seg.toCoords[0])
      ? seg.toCoords : [37.5109, 127.0736];

    return {
      ...seg,
      step: idx + 1,
      fromCoords: fCoords,
      toCoords: tCoords,
      depTime,
      arrTime,
      transferWaitMin: wait,
      fare: stepFare,
      transferNote
    };
  });

  const hours = Math.floor(totalDurationMin / 60);
  const mins = totalDurationMin % 60;
  const durationText = hours > 0 ? `${hours}시간 ${mins}분` : `${mins}분`;

  const allFreePolicy = finalSegments.length > 0 && finalSegments.every(s => s.fare === 0);
  const calculatedFare = allFreePolicy ? 0 : Math.max(1400, totalFare - fareDiscount);

  return {
    id,
    title,
    tag,
    isCityBusOnly: true,
    startStopName: sStop.name,
    endStopName: eStop.name,
    totalDurationMin,
    totalDurationText: durationText,
    totalDistanceKm: Math.round(totalDistanceKm * 10) / 10,
    transferCount: Math.max(0, finalSegments.length - 1),
    totalFare: calculatedFare,
    totalFareText: `${calculatedFare.toLocaleString()}원`,
    startTimeText,
    endTimeText: formatMinutesToHHMM(initialDepMinutes + totalDurationMin),
    segments: finalSegments
  };
}

/**
 * 대한민국 실제 시행 중인 광역·지자체 대중교통 환승할인 권역 판별 함수
 */
function getTransportZoneGroup(cityStr) {
  const c = (cityStr || "").trim();
  if (!c) return "관내권역";

  // 광주광역시 권역 먼저 판별 (경기도 광주시와 구분)
  if (c.includes("광주광역시") || c.includes("유스퀘어") || c.includes("송정") || c.includes("나주") || c.includes("담양") || c.includes("장성") || c.includes("함평") || c.includes("화순")) {
    return "광주권광역환승권역";
  }

  // 1. 수도권 통합환승할인제 (서울·인천·경기 31개 시군 전역)
  if (
    c.includes("서울") || c.includes("인천") || c.includes("경기") ||
    c.includes("수원") || c.includes("성남") || c.includes("의정부") || c.includes("안양") ||
    c.includes("부천") || c.includes("광명") || c.includes("평택") || c.includes("동두천") ||
    c.includes("안산") || c.includes("고양") || c.includes("일산") || c.includes("과천") ||
    c.includes("구리") || c.includes("남양주") || c.includes("오산") || c.includes("시흥") ||
    c.includes("군포") || c.includes("의왕") || c.includes("하남") || c.includes("용인") ||
    c.includes("파주") || c.includes("이천") || c.includes("안성") || c.includes("김포") ||
    c.includes("화성") || c.includes("양주") || c.includes("포천") || c.includes("여주") ||
    c.includes("연천") || c.includes("가평") || c.includes("양평") || c.includes("강화") ||
    c.includes("옹진") || c.includes("금천") || (c.includes("광주") && !c.includes("전남"))
  ) {
    return "수도권통합권역";
  }

  // 2. 충청권 광역통합환승제 (대전·세종·공주·계룡·청주) 및 천안·아산 환승권역
  if (c.includes("대전") || c.includes("세종") || c.includes("청주") || c.includes("공주") || c.includes("계룡")) {
    return "충청광역통합권역";
  }
  if (c.includes("천안") || c.includes("아산")) {
    return "천안아산환승권역";
  }

  // 3. 대구·경북 광역환승제 (대구·군위·경산·영천·청도·고령·성주·칠곡·왜관·김천·구미) 및 경북 세부 광역환승권역
  if (
    c.includes("대구") || c.includes("군위") || c.includes("경산") || c.includes("영천") ||
    c.includes("청도") || c.includes("고령") || c.includes("성주") || c.includes("칠곡") ||
    c.includes("왜관") || c.includes("김천") || c.includes("구미")
  ) {
    return "대구경북광역권역";
  }
  if (c.includes("안동") || c.includes("예천")) {
    return "안동예천광역권역";
  }
  if (c.includes("포항") || c.includes("경주") || c.includes("영덕")) {
    return "포항경주영덕권역";
  }

  // 4. 부산·김해·양산 광역환승권역 및 창원·함안 광역환승권역
  if (c.includes("부산") || c.includes("김해") || c.includes("양산")) {
    return "부산김해양산권역";
  }
  if (c.includes("창원") || c.includes("마산") || c.includes("진해") || c.includes("함안")) {
    return "창원함안광역권역";
  }

  // 4-2. 강원권 실제 광역환승권역 (강릉·동해·삼척 영동남부, 속초·강원고성 영동북부, 원주·횡성)
  if (c.includes("강릉") || c.includes("동해") || c.includes("삼척") || c.includes("옥계") || c.includes("주문진") || c.includes("정동진") || c.includes("호산")) {
    return "영동남부광역권역";
  }
  if (c.includes("속초") || c.includes("간성") || c.includes("거진") || c.includes("대진") || (c.includes("고성") && !c.includes("경남"))) {
    return "속초고성광역권역";
  }
  if (c.includes("원주") || c.includes("횡성") || c.includes("문막")) {
    return "원주횡성광역권역";
  }

  // 5. 호남 세부 광역환승권역 (전주·완주, 무주·진안·장수 무진장권, 여수·순천·광양, 목포·무안·신안)
  if (c.includes("전주") || c.includes("완주") || c.includes("삼례")) {
    return "전주완주권역";
  }
  if (c.includes("무주") || c.includes("진안") || c.includes("장수") || c.includes("장계")) {
    return "무진장광역환승권역";
  }
  if (c.includes("여수") || c.includes("순천") || c.includes("광양")) {
    return "여순광광역권역";
  }
  if (c.includes("목포") || c.includes("무안") || c.includes("신안") || c.includes("압해") || c.includes("암태") || c.includes("자은") || c.includes("안좌")) {
    return "목포무안신안권역";
  }

  // 6. 제주특별자치도 전역 통합권역
  if (c.includes("제주") || c.includes("서귀포") || c.includes("성산") || c.includes("중문") || c.includes("함덕") || c.includes("세화") || c.includes("표선") || c.includes("애월") || c.includes("한림") || c.includes("모슬포") || c.includes("성판악")) {
    return "제주통합권역";
  }

  // 7. 독자 요금제 시·군은 해당 지자체 단위 권역명 반환 ("기타지자체" 표기 배제)
  const primaryCity = c.split(/[\/·]/)[0].trim();
  const m = primaryCity.match(/([가-힣]+(?:특별시|광역시|특별자치시|시|군))/);
  return m ? `${m[1]} 관내권역` : `${primaryCity} 관내권역`;
}

function runDijkstraOnRealRoutes(startHubId, endHubId, option, excludeNodeIds = []) {
  if (startHubId === endHubId) return [];

  const graph = new Map();
  BUS_STOPS.forEach(s => graph.set(s.id, []));

  BUS_ROUTES.forEach(route => {
    if (excludeNodeIds.includes(route.fromStopId) || excludeNodeIds.includes(route.toStopId)) return;
    if (graph.has(route.fromStopId)) {
      graph.get(route.fromStopId).push(route);
    }
  });

  const distances = new Map();
  const previous = new Map();
  const visited = new Set();

  BUS_STOPS.forEach(s => distances.set(s.id, Infinity));
  distances.set(startHubId, 0);

  const pq = [{ id: startHubId, cost: 0 }];

  while (pq.length > 0) {
    pq.sort((a, b) => a.cost - b.cost);
    const current = pq.shift();

    if (visited.has(current.id)) continue;
    visited.add(current.id);

    if (current.id === endHubId) break;

    const neighbors = graph.get(current.id) || [];
    for (const route of neighbors) {
      const neighborId = route.toStopId;
      if (visited.has(neighborId)) continue;

      let edgeCost = route.durationMin;
      if (option === "MIN_TRANSFERS") edgeCost = 100 + route.durationMin;

      const newDist = distances.get(current.id) + edgeCost;
      if (newDist < distances.get(neighborId)) {
        distances.set(neighborId, newDist);
        previous.set(neighborId, { fromStopId: current.id, route });
        pq.push({ id: neighborId, cost: newDist });
      }
    }
  }

  if (!previous.has(endHubId)) return null;

  const path = [];
  let curr = endHubId;
  while (curr !== startHubId) {
    const prevInfo = previous.get(curr);
    if (!prevInfo) break;
    path.unshift(prevInfo.route);
    curr = prevInfo.fromStopId;
  }

  return path;
}

function runNamuJungbuDaytripPath(startHubId, endHubId) {
  // 나무위키 시내버스 여행/경로/수도권↔영남권 중부선 당일치기 정석 (강남-안성-죽산-광혜원-진천-청주-미원-보은-청산-영동-부산)
  const p1 = runDijkstraOnRealRoutes(startHubId, "STOP_SEOUL_02", "FASTEST");
  const p2 = runDijkstraOnRealRoutes("STOP_SEOUL_02", "STOP_GYEONGGI_ANSEONG", "FASTEST");
  const p3 = runDijkstraOnRealRoutes("STOP_GYEONGGI_ANSEONG", "STOP_CHUNGBUK_GWANGHYEWON", "FASTEST");
  const p4 = runDijkstraOnRealRoutes("STOP_CHUNGBUK_GWANGHYEWON", "STOP_CHUNGBUK_CHEONGJU_SANGDANG", "FASTEST");
  const p5 = runDijkstraOnRealRoutes("STOP_CHUNGBUK_CHEONGJU_SANGDANG", "STOP_CHUNGBUK_CHEONGSAN", "FASTEST");
  const p6 = runDijkstraOnRealRoutes("STOP_CHUNGBUK_CHEONGSAN", "STOP_CHUNGBUK_02", "FASTEST");
  const p7 = runDijkstraOnRealRoutes("STOP_CHUNGBUK_02", endHubId, "FASTEST");

  if (p1 && p2 && p3 && p4 && p5 && p6 && p7) {
    return [...p1, ...p2, ...p3, ...p4, ...p5, ...p6, ...p7];
  }
  return null;
}

function runNamuWalkJumpPath(startHubId, endHubId) {
  // 나무위키 [시내버스 여행/도보] 4km 이내 도보 점프 연계 루트: 배티고개 도보(3.4km) + 효리-아화 도보(2.8km)
  const p1 = runDijkstraOnRealRoutes(startHubId, "STOP_SEOUL_02", "FASTEST");
  const p2 = runDijkstraOnRealRoutes("STOP_SEOUL_02", "STOP_GYEONGGI_ANSEONG", "FASTEST");
  const p3 = runDijkstraOnRealRoutes("STOP_GYEONGGI_ANSEONG", "STOP_GYEONGGI_SANGJUNG", "FASTEST");
  const p4 = runDijkstraOnRealRoutes("STOP_GYEONGGI_SANGJUNG", "STOP_CHUNGBUK_BAETI", "FASTEST");
  const p5 = runDijkstraOnRealRoutes("STOP_CHUNGBUK_BAETI", "STOP_CHUNGBUK_CHEONGSAN", "FASTEST");
  const p6 = runDijkstraOnRealRoutes("STOP_CHUNGBUK_CHEONGSAN", "STOP_GYEONGBUK_04", "FASTEST");
  const p7 = runDijkstraOnRealRoutes("STOP_GYEONGBUK_04", "STOP_GYEONGBUK_HYORI", "FASTEST");
  const p8 = runDijkstraOnRealRoutes("STOP_GYEONGBUK_HYORI", "STOP_GYEONGBUK_05", "FASTEST");
  const p9 = runDijkstraOnRealRoutes("STOP_GYEONGBUK_05", endHubId, "FASTEST");

  if (p1 && p2 && p3 && p4 && p5 && p6 && p7 && p8 && p9) {
    return [...p1, ...p2, ...p3, ...p4, ...p5, ...p6, ...p7, ...p8, ...p9];
  }
  return null;
}

function runGyeongbuClassicPath(startHubId, endHubId) {
  // 경부축 1·4번 국도 정석 (서울-시흥-안양-수원-오산-평택-성환-천안-전의-조치원-세종-대전-옥천-하마곡-영동-부산)
  const p1 = runDijkstraOnRealRoutes(startHubId, "STOP_GYEONGGI_04", "FASTEST");
  const p2 = runDijkstraOnRealRoutes("STOP_GYEONGGI_04", "STOP_CHUNGNAM_02", "FASTEST");
  const p3 = runDijkstraOnRealRoutes("STOP_CHUNGNAM_02", "STOP_DAEJEON_01", "FASTEST");
  const p4 = runDijkstraOnRealRoutes("STOP_DAEJEON_01", "STOP_CHUNGBUK_02", "FASTEST");
  const p5 = runDijkstraOnRealRoutes("STOP_CHUNGBUK_02", endHubId, "FASTEST");

  if (p1 && p2 && p3 && p4 && p5) {
    return [...p1, ...p2, ...p3, ...p4, ...p5];
  }
  return null;
}

function runChuncheonDetourPath(startHubId, endHubId) {
  const p1 = runDijkstraOnRealRoutes(startHubId, "STOP_GANGWON_01", "FASTEST");
  const p2 = runDijkstraOnRealRoutes("STOP_GANGWON_01", "STOP_GANGWON_03", "FASTEST");
  const p3 = runDijkstraOnRealRoutes("STOP_GANGWON_03", "STOP_CHUNGBUK_04", "FASTEST");
  const p4 = runDijkstraOnRealRoutes("STOP_CHUNGBUK_04", endHubId, "FASTEST");

  if (p1 && p2 && p3 && p4) {
    return [...p1, ...p2, ...p3, ...p4];
  }
  return null;
}

function runDonghaePath(startHubId, endHubId) {
  const p1 = runDijkstraOnRealRoutes(startHubId, "STOP_GANGWON_01", "FASTEST");
  const p2 = runDijkstraOnRealRoutes("STOP_GANGWON_01", "STOP_GANGWON_04", "FASTEST");
  const p3 = runDijkstraOnRealRoutes("STOP_GANGWON_04", "STOP_GYEONGBUK_07", "FASTEST");
  const p4 = runDijkstraOnRealRoutes("STOP_GYEONGBUK_07", endHubId, "FASTEST");

  if (p1 && p2 && p3 && p4) {
    return [...p1, ...p2, ...p3, ...p4];
  }
  return null;
}

function runBaekjePath(startHubId, endHubId) {
  const p1 = runDijkstraOnRealRoutes(startHubId, "STOP_CHUNGNAM_04", "FASTEST");
  const p2 = runDijkstraOnRealRoutes("STOP_CHUNGNAM_04", "STOP_JEONBUK_01", "FASTEST");
  const p3 = runDijkstraOnRealRoutes("STOP_JEONBUK_01", "STOP_GWANGJU_01", "FASTEST");
  const p4 = runDijkstraOnRealRoutes("STOP_GWANGJU_01", endHubId, "FASTEST");

  if (p1 && p2 && p3 && p4) {
    return [...p1, ...p2, ...p3, ...p4];
  }
  return null;
}

function parseOperatingHours(firstStr, lastStr) {
  let firstMin = null;
  let lastMin = null;
  if (firstStr && typeof firstStr === 'string') {
    const m = firstStr.match(/(\d{1,2}):(\d{2})/);
    if (m) firstMin = parseInt(m[1], 10) * 60 + parseInt(m[2], 10);
  }
  if (lastStr && typeof lastStr === 'string') {
    const m = lastStr.match(/(\d{1,2}):(\d{2})/);
    if (m) lastMin = parseInt(m[1], 10) * 60 + parseInt(m[2], 10);
  }
  return { firstMin, lastMin };
}

function extractNormalizedBusTokens(routeNo) {
  if (!routeNo || routeNo.includes("→")) return [];
  const rawParts = routeNo.split(/\s+\/\s+|\s+\+\s+/).map(s => s.trim()).filter(Boolean);
  let lastCityPrefix = "";
  const tokens = [];

  for (const part of rawParts) {
    const clean = part.replace(/\([^)]*\)/g, "").trim();
    if (!/\d/.test(clean)) continue;

    const match = clean.match(/^([가-힣·\/]+)\s+(.+)$/);
    if (match) {
      lastCityPrefix = match[1];
      tokens.push(`${lastCityPrefix} ${match[2]}`);
    } else if (lastCityPrefix) {
      tokens.push(`${lastCityPrefix} ${clean}`);
    } else {
      tokens.push(clean);
    }
  }
  return tokens;
}

function mergeRedundantAdjacentSegments(segments) {
  if (!segments || segments.length <= 1) return segments;

  const merged = [];
  let curr = { ...segments[0] };

  for (let i = 1; i < segments.length; i++) {
    const next = segments[i];

    const currTokens = extractNormalizedBusTokens(curr.routeNo);
    const nextTokens = extractNormalizedBusTokens(next.routeNo);

    const commonLine = currTokens.find(cTok => nextTokens.includes(cTok));
    const isSameRouteNo = (!curr.routeNo?.includes("→") && curr.routeNo === next.routeNo) || Boolean(commonLine);

    if (isSameRouteNo) {
      curr.toStop = next.toStop;
      curr.toCity = next.toCity || curr.toCity;
      curr.toCoords = next.toCoords;
      curr.durationMin = (curr.durationMin || 0) + (next.durationMin || 0);
      curr.distanceKm = Math.round(((curr.distanceKm || 0) + (next.distanceKm || 0)) * 10) / 10;
      curr.routeNo = commonLine || curr.routeNo;
      curr.tip = `🚌 [${curr.fromStop}]에서 ${curr.routeNo} 탑승 → [${next.toStop}]까지 환승 없이 직통 이동!`;
      curr.operatingCity = next.operatingCity || curr.operatingCity;
      curr.operatingCompany = next.operatingCompany || curr.operatingCompany;
      curr.backupLines = Array.from(new Set([...(curr.backupLines || []), ...(next.backupLines || [])]));
    } else {
      merged.push(curr);
      curr = { ...next };
    }
  }
  merged.push(curr);
  return merged;
}

function getRealLocalBusNo(cityName, stopName, hubName) {
  const name = (cityName || "") + " " + (stopName || "") + " " + (hubName || "");

  // 세종특별자치시
  if (name.includes("수목원") || name.includes("호수공원") || name.includes("한누리대로")) return "세종 222번 / 세종 221번";
  if (name.includes("충남대") || name.includes("도담동")) return "세종 B2 BRT / 601번";
  if (name.includes("세종시청") || name.includes("보람동")) return "세종 B0번 (순환BRT) / 222번";
  if (name.includes("고운") || name.includes("아름")) return "세종 1004번 / 221번";
  if (name.includes("종촌") || name.includes("다정") || name.includes("새롬") || name.includes("나성")) return "세종 201번 / 203번";
  if (name.includes("조치원")) return "세종 1000번 / 801번";
  if (name.includes("오송")) return "세종 B3번 BRT / 청주 747번";

  // 충북 (청주, 증평, 음성, 충주, 제천, 단양, 보은, 괴산, 옥천, 영동)
  if (name.includes("청주") || name.includes("증평")) return "청주 711번 / 청주 105번 (증평 방면)";
  if (name.includes("음성")) return "음성 111번 (증평-음성) / 음성 급행 3001번";
  if (name.includes("충주") || name.includes("주덕")) return "충주 100번 / 353번 / 103번";
  if (name.includes("제천") || name.includes("백운") || name.includes("산척")) return "제천 170번 / 260번 / 240번";
  if (name.includes("단양") || name.includes("대강") || name.includes("죽령") || name.includes("고수")) return "단양 516번 / 517번 / 518번";
  if (name.includes("보은") || name.includes("속리산")) return "보은 110번 / 111번 / 610번";
  if (name.includes("괴산") || name.includes("수안보")) return "괴산 501번 / 충주 103번";
  if (name.includes("옥천")) return "대전 607번 / 옥천 705번 / 610번";
  if (name.includes("영동") || name.includes("추풍령")) return "영동 610번 / 611번 / 401번";

  // 경북 (영주, 안동, 청송, 영양, 봉화, 의성, 군위, 영덕, 포항, 경주, 김천, 구미, 영천, 칠곡, 경산)
  if (name.includes("영주") || name.includes("풍기")) return "영주 125번 (풍기·죽령) / 영주 33번 / 50번";
  if (name.includes("안동") || name.includes("길안") || name.includes("임하")) return "안동 212번 (옹천 방면) / 안동 610번 (길안 방면)";
  if (name.includes("청송") || name.includes("주왕산") || name.includes("상의리") || name.includes("진보")) return "청송 122번 / 180번 (무료 행복버스)";
  if (name.includes("영양")) return "영양 175번 / 350번 농어촌버스";
  if (name.includes("봉화") || name.includes("춘양") || name.includes("석포")) return "봉화 57번 / 영주 33번";
  if (name.includes("의성") || name.includes("탑리")) return "의성 160번 / 130번 농어촌버스";
  if (name.includes("군위")) return "대구 급행9번 / 마을 군위9번";
  if (name.includes("영덕") || name.includes("강구") || name.includes("축산")) return "영덕 190번 / 173번 / 141번";
  if (name.includes("포항")) return "포항 105번 / 207번 / 5000번";
  if (name.includes("경주")) return "경주 10번 / 50번 / 700번";
  if (name.includes("김천")) return "김천 11-6번(추풍령) / 11번(직지사)";
  if (name.includes("구미")) return "구미 111번 / 김천 555번";
  if (name.includes("영천")) return "영천 753번 / 대구 55번";

  // 강원 (춘천, 원주, 강릉, 속초, 양양, 고성, 동해, 삼척, 태백, 정선, 영월, 평창, 홍천, 횡성, 인제, 양구, 철원, 화천)
  if (name.includes("춘천") || name.includes("남춘천")) return "춘천 11번 / 904번";
  if (name.includes("원주") || name.includes("문막")) return "원주 51번 / 31번 / 34-1번";
  if (name.includes("강릉") || name.includes("주문진") || name.includes("정동진")) return "강릉 202번 / 300-1번 / 110번";
  if (name.includes("속초")) return "속초 1번 / 7번 / 9번";
  if (name.includes("양양")) return "양양 12번 / 속초 9번";
  if (name.includes("고성") && (name.includes("강원") || name.includes("간성") || name.includes("거진"))) return "고성 1번 / 1-1번";
  if (name.includes("동해")) return "동해 21-1번 / 312번";
  if (name.includes("삼척") || name.includes("도계") || name.includes("임원")) return "삼척 21-1번 / 33번 / 240번";
  if (name.includes("태백") || name.includes("황지") || name.includes("통리")) return "태백 13-3번 / 60번 / 1-5번";
  if (name.includes("정선") || name.includes("사북") || name.includes("고한")) return "정선 2번 / 21번 / 60번 (와와버스)";
  if (name.includes("평창") || name.includes("진부") || name.includes("횡계") || name.includes("대관령") || name.includes("장평")) return "평창 240번 / 420번 / 330번 (1000원)";
  if (name.includes("영월") || name.includes("주천")) return "영월 20번 / 50번 / 75번 농어촌버스";
  if (name.includes("홍천")) return "홍천 120번 / 155번 / 30번";
  if (name.includes("인제") || name.includes("원통")) return "인제 5번 / 28번 / 33번";
  if (name.includes("양구") || name.includes("방산")) return "양구 30번 / 50번 (전면무료 농어촌버스)";
  if (name.includes("철원") || name.includes("동송") || name.includes("와수리")) return "철원 1번 / 3번 / 12번 / 13번";
  if (name.includes("화천") || name.includes("사내면") || name.includes("사창리")) return "화천 5번 / 50번 / 60번";

  // 경남 (창원, 진주, 거제, 통영, 사천, 삼천포, 김해, 양산, 밀양, 거창, 함양, 산청, 합천, 남해, 하동, 고성경남, 창녕, 의령)
  if (name.includes("창원") || name.includes("마산")) return "창원 100번 / 108번 / 114-16번";
  if (name.includes("진주")) return "진주 120번 / 130번 / 200번";
  if (name.includes("거제")) return "부산 2000번(하단-고현) / 거제 40번";
  if (name.includes("통영")) return "통영 101번 / 240번 / 740번";
  if (name.includes("사천") || name.includes("삼천포")) return "사천 132번 / 190번 / 804번";
  if (name.includes("김해")) return "김해 97번 / 98번 / 911번";
  if (name.includes("양산")) return "양산 12번 / 13번";
  if (name.includes("밀양")) return "밀양 1번 / 2번 시내버스";
  if (name.includes("거창")) return "거창 30번 / 410-3번 농어촌버스";
  if (name.includes("함양")) return "함양 211번 / 111번 농어촌버스";
  if (name.includes("산청")) return "산청 60번 / 90번 / 22번";
  if (name.includes("합천")) return "합천·거창 410-3번 / 40-2번";
  if (name.includes("남해") || name.includes("창선")) return "남해 040번 농어촌버스";
  if (name.includes("하동") || name.includes("화개")) return "하동 54번 / 18번 / 16-1번";

  // 전라 (광주, 전주, 익산, 군산, 김제, 부안, 고창, 정읍, 남원, 임실, 순창, 진안, 무주, 장수, 목포, 순천, 여수, 나주, 광양, 담양, 곡성, 구례, 화순, 장흥, 강진, 해남, 영암, 완도, 진도, 고흥, 보성, 무안, 함평, 영광, 장성, 신안)
  if (name.includes("광주") && !name.includes("경기")) return "광주 순환01번 / 좌석02번 / 급행05번 / 송정19번";
  if (name.includes("전주")) return "전주 999번 / 119번 / 1001번";
  if (name.includes("익산")) return "익산 108번 / 104번 / 39번";
  if (name.includes("군산")) return "군산 71번 / 72번 / 20번";
  if (name.includes("김제")) return "김제 5번 / 9번 / 20번 / 26번";
  if (name.includes("부안") || name.includes("격포") || name.includes("줄포")) return "부안 200번 / 201번 / 500번";
  if (name.includes("고창")) return "고창 214번 / 301번 / 302번";
  if (name.includes("남원")) return "남원 101번 / 110번 / 210번 / 321번";
  if (name.includes("임실") || name.includes("관촌") || name.includes("오수")) return "임실 203번 / 전주 752번";
  if (name.includes("진안")) return "진안 72번 / 79번 / 83번";
  if (name.includes("무주")) return "무주 1번 / 3-1번 / 4-3번";
  if (name.includes("장수") || name.includes("장계")) return "장수 1-3번 / 2-1번 / 2-2번";
  if (name.includes("목포")) return "목포 1번 / 좌석 200번";
  if (name.includes("신안") || name.includes("압해") || name.includes("암태") || name.includes("자은")) return "신안 1004번 / 2004번 (천사대교 공영)";
  if (name.includes("순천")) return "순천 960번 / 77번 / 88번";
  if (name.includes("여수")) return "여수 330번 / 2번 / 999번";
  if (name.includes("곡성") || name.includes("옥과")) return "곡성-옥과 공영버스 (전면무료)";
  if (name.includes("구례") || name.includes("화엄사")) return "구례 5-1번 / 8-1번 / 9-1번";
  if (name.includes("화순")) return "화순 217번 / 218번 / 218-1번";
  if (name.includes("장흥")) return "장흥 2-1번 / 3-6번 / 7-1번";
  if (name.includes("강진") || name.includes("성전")) return "해남 550번 / 551번 / 강진 성전선";
  if (name.includes("영암") || name.includes("독천")) return "영암 101번 / 130번 / 137번 (전면무료)";
  if (name.includes("해남") || name.includes("우수영") || name.includes("땅끝")) return "해남 132번 / 313번 / 728번";
  if (name.includes("진도") || name.includes("세방")) return "진도 40-1번 / 100-1번 / 104번 (관내 무료)";
  if (name.includes("완도") || name.includes("신지")) return "완도 1번 / 100번 / 120번 (전면무료)";
  if (name.includes("영광") || name.includes("법성")) return "영광 150번 / 400번 / 440번";
  if (name.includes("고흥") || name.includes("녹동")) return "고흥 100번 / 200번 / 400번";
  if (name.includes("보성") || name.includes("벌교")) return "보성 순환01번 / 순환02번";

  // 대전 · 충남
  if (name.includes("대전") || name.includes("유성") || name.includes("둔산") || name.includes("복합터미널")) return "대전 102번 / 급행1번 / 607번";
  if (name.includes("천안")) return "천안 1번 / 11번 / 900번";
  if (name.includes("아산") || name.includes("온양")) return "아산 900번 / 430-1번";
  if (name.includes("공주")) return "공주 100번 / 101번 / 500번";
  if (name.includes("논산") || name.includes("강경")) return "논산 101번 / 익산 39번";
  if (name.includes("보령") || name.includes("대천")) return "보령 100번 / 101번";
  if (name.includes("당진") || name.includes("합덕")) return "당진 250번 / 500번";
  if (name.includes("서산") || name.includes("태안")) return "서산 9600번 / 태안 100번";

  // 대구 · 부산 · 울산
  if (name.includes("대구") || name.includes("수성") || name.includes("동성로") || name.includes("반월당")) return "대구 급행1번 / 401번 / 708번";
  if (name.includes("경산")) return "대구 840번 / 경산 100번";
  if (name.includes("부산") || name.includes("서면") || name.includes("해운대") || name.includes("남포") || name.includes("동래")) return "부산 1001번 / 1003번 / 88번";
  if (name.includes("울산") || name.includes("삼산") || name.includes("태화") || name.includes("언양")) return "울산 133번 / 407번 / 1713번";

  // 제주특별자치도
  if (name.includes("제주") || name.includes("서귀포") || name.includes("성산") || name.includes("중문")) return "제주 182번 / 201번 / 365번";

  // 서울/수도권 추가 시군
  if (name.includes("안양") || name.includes("범계") || name.includes("평촌")) return "안양 1-1번 / 수원 900번 / 301번";
  if (name.includes("성남") || name.includes("판교") || name.includes("분당") || name.includes("모란")) return "성남 51번 / 340번";
  if (name.includes("용인") || name.includes("기흥") || name.includes("수지")) return "용인 10-5번 / 66번";
  if (name.includes("화성") || name.includes("병점") || name.includes("제부")) return "화성 1004번 / 330번";
  if (name.includes("김포")) return "김포 88번 / 60번";
  if (name.includes("파주") || name.includes("문산") || name.includes("운정")) return "파주 92번 / 058번";
  if (name.includes("의정부") || name.includes("양주") || name.includes("포천")) return "경기 72번 / 포천 138번 / 양주 31번";

  // 서울/수도권
  if (name.includes("공항") || name.includes("인천공항") || name.includes("T2")) return "인천 302번 / 인천 303번";
  if (name.includes("구리") || name.includes("돌다리")) return "경기 65번 / 경기 165번 / 서울 201번";
  if (name.includes("남양주") || name.includes("금곡")) return "남양주 165번 / 가평 1330-2번";
  if (name.includes("종합운동장") || name.includes("잠실")) return "서울 341번 / 서울 360번";
  if (name.includes("삼성") || name.includes("코엑스")) return "서울 360번 / 서울 143번";
  if (name.includes("강남") || name.includes("서초")) return "서울 140번 / 서울 402번 / 470번";
  if (name.includes("청량리") || name.includes("노원")) return "서울 105번 / 서울 272번";
  if (name.includes("서울역") || name.includes("종로") || name.includes("광화문")) return "서울 150번 (간선) / 서울 160번";
  if (name.includes("신촌") || name.includes("홍대")) return "서울 271번 / 서울 601번";
  if (name.includes("여의도") || name.includes("영등포")) return "서울 160번 / 서울 503번";
  if (name.includes("사당") || name.includes("과천")) return "안양 1-1번 / 서울 502번";
  if (name.includes("수원") || name.includes("광교")) return "수원 900번 / 수원 301번";
  if (name.includes("오산") || name.includes("동탄")) return "경기 301번 / 오산 8번";
  if (name.includes("평택") || name.includes("성환")) return "천안 130번 / 안성 70번";
  if (name.includes("안산")) return "경기 9090번 / 시흥 23번";
  if (name.includes("부천") || name.includes("부평")) return "인천 87번 / 시흥 31번";
  if (name.includes("일산") || name.includes("고양")) return "서울 707번 / 경기 1000번";
  if (name.includes("인천") || name.includes("송도")) return "인천 8번 / 인천 45번";

  return "관내 간선시내버스";
}

function getBusTypeForNo(busNo) {
  if (busNo.includes("BRT") || busNo.includes("B0") || busNo.includes("B1") || busNo.includes("B2") || busNo.includes("B3")) return "BRT 급행버스";
  if (busNo.includes("3000") || busNo.includes("1004") || busNo.includes("1330") || busNo.includes("2000") || busNo.includes("9401") || busNo.includes("급행")) return "직행좌석/광역급행";
  if (busNo.includes("행복버스") || busNo.includes("와와버스") || busNo.includes("하늘내린") || busNo.includes("낭만버스") || busNo.includes("땅끝버스")) return "공영 맞춤버스";
  if (busNo.includes("N")) return "심야 N버스";
  return "간선시내버스";
}

function getOperatingCompanyForCity(cityName) {
  if (cityName.includes("세종")) return "세종도시교통공사 / 세종교통";
  if (cityName.includes("청주")) return "청주 청주교통 / 우진교통";
  if (cityName.includes("음성")) return "음성 음성교통 / 충주 삼화버스";
  if (cityName.includes("충주")) return "충주 삼화버스 / 충주교통";
  if (cityName.includes("제천")) return "제천 제천교통 / 제천명진시내";
  if (cityName.includes("단양")) return "단양 단양버스";
  if (cityName.includes("영주")) return "영주 영주여객";
  if (cityName.includes("안동")) return "안동 안동버스 / 경안여객";
  if (cityName.includes("청송")) return "청송 청송버스 (행복버스)";
  if (cityName.includes("서울")) return "서울 한국BRT / 서울승합 / 도선여객";
  if (cityName.includes("부산")) return "부산 삼화여객 / 부산여객";
  if (cityName.includes("대구")) return "대구 우주교통 / 대원여객";
  if (cityName.includes("대전")) return "대전 대전교통 / 대전운수";
  if (cityName.includes("광주")) return "광주 대원시내 / 을로운수";
  if (cityName.includes("순천")) return "순천 순천교통 / 동신교통";
  if (cityName.includes("여수")) return "여수 동양교통 / 오동운수";

  return "해당 지자체 버스운수사";
}

function getBackupLinesForCity(cityName, mainBusNo) {
  if (cityName.includes("세종")) return ["세종 221번", "세종 222번", "세종 601번"];
  if (cityName.includes("서울")) return ["서울 360번", "서울 3412번", "서울 341번"];

  return ["해당 지역 동일 노선대 차편"];
}

function formatMinutesToHHMM(totalMinutes) {
  const h = Math.floor(totalMinutes / 60) % 24;
  const m = totalMinutes % 60;
  return `${String(h).padStart(2, '0')}:${String(m).padStart(2, '0')}`;
}
