import React, { useEffect, useRef, useState, useCallback } from 'react';
import L from 'leaflet';
import {
  Play, Pause, RotateCcw, FastForward, Map as MapIcon, MapPin,
  CheckCircle2, Flag, Loader2, AlertTriangle, RefreshCw
} from 'lucide-react';
import { reverseGeocodeKorean } from '../utils/geoUtils.js';
import { fetchSegmentRoadPaths, interpolateAlongPath } from '../services/roadRoutingService.js';
import { getBusToneClass } from './RouteResults.jsx';

const BUS_TONE_HEX = {
  'bus-tone-trunk': '#1d56b8',
  'bus-tone-branch': '#1b8a4b',
  'bus-tone-express': '#d63638',
  'bus-tone-free': '#0f766e',
  'bus-tone-night': '#334155',
  'bus-tone-walk': '#64748b'
};

function getSegmentColor(seg) {
  const tone = getBusToneClass(seg);
  return BUS_TONE_HEX[tone] || '#1d56b8';
}

export default function MapView({
  route,
  simStepIndex,
  simProgressRatio,
  isPlaying,
  onTogglePlay,
  onResetSim,
  simSpeed,
  setSimSpeed,
  mapPickMode,
  setMapPickMode,
  onMapLocationSelect,
  focusedSegmentIndex,
  isFullTabMode,
  isApiKeySet
}) {
  const mapRef = useRef(null);
  const leafletMapRef = useRef(null);
  const routeLayerGroupRef = useRef(null);
  const segmentPolylinesRef = useRef([]);
  const busMarkerRef = useRef(null);
  const clickedPinRef = useRef(null);

  const [toastMsg, setToastMsg] = useState(null);
  const [roadPathsState, setRoadPathsState] = useState({
    status: 'idle', // 'idle' | 'loading' | 'ready' | 'partial' | 'fallback'
    segments: [],
    osrmCount: 0,
    tagoCount: 0,
    totalCount: 0,
    error: null
  });
  const [reloadNonce, setReloadNonce] = useState(0);

  const onMapLocationSelectRef = useRef(onMapLocationSelect);
  const mapPickModeRef = useRef(mapPickMode);

  useEffect(() => {
    onMapLocationSelectRef.current = onMapLocationSelect;
  }, [onMapLocationSelect]);

  useEffect(() => {
    mapPickModeRef.current = mapPickMode;
  }, [mapPickMode]);

  // 1. Leaflet 지도 초기화
  useEffect(() => {
    if (!mapRef.current) return;

    if (!leafletMapRef.current) {
      if (mapRef.current._leaflet_id) {
        mapRef.current._leaflet_id = null;
      }

      const map = L.map(mapRef.current, {
        zoomControl: true
      }).setView([36.3, 127.8], 7);

      L.tileLayer('https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png', {
        attribution: '&copy; <a href="https://www.openstreetmap.org/copyright">OpenStreetMap</a>',
        maxZoom: 18
      }).addTo(map);

      routeLayerGroupRef.current = L.layerGroup().addTo(map);

      map.on('click', async (e) => {
        const { lat, lng } = e.latlng;
        const currentMode = mapPickModeRef.current || 'START';

        if (clickedPinRef.current) {
          clickedPinRef.current.remove();
        }

        const isStart = currentMode === 'START';
        const pinHtml = `<div class="map-pin ${isStart ? 'pin-start' : 'pin-end'}">${isStart ? '출발 지정' : '도착 지정'}</div>`;
        const customIcon = L.divIcon({
          html: pinHtml,
          className: 'custom-leaflet-icon',
          iconSize: [110, 32],
          iconAnchor: [55, 16]
        });

        clickedPinRef.current = L.marker([lat, lng], { icon: customIcon }).addTo(map);

        const placeName = await reverseGeocodeKorean(lat, lng);

        setToastMsg(`[${placeName}] ${isStart ? '출발지' : '도착지'}로 설정됨`);
        setTimeout(() => setToastMsg(null), 3000);

        if (onMapLocationSelectRef.current) {
          onMapLocationSelectRef.current({ lat, lng, name: placeName }, currentMode);
        }
      });

      leafletMapRef.current = map;
    }

    const ro = typeof ResizeObserver !== 'undefined'
      ? new ResizeObserver(() => {
          if (leafletMapRef.current) leafletMapRef.current.invalidateSize();
        })
      : null;

    if (ro && mapRef.current) ro.observe(mapRef.current);

    setTimeout(() => {
      if (leafletMapRef.current) leafletMapRef.current.invalidateSize();
    }, 200);

    return () => {
      if (ro) ro.disconnect();
    };
  }, [isFullTabMode]);

  useEffect(() => {
    if (!leafletMapRef.current) return;
    const container = leafletMapRef.current.getContainer();
    container.style.cursor = mapPickMode ? 'crosshair' : '';
  }, [mapPickMode]);

  // 2. 선택된 경로에 대해 실제 도로 경로(OSRM + 경유 정류장) 비동기 조회
  useEffect(() => {
    if (!route || !Array.isArray(route.segments) || route.segments.length === 0) {
      setRoadPathsState({
        status: 'idle',
        segments: [],
        osrmCount: 0,
        totalCount: 0,
        error: null
      });
      return;
    }

    const controller = new AbortController();

    setRoadPathsState({
      status: 'loading',
      segments: [],
      osrmCount: 0,
      totalCount: route.segments.length,
      error: null
    });

    fetchSegmentRoadPaths(route.segments, controller.signal)
      .then((res) => {
        if (controller.signal.aborted) return;
        let status = 'ready';
        if (res.osrmCount === 0) status = 'fallback';
        else if (res.osrmCount < res.totalCount) status = 'partial';

        setRoadPathsState({
          status,
          segments: res.segments,
          osrmCount: res.osrmCount,
          tagoCount: res.tagoCount || 0,
          totalCount: res.totalCount,
          error: res.error
        });
      })
      .catch((err) => {
        if (err?.name === 'AbortError') return;
        const fallbackSegs = route.segments.map((seg) => ({
          coords: [
            Array.isArray(seg.fromCoords) ? seg.fromCoords : [37.5559, 126.9723],
            Array.isArray(seg.toCoords) ? seg.toCoords : [35.1152, 129.0422]
          ],
          source: 'fallback',
          waypoints: []
        }));
        setRoadPathsState({
          status: 'fallback',
          segments: fallbackSegs,
          osrmCount: 0,
          totalCount: route.segments.length,
          error: err?.message || '도로 경로를 불러오지 못했습니다.'
        });
      });

    return () => {
      controller.abort();
    };
  }, [route, reloadNonce, isApiKeySet]);

  const handleRetryRoadFetch = useCallback(() => {
    setReloadNonce((n) => n + 1);
  }, []);

  // 3. 실제 도로 Polyline + 출발/도착/환승/경유 정류장 마커 렌더링
  useEffect(() => {
    const map = leafletMapRef.current;
    const layerGroup = routeLayerGroupRef.current;
    if (!map || !layerGroup) return;

    layerGroup.clearLayers();
    segmentPolylinesRef.current = [];
    if (busMarkerRef.current) {
      busMarkerRef.current.remove();
      busMarkerRef.current = null;
    }

    if (!route || !Array.isArray(route.segments) || route.segments.length === 0) return;

    const allBoundsPoints = [];
    const hasRoadData = roadPathsState.segments.length === route.segments.length;

    route.segments.forEach((seg, idx) => {
      const fromLatLng = Array.isArray(seg.fromCoords) && seg.fromCoords.length === 2 && !isNaN(seg.fromCoords[0])
        ? seg.fromCoords : [37.5559, 126.9723];
      const toLatLng = Array.isArray(seg.toCoords) && seg.toCoords.length === 2 && !isNaN(seg.toCoords[0])
        ? seg.toCoords : [35.1152, 129.0422];

      const roadSeg = hasRoadData ? roadPathsState.segments[idx] : null;
      const coords = roadSeg && Array.isArray(roadSeg.coords) && roadSeg.coords.length >= 2
        ? roadSeg.coords
        : [fromLatLng, toLatLng];
      const isWalkSeg = Boolean(seg.isWalk || seg.busType === '도보' || roadSeg?.source === 'walk');
      const isActualRoad = roadSeg?.source === 'osrm';
      const color = isWalkSeg ? '#64748b' : getSegmentColor(seg);

      coords.forEach((pt) => allBoundsPoints.push(pt));

      // 외곽선(Casing) Polyline — 도로 위 시인성 확보
      if (isActualRoad && !isWalkSeg) {
        L.polyline(coords, {
          color: '#ffffff',
          weight: 7.5,
          opacity: 0.92,
          lineCap: 'round',
          lineJoin: 'round',
          interactive: false
        }).addTo(layerGroup);
      }

      // 본 노선 Polyline (실제 도로 = 실선, 도보 = 회색 점선, 로딩/오프라인 대체 = 점선)
      const mainLine = L.polyline(coords, {
        color,
        weight: isWalkSeg ? 3.5 : (isActualRoad ? 4.5 : 3),
        opacity: isWalkSeg ? 0.85 : (isActualRoad ? 0.95 : 0.65),
        dashArray: isWalkSeg ? '4, 7' : (isActualRoad ? null : '6, 8'),
        lineCap: 'round',
        lineJoin: 'round'
      }).addTo(layerGroup);

      const fareLabel = isWalkSeg ? '도보 (0원)' : (seg.fare > 0 ? `${seg.fare.toLocaleString()}원` : '환승/무료');
      const roadBadge = isWalkSeg
        ? '도보 이동'
        : (isActualRoad
          ? (roadSeg?.isTagoOfficial ? 'TAGO 공식 경유 · 실제 도로' : '실제 도로 경로')
          : '직선 참고선');
      mainLine.bindTooltip(
        `<b>${seg.routeNo}</b> (${roadBadge})<br/>${seg.fromStop} → ${seg.toStop}<br/>${seg.durationMin}분 · ${seg.distanceKm}km · ${fareLabel}`,
        { sticky: true, direction: 'top', opacity: 0.95 }
      );

      segmentPolylinesRef.current[idx] = {
        line: mainLine,
        coords,
        color,
        isActualRoad
      };

      // 중간 경유 정류장 소형 마커
      if (roadSeg && Array.isArray(roadSeg.waypoints)) {
        roadSeg.waypoints
          .filter((wp) => wp.role === 'via')
          .forEach((wp) => {
            const viaMarker = L.circleMarker(wp.coords, {
              radius: 4,
              color: color,
              weight: 2,
              fillColor: '#ffffff',
              fillOpacity: 1
            }).addTo(layerGroup);
            viaMarker.bindTooltip(`${seg.routeNo} 경유 · ${wp.name}`, {
              direction: 'top',
              offset: [0, -4]
            });
          });
      }

      // 출발 정류장 핀
      if (idx === 0) {
        const startIcon = L.divIcon({
          html: `<div class="map-pin pin-start">출발 · ${seg.fromStop}</div>`,
          className: 'custom-leaflet-icon',
          iconSize: [150, 32],
          iconAnchor: [75, 16]
        });
        const mStart = L.marker(fromLatLng, { icon: startIcon, zIndexOffset: 500 }).addTo(layerGroup);
        mStart.bindPopup(`<b>출발: ${seg.fromStop}</b><br/>${seg.routeNo} (${seg.depTime} 출발)`);
      }

      // 중간 환승 정류장 마커
      if (idx < route.segments.length - 1) {
        const nextSeg = route.segments[idx + 1];
        const transferIcon = L.divIcon({
          html: `<div class="map-transfer-dot" title="환승 ${idx + 1}">${idx + 1}</div>`,
          className: 'custom-leaflet-icon',
          iconSize: [22, 22],
          iconAnchor: [11, 11]
        });
        const mTransfer = L.marker(toLatLng, { icon: transferIcon, zIndexOffset: 300 }).addTo(layerGroup);
        mTransfer.bindPopup(
          `<b>환승 ${idx + 1}: ${seg.toStop}</b><br/>` +
          `하차: ${seg.routeNo} (${seg.arrTime})<br/>` +
          `승차: ${nextSeg?.routeNo || ''} (${nextSeg?.depTime || ''})<br/>` +
          `예상 대기 약 ${seg.transferWaitMin || 10}분`
        );
        mTransfer.bindTooltip(`환승 ${idx + 1} · ${seg.toStop}`, {
          direction: 'top',
          offset: [0, -8]
        });
      }

      // 도착 정류장 핀
      if (idx === route.segments.length - 1) {
        const endIcon = L.divIcon({
          html: `<div class="map-pin pin-end">도착 · ${seg.toStop}</div>`,
          className: 'custom-leaflet-icon',
          iconSize: [150, 32],
          iconAnchor: [75, 16]
        });
        const mEnd = L.marker(toLatLng, { icon: endIcon, zIndexOffset: 500 }).addTo(layerGroup);
        mEnd.bindPopup(`<b>도착: ${seg.toStop}</b><br/>도착 예정 (${seg.arrTime})`);
      }
    });

    if (allBoundsPoints.length > 0) {
      // 초기 로딩 직후 또는 실제 도로 경로가 새로 그려졌을 때 전체 bounds 맞추기
      if (focusedSegmentIndex === null || focusedSegmentIndex === undefined) {
        const bounds = L.latLngBounds(allBoundsPoints);
        map.fitBounds(bounds, { padding: [54, 54] });
      }

      const busIcon = L.divIcon({
        html: `<div class="moving-bus-marker">BUS</div>`,
        className: 'custom-bus-icon',
        iconSize: [30, 30],
        iconAnchor: [15, 15]
      });

      const firstPath = segmentPolylinesRef.current[simStepIndex]?.coords || [allBoundsPoints[0]];
      const initialPos = interpolateAlongPath(firstPath, simProgressRatio);
      const busMarker = L.marker(initialPos, { icon: busIcon, zIndexOffset: 800 }).addTo(map);
      busMarkerRef.current = busMarker;
    }
  }, [route, roadPathsState.segments]);

  // 4. 특정 구간 포커스 시 해당 구간의 실제 도로 강조 및 이동
  useEffect(() => {
    const map = leafletMapRef.current;
    if (!map || !route || !Array.isArray(route.segments)) return;

    segmentPolylinesRef.current.forEach((entry, idx) => {
      if (!entry?.line) return;
      const isFocused = focusedSegmentIndex === idx;
      const baseWeight = entry.isActualRoad ? 4.5 : 3;
      entry.line.setStyle({
        weight: isFocused ? baseWeight + 2.5 : baseWeight,
        opacity: focusedSegmentIndex === null || focusedSegmentIndex === undefined
          ? (entry.isActualRoad ? 0.95 : 0.65)
          : (isFocused ? 1 : 0.45)
      });
      if (isFocused) {
        entry.line.bringToFront();
      }
    });

    if (focusedSegmentIndex !== null && focusedSegmentIndex !== undefined && route.segments[focusedSegmentIndex]) {
      const segEntry = segmentPolylinesRef.current[focusedSegmentIndex];
      const seg = route.segments[focusedSegmentIndex];
      const targetCoords = segEntry?.coords?.length >= 2
        ? segEntry.coords
        : [seg.fromCoords, seg.toCoords];
      const bounds = L.latLngBounds(targetCoords);
      map.flyToBounds(bounds, { padding: [70, 70], maxZoom: 14 });
    }
  }, [focusedSegmentIndex, route, roadPathsState.segments]);

  // 5. 시뮬레이션 버스 마커: 실제 도로 좌표열을 따라 거리 비례 보간 주행
  useEffect(() => {
    if (!route || !Array.isArray(route.segments) || !busMarkerRef.current) return;

    const currentSeg = route.segments[simStepIndex];
    if (!currentSeg) return;

    const roadSeg = roadPathsState.segments[simStepIndex];
    const pathCoords = roadSeg && Array.isArray(roadSeg.coords) && roadSeg.coords.length >= 2
      ? roadSeg.coords
      : [
          Array.isArray(currentSeg.fromCoords) ? currentSeg.fromCoords : [37.5559, 126.9723],
          Array.isArray(currentSeg.toCoords) ? currentSeg.toCoords : [35.1152, 129.0422]
        ];

    const pos = interpolateAlongPath(pathCoords, simProgressRatio);
    busMarkerRef.current.setLatLng(pos);
  }, [simStepIndex, simProgressRatio, route, roadPathsState.segments]);

  return (
    <div className="map-view-container" id="map-container-id">
      <div className="map-header-bar">
        <div className="map-title-row">
          <span className="map-title">
            <MapIcon size={15} /> 노선 지도
          </span>

          <div className="map-pick-actions-group">
            <button
              type="button"
              className={`pick-map-btn start-pick ${mapPickMode === 'START' ? 'active' : ''}`}
              onClick={() => setMapPickMode(mapPickMode === 'START' ? null : 'START')}
            >
              <Flag size={12} />
              <span>{mapPickMode === 'START' ? '출발지 선택 중' : '출발 찍기'}</span>
            </button>

            <button
              type="button"
              className={`pick-map-btn end-pick ${mapPickMode === 'END' ? 'active' : ''}`}
              onClick={() => setMapPickMode(mapPickMode === 'END' ? null : 'END')}
            >
              <Flag size={12} />
              <span>{mapPickMode === 'END' ? '도착지 선택 중' : '도착 찍기'}</span>
            </button>
          </div>
        </div>

        {route && (
          <div className="sim-controls-inline">
            <button type="button" className="sim-btn" onClick={onTogglePlay}>
              {isPlaying ? <Pause size={13} /> : <Play size={13} />}
              <span>{isPlaying ? '정지' : '시뮬레이션'}</span>
            </button>

            <button type="button" className="sim-btn-icon" onClick={onResetSim} title="처음부터 재생">
              <RotateCcw size={13} />
            </button>

            <div className="speed-selector">
              <FastForward size={12} />
              <select value={simSpeed} onChange={(e) => setSimSpeed(Number(e.target.value))}>
                <option value={1}>1x</option>
                <option value={2}>2x</option>
                <option value={5}>5x</option>
              </select>
            </div>
          </div>
        )}
      </div>

      {route && roadPathsState.status !== 'idle' && (
        <div className={`map-road-status-bar status-${roadPathsState.status}`}>
          {roadPathsState.status === 'loading' && (
            <span className="road-status-text">
              <Loader2 size={13} className="spin-icon" />
              실제 도로 기반 시내버스 경로 불러오는 중... ({roadPathsState.totalCount}구간)
            </span>
          )}
          {roadPathsState.status === 'ready' && (
            <span className="road-status-text">
              <CheckCircle2 size={13} />
              {roadPathsState.tagoCount > 0
                ? `TAGO 공식 경유정류소 ${roadPathsState.tagoCount}구간 연동 · 실제 도로 경로 적용 (${roadPathsState.osrmCount}/${roadPathsState.totalCount})`
                : `실제 도로 경로 적용됨 (${roadPathsState.osrmCount}/${roadPathsState.totalCount}구간 · 경유 정류장 반영)`}
            </span>
          )}
          {(roadPathsState.status === 'partial' || roadPathsState.status === 'fallback') && (
            <>
              <span className="road-status-text">
                <AlertTriangle size={13} />
                {roadPathsState.status === 'partial'
                  ? `실제 도로 ${roadPathsState.osrmCount}/${roadPathsState.totalCount}구간 적용 (미연결 구간 점선 표시)`
                  : '네트워크 오류/오프라인으로 직선 참고선(점선) 표시 중'}
              </span>
              <button type="button" className="road-retry-btn" onClick={handleRetryRoadFetch}>
                <RefreshCw size={11} />
                <span>다시 시도</span>
              </button>
            </>
          )}
        </div>
      )}

      {mapPickMode && (
        <div className={`map-pick-banner ${mapPickMode === 'START' ? 'banner-start' : 'banner-end'}`}>
          <span style={{ display: 'inline-flex', alignItems: 'center', gap: '6px' }}>
            <MapPin size={14} />
            지도에서 원하는 위치를 클릭하면 <strong>{mapPickMode === 'START' ? '출발지' : '도착지'}</strong>로 설정됩니다.
          </span>
          <button type="button" className="banner-close" onClick={() => setMapPickMode(null)}>취소</button>
        </div>
      )}

      {toastMsg && (
        <div className="map-toast-notification">
          <CheckCircle2 size={14} />
          <span>{toastMsg}</span>
        </div>
      )}

      <div ref={mapRef} className="leaflet-map-element" />

      {route && route.segments && (
        <div className="sim-progress-bar-wrapper">
          <div
            className="sim-progress-fill"
            style={{
              width: `${((simStepIndex + simProgressRatio) / route.segments.length) * 100}%`
            }}
          />
          <span className="sim-status-label">
            운행 구간: <strong>{route.segments[simStepIndex]?.routeNo}</strong> ({simStepIndex + 1}/{route.segments.length})
          </span>
        </div>
      )}
    </div>
  );
}
