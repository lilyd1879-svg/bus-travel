import React, { useState, useEffect, useRef, useCallback } from 'react';
import Header from './components/Header.jsx';
import RouteForm from './components/RouteForm.jsx';
import RouteResults from './components/RouteResults.jsx';
import ItineraryDetail from './components/ItineraryDetail.jsx';
import MapView from './components/MapView.jsx';
import ApiKeyModal from './components/ApiKeyModal.jsx';
import RouteShareModal from './components/RouteShareModal.jsx';
import TestReportModal from './components/TestReportModal.jsx';
import SavedTripsModal from './components/SavedTripsModal.jsx';
import OfflineBanner from './components/OfflineBanner.jsx';
import { findCityBusRoutes } from './engine/routePlanner.js';
import { getStoredApiKey } from './engine/tagoApi.js';
import { resolveOrCreateStop } from './data/busStops.js';
import { PRESET_TRIPS } from './data/presetTrips.js';
import { BusRouteAutoUpdater } from './services/busRouteAutoUpdater.js';

export default function App() {
  const [startStopInput, setStartStopInput] = useState("STOP_SEOUL_01");
  const [endStopInput, setEndStopInput] = useState("STOP_BUSAN_02");
  const [routeOption, setRouteOption] = useState("FASTEST");

  const getNowTimeStr = () => {
    const now = new Date();
    return `${String(now.getHours()).padStart(2, '0')}:${String(now.getMinutes()).padStart(2, '0')}`;
  };

  const [departureTime, setDepartureTime] = useState(
    PRESET_TRIPS[0]?.recommendedDepartureTime || getNowTimeStr()
  );
  const [activePresetTrip, setActivePresetTrip] = useState(PRESET_TRIPS[0]);

  const [routes, setRoutes] = useState([]);
  const [selectedRouteId, setSelectedRouteId] = useState(null);
  const [focusedSegmentIndex, setFocusedSegmentIndex] = useState(null);
  const [mapPickMode, setMapPickMode] = useState(null);

  const [isApiKeyModalOpen, setIsApiKeyModalOpen] = useState(false);
  const [isShareModalOpen, setIsShareModalOpen] = useState(false);
  const [isTestReportModalOpen, setIsTestReportModalOpen] = useState(false);
  const [isSavedTripsModalOpen, setIsSavedTripsModalOpen] = useState(false);
  const [isApiKeySet, setIsApiKeySet] = useState(Boolean(getStoredApiKey()));
  const [syncNotice, setSyncNotice] = useState("");
  const [isSyncing, setIsSyncing] = useState(false);

  const [simStepIndex, setSimStepIndex] = useState(0);
  const [simProgressRatio, setSimProgressRatio] = useState(0);
  const [isPlaying, setIsPlaying] = useState(false);
  const [simSpeed, setSimSpeed] = useState(1);
  const simIntervalRef = useRef(null);

  const resetSim = useCallback(() => {
    setIsPlaying(false);
    setSimStepIndex(0);
    setSimProgressRatio(0);
  }, []);

  const handleSearchRoutes = useCallback((customStart, customEnd, customTime) => {
    const sInput = customStart !== undefined ? customStart : startStopInput;
    const eInput = customEnd !== undefined ? customEnd : endStopInput;
    const timeStr = customTime !== undefined ? customTime : departureTime;

    const res = findCityBusRoutes(sInput, eInput, routeOption, timeStr);
    const validRoutes = Array.isArray(res) ? res : [];
    setRoutes(validRoutes);

    if (validRoutes.length > 0 && validRoutes[0]) {
      setSelectedRouteId(validRoutes[0].id);
    } else {
      setSelectedRouteId(null);
    }
    setFocusedSegmentIndex(null);
    resetSim();
  }, [startStopInput, endStopInput, routeOption, departureTime, resetSim]);

  useEffect(() => {
    BusRouteAutoUpdater.init();
    handleSearchRoutes();
  }, []);

  const handleManualSync = async () => {
    setIsSyncing(true);
    setSyncNotice("노선 개편 정보 수신 중...");
    const res = await BusRouteAutoUpdater.fetchLatestRouteUpdates();
    setIsSyncing(false);
    if (res.success) {
      setSyncNotice(`동기화 완료 (${res.timestamp})`);
      handleSearchRoutes();
    } else {
      setSyncNotice(`동기화 실패: ${res.message}`);
    }
    setTimeout(() => setSyncNotice(""), 4000);
  };

  const handleSelectPreset = (preset) => {
    setActivePresetTrip(preset);
    if (!preset) return;
    const nextTime = preset.recommendedDepartureTime || departureTime;
    if (preset.recommendedDepartureTime) {
      setDepartureTime(preset.recommendedDepartureTime);
    }
    setStartStopInput(preset.startStopId);
    setEndStopInput(preset.endStopId);
    handleSearchRoutes(preset.startStopId, preset.endStopId, nextTime);
  };

  const handleMapLocationSelect = useCallback((arg1, arg2, arg3, arg4) => {
    let lat, lng, name, mode;

    if (typeof arg1 === 'object' && arg1 !== null) {
      lat = Number(arg1.lat);
      lng = Number(arg1.lng);
      name = arg1.name || arg1.placeName;
      mode = arg2 || mapPickMode || 'START';
    } else {
      lat = Number(arg1);
      lng = Number(arg2);
      name = arg3;
      mode = arg4 || mapPickMode || 'START';
    }

    if (isNaN(lat) || isNaN(lng)) return;

    const coordsObj = { lat, lng, name: name || `선택 위치 (${lat.toFixed(4)}, ${lng.toFixed(4)})` };
    const customStop = resolveOrCreateStop(name || null, coordsObj);
    if (!customStop) return;

    if (mode === 'START') {
      setStartStopInput(customStop);
      setMapPickMode('END');
      handleSearchRoutes(customStop, undefined, departureTime);
    } else {
      setEndStopInput(customStop);
      setMapPickMode(null);
      handleSearchRoutes(undefined, customStop, departureTime);
    }
  }, [mapPickMode, departureTime, handleSearchRoutes]);

  const toggleMapPickMode = (mode) => {
    setMapPickMode(mode);
    if (mode && window.innerWidth < 1080) {
      const mapEl = document.getElementById('map-container-id');
      if (mapEl) mapEl.scrollIntoView({ behavior: 'smooth' });
    }
  };

  const handleFocusSegmentOnMap = (segIndex) => {
    setFocusedSegmentIndex(segIndex);
    if (window.innerWidth < 1080) {
      const mapEl = document.getElementById('map-container-id');
      if (mapEl) mapEl.scrollIntoView({ behavior: 'smooth' });
    }
  };

  const selectedRoute = (Array.isArray(routes) && routes.length > 0)
    ? (routes.find(r => r && r.id === selectedRouteId) || routes[0])
    : null;

  useEffect(() => {
    if (!isPlaying || !selectedRoute || !selectedRoute.segments || selectedRoute.segments.length === 0) {
      clearInterval(simIntervalRef.current);
      return;
    }

    const intervalMs = Math.max(50, 200 / simSpeed);

    simIntervalRef.current = setInterval(() => {
      setSimProgressRatio((prevRatio) => {
        const nextRatio = prevRatio + 0.08;
        if (nextRatio >= 1) {
          setSimStepIndex((prevStep) => {
            const nextStep = prevStep + 1;
            if (nextStep >= selectedRoute.segments.length) {
              setIsPlaying(false);
              return 0;
            }
            return nextStep;
          });
          return 0;
        }
        return nextRatio;
      });
    }, intervalMs);

    return () => clearInterval(simIntervalRef.current);
  }, [isPlaying, simSpeed, selectedRoute]);

  const togglePlay = () => setIsPlaying(!isPlaying);

  const handleSelectSampleRoute = (sample) => {
    setStartStopInput(sample.start);
    setEndStopInput(sample.end);
    handleSearchRoutes(sample.start, sample.end, departureTime);
  };

  const handleLoadSavedTrip = (savedTrip) => {
    if (savedTrip && savedTrip.fullRoute) {
      setRoutes([savedTrip.fullRoute]);
      setSelectedRouteId(savedTrip.fullRoute.id);
    } else if (savedTrip) {
      setRoutes([savedTrip]);
      setSelectedRouteId(savedTrip.id);
    }
    setIsSavedTripsModalOpen(false);
  };

  return (
    <div className="app-layout">
      <Header
        onOpenApiKeyModal={() => setIsApiKeyModalOpen(true)}
        isApiKeySet={isApiKeySet}
        onOpenTestReportModal={() => setIsTestReportModalOpen(true)}
        onOpenSavedTrips={() => setIsSavedTripsModalOpen(true)}
        onManualSync={handleManualSync}
        isSyncing={isSyncing}
        syncNotice={syncNotice}
      />

      <OfflineBanner onOpenSavedTrips={() => setIsSavedTripsModalOpen(true)} />

      <main className="app-workspace">
        <div className="left-panel">
          <section className="form-section">
            <RouteForm
              startStopInput={startStopInput}
              setStartStopInput={setStartStopInput}
              endStopInput={endStopInput}
              setEndStopInput={setEndStopInput}
              routeOption={routeOption}
              setRouteOption={setRouteOption}
              departureTime={departureTime}
              setDepartureTime={setDepartureTime}
              onSearch={() => {
                setActivePresetTrip(null);
                handleSearchRoutes();
              }}
              onSelectPreset={handleSelectPreset}
              mapPickMode={mapPickMode}
              setMapPickMode={toggleMapPickMode}
            />
          </section>

          <section className="results-section">
            <RouteResults
              routes={routes}
              selectedRouteId={selectedRouteId}
              onSelectRoute={(r) => {
                if (r && r.id) {
                  setSelectedRouteId(r.id);
                  resetSim();
                }
              }}
              activePresetTrip={activePresetTrip}
            />
          </section>

          {selectedRoute && (
            <section className="timeline-section">
              <ItineraryDetail
                route={selectedRoute}
                onShareRoute={() => setIsShareModalOpen(true)}
                activePresetTrip={activePresetTrip}
                onFocusSegmentOnMap={handleFocusSegmentOnMap}
              />
            </section>
          )}
        </div>

        <aside className="right-map-panel">
          <MapView
            route={selectedRoute}
            simStepIndex={simStepIndex}
            simProgressRatio={simProgressRatio}
            isPlaying={isPlaying}
            onTogglePlay={togglePlay}
            onResetSim={resetSim}
            simSpeed={simSpeed}
            setSimSpeed={setSimSpeed}
            mapPickMode={mapPickMode}
            setMapPickMode={toggleMapPickMode}
            onMapLocationSelect={handleMapLocationSelect}
            focusedSegmentIndex={focusedSegmentIndex}
            isFullTabMode={true}
            isApiKeySet={isApiKeySet}
          />
        </aside>
      </main>

      <ApiKeyModal
        isOpen={isApiKeyModalOpen}
        onClose={() => {
          setIsApiKeyModalOpen(false);
          setIsApiKeySet(Boolean(getStoredApiKey()));
        }}
      />

      <RouteShareModal
        route={selectedRoute}
        isOpen={isShareModalOpen}
        onClose={() => setIsShareModalOpen(false)}
      />

      <TestReportModal
        isOpen={isTestReportModalOpen}
        onClose={() => setIsTestReportModalOpen(false)}
        onSelectSampleRoute={handleSelectSampleRoute}
      />

      <SavedTripsModal
        isOpen={isSavedTripsModalOpen}
        onClose={() => setIsSavedTripsModalOpen(false)}
        currentRoute={selectedRoute}
        onLoadSavedTrip={handleLoadSavedTrip}
      />
    </div>
  );
}
