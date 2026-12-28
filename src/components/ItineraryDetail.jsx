import React, { useState } from 'react';
import {
  Share2, Clock, Bus, Eye, ListOrdered, Info, RefreshCw,
  CreditCard, Bookmark, Check, ChevronDown, ChevronUp, AlertTriangle
} from 'lucide-react';
import { getRouteIntermediateStops, getRouteBasicInfo } from '../engine/tagoApi.js';
import { saveTripOffline } from './SavedTripsModal.jsx';
import { getBusToneClass } from './RouteResults.jsx';

function stripDecorativeEmoji(text) {
  return (text || '').replace(/[\u{1F300}-\u{1FAFF}\u{2600}-\u{27BF}]/gu, '').replace(/\s{2,}/g, ' ').trim();
}

export default function ItineraryDetail({
  route,
  onShareRoute,
  activePresetTrip,
  onFocusSegmentOnMap
}) {
  const [expandedStopsMap, setExpandedStopsMap] = useState({});
  const [isSaved, setIsSaved] = useState(false);

  if (!route || !Array.isArray(route.segments) || route.segments.length === 0) {
    return null;
  }

  const toggleStopsExpand = (idx) => {
    setExpandedStopsMap(prev => ({
      ...prev,
      [idx]: !prev[idx]
    }));
  };

  const handleSaveTrip = () => {
    saveTripOffline(route);
    setIsSaved(true);
    setTimeout(() => setIsSaved(false), 2500);
  };

  return (
    <div className="itinerary-detail-card">
      <div className="itinerary-header">
        <div>
          <h3 className="detail-title">
            <Bus size={17} style={{ flexShrink: 0, marginTop: '3px', color: 'var(--bus-trunk)' }} />
            <span>{route.title}</span>
          </h3>
          <p className="itinerary-subtitle">
            총 {route.segments.length}구간 · {route.totalDurationText} · {route.totalDistanceKm} km · 예상 요금 {route.totalFareText}
          </p>
        </div>

        <div className="action-button-group">
          <button
            type="button"
            className={`icon-btn-secondary ${isSaved ? 'is-saved' : ''}`}
            onClick={handleSaveTrip}
          >
            {isSaved ? <Check size={14} /> : <Bookmark size={14} />}
            <span>{isSaved ? '오프라인 저장됨' : '오프라인 저장'}</span>
          </button>

          <button type="button" className="icon-btn-primary" onClick={onShareRoute}>
            <Share2 size={14} />
            <span>일정 공유</span>
          </button>
        </div>
      </div>

      {activePresetTrip && (
        <div className="highlights-box">
          <div className="highlights-title">코스 주요 포인트</div>
          <div className="highlights-tags">
            {activePresetTrip.highlights.map((h, i) => (
              <span key={i} className="highlight-tag">· {h}</span>
            ))}
          </div>
        </div>
      )}

      {/* Clean Transit Timeline */}
      <div className="timeline-container">
        {route.segments.map((seg, idx) => {
          const basicInfo = getRouteBasicInfo(seg.routeNo);
          const intermediateStops = getRouteIntermediateStops(seg.routeNo, seg.fromStop, seg.toStop);
          const isStopsExpanded = Boolean(expandedStopsMap[idx]);
          const toneClass = getBusToneClass(seg);

          const firstTime = seg.firstTime || basicInfo.firstTime;
          const lastTime = seg.lastTime || basicInfo.lastTime;
          const intervalText = seg.intervalText || basicInfo.interval;
          const operatingCompany = seg.operatingCompany || basicInfo.operatingCompany;

          const cleanTransferNote = stripDecorativeEmoji(seg.transferNote || '광역 통합 환승 할인 적용');
          const cleanTip = stripDecorativeEmoji(seg.tip);
          const isWaitOrWarning = /대기|변경|기본요금 재차감|미연동/.test(cleanTransferNote);

          return (
            <div key={idx} className="timeline-step">
              <div className="timeline-left">
                <div className={`step-number-circle ${toneClass}`}>{idx + 1}</div>
                {idx < route.segments.length - 1 && <div className="timeline-line" />}
              </div>

              <div className="timeline-right">
                <div className="step-card-header">
                  <span className={`bus-no-hero ${toneClass}`}>{seg.routeNo}</span>
                  <span className="bus-type-badge">{seg.busType}</span>
                  <span className="city-pill">{seg.operatingCity}</span>

                  <button
                    type="button"
                    className="focus-map-btn"
                    onClick={() => onFocusSegmentOnMap && onFocusSegmentOnMap(idx)}
                    title="해당 구간 지도에서 보기"
                  >
                    <Eye size={11} />
                    <span>지도</span>
                  </button>

                  <span className={`fare-badge ${seg.fare === 0 ? 'is-free' : ''}`}>
                    {seg.fare > 0
                      ? `${seg.fare.toLocaleString()}원`
                      : (seg.isFreePolicyBus ? '전면 무료 (0원)' : '환승 무료 (0원)')}
                  </span>
                </div>

                <div className="route-info-meta-bar">
                  <span>첫차 {firstTime} · 막차 {lastTime} · 배차 {intervalText}</span>
                  <span>{operatingCompany}</span>
                </div>

                <div className="step-location-flow">
                  <div className="stop-row-line">
                    <div className="stop-row-left">
                      <span className="stop-role">승차</span>
                      <span className="stop-name-text">{seg.fromStop}</span>
                    </div>
                    <span className="time-text">{seg.depTime} 출발</span>
                  </div>

                  <div className="duration-mid-row">
                    <span>{seg.durationMin}분 이동 · {seg.distanceKm} km</span>
                  </div>

                  <div className="stop-row-line">
                    <div className="stop-row-left">
                      <span className="stop-role role-arr">하차</span>
                      <span className="stop-name-text">{seg.toStop}</span>
                    </div>
                    <span className="time-text">{seg.arrTime} 도착</span>
                  </div>
                </div>

                <div className="step-meta-details">
                  <div className={`step-meta-line ${isWaitOrWarning ? 'is-warning' : ''}`}>
                    {isWaitOrWarning ? <AlertTriangle size={13} /> : <CreditCard size={13} />}
                    <span>{cleanTransferNote}</span>
                  </div>

                  {Array.isArray(seg.backupLines) && seg.backupLines.length > 0 && (
                    <div className="step-meta-line">
                      <RefreshCw size={12} />
                      <span>대체 노선: {seg.backupLines.join(', ')}</span>
                    </div>
                  )}

                  {cleanTip && (
                    <div className="step-meta-line">
                      <Info size={12} />
                      <span>{cleanTip}</span>
                    </div>
                  )}
                </div>

                <div className="intermediate-stops-section">
                  <button
                    type="button"
                    className="stops-toggle-btn"
                    onClick={() => toggleStopsExpand(idx)}
                  >
                    <ListOrdered size={12} />
                    <span>경유 정류장 {intermediateStops.length}개</span>
                    {isStopsExpanded ? <ChevronUp size={12} /> : <ChevronDown size={12} />}
                  </button>

                  {isStopsExpanded && (
                    <div className="stops-chain-box">
                      <div className="stops-chain-title">{seg.routeNo} 경유 정류장</div>
                      <div className="stops-chain-tags">
                        {intermediateStops.map((stop, sIdx) => (
                          <React.Fragment key={sIdx}>
                            <span className={`stop-chain-tag ${sIdx === 0 ? 'start-tag' : sIdx === intermediateStops.length - 1 ? 'end-tag' : ''}`}>
                              {stop}
                            </span>
                            {sIdx < intermediateStops.length - 1 && <span className="chain-arrow">→</span>}
                          </React.Fragment>
                        ))}
                      </div>
                    </div>
                  )}
                </div>

                {idx < route.segments.length - 1 && (
                  <div className="transfer-wait-indicator">
                    <Clock size={12} />
                    <span>환승 대기 예상 약 {seg.transferWaitMin || 10}분</span>
                  </div>
                )}
              </div>
            </div>
          );
        })}
      </div>

      <div className="travel-tips-footer">
        <h4>이용 안내</h4>
        <ul>
          <li>전국 호환 교통카드(선·후불) 사용 시 광역·관내 환승 할인이 적용됩니다.</li>
          <li>시·군 경계 구간은 하차 태그 미실시 시 다음 승차에서 추가 요금이 부과될 수 있습니다.</li>
          <li>농어촌버스 배차 시간은 변동될 수 있으므로 출발 전 지역 BIS 시간표를 함께 확인하세요.</li>
        </ul>
      </div>
    </div>
  );
}
