import React from 'react';
import { Bus, Key, BarChart3, Bookmark, RefreshCw, ShieldCheck } from 'lucide-react';

export default function Header({
  onOpenApiKeyModal,
  isApiKeySet,
  onOpenTestReportModal,
  onOpenSavedTrips,
  onManualSync,
  isSyncing,
  syncNotice
}) {
  return (
    <header className="app-header">
      <div className="header-container">
        <div className="brand-group">
          <div className="brand-icon-wrapper" aria-hidden="true">
            <Bus size={19} strokeWidth={2.2} />
          </div>
          <div className="title-row">
            <h1 className="app-title">한국 시내버스 여행</h1>
            <span className="badge-pure-bus">
              <ShieldCheck size={12} /> 시내·농어촌 전용
            </span>
          </div>
        </div>

        <div className="header-actions">
          {syncNotice && <span className="sync-toast-inline">{syncNotice}</span>}

          {onManualSync && (
            <button
              type="button"
              className="header-btn"
              onClick={onManualSync}
              disabled={isSyncing}
              title="TAGO 노선 개편 정보 동기화"
            >
              <RefreshCw size={14} />
              <span>{isSyncing ? '동기화 중' : '노선 동기화'}</span>
            </button>
          )}

          <button
            type="button"
            className="header-btn"
            onClick={onOpenSavedTrips}
            title="오프라인 저장 여정 열기"
          >
            <Bookmark size={14} />
            <span>오프라인 보관함</span>
          </button>

          <button
            type="button"
            className="header-btn"
            onClick={onOpenTestReportModal}
            title="전국 육지 검증 리포트 열기"
          >
            <BarChart3 size={14} />
            <span>검증 리포트</span>
          </button>

          <button
            type="button"
            className={`header-btn ${isApiKeySet ? 'active' : ''}`}
            onClick={onOpenApiKeyModal}
            title="공공데이터포털 API Key 설정"
          >
            <Key size={14} />
            <span>{isApiKeySet ? 'API 연동됨' : 'API Key'}</span>
          </button>
        </div>
      </div>
    </header>
  );
}
