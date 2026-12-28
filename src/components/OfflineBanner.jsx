import React, { useState, useEffect } from 'react';
import { WifiOff, Download, FolderOpen } from 'lucide-react';

export default function OfflineBanner({ onOpenSavedTrips }) {
  const [isOnline, setIsOnline] = useState(typeof navigator !== 'undefined' ? navigator.onLine : true);
  const [deferredPrompt, setDeferredPrompt] = useState(null);

  useEffect(() => {
    const handleOnline = () => setIsOnline(true);
    const handleOffline = () => setIsOnline(false);

    window.addEventListener('online', handleOnline);
    window.addEventListener('offline', handleOffline);

    const handleBeforeInstallPrompt = (e) => {
      e.preventDefault();
      setDeferredPrompt(e);
    };

    window.addEventListener('beforeinstallprompt', handleBeforeInstallPrompt);

    return () => {
      window.removeEventListener('online', handleOnline);
      window.removeEventListener('offline', handleOffline);
      window.removeEventListener('beforeinstallprompt', handleBeforeInstallPrompt);
    };
  }, []);

  const handleInstallApp = async () => {
    if (deferredPrompt) {
      deferredPrompt.prompt();
      await deferredPrompt.userChoice;
      setDeferredPrompt(null);
    }
  };

  // 온라인 상태이며 앱 설치 프롬프트도 없으면 상단 공간을 차지하지 않음
  if (isOnline && !deferredPrompt) {
    return null;
  }

  return (
    <div className="offline-notice-bar">
      <div className={`offline-notice-inner ${!isOnline ? 'is-offline' : ''}`}>
        <div className="offline-notice-left">
          {!isOnline ? (
            <>
              <WifiOff size={15} />
              <span>
                <strong>오프라인 모드</strong> · 내장 DB로 전국 시내버스 경로 탐색과 저장 여정 열람이 계속 작동합니다.
              </span>
            </>
          ) : (
            <span>
              홈 화면에 앱을 설치하면 오프라인에서도 바로 실행할 수 있습니다.
            </span>
          )}
        </div>

        <div className="offline-notice-actions">
          {!isOnline && onOpenSavedTrips && (
            <button type="button" className="header-btn" onClick={onOpenSavedTrips}>
              <FolderOpen size={14} />
              <span>오프라인 보관함</span>
            </button>
          )}
          {deferredPrompt && (
            <button type="button" className="btn-primary" onClick={handleInstallApp}>
              <Download size={14} />
              <span>앱 설치</span>
            </button>
          )}
        </div>
      </div>
    </div>
  );
}
