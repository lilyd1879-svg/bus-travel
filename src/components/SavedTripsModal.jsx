import React, { useState, useEffect } from 'react';
import { X, Bookmark, Trash2, Copy, Check, Route, Navigation, FolderOpen } from 'lucide-react';

const STORAGE_KEY_SAVED_TRIPS = 'korea_citybus_offline_saved_trips';

export function getOfflineSavedTrips() {
  try {
    const raw = localStorage.getItem(STORAGE_KEY_SAVED_TRIPS);
    return raw ? JSON.parse(raw) : [];
  } catch (e) {
    return [];
  }
}

export function saveTripOffline(route) {
  try {
    const trips = getOfflineSavedTrips();
    const newTrip = {
      id: `TRIP_${Date.now()}`,
      savedAt: new Date().toLocaleString('ko-KR'),
      title: route.title,
      totalDurationText: route.totalDurationText,
      totalFareText: route.totalFareText,
      transferCount: route.transferCount,
      totalDistanceKm: route.totalDistanceKm,
      fullRoute: route,
      segments: (route.segments || []).map(s => ({
        routeNo: s.routeNo,
        fromStop: s.fromStop,
        toStop: s.toStop,
        depTime: s.depTime,
        arrTime: s.arrTime,
        fare: s.fare,
        tip: s.tip
      }))
    };
    const updated = [newTrip, ...trips.slice(0, 19)];
    localStorage.setItem(STORAGE_KEY_SAVED_TRIPS, JSON.stringify(updated));
    return true;
  } catch (e) {
    return false;
  }
}

