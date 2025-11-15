import { useState, useEffect, useCallback } from 'react';
import { useDatabase } from './useDatabase';

export function useOfflineSync() {
  const { isOnline, refreshData } = useDatabase();
  const [syncStatus, setSyncStatus] = useState('idle'); // idle, syncing, success, error
  const [lastSync, setLastSync] = useState(null);

  const syncData = useCallback(async () => {
    if (!isOnline) {
      setSyncStatus('error');
      return;
    }

    setSyncStatus('syncing');

    try {
      // Simulate sync process
      await new Promise(resolve => setTimeout(resolve, 1000));

      // Refresh data from database
      await refreshData();

      setSyncStatus('success');
      setLastSync(new Date());

      // Reset status after 3 seconds
      setTimeout(() => setSyncStatus('idle'), 3000);
    } catch (error) {
      console.error('Sync failed:', error);
      setSyncStatus('error');
    }
  }, [isOnline, refreshData]);

  // Auto-sync when coming online
  useEffect(() => {
    if (isOnline && syncStatus === 'error') {
      syncData();
    }
  }, [isOnline, syncStatus, syncData]);

  const getSyncStatusText = () => {
    switch (syncStatus) {
      case 'syncing':
        return 'Syncing...';
      case 'success':
        return 'Synced';
      case 'error':
        return 'Sync Failed';
      default:
        return isOnline ? 'Online' : 'Offline';
    }
  };

  const getSyncStatusColor = () => {
    switch (syncStatus) {
      case 'syncing':
        return 'bg-yellow-500';
      case 'success':
        return 'bg-green-500';
      case 'error':
        return 'bg-red-500';
      default:
        return isOnline ? 'bg-green-500' : 'bg-gray-500';
    }
  };

  return {
    isOnline,
    syncStatus,
    lastSync,
    syncData,
    getSyncStatusText,
    getSyncStatusColor
  };
}
