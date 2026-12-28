import React from 'react';
import { Clock, RefreshCw, Navigation, Bus, CheckCircle2 } from 'lucide-react';
import { formatWon } from '../utils/geoUtils.js';

function cleanTag(tag) {
  return (tag || '시내버스 전용').replace(/^[^\p{L}\p{N}]+\s*/u, '').trim();
}

export function getBusToneClass(seg) {
  if (!seg) return 'bus-tone-trunk';
  if (seg.isWalk || seg.busType === '도보') return 'bus-tone-walk';
  const type = `${seg.busType || ''} ${seg.routeNo || ''}`;
  if (seg.isFreePolicyBus || (seg.fare === 0 && type.includes('무료'))) return 'bus-tone-free';
  if (/심야|\bN\d/.test(type)) return 'bus-tone-night';
  if (/광역|급행|직행|좌석|BRT|리무진/.test(type)) return 'bus-tone-express';
  if (/농어촌|마을|지선|순환|공영|와와|행복/.test(type)) return 'bus-tone-branch';
  return 'bus-tone-trunk';
}

export default function RouteResults({
  routes,
  selectedRouteId,
  onSelectRoute,
  activePresetTrip
}) {
  if (!Array.isArray(routes) || routes.length === 0) {
    return (
      <div className="results-empty-card">
        <Bus size={34} strokeWidth={1.6} />
        <h3>연결된 육로 시내버스 경로가 없습니다</h3>
        <p>해상·도서 단절 구간(내륙 ↔ 제주도·울릉도·비연륙도 등)이거나 직결·환승 가능한 시내버스 노선이 없는 구간입니다.</p>
      </div>
    );
  }

  return (
    <div className="route-results-section">
      <div className="results-header-row">
        <h3 className="results-title">
          탐색 결과 ({routes.length}개)
        </h3>
        {activePresetTrip && (
          <span className="active-preset-tag">
            {activePresetTrip.badge}
          </span>
        )}
      </div>

      <div className="results-grid">
        {routes.map((route) => {
          if (!route) return null;
          const isSelected = route.id === selectedRouteId;
          const segments = Array.isArray(route.segments) ? route.segments : [];
          const isFreeTotal = route.totalFare === 0;

          return (
            <div
              key={route.id || Math.random()}
              className={`result-card ${isSelected ? 'selected' : ''}`}
              onClick={() => onSelectRoute(route)}
            >
              <div className="card-top-bar">
                <span className="tag-chip">{cleanTag(route.tag)}</span>
                <span className="pure-bus-badge">
                  <CheckCircle2 size={12} /> 시내버스 100%
                </span>
              </div>

              <div className="route-title-row">
                <span className="total-time-hero">{route.totalDurationText}</span>
                <span className={`card-fare-hero ${isFreeTotal ? 'is-free' : ''}`}>
                  {isFreeTotal ? '무료 (0원)' : formatWon(route.totalFare)}
                </span>
              </div>

              <h4 className="card-route-title">{route.title}</h4>

              <div className="summary-meta-inline">
                <span>
                  <RefreshCw size={12} /> 환승 <strong>{route.transferCount}회</strong>
                </span>
                <span>
                  <Navigation size={12} /> <strong>{route.totalDistanceKm} km</strong>
                </span>
                <span>
                  <Clock size={12} /> <strong>{route.startTimeText} ~ {route.endTimeText}</strong>
                </span>
              </div>

              <div className="bus-lines-preview">
                <span className="preview-label">탑승 노선</span>
                <div className="line-badges">
                  {segments.map((seg, i) => (
                    <React.Fragment key={i}>
                      <span className={`bus-no-badge ${getBusToneClass(seg)}`}>{seg.routeNo}</span>
                      {i < segments.length - 1 && <span className="arrow-sep">→</span>}
                    </React.Fragment>
                  ))}
                </div>
              </div>
            </div>
          );
        })}
      </div>
    </div>
  );
}