export default function SavedTripsModal({ isOpen, onClose, onLoadSavedTrip, currentRoute }) {
  const [savedTrips, setSavedTrips] = useState([]);
  const [copiedId, setCopiedId] = useState(null);

  useEffect(() => {
    if (isOpen) {
      setSavedTrips(getOfflineSavedTrips());
    }
  }, [isOpen]);

  if (!isOpen) return null;

  const handleDeleteTrip = (id) => {
    const updated = savedTrips.filter(t => t.id !== id);
    setSavedTrips(updated);
    localStorage.setItem(STORAGE_KEY_SAVED_TRIPS, JSON.stringify(updated));
  };

  const handleCopyText = (trip) => {
    let text = `[한국 시내버스 여행 - 오프라인 여정표]\n`;
    text += `코스: ${trip.title}\n`;
    text += `소요시간: ${trip.totalDurationText} | 환승: ${trip.transferCount}회 | 요금: ${trip.totalFareText}\n`;
    text += `--------------------------------------------------\n`;
    trip.segments.forEach((seg, i) => {
      text += `${i + 1}. [${seg.routeNo}] ${seg.fromStop} (${seg.depTime}) → ${seg.toStop} (${seg.arrTime})\n`;
      if (seg.tip) text += `   안내: ${seg.tip}\n`;
    });
    text += `--------------------------------------------------\n`;
    text += `저장일시: ${trip.savedAt}`;

    navigator.clipboard.writeText(text).then(() => {
      setCopiedId(trip.id);
      setTimeout(() => setCopiedId(null), 2000);
    });
  };

  const handleSaveCurrent = () => {
    if (currentRoute) {
      saveTripOffline(currentRoute);
      setSavedTrips(getOfflineSavedTrips());
    }
  };

  return (
    <div className="modal-backdrop" onClick={onClose}>
      <div
        className="modal-content"
        onClick={e => e.stopPropagation()}
        style={{ maxWidth: '760px' }}
      >
        <div className="modal-header">
          <div className="modal-title-row">
            <FolderOpen className="modal-icon" size={20} />
            <div>
              <h3>오프라인 보관함</h3>
              <div style={{ fontSize: '0.75rem', color: 'var(--ink-muted)' }}>
                브라우저 로컬 저장소에 보관되어 통신이 끊겨도 바로 열람할 수 있습니다.
              </div>
            </div>
          </div>
          <button type="button" className="close-btn" onClick={onClose} aria-label="닫기">
            <X size={18} />
          </button>
        </div>

        <div className="modal-body">
          {currentRoute && (
            <div style={{
              background: 'var(--surface-subtle)',
              border: '1px solid var(--border)',
              borderRadius: '10px',
              padding: '12px 14px',
              display: 'flex',
              justifyContent: 'space-between',
              alignItems: 'center',
              flexWrap: 'wrap',
              gap: '10px'
            }}>
              <div>
                <div style={{ fontSize: '0.84rem', fontWeight: 700, color: 'var(--ink)' }}>
                  현재 조회 경로: {currentRoute.title}
                </div>
                <div style={{ fontSize: '0.75rem', color: 'var(--ink-muted)', marginTop: '2px' }}>
                  {currentRoute.totalDurationText} · 환승 {currentRoute.transferCount}회 · {currentRoute.totalFareText}
                </div>
              </div>
              <button type="button" className="btn-primary" onClick={handleSaveCurrent}>
                <Bookmark size={14} />
                <span>현재 경로 저장</span>
              </button>
            </div>
          )}

          <div>
            <h4 style={{ fontSize: '0.88rem', fontWeight: 700, marginBottom: '10px', color: 'var(--ink)' }}>
              저장된 여정 ({savedTrips.length}건)
            </h4>

            {savedTrips.length === 0 ? (
              <div className="results-empty-card">
                <Route size={28} />
                <h3>저장된 여정이 없습니다</h3>
                <p>경로를 조회한 뒤 [오프라인 저장]을 누르면 이곳에 보관됩니다.</p>
              </div>
            ) : (
              <div style={{ display: 'flex', flexDirection: 'column', gap: '10px' }}>
                {savedTrips.map((trip) => (
                  <div
                    key={trip.id}
                    style={{
                      background: 'var(--surface)',
                      border: '1px solid var(--border)',
                      borderRadius: '10px',
                      padding: '13px 14px',
                      display: 'flex',
                      flexDirection: 'column',
                      gap: '8px'
                    }}
                  >
                    <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start', flexWrap: 'wrap', gap: '8px' }}>
                      <div>
                        <div style={{ fontSize: '0.9rem', fontWeight: 700, color: 'var(--ink)' }}>
                          {trip.title}
                        </div>
                        <div style={{ fontSize: '0.75rem', color: 'var(--ink-muted)', marginTop: '3px', display: 'flex', flexWrap: 'wrap', gap: '8px' }}>
                          <span>소요 {trip.totalDurationText}</span>
                          <span>환승 {trip.transferCount}회</span>
                          <span>요금 {trip.totalFareText}</span>
                          <span>저장 {trip.savedAt}</span>
                        </div>
                      </div>

                      <div style={{ display: 'flex', gap: '6px' }}>
                        {onLoadSavedTrip && (
                          <button
                            type="button"
                            className="header-btn"
                            onClick={() => {
                              onLoadSavedTrip(trip);
                              onClose();
                            }}
                            style={{ color: 'var(--bus-trunk)', borderColor: 'var(--bus-trunk-bd)', background: 'var(--bus-trunk-bg)' }}
                          >
                            <Navigation size={13} />
                            <span>불러오기</span>
                          </button>
                        )}

                        <button
                          type="button"
                          className="header-btn"
                          onClick={() => handleCopyText(trip)}
                          style={copiedId === trip.id ? { background: 'var(--bus-branch)', color: '#fff', borderColor: 'var(--bus-branch)' } : undefined}
                        >
                          {copiedId === trip.id ? <Check size={13} /> : <Copy size={13} />}
                          <span>{copiedId === trip.id ? '복사됨' : '텍스트 복사'}</span>
                        </button>

                        <button
                          type="button"
                          className="header-btn"
                          onClick={() => handleDeleteTrip(trip.id)}
                          style={{ color: 'var(--bus-express)', borderColor: 'var(--bus-express-bd)', background: 'var(--bus-express-bg)' }}
                          aria-label="여정 삭제"
                        >
                          <Trash2 size={13} />
                        </button>
                      </div>
                    </div>

                    <div style={{
                      fontSize: '0.76rem',
                      color: 'var(--ink-secondary)',
                      background: 'var(--surface-subtle)',
                      padding: '7px 10px',
                      borderRadius: '6px',
                      lineHeight: 1.5
                    }}>
                      {trip.segments.map((s, idx) => (
                        <span key={idx}>
                          <strong>[{s.routeNo}]</strong> {s.fromStop} → {s.toStop}
                          {idx < trip.segments.length - 1 ? ' · ' : ''}
                        </span>
                      ))}
                    </div>
                  </div>
                ))}
              </div>
            )}
          </div>
        </div>

        <div className="modal-footer">
          <button type="button" className="btn-primary" onClick={onClose}>
            닫기
          </button>
        </div>
      </div>
    </div>
  );
}
