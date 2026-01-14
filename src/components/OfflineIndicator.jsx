import React, { useState, useEffect } from "react";
import { Wifi, WifiOff, RefreshCw, CheckCircle, AlertCircle } from "lucide-react";
import { Button } from "@/components/ui/button";
import { syncQueuedActions, getPendingCount } from "../utils";

export default function OfflineIndicator({ onSyncComplete }) {
  const [isOnline, setIsOnline] = useState(navigator.onLine);
  const [pendingCount, setPendingCount] = useState(0);
  const [syncing, setSyncing] = useState(false);
  const [syncStatus, setSyncStatus] = useState(null);

  useEffect(() => {
    const updateOnlineStatus = () => {
      const online = navigator.onLine;
      setIsOnline(online);
      
      // Auto-sync when coming back online
      if (online && pendingCount > 0) {
        handleSync();
      }
    };

    const updatePendingCount = () => {
      setPendingCount(getPendingCount());
    };

    updatePendingCount();

    window.addEventListener('online', updateOnlineStatus);
    window.addEventListener('offline', updateOnlineStatus);
    
    // Check pending count every few seconds
    const interval = setInterval(updatePendingCount, 3000);

    return () => {
      window.removeEventListener('online', updateOnlineStatus);
      window.removeEventListener('offline', updateOnlineStatus);
      clearInterval(interval);
    };
  }, [pendingCount]);

  const handleSync = async () => {
    if (!navigator.onLine) {
      alert('Cannot sync while offline. Please check your connection.');
      return;
    }

    setSyncing(true);
    setSyncStatus(null);

    try {
      const result = await syncQueuedActions((progress) => {
        console.log(`Syncing: ${progress.current}/${progress.total}`);
      });

      setSyncStatus(result);
      setPendingCount(0);

      if (onSyncComplete) {
        onSyncComplete(result);
      }

      // Clear status after 3 seconds
      setTimeout(() => setSyncStatus(null), 3000);
    } catch (error) {
      console.error('Sync failed:', error);
      setSyncStatus({ success: false, synced: 0, failed: pendingCount });
    } finally {
      setSyncing(false);
    }
  };

  return (
    <div className="fixed bottom-4 right-4 z-50">
      <div className="clay-shadow rounded-[20px] p-4 bg-white/95 backdrop-blur-sm">
        <div className="flex items-center gap-3">
          {/* Online/Offline Status */}
          <div className="flex items-center gap-2">
            {isOnline ? (
              <>
                <Wifi className="w-5 h-5 text-[#6BA583]" />
                <span className="text-sm font-semibold text-gray-700">Online</span>
              </>
            ) : (
              <>
                <WifiOff className="w-5 h-5 text-[#E06B8F]" />
                <span className="text-sm font-semibold text-gray-700">Offline</span>
              </>
            )}
          </div>

          {/* Pending Updates Count */}
          {pendingCount > 0 && (
            <>
              <div className="w-px h-6 bg-gray-300" />
              <div className="flex items-center gap-2">
                <span className="clay-shadow-sm bg-[#FFE5D9] rounded-full px-3 py-1 text-sm font-bold text-gray-800">
                  {pendingCount} pending
                </span>
                {isOnline && (
                  <Button
                    onClick={handleSync}
                    disabled={syncing}
                    className="clay-button rounded-[12px] border-0 bg-[#D4E9F7] hover:bg-[#C4D9E7] text-gray-800 font-semibold px-3 py-2 h-auto"
                  >
                    <RefreshCw className={`w-4 h-4 ${syncing ? 'animate-spin' : ''}`} />
                    <span className="ml-2">{syncing ? 'Syncing...' : 'Sync Now'}</span>
                  </Button>
                )}
              </div>
            </>
          )}

          {/* Sync Status */}
          {syncStatus && (
            <>
              <div className="w-px h-6 bg-gray-300" />
              {syncStatus.success ? (
                <div className="flex items-center gap-2 text-[#6BA583]">
                  <CheckCircle className="w-4 h-4" />
                  <span className="text-sm font-semibold">Synced {syncStatus.synced} updates</span>
                </div>
              ) : (
                <div className="flex items-center gap-2 text-[#E06B8F]">
                  <AlertCircle className="w-4 h-4" />
                  <span className="text-sm font-semibold">Failed to sync {syncStatus.failed}</span>
                </div>
              )}
            </>
          )}
        </div>

        {/* Offline Mode Info */}
        {!isOnline && (
          <div className="mt-2 pt-2 border-t border-gray-200">
            <p className="text-xs text-gray-600">
              Working offline. Updates will sync when connection is restored.
            </p>
          </div>
        )}
      </div>
    </div>
  );
}