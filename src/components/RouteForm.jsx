import React, { useState, useRef, useEffect } from 'react';
import { BUS_STOPS } from '../data/busStops.js';
import { PRESET_TRIPS } from '../data/presetTrips.js';
import { KOREA_226_REGIONS } from '../data/koreaRegions226.js';
import { ArrowUpDown, Search, Zap, RefreshCw, MousePointerClick, Clock, Moon, Sun, Globe, X } from 'lucide-react';

function stripLeadingEmoji(text) {
  return (text || '').replace(/^[^\p{L}\p{N}\[]+\s*/u, '').trim();
}

export default function RouteForm({
  startStopInput,
  setStartStopInput,
  endStopInput,
  setEndStopInput,
  routeOption,
  setRouteOption,
  departureTime,
  setDepartureTime,
  onSearch,
  onSelectPreset,
  mapPickMode,
  setMapPickMode
}) {
  const [startQuery, setStartQuery] = useState("");
  const [endQuery, setEndQuery] = useState("");

  const [isStartFocused, setIsStartFocused] = useState(false);
  const [isEndFocused, setIsEndFocused] = useState(false);

  const [regionModalTarget, setRegionModalTarget] = useState(null);
  const [selectedSidoIndex, setSelectedSidoIndex] = useState(0);

  const startContainerRef = useRef(null);
  const endContainerRef = useRef(null);

  useEffect(() => {
    if (typeof startStopInput === 'string') {
      const stop = BUS_STOPS.find(s => s.id === startStopInput);
      setStartQuery(stop ? stop.name : startStopInput);
    } else if (startStopInput && startStopInput.name) {
      setStartQuery(startStopInput.name);
    }
  }, [startStopInput]);

  useEffect(() => {
    if (typeof endStopInput === 'string') {
      const stop = BUS_STOPS.find(s => s.id === endStopInput);
      setEndQuery(stop ? stop.name : endStopInput);
    } else if (endStopInput && endStopInput.name) {
      setEndQuery(endStopInput.name);
    }
  }, [endStopInput]);

  useEffect(() => {
    const handleOutsideClick = (e) => {
      if (startContainerRef.current && !startContainerRef.current.contains(e.target)) {
        setIsStartFocused(false);
      }
      if (endContainerRef.current && !endContainerRef.current.contains(e.target)) {
        setIsEndFocused(false);
      }
    };
    document.addEventListener('mousedown', handleOutsideClick);
    return () => document.removeEventListener('mousedown', handleOutsideClick);
  }, []);

  const filteredStartStops = BUS_STOPS.filter(s =>
    s.name.toLowerCase().includes(startQuery.toLowerCase()) ||
    s.city.toLowerCase().includes(startQuery.toLowerCase())
  ).slice(0, 7);

  const filteredEndStops = BUS_STOPS.filter(s =>
    s.name.toLowerCase().includes(endQuery.toLowerCase()) ||
    s.city.toLowerCase().includes(endQuery.toLowerCase())
  ).slice(0, 7);

  const handleSwap = () => {
    const tempInput = startStopInput;
    const tempQuery = startQuery;

    setStartStopInput(endStopInput);
    setStartQuery(endQuery);

    setEndStopInput(tempInput);
    setEndQuery(tempQuery);
  };

  const handleSetCurrentTime = () => {
    const now = new Date();
    const h = String(now.getHours()).padStart(2, '0');
    const m = String(now.getMinutes()).padStart(2, '0');
    setDepartureTime(`${h}:${m}`);
  };

  const handleSelectSigungu = (sidoName, sigunguName) => {
    const fullLocationName = `${sidoName} ${sigunguName} 버스정류장`;
    if (regionModalTarget === 'START') {
      setStartStopInput(fullLocationName);
      setStartQuery(fullLocationName);
    } else if (regionModalTarget === 'END') {
      setEndStopInput(fullLocationName);
      setEndQuery(fullLocationName);
    }
    setRegionModalTarget(null);
  };

  return (
    <div className="route-form-card">
      <div className="search-inputs-stack">
        <div className="inputs-pair-box">
          {/* Departure Field */}
          <div className="input-group-compact" ref={startContainerRef}>
            <div className="field-label-row">
              <span className="input-label">
                <span className="dot-start" /> 출발 정류장
              </span>
              <div className="field-mini-actions">
                <button
                  type="button"
                  className="mini-action-btn"
                  onClick={() => setRegionModalTarget('START')}
                >
                  <Globe size={11} /> 226 시·군·구
                </button>
                <button
                  type="button"
                  className={`mini-action-btn ${mapPickMode === 'START' ? 'active' : ''}`}
                  onClick={() => setMapPickMode(mapPickMode === 'START' ? null : 'START')}
                >
                  <MousePointerClick size={11} />
                  <span>{mapPickMode === 'START' ? '지도 선택 중' : '지도 선택'}</span>
                </button>
              </div>
            </div>

            <div className="input-wrapper">
              <input
                type="text"
                className="search-input"
                placeholder="출발지 입력 (예: 서울역, 문경 점촌, 제주공항)"
                value={startQuery}
                onChange={(e) => {
                  setStartQuery(e.target.value);
                  setStartStopInput(e.target.value);
                }}
                onFocus={() => setIsStartFocused(true)}
                onKeyDown={(e) => {
                  if (e.key === 'Escape') setIsStartFocused(false);
                  if (e.key === 'Enter') {
                    setIsStartFocused(false);
                    onSearch();
                  }
                }}
              />
            </div>

            {isStartFocused && filteredStartStops.length > 0 && (
              <div className="dropdown-menu">
                {filteredStartStops.map((stop) => (
                  <div
                    key={stop.id}
                    className="dropdown-item"
                    onMouseDown={() => {
                      setStartStopInput(stop.id);
                      setStartQuery(stop.name);
                      setIsStartFocused(false);
                    }}
                  >
                    <div className="stop-name-row">
                      <span className="stop-name">{stop.name}</span>
                      {stop.isHub && <span className="hub-badge">주요 거점</span>}
                    </div>
                    <span className="stop-location">{stop.city} · {stop.desc}</span>
                  </div>
                ))}
              </div>
            )}
          </div>

          <div className="swap-row-inline">
            <button
              type="button"
              className="swap-btn-inline"
              onClick={handleSwap}
              title="출발지와 도착지 위치 바꾸기"
            >
              <ArrowUpDown size={12} />
              <span>출발·도착 바꾸기</span>
            </button>
          </div>

          {/* Arrival Field */}
          <div className="input-group-compact" ref={endContainerRef}>
            <div className="field-label-row">
              <span className="input-label">
                <span className="dot-end" /> 도착 정류장
              </span>
              <div className="field-mini-actions">
                <button
                  type="button"
                  className="mini-action-btn"
                  onClick={() => setRegionModalTarget('END')}
                >
                  <Globe size={11} /> 226 시·군·구
                </button>
                <button
                  type="button"
                  className={`mini-action-btn end-pick ${mapPickMode === 'END' ? 'active' : ''}`}
                  onClick={() => setMapPickMode(mapPickMode === 'END' ? null : 'END')}
                >
                  <MousePointerClick size={11} />
                  <span>{mapPickMode === 'END' ? '지도 선택 중' : '지도 선택'}</span>
                </button>
              </div>
            </div>

            <div className="input-wrapper">
              <input
                type="text"
                className="search-input"
                placeholder="도착지 입력 (예: 부산역, 호미곶, 대관령 횡계)"
                value={endQuery}
                onChange={(e) => {
                  setEndQuery(e.target.value);
                  setEndStopInput(e.target.value);
                }}
                onFocus={() => setIsEndFocused(true)}
                onKeyDown={(e) => {
                  if (e.key === 'Escape') setIsEndFocused(false);
                  if (e.key === 'Enter') {
                    setIsEndFocused(false);
                    onSearch();
                  }
                }}
              />
            </div>

            {isEndFocused && filteredEndStops.length > 0 && (
              <div className="dropdown-menu">
                {filteredEndStops.map((stop) => (
                  <div
                    key={stop.id}
                    className="dropdown-item"
                    onMouseDown={() => {
                      setEndStopInput(stop.id);
                      setEndQuery(stop.name);
                      setIsEndFocused(false);
                    }}
                  >
                    <div className="stop-name-row">
                      <span className="stop-name">{stop.name}</span>
                      {stop.isHub && <span className="hub-badge">주요 거점</span>}
                    </div>
                    <span className="stop-location">{stop.city} · {stop.desc}</span>
                  </div>
                ))}
              </div>
            )}
          </div>
        </div>

        {/* Departure Time Selection Bar */}
        <div className="time-select-bar">
          <span className="time-bar-label">
            <Clock size={13} /> 출발 시각
          </span>
          <div className="time-quick-chips">
            <button type="button" className="time-chip" onClick={handleSetCurrentTime}>
              현재 ({departureTime})
            </button>
            <button type="button" className="time-chip" onClick={() => setDepartureTime("06:00")}>
              <Sun size={11} /> 06:00
            </button>
            <button type="button" className="time-chip" onClick={() => setDepartureTime("01:00")}>
              <Moon size={11} /> 심야 01:00
            </button>
            <input
              type="time"
              className="time-custom-input"
              value={departureTime}
              onChange={(e) => setDepartureTime(e.target.value)}
            />
          </div>
        </div>
      </div>

      {/* Options & Submit */}
      <div className="form-footer">
        <div className="option-selector">
          <button
            type="button"
            className={`option-btn ${routeOption === 'FASTEST' ? 'active' : ''}`}
            onClick={() => setRouteOption('FASTEST')}
          >
            <Zap size={13} /> 최단 시간
          </button>
          <button
            type="button"
            className={`option-btn ${routeOption === 'MIN_TRANSFERS' ? 'active' : ''}`}
            onClick={() => setRouteOption('MIN_TRANSFERS')}
          >
            <RefreshCw size={13} /> 최소 환승
          </button>
        </div>

        <button
          type="button"
          className="submit-search-btn"
          onClick={() => {
            setIsStartFocused(false);
            setIsEndFocused(false);
            onSearch();
          }}
        >
          <Search size={15} />
          <span>시내버스 노선 짜기</span>
        </button>
      </div>

      {/* Preset Trips Strip */}
      <div className="preset-trips-section">
        <span className="preset-label">대표 종단·횡단 코스</span>
        <div className="preset-chips">
          {PRESET_TRIPS.map((trip) => (
            <button
              key={trip.id}
              type="button"
              className="preset-chip"
              onClick={() => onSelectPreset(trip)}
            >
              {stripLeadingEmoji(trip.title)}
              {trip.estTime ? ` (${trip.estTime})` : ''}
            </button>
          ))}
        </div>
      </div>

      {/* 226개 시·군·구 행정구역 선택 모달 */}
      {regionModalTarget && (
        <div className="modal-overlay" onClick={() => setRegionModalTarget(null)}>
          <div className="modal-content region-modal-content" onClick={(e) => e.stopPropagation()}>
            <div className="modal-header">
              <div className="modal-title-row">
                <Globe size={18} className="modal-icon" />
                <h3>전국 226개 시·군·구 정류소 선택 ({regionModalTarget === 'START' ? '출발지' : '도착지'})</h3>
              </div>
              <button type="button" className="modal-close-btn" onClick={() => setRegionModalTarget(null)}>
                <X size={18} />
              </button>
            </div>

            <div className="region-modal-body">
              <div className="region-sido-list">
                {KOREA_226_REGIONS.map((region, idx) => (
                  <button
                    key={region.sido}
                    type="button"
                    className={`region-sido-btn ${selectedSidoIndex === idx ? 'active' : ''}`}
                    onClick={() => setSelectedSidoIndex(idx)}
                  >
                    {region.sido} ({region.sigunguList.length})
                  </button>
                ))}
              </div>

              <div className="region-sigungu-pane">
                <div style={{ fontSize: '0.84rem', fontWeight: 700, color: 'var(--ink-secondary)' }}>
                  {KOREA_226_REGIONS[selectedSidoIndex].sido} ({KOREA_226_REGIONS[selectedSidoIndex].sigunguList.length}개)
                </div>
                <div className="region-sigungu-grid">
                  {KOREA_226_REGIONS[selectedSidoIndex].sigunguList.map((sigungu) => (
                    <button
                      key={sigungu}
                      type="button"
                      className="region-sigungu-btn"
                      onClick={() => handleSelectSigungu(KOREA_226_REGIONS[selectedSidoIndex].sido, sigungu)}
                    >
                      {sigungu}
                    </button>
                  ))}
                </div>
              </div>
            </div>

            <div className="modal-footer">
              <span style={{ fontSize: '0.76rem', color: 'var(--ink-muted)', marginRight: 'auto' }}>
                전국 17개 시도 · 226개 기초지자체 시내·농어촌버스 연결
              </span>
              <button type="button" className="btn-secondary" onClick={() => setRegionModalTarget(null)}>
                닫기
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
